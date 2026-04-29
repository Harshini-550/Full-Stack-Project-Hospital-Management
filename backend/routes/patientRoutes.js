import express from "express";
import { createPatient, deletePatient, getMedicalHistory, getPatient, getPatients, updatePatient } from "../controllers/patientController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.route("/").get(authorize("admin", "doctor"), asyncHandler(getPatients)).post(authorize("admin"), asyncHandler(createPatient));
router.route("/:id").get(authorize("admin", "doctor", "patient"), asyncHandler(getPatient)).put(authorize("admin", "doctor"), asyncHandler(updatePatient)).delete(authorize("admin"), asyncHandler(deletePatient));
router.get("/:id/history", authorize("admin", "doctor", "patient"), asyncHandler(getMedicalHistory));

export default router;
