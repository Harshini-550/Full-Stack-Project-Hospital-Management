import express from "express";
import { getNotifications, markRead } from "../controllers/notificationController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", asyncHandler(getNotifications));
router.patch("/:id/read", asyncHandler(markRead));

export default router;
