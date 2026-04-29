import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { getAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/analytics", asyncHandler(getAnalytics));

export default router;
