import { Project } from "../models/Project.js";
import { Alert, HealthAnalysis, Risk, Issue } from "../models/ProjectArtifacts.js";
import { asyncHandler } from "../utils/asyncHandler.js";

async function portfolio() {
  const [projects, alerts, health, openRisks, openIssues] = await Promise.all([
    Project.find().populate("owner", "name role"),
    Alert.find({ isRead: false }).sort("-createdAt").limit(10),
    HealthAnalysis.find().sort("-generatedAt").limit(20),
    Risk.countDocuments({ status: { $ne: "Closed" } }),
    Issue.countDocuments({ status: { $ne: "Closed" } })
  ]);
  const byStatus = projects.reduce((acc, p) => ({ ...acc, [p.healthStatus]: (acc[p.healthStatus] || 0) + 1 }), {});
  const avgScore = Math.round(projects.reduce((sum, p) => sum + (p.healthScore || 0), 0) / Math.max(projects.length, 1));
  return { projects, alerts, health, byStatus, avgScore, openRisks, openIssues };
}

export const dashboard = asyncHandler(async (req, res) => res.json(await portfolio()));
export const portfolioHealth = asyncHandler(async (req, res) => res.json(await portfolio()));
