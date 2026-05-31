import { Project } from "../models/Project.js";
import { Alert, HealthAnalysis, Risk, Issue } from "../models/ProjectArtifacts.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function projectAccessFilter(user) {
  if (["admin", "pmo", "executive"].includes(user.role)) return {};
  if (user.role === "project_manager") return { owner: user._id };
  return { teamMembers: user._id };
}

async function portfolio(user) {
  const projectFilter = projectAccessFilter(user);
  const projects = await Project.find(projectFilter).populate("owner", "name role").sort("-updatedAt");
  const projectIds = projects.map((project) => project._id);
  const scoped = { projectId: { $in: projectIds } };

  const [alerts, health, openRisks, openIssues, activeProjects] = await Promise.all([
    Alert.find({ ...scoped, isRead: false }).sort("-createdAt").limit(10),
    HealthAnalysis.find(scoped).sort("-generatedAt").limit(40),
    Risk.countDocuments({ ...scoped, status: { $ne: "Closed" } }),
    Issue.countDocuments({ ...scoped, status: { $ne: "Closed" } }),
    Project.countDocuments({ ...projectFilter, status: "Active" })
  ]);

  const latestHealthByProject = new Map();
  health.forEach((analysis) => {
    const key = String(analysis.projectId);
    if (!latestHealthByProject.has(key)) latestHealthByProject.set(key, analysis);
  });

  const enrichedProjects = projects.map((project) => {
    const latest = latestHealthByProject.get(String(project._id));
    const json = project.toJSON();
    return {
      ...json,
      latestHealthGeneratedAt: latest?.generatedAt || null,
      lastSignalAt: latest?.generatedAt || project.updatedAt,
    };
  });

  const byStatus = projects.reduce((acc, p) => ({ ...acc, [p.healthStatus || "Not Analyzed"]: (acc[p.healthStatus || "Not Analyzed"] || 0) + 1 }), {});
  const scoredProjects = projects.filter((p) => typeof p.healthScore === "number");
  const avgScore = scoredProjects.length
    ? Math.round(scoredProjects.reduce((sum, p) => sum + p.healthScore, 0) / scoredProjects.length)
    : null;

  return {
    projects: enrichedProjects,
    alerts,
    health,
    byStatus,
    avgScore,
    scoredProjects: scoredProjects.length,
    openRisks,
    openIssues,
    activeProjects,
    fetchedAt: new Date().toISOString(),
    scope: user.role
  };
}

export const dashboard = asyncHandler(async (req, res) => res.json(await portfolio(req.user)));
export const portfolioHealth = asyncHandler(async (req, res) => res.json(await portfolio(req.user)));
