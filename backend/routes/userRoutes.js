import express from "express";
import { User } from "../models/User.js";
import { protect, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();
router.use(protect, authorize("admin"));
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
