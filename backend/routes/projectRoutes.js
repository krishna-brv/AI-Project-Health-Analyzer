import express from "express";
import multer from "multer";
import { protect, authorize } from "../middleware/auth.js";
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
const pmRoles = ["admin", "project_manager", "pmo"];
const viewRoles = ["admin", "project_manager", "pmo", "executive", "team_member"];

router.use(protect);
router.post("/intake/analyze", authorize(...pmRoles), intakeAnalyze);
router.route("/").post(authorize(...pmRoles), createProject).get(listProjects);
router.route("/:id").get(getProject).put(authorize(...pmRoles), updateProject).delete(authorize(...pmRoles), deleteProject);
router.get("/:id/dashboard", projectDashboard);

function mountNested(path, Model) {
  const c = crudController(Model, true);
  router.route(`/:projectId/${path}`).post(authorize(...pmRoles), c.create).get(c.list);
  router.route(`/:projectId/${path}/:id`)
    .get(authorize(...viewRoles), c.get)
    .put(authorize(...pmRoles), c.update)
    .delete(authorize(...pmRoles), c.remove);
}

mountNested("milestones", Milestone);
mountNested("sprints", Sprint);
mountNested("risks", Risk);
mountNested("issues", Issue);
mountNested("dependencies", Dependency);
mountNested("defects", Defect);
mountNested("status-reports", StatusReport);

router.post("/:projectId/files/upload", authorize(...pmRoles), upload.single("file"), uploadFile);
router.get("/:projectId/files", asyncHandler(async (req, res) => res.json(await UploadedFile.find({ projectId: req.params.projectId }))));
router.delete("/:projectId/files/:id", authorize(...pmRoles), asyncHandler(async (req, res) => {
  await UploadedFile.findOneAndDelete({ _id: req.params.id, projectId: req.params.projectId });
  res.json({ message: "Deleted" });
}));

router.post("/:projectId/analyze-health", authorize(...pmRoles), analyzeHealth);
router.get("/:projectId/health", authorize(...viewRoles), health);
router.get("/:projectId/health-history", authorize(...viewRoles), healthHistory);
router.post("/:projectId/recommendations", authorize(...viewRoles), recommendations);
router.post("/:projectId/executive-summary", authorize(...viewRoles), executiveSummary);
router.post("/:projectId/compare-history", authorize(...viewRoles), compareHistory);
router.post("/:projectId/chat", authorize(...viewRoles), projectChat);
router.get("/:projectId/alerts", asyncHandler(async (req, res) => res.json(await Alert.find({ projectId: req.params.projectId }).sort("-createdAt"))));
router.put("/:projectId/alerts/:id/read", authorize(...viewRoles), asyncHandler(async (req, res) => {
  const alert = await Alert.findOneAndUpdate(
    { _id: req.params.id, projectId: req.params.projectId },
    { isRead: true },
    { new: true }
  );
  if (!alert) return res.status(404).json({ message: "Alert not found" });
  res.json(alert);
}));
router.delete("/:projectId/alerts/:id", authorize(...pmRoles), asyncHandler(async (req, res) => {
  await Alert.findOneAndDelete({ _id: req.params.id, projectId: req.params.projectId });
  res.json({ message: "Deleted" });
}));
router.post("/:projectId/status-reports/:id/analyze", authorize(...pmRoles), analyzeStatusReport);

export default router;
