import express from "express";
import { protect } from "../middleware/auth.js";
import { dashboard, portfolioHealth } from "../controllers/dashboardController.js";

const router = express.Router();
router.use(protect);
router.get("/admin", dashboard);
router.get("/pmo", dashboard);
router.get("/project-manager", dashboard);
router.get("/executive", dashboard);
router.get("/portfolio-health", portfolioHealth);
export default router;
