const weights = {
  schedule: 0.2,
  scope: 0.15,
  cost: 0.15,
  quality: 0.15,
  resource: 0.1,
  dependency: 0.1,
  riskIssue: 0.1,
  stakeholder: 0.05
};

const severityPenalty = { Low: 4, Medium: 9, High: 16, Critical: 26 };

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function classify(score) {
  if (score >= 80) return "Green";
  if (score >= 60) return "Amber";
  return "Red";
}

function penaltyScore(items = [], base = 100) {
  return clamp(base - items
    .filter((item) => item.status !== "Closed")
    .reduce((sum, item) => sum + (severityPenalty[item.severity] || 9), 0));
}

export function localHealthScore(snapshot) {
  const project = snapshot.project || {};
  const reports = snapshot.statusReports || [];
  const milestones = snapshot.milestones || [];
  const sprints = snapshot.sprints || [];
  const risks = snapshot.risks || [];
  const issues = snapshot.issues || [];
  const dependencies = snapshot.dependencies || [];
  const defects = snapshot.defects || [];
  const reportText = reports.map((r) => r.reportText || r.aiSummary || "").join(" ").toLowerCase();
  const wordCount = reportText.split(/\s+/).filter(Boolean).length;
  const vague = wordCount < 8 || /\b(i don'?t know|not sure|unknown|no idea)\b/i.test(reportText);

  const avgSlip = milestones.length
    ? milestones.reduce((sum, m) => sum + Number(m.slippageDays || 0), 0) / milestones.length
    : 0;
  const schedule = clamp(100 - avgSlip * 3 - milestones.filter((m) => String(m.status).toLowerCase() === "delayed").length * 12 - (vague ? 18 : 0));

  const sprintRatios = sprints.map((s) => Number(s.completedStoryPoints || 0) / Math.max(Number(s.plannedStoryPoints || 1), 1));
  const scope = clamp((sprintRatios.length ? average(sprintRatios) * 100 : 82) - sprints.reduce((sum, s) => sum + Number(s.spillover || 0), 0) * 0.8 - (vague ? 12 : 0));

  const budget = Number(project.budget || 0);
  const actual = Number(project.actualCost || 0);
  const cost = budget ? clamp(100 - Math.max(0, (actual - budget) / budget) * 180) : clamp(82 - (vague ? 8 : 0));
  const quality = clamp(penaltyScore(defects, 96) - (vague ? 10 : 0));
  const resource = clamp(88 - countTerms(reportText, ["resource", "attrition", "capacity"]) * 8 - (vague ? 14 : 0));
  const dependency = clamp(100 - dependencies.filter((d) => ["delayed", "blocked"].includes(String(d.status).toLowerCase())).length * 22 - (vague ? 8 : 0));
  const riskIssue = clamp((penaltyScore(risks, 100) + penaltyScore(issues, 100)) / 2 - (vague ? 10 : 0));
  const stakeholder = clamp(86 - countTerms(reportText, ["blocked", "delay", "concern", "critical", "risk", "missed"]) * 4 - (vague ? 22 : 0));

  const dimensions = { schedule, scope, cost, quality, resource, dependency, riskIssue, stakeholder };
  const overallScore = clamp(Object.entries(weights).reduce((sum, [key, weight]) => sum + dimensions[key] * weight, 0));
  const keyReasons = reasons(dimensions, vague);

  return {
    overallScore,
    overallStatus: classify(overallScore),
    dimensionScores: {
      schedule,
      scope,
      cost,
      quality,
      resource,
      dependency,
      stakeholder
    },
    keyReasons,
    recommendations: recommendations(dimensions, vague),
    risksDetected: risks.filter((r) => r.status !== "Closed").map((r) => r.title),
    executiveSummary: `Current project health is ${classify(overallScore)} with a score of ${overallScore}. ${keyReasons.slice(0, 2).join(" ")}`
  };
}

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
}

function countTerms(text, terms) {
  return terms.reduce((sum, term) => sum + (text.includes(term) ? 1 : 0), 0);
}

function reasons(dimensions, vague) {
  const output = [];
  if (vague) output.push("The status update is too sparse to establish high delivery confidence.");
  if (dimensions.schedule < 70) output.push("Schedule confidence is weak based on slippage or missing schedule evidence.");
  if (dimensions.scope < 70) output.push("Scope delivery confidence needs review.");
  if (dimensions.cost < 70) output.push("Cost confidence is low or budget evidence is missing.");
  if (dimensions.quality < 70) output.push("Quality confidence is reduced by defects or insufficient quality evidence.");
  if (dimensions.dependency < 70) output.push("Dependencies may constrain delivery progress.");
  if (dimensions.riskIssue < 70) output.push("Risk and issue exposure requires active management.");
  return output.length ? output : ["Project signals are currently within expected thresholds."];
}

function recommendations(dimensions, vague) {
  const output = [];
  if (vague) output.push("Add a clearer status update covering progress, blockers, timeline, risks, budget, and next milestone.");
  if (dimensions.schedule < 70) output.push("Confirm milestone dates and identify any delayed workstreams.");
  if (dimensions.cost < 70) output.push("Validate budget, actual cost, and forecast variance.");
  if (dimensions.quality < 70) output.push("Review open defects and test readiness.");
  if (dimensions.dependency < 70) output.push("List external dependencies with owner, due date, and escalation path.");
  if (dimensions.riskIssue < 70) output.push("Update the RAID log and assign owners to top risks and issues.");
  return output.length ? output : ["Continue monitoring project signals weekly."];
}
