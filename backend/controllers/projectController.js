import { Project } from "../models/Project.js";
import {
  Alert, Defect, Dependency, HealthAnalysis, Issue, Milestone, Risk, Sprint, StatusReport, UploadedFile
} from "../models/ProjectArtifacts.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getProjectSnapshot } from "../services/projectSnapshot.js";
import { cleanObject, optionalDate, optionalNumber } from "../utils/sanitize.js";
import { projectAccessFilter } from "../middleware/projectPermissions.js";

function hasInvalidDateRange(startDate, plannedEndDate) {
  return startDate && plannedEndDate && new Date(plannedEndDate) <= new Date(startDate);
}

export const createProject = asyncHandler(async (req, res) => {
  if (hasInvalidDateRange(req.body.startDate, req.body.plannedEndDate)) {
    return res.status(400).json({ message: "Planned end date must be after the start date" });
  }

  const owner = ["admin", "pmo"].includes(req.user.role) && req.body.owner ? req.body.owner : req.user._id;
  const project = await Project.create(cleanObject({
    ...req.body,
    owner,
    startDate: optionalDate(req.body.startDate),
    plannedEndDate: optionalDate(req.body.plannedEndDate),
    actualEndDate: optionalDate(req.body.actualEndDate),
    budget: optionalNumber(req.body.budget),
    actualCost: optionalNumber(req.body.actualCost)
  }));
  res.status(201).json(project);
});

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find(projectAccessFilter(req.user)).populate("owner", "name email role").sort("-createdAt");
  res.json(projects);
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate("owner teamMembers", "name email role");
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json(project);
});

export const updateProject = asyncHandler(async (req, res) => {
  const existing = req.project || await Project.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Project not found" });

  const nextStartDate = req.body.startDate ?? existing.startDate;
  const nextPlannedEndDate = req.body.plannedEndDate ?? existing.plannedEndDate;
  if (hasInvalidDateRange(nextStartDate, nextPlannedEndDate)) {
    return res.status(400).json({ message: "Planned end date must be after the start date" });
  }

  const updates = { ...req.body };
  if (!["admin", "pmo"].includes(req.user.role)) delete updates.owner;

  const project = await Project.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  res.json(project);
});

export const deleteProject = asyncHandler(async (req, res) => {
  const existing = req.project || await Project.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Project not found" });

  const projectId = req.params.id;
  await Promise.all([
    Milestone.deleteMany({ projectId }),
    Sprint.deleteMany({ projectId }),
    Risk.deleteMany({ projectId }),
    Issue.deleteMany({ projectId }),
    Dependency.deleteMany({ projectId }),
    Defect.deleteMany({ projectId }),
    StatusReport.deleteMany({ projectId }),
    HealthAnalysis.deleteMany({ projectId }),
    Alert.deleteMany({ projectId }),
    UploadedFile.deleteMany({ projectId }),
    Project.findByIdAndDelete(projectId)
  ]);
  res.json({ message: "Deleted" });
});

export const projectDashboard = asyncHandler(async (req, res) => {
  const snapshot = await getProjectSnapshot(req.params.id);
  const latestHealth = await HealthAnalysis.findOne({ projectId: req.params.id }).sort("-generatedAt");
  res.json({ ...snapshot, latestHealth });
});
