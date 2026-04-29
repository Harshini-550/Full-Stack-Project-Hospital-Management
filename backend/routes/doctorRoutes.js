import express from "express";
import {
  createDoctor,
  deleteDoctor,
  getDoctor,
  getDoctorAppointments,
  getDoctors,
  getDoctorsPublic,
  getDoctorPublic,
  updateAvailability
} from "../controllers/doctorController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/public", asyncHandler(getDoctorsPublic));
router.get("/:id/public", asyncHandler(getDoctorPublic));
router.use(protect);
router.route("/").get(asyncHandler(getDoctors)).post(authorize("admin"), asyncHandler(createDoctor));
router.route("/:id").get(asyncHandler(getDoctor)).delete(authorize("admin"), asyncHandler(deleteDoctor));
router.put("/:id/availability", authorize("admin", "doctor"), asyncHandler(updateAvailability));
router.get("/:id/appointments", authorize("admin", "doctor"), asyncHandler(getDoctorAppointments));

export default router;
