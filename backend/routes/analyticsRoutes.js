import express from "express";
import { getAnalytics } from "../controllers/analyticsController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin", "doctor", "patient"), asyncHandler(getAnalytics));

export default router;
