import express from "express";
import { changePassword, deleteMe, login, logout, me, refresh, register, updateMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", protect, logout);
router.get("/me", protect, me);
router.put("/me", protect, updateMe);
router.put("/me/password", protect, changePassword);
router.delete("/me", protect, deleteMe);
export default router;
