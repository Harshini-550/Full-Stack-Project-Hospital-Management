import express from "express";
import { getHospitalInfo, getPublicDoctors } from "../controllers/hospitalController.js";
import asyncHandler from "../middleware/asyncHandler.js";

const router = express.Router();

router.get("/hospital", asyncHandler(getHospitalInfo));
router.get("/doctors/public", asyncHandler(getPublicDoctors));

export default router;
