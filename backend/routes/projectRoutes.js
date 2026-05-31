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
  intakeAnalyze, projectChat, recommendations, uploadFile
} from "../controllers/aiController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });
const pmRoles = ["admin", "project_manager", "pmo"];
const viewRoles = ["admin", "project_manager", "pmo", "executive", "team_member"];

router.use(protect);
router.post("/intake/analyze", authorize(...pmRoles), intakeAnalyze);
router.route("/").post(authorize(...pmRoles), createProject).get(listProjects);
router.route("/:id").get(getProject).put(authorize(...pmRoles), updateProject).delete(authorize("admin", "pmo"), deleteProject);
router.get("/:id/dashboard", projectDashboard);

function mountNested(path, Model) {
  const c = crudController(Model, true);
  router.route(`/:projectId/${path}`).post(authorize(...pmRoles), c.create).get(c.list);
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

router.post("/:projectId/analyze-health", authorize(...pmRoles), analyzeHealth);
router.get("/:projectId/health", authorize(...viewRoles), health);
router.get("/:projectId/health-history", authorize(...viewRoles), healthHistory);
router.post("/:projectId/recommendations", authorize(...viewRoles), recommendations);
router.post("/:projectId/executive-summary", authorize(...viewRoles), executiveSummary);
router.post("/:projectId/compare-history", authorize(...viewRoles), compareHistory);
router.post("/:projectId/chat", authorize(...viewRoles), projectChat);
router.get("/:projectId/alerts", asyncHandler(async (req, res) => res.json(await Alert.find({ projectId: req.params.projectId }).sort("-createdAt"))));

export default router;
