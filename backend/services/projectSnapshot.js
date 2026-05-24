import { Project } from "../models/Project.js";
import {
  Milestone, Sprint, Risk, Issue, Dependency, Defect, StatusReport, HealthAnalysis, Alert
} from "../models/ProjectArtifacts.js";

export async function getProjectSnapshot(projectId) {
  const [project, milestones, sprints, risks, issues, dependencies, defects, statusReports, healthHistory, alerts] =
    await Promise.all([
      Project.findById(projectId).populate("owner teamMembers", "name email role"),
      Milestone.find({ projectId }).sort("plannedDate"),
      Sprint.find({ projectId }).sort("startDate"),
      Risk.find({ projectId }),
      Issue.find({ projectId }),
      Dependency.find({ projectId }),
      Defect.find({ projectId }).sort("detectedDate"),
      StatusReport.find({ projectId }).sort("-createdAt"),
      HealthAnalysis.find({ projectId }).sort("-generatedAt").limit(10),
      Alert.find({ projectId }).sort("-createdAt")
    ]);
  return { project, milestones, sprints, risks, issues, dependencies, defects, statusReports, healthHistory, alerts };
}
