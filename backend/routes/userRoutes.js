import express from "express";
import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import { protect, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();
router.use(protect);

router.get("/collaborators", authorize("admin", "pmo", "project_manager"), asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const filter = { role: { $in: ["project_manager", "team_member"] } };

  if (q) {
    const pattern = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: pattern, $options: "i" } },
      { email: { $regex: pattern, $options: "i" } }
    ];
  }

  const users = await User.find(filter)
    .select("name email role")
    .sort("name")
    .limit(limit);
  res.json(users);
}));

router.put("/collaborators/:id/role", authorize("admin", "pmo", "project_manager"), asyncHandler(async (req, res) => {
  const allowedRoles = ["project_manager", "team_member"];
  const { role, projectId } = req.body;

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Collaborators can only be set as project manager or team member" });
  }

  if (req.user.role === "project_manager") {
    const project = await Project.findOne({ _id: projectId, owner: req.user._id, teamMembers: req.params.id });
    if (!project) {
      return res.status(403).json({ message: "Only the project owner can manage roles for assigned team members" });
    }
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true }).select("name email role");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
}));

router.use(authorize("admin"));
router.get("/", asyncHandler(async (req, res) => res.json(await User.find().select("-password"))));
router.get("/:id", asyncHandler(async (req, res) => res.json(await User.findById(req.params.id).select("-password"))));
router.put("/:id", asyncHandler(async (req, res) => res.json(await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select("-password"))));
router.delete("/:id", asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
}));
router.put("/:id/role", asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select("-password");
  res.json(user);
}));
export default router;
