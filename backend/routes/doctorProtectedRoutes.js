import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { getTodayAppointments, completeAppointment, addPrescription } from "../controllers/appointmentController.js";

const router = express.Router();

router.use(protect, authorize("doctor"));

router.get("/appointments/today", asyncHandler(getTodayAppointments));
router.put("/appointments/:id/complete", asyncHandler(completeAppointment));
router.post("/appointments/:id/prescription", asyncHandler(addPrescription));

export default router;
