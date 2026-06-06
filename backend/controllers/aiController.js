import { Project } from "../models/Project.js";
import {
  StatusReport, HealthAnalysis, Alert, UploadedFile, Milestone, Sprint, Risk, Issue, Dependency, Defect
} from "../models/ProjectArtifacts.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getProjectSnapshot } from "../services/projectSnapshot.js";
import { callAI } from "../services/aiService.js";
import { localHealthScore } from "../services/localAnalysis.js";
import { cleanObject, optionalDate, optionalNumber } from "../utils/sanitize.js";

export const analyzeHealth = asyncHandler(async (req, res) => {
  const snapshot = await getProjectSnapshot(req.params.projectId);
  if (!snapshot.project) return res.status(404).json({ message: "Project not found" });

  let ai;
  let llmWarning;
  try {
    ai = await callAI("/ai/health-score", snapshot);
  } catch {
    ai = localHealthScore(snapshot);
    llmWarning = "Python AI service was unavailable, so the backend used local health scoring. Start FastAPI on port 8000 for full AI service analysis.";
  }
  const dimensionScores = ai.dimensionScores || {};
  const analysis = await HealthAnalysis.create({
    projectId: req.params.projectId,
    overallScore: ai.overallScore,
    overallStatus: ai.overallStatus,
    scheduleScore: dimensionScores.schedule,
    scopeScore: dimensionScores.scope,
    costScore: dimensionScores.cost,
    qualityScore: dimensionScores.quality,
    resourceScore: dimensionScores.resource,
    dependencyScore: dimensionScores.dependency,
    stakeholderScore: dimensionScores.stakeholder,
    reasons: ai.keyReasons || ai.reasons || [],
    recommendations: ai.recommendations || [],
    risksDetected: ai.risksDetected || []
  });
  await Project.findByIdAndUpdate(req.params.projectId, {
    healthScore: analysis.overallScore,
    healthStatus: analysis.overallStatus
  });
  if (analysis.overallStatus !== "Green") {
    await Alert.create({
      projectId: req.params.projectId,
      type: "health",
      title: `${analysis.overallStatus} health detected`,
      message: (analysis.reasons || []).slice(0, 2).join("; "),
      severity: analysis.overallStatus === "Red" ? "critical" : "warning"
    });
  }
  res.status(201).json({ analysis, llmWarning: ai.llmWarning || llmWarning });
});

export const health = asyncHandler(async (req, res) => {
  const analysis = await HealthAnalysis.findOne({ projectId: req.params.projectId }).sort("-generatedAt");
  res.json(analysis);
});

export const healthHistory = asyncHandler(async (req, res) => {
  const history = await HealthAnalysis.find({ projectId: req.params.projectId }).sort("-generatedAt");
  res.json(history);
});

export const analyzeStatusReport = asyncHandler(async (req, res) => {
  const report = await StatusReport.findOne({ _id: req.params.id, projectId: req.params.projectId });
  if (!report) return res.status(404).json({ message: "Report not found" });
  const snapshot = await getProjectSnapshot(report.projectId);
  const ai = await callAI("/ai/analyze-status-report", { ...snapshot, statusReportText: report.reportText });
  Object.assign(report, {
    aiSummary: ai.summary,
    extractedRisks: ai.risks || [],
    extractedBlockers: ai.blockers || [],
    sentiment: ai.sentiment
  });
  await report.save();
  res.json(report);
});

export const recommendations = asyncHandler(async (req, res) => {
  const snapshot = await getProjectSnapshot(req.params.projectId);
  res.json(await callAI("/ai/recommendations", snapshot));
});

export const executiveSummary = asyncHandler(async (req, res) => {
  const snapshot = await getProjectSnapshot(req.params.projectId);
  res.json(await callAI("/ai/executive-summary", snapshot));
});

export const compareHistory = asyncHandler(async (req, res) => {
  const snapshot = await getProjectSnapshot(req.params.projectId);
  res.json(await callAI("/ai/compare-history", snapshot));
});

export const projectChat = asyncHandler(async (req, res) => {
  const snapshot = await getProjectSnapshot(req.params.projectId);
  if (!snapshot.project) return res.status(404).json({ message: "Project not found" });

  const payload = {
    ...snapshot,
    question: req.body.question || "",
    chatHistory: req.body.chatHistory || []
  };

  try {
    res.json(await callAI("/ai/project-chat", payload));
  } catch {
    const latest = snapshot.healthHistory?.[0] || {};
    const openRisks = (snapshot.risks || []).filter((risk) => risk.status !== "Closed");
    const openIssues = (snapshot.issues || []).filter((issue) => issue.status !== "Closed");
    const blockedDependencies = (snapshot.dependencies || []).filter((dep) => ["Blocked", "Delayed"].includes(dep.status));
    const criticalDefects = (snapshot.defects || []).filter((defect) => ["High", "Critical"].includes(defect.severity) && defect.status !== "Closed");

    res.json({
      answer: `${snapshot.project.name} is currently ${latest.overallStatus || snapshot.project.healthStatus || "Not Analyzed"} with score ${latest.overallScore ?? snapshot.project.healthScore ?? "not available"}. Focus on the open delivery signals before the next health run.`,
      updatesToMake: [
        openRisks.length ? "Refresh open risks with probability, impact, mitigation, and owner notes." : null,
        openIssues.length ? "Update open issues with due dates, owners, and resolution status." : null,
        blockedDependencies.length ? "Escalate blocked or delayed dependencies with an external owner and recovery date." : null,
        criticalDefects.length ? "Prioritize high or critical defects and record expected fix dates." : null,
        "Add a fresh status report, then rerun AI health analysis."
      ].filter(Boolean),
      mistakesFound: [
        openRisks.length ? "Open risks are present without enough evidence of mitigation progress." : null,
        openIssues.length ? "Issues are still open, which keeps delivery confidence low." : null,
        blockedDependencies.length ? "Dependency blockers are not resolved or escalated enough." : null,
        criticalDefects.length ? "Quality problems are being allowed to remain open." : null
      ].filter(Boolean),
      nextActions: ["Update the project modules", "Run Re-score", "Review the new recommendations"],
      confidence: "Low",
      llmWarning: "Project Coach used built-in local coaching for this response."
    });
  }
});

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "File is required" });
  const doc = await UploadedFile.create({
    projectId: req.params.projectId,
    originalName: req.file.originalname,
    filename: req.file.filename,
    path: req.file.path,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.user._id
  });
  let extracted = null;
  try {
    extracted = await callAI("/ai/extract-text", { path: req.file.path });
  } catch {
    extracted = { text: "", warning: "AI extraction service unavailable" };
  }
  res.status(201).json({ file: doc, extracted });
});

export const intakeAnalyze = asyncHandler(async (req, res) => {
  const {
    project: projectInput = {},
    statusText = "",
    milestones = [],
    sprints = [],
    risks = [],
    issues = [],
    dependencies = [],
    defects = []
  } = req.body;

  if (!projectInput.name || !statusText.trim()) {
    return res.status(400).json({ message: "Project name and current status narrative are required." });
  }

  const project = await Project.create(cleanObject({
    name: projectInput.name,
    description: projectInput.description,
    owner: req.user._id,
    teamMembers: projectInput.teamMembers || [],
    startDate: optionalDate(projectInput.startDate),
    plannedEndDate: optionalDate(projectInput.plannedEndDate),
    methodology: projectInput.methodology || "Hybrid",
    status: "Active",
    budget: optionalNumber(projectInput.budget),
    actualCost: optionalNumber(projectInput.actualCost)
  }));

  const projectId = project._id;
  await Promise.all([
    ...milestones.filter((m) => m.title).map((m) => Milestone.create({ ...m, projectId })),
    ...sprints.filter((s) => s.name).map((s) => Sprint.create({ ...s, projectId })),
    ...risks.filter((r) => r.title).map((r) => Risk.create({ ...r, projectId, owner: req.user._id })),
    ...issues.filter((i) => i.title).map((i) => Issue.create({ ...i, projectId, owner: req.user._id })),
    ...dependencies.filter((d) => d.title).map((d) => Dependency.create({ ...d, projectId })),
    ...defects.filter((d) => d.title).map((d) => Defect.create({ ...d, projectId })),
    StatusReport.create({
      projectId,
      title: "Current project status intake",
      reportText: statusText,
      createdBy: req.user._id
    })
  ]);

  const snapshot = await getProjectSnapshot(projectId);
  let ai;
  let reportAI;
  let llmWarning;
  try {
    ai = await callAI("/ai/health-score", snapshot);
  } catch (error) {
    ai = localHealthScore(snapshot);
    llmWarning = "Python AI service was unavailable, so the backend used local health scoring. Start FastAPI on port 8000 for full AI service analysis.";
  }
  try {
    reportAI = await callAI("/ai/analyze-status-report", { ...snapshot, statusReportText: statusText });
  } catch {
    reportAI = {
      summary: statusText,
      risks: ai.risksDetected || [],
      blockers: [],
      sentiment: ai.overallStatus === "Green" ? "positive" : ai.overallStatus === "Amber" ? "mixed" : "negative"
    };
  }
  const dimensionScores = ai.dimensionScores || {};

  await StatusReport.findOneAndUpdate(
    { projectId, title: "Current project status intake" },
    {
      aiSummary: reportAI.summary,
      extractedRisks: reportAI.risks || [],
      extractedBlockers: reportAI.blockers || [],
      sentiment: reportAI.sentiment
    },
    { new: true }
  );

  const analysis = await HealthAnalysis.create({
    projectId,
    overallScore: ai.overallScore,
    overallStatus: ai.overallStatus,
    scheduleScore: dimensionScores.schedule,
    scopeScore: dimensionScores.scope,
    costScore: dimensionScores.cost,
    qualityScore: dimensionScores.quality,
    resourceScore: dimensionScores.resource,
    dependencyScore: dimensionScores.dependency,
    stakeholderScore: dimensionScores.stakeholder,
    reasons: ai.keyReasons || [],
    recommendations: ai.recommendations || [],
    risksDetected: ai.risksDetected || []
  });

  await Project.findByIdAndUpdate(projectId, {
    healthScore: analysis.overallScore,
    healthStatus: analysis.overallStatus
  });

  await Alert.create({
    projectId,
    type: "intake-analysis",
    title: `${analysis.overallStatus} health analysis generated`,
    message: (analysis.reasons || []).slice(0, 2).join("; "),
    severity: analysis.overallStatus === "Red" ? "critical" : analysis.overallStatus === "Amber" ? "warning" : "info"
  });

  res.status(201).json({
    project: await Project.findById(projectId),
    analysis,
    statusReportAnalysis: reportAI,
    executiveSummary: ai.executiveSummary,
    llmWarning: ai.llmWarning || llmWarning
  });
});
