import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { bookAppointmentPublic, getAppointmentPublic, getPublicSlots } from "../controllers/appointmentController.js";
import { getDoctorsPublic } from "../controllers/doctorController.js";
import { getBillPublic, exportBillPdfPublic } from "../controllers/billController.js";

const router = express.Router();

router.get("/doctors", asyncHandler(getDoctorsPublic));
router.get("/slots", asyncHandler(getPublicSlots));
router.post("/appointments", asyncHandler(bookAppointmentPublic));
router.get("/appointments/:id", asyncHandler(getAppointmentPublic));
router.get("/bills/:id", asyncHandler(getBillPublic));
router.get("/bills/:id/pdf", asyncHandler(exportBillPdfPublic));

export default router;
