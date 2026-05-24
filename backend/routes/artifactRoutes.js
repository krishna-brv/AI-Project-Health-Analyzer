import express from "express";
import { protect } from "../middleware/auth.js";
import { crudController } from "../controllers/crudController.js";
import {
  Alert, Defect, Dependency, Issue, Milestone, Risk, Sprint, StatusReport, UploadedFile
} from "../models/ProjectArtifacts.js";
import { analyzeStatusReport } from "../controllers/aiController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();
router.use(protect);

const models = {
  milestones: Milestone,
  sprints: Sprint,
  risks: Risk,
  issues: Issue,
  dependencies: Dependency,
  defects: Defect,
  "status-reports": StatusReport
};

Object.entries(models).forEach(([path, Model]) => {
  const c = crudController(Model);
  router.route(`/${path}/:id`).get(c.get).put(c.update).delete(c.remove);
});

router.post("/status-reports/:id/analyze", analyzeStatusReport);
router.delete("/files/:id", asyncHandler(async (req, res) => {
  await UploadedFile.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
}));
router.get("/alerts", asyncHandler(async (req, res) => res.json(await Alert.find().sort("-createdAt").limit(50))));
router.put("/alerts/:id/read", asyncHandler(async (req, res) => res.json(await Alert.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true }))));
router.delete("/alerts/:id", asyncHandler(async (req, res) => {
  await Alert.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
}));

export default router;
