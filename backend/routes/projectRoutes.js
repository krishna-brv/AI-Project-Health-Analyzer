import express from "express";
import multer from "multer";
import { protect } from "../middleware/auth.js";
import { requireCreateProject, requireProjectPermission } from "../middleware/projectPermissions.js";
import {
  createProject, deleteProject, getProject, listProjects, projectDashboard, updateProject
} from "../controllers/projectController.js";
import { crudController } from "../controllers/crudController.js";
import {
  Alert, Defect, Dependency, Issue, Milestone, Risk, Sprint, StatusReport, UploadedFile
} from "../models/ProjectArtifacts.js";
import {
  analyzeHealth, compareHistory, executiveSummary, health, healthHistory,
  analyzeStatusReport, intakeAnalyze, projectChat, recommendations, uploadFile
} from "../controllers/aiController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.use(protect);
router.post("/intake/analyze", requireCreateProject, intakeAnalyze);
router.route("/").post(requireCreateProject, createProject).get(listProjects);
router.route("/:id")
  .get(requireProjectPermission("canView", "id"), getProject)
  .put(requireProjectPermission("canManageProject", "id"), updateProject)
  .delete(requireProjectPermission("canDeleteProject", "id"), deleteProject);
router.get("/:id/dashboard", requireProjectPermission("canView", "id"), projectDashboard);

function mountNested(path, Model) {
  const c = crudController(Model, true);
  router.route(`/:projectId/${path}`)
    .post(requireProjectPermission("canContribute"), c.create)
    .get(requireProjectPermission("canView"), c.list);
  router.route(`/:projectId/${path}/:id`)
    .get(requireProjectPermission("canView"), c.get)
    .put(requireProjectPermission("canContribute"), c.update)
    .delete(requireProjectPermission("canContribute"), c.remove);
}

mountNested("milestones", Milestone);
mountNested("sprints", Sprint);
mountNested("risks", Risk);
mountNested("issues", Issue);
mountNested("dependencies", Dependency);
mountNested("defects", Defect);
mountNested("status-reports", StatusReport);

router.post("/:projectId/files/upload", requireProjectPermission("canContribute"), upload.single("file"), uploadFile);
router.get("/:projectId/files", requireProjectPermission("canView"), asyncHandler(async (req, res) => res.json(await UploadedFile.find({ projectId: req.params.projectId }))));
router.delete("/:projectId/files/:id", requireProjectPermission("canContribute"), asyncHandler(async (req, res) => {
  await UploadedFile.findOneAndDelete({ _id: req.params.id, projectId: req.params.projectId });
  res.json({ message: "Deleted" });
}));

router.post("/:projectId/analyze-health", requireProjectPermission("canContribute"), analyzeHealth);
router.get("/:projectId/health", requireProjectPermission("canView"), health);
router.get("/:projectId/health-history", requireProjectPermission("canView"), healthHistory);
router.post("/:projectId/recommendations", requireProjectPermission("canView"), recommendations);
router.post("/:projectId/executive-summary", requireProjectPermission("canView"), executiveSummary);
router.post("/:projectId/compare-history", requireProjectPermission("canView"), compareHistory);
router.post("/:projectId/chat", requireProjectPermission("canView"), projectChat);
router.get("/:projectId/alerts", requireProjectPermission("canView"), asyncHandler(async (req, res) => res.json(await Alert.find({ projectId: req.params.projectId }).sort("-createdAt"))));
router.put("/:projectId/alerts/:id/read", requireProjectPermission("canView"), asyncHandler(async (req, res) => {
  const alert = await Alert.findOneAndUpdate(
    { _id: req.params.id, projectId: req.params.projectId },
    { isRead: true },
    { new: true }
  );
  if (!alert) return res.status(404).json({ message: "Alert not found" });
  res.json(alert);
}));
router.delete("/:projectId/alerts/:id", requireProjectPermission("canContribute"), asyncHandler(async (req, res) => {
  await Alert.findOneAndDelete({ _id: req.params.id, projectId: req.params.projectId });
  res.json({ message: "Deleted" });
}));
router.post("/:projectId/status-reports/:id/analyze", requireProjectPermission("canContribute"), analyzeStatusReport);

export default router;
