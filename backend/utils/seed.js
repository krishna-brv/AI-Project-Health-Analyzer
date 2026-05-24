import "dotenv/config";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import {
  Alert, Defect, Dependency, HealthAnalysis, Issue, Milestone, Risk, Sprint, StatusReport
} from "../models/ProjectArtifacts.js";

const today = new Date();
const addDays = (days) => new Date(today.getTime() + days * 86400000);

async function seed() {
  await connectDB();
  await Promise.all([
    User.deleteMany({}), Project.deleteMany({}), Milestone.deleteMany({}), Sprint.deleteMany({}),
    Risk.deleteMany({}), Issue.deleteMany({}), Dependency.deleteMany({}), Defect.deleteMany({}),
    StatusReport.deleteMany({}), HealthAnalysis.deleteMany({}), Alert.deleteMany({})
  ]);

  const [admin, pm, pmo, executive] = await User.create([
    { name: "Admin User", email: "admin@projecthealth.local", password: "Password123!", role: "admin" },
    { name: "Priya Project Manager", email: "pm@projecthealth.local", password: "Password123!", role: "project_manager" },
    { name: "PMO Analyst", email: "pmo@projecthealth.local", password: "Password123!", role: "pmo" },
    { name: "Executive Sponsor", email: "exec@projecthealth.local", password: "Password123!", role: "executive" }
  ]);

  const configs = [
    {
      name: "Customer Portal Modernization",
      healthStatus: "Green",
      healthScore: 88,
      budget: 220000,
      actualCost: 164000,
      delay: 0,
      narrative: "Release train is stable, sprint velocity is predictable, and stakeholder confidence is high."
    },
    {
      name: "Claims Automation Platform",
      healthStatus: "Amber",
      healthScore: 66,
      budget: 410000,
      actualCost: 330000,
      delay: 12,
      narrative: "Two integration milestones slipped and QA defects are trending upward after scope expansion."
    },
    {
      name: "Global ERP Data Migration",
      healthStatus: "Red",
      healthScore: 42,
      budget: 650000,
      actualCost: 735000,
      delay: 31,
      narrative: "Critical vendor dependency remains blocked, cost variance is material, and executive sentiment is deteriorating."
    }
  ];

  for (const cfg of configs) {
    const project = await Project.create({
      name: cfg.name,
      description: cfg.narrative,
      owner: pm._id,
      teamMembers: [pm._id, pmo._id],
      startDate: addDays(-90),
      plannedEndDate: addDays(45),
      methodology: cfg.name.includes("ERP") ? "Waterfall" : "Hybrid",
      status: "Active",
      healthStatus: cfg.healthStatus,
      healthScore: cfg.healthScore,
      budget: cfg.budget,
      actualCost: cfg.actualCost
    });

    await Milestone.create([
      { projectId: project._id, title: "Discovery complete", plannedDate: addDays(-60), actualDate: addDays(-60 + Math.min(cfg.delay, 5)), status: "Completed", progress: 100, slippageDays: Math.min(cfg.delay, 5) },
      { projectId: project._id, title: "Core build", plannedDate: addDays(-10), actualDate: cfg.delay ? addDays(cfg.delay - 10) : addDays(-10), status: cfg.delay > 20 ? "Delayed" : "Completed", progress: cfg.healthScore, slippageDays: cfg.delay },
      { projectId: project._id, title: "Production readiness", plannedDate: addDays(28), status: "In Progress", progress: Math.max(cfg.healthScore - 20, 25), slippageDays: Math.max(cfg.delay - 10, 0) }
    ]);

    await Sprint.create([
      { projectId: project._id, name: "Sprint 8", startDate: addDays(-42), endDate: addDays(-28), plannedStoryPoints: 42, completedStoryPoints: cfg.healthScore > 80 ? 44 : 31, velocity: cfg.healthScore > 80 ? 44 : 31, spillover: cfg.healthScore > 80 ? 0 : 11, blockers: cfg.healthScore < 70 ? ["API dependency", "Test data gaps"] : [] },
      { projectId: project._id, name: "Sprint 9", startDate: addDays(-27), endDate: addDays(-13), plannedStoryPoints: 44, completedStoryPoints: cfg.healthScore > 80 ? 43 : 27, velocity: cfg.healthScore > 80 ? 43 : 27, spillover: cfg.healthScore > 80 ? 1 : 17, blockers: cfg.healthScore < 60 ? ["Vendor mapping unresolved"] : [] },
      { projectId: project._id, name: "Sprint 10", startDate: addDays(-12), endDate: addDays(2), plannedStoryPoints: 40, completedStoryPoints: cfg.healthScore > 80 ? 39 : 22, velocity: cfg.healthScore > 80 ? 39 : 22, spillover: cfg.healthScore > 80 ? 1 : 18, blockers: cfg.healthScore < 70 ? ["Architecture review pending"] : [] }
    ]);

    await Risk.create({ projectId: project._id, title: cfg.healthScore < 70 ? "External dependency delay" : "Minor environment availability", category: "Dependency", probability: cfg.healthScore < 70 ? 4 : 2, impact: cfg.healthScore < 70 ? 5 : 2, severity: cfg.healthScore < 60 ? "Critical" : cfg.healthScore < 80 ? "High" : "Low", status: "Open", mitigationPlan: "Escalate in governance forum and track daily", owner: pm._id });
    await Issue.create({ projectId: project._id, title: cfg.healthScore < 70 ? "Blocked integration testing" : "UAT feedback triage", severity: cfg.healthScore < 60 ? "Critical" : "Medium", status: "Open", owner: pm._id, dueDate: addDays(7) });
    await Dependency.create({ projectId: project._id, title: "External API readiness", externalTeam: "Platform Services", dueDate: addDays(-3), status: cfg.healthScore < 80 ? "Delayed" : "On Track", delayReason: cfg.healthScore < 80 ? "Security review queue" : "" });
    await Defect.create([
      { projectId: project._id, title: "Regression in reporting export", severity: cfg.healthScore < 60 ? "Critical" : "Medium", status: "Open", module: "Reports", detectedDate: addDays(-8) },
      { projectId: project._id, title: "Validation edge case", severity: "Low", status: "Resolved", module: "Workflow", detectedDate: addDays(-15), resolvedDate: addDays(-11) }
    ]);
    await StatusReport.create({ projectId: project._id, title: "Weekly status report", reportText: cfg.narrative, aiSummary: cfg.narrative, extractedRisks: cfg.healthScore < 70 ? ["Dependency slippage", "Quality pressure"] : [], extractedBlockers: cfg.healthScore < 60 ? ["Vendor mapping blocked"] : [], sentiment: cfg.healthScore > 80 ? "positive" : cfg.healthScore > 60 ? "mixed" : "negative", createdBy: pm._id });
    await HealthAnalysis.create({ projectId: project._id, overallScore: cfg.healthScore, overallStatus: cfg.healthStatus, scheduleScore: Math.max(cfg.healthScore - cfg.delay, 20), scopeScore: cfg.healthScore, costScore: cfg.actualCost > cfg.budget ? 40 : 78, qualityScore: cfg.healthScore - 5, resourceScore: cfg.healthScore - 2, dependencyScore: cfg.healthScore - 15, stakeholderScore: cfg.healthScore - 4, reasons: [cfg.narrative], recommendations: ["Review top delivery risks weekly", "Confirm owner and date for each corrective action"], risksDetected: cfg.healthScore < 80 ? ["Schedule and dependency risk"] : [] });
    await Alert.create({ projectId: project._id, type: "health", title: `${cfg.healthStatus} project health`, message: cfg.narrative, severity: cfg.healthStatus === "Red" ? "critical" : cfg.healthStatus === "Amber" ? "warning" : "info" });
  }

  console.log("Seed complete. Password for all seeded users: Password123!");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
