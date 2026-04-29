import express from "express";
import { bookAppointment, bookAppointmentPublic, getAppointments, getRecommendations, updateAppointmentStatus } from "../controllers/appointmentController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/public", asyncHandler(bookAppointmentPublic));
router.use(protect);
router.get("/", asyncHandler(getAppointments));
router.post("/", authorize("admin", "patient"), asyncHandler(bookAppointment));
router.get("/recommendations", asyncHandler(getRecommendations));
router.patch("/:id/status", authorize("admin", "doctor"), asyncHandler(updateAppointmentStatus));

export default router;
