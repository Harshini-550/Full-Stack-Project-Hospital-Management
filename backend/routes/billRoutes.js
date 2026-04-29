import express from "express";
import { addCharge, createBill, exportBillPdf, getBills, updateBillStatus } from "../controllers/billController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.route("/").get(authorize("admin", "doctor"), asyncHandler(getBills)).post(authorize("admin"), asyncHandler(createBill));
router.post("/:id/charges", authorize("admin"), asyncHandler(addCharge));
router.patch("/:id/status", authorize("admin"), asyncHandler(updateBillStatus));
router.get("/:id/pdf", authorize("admin", "patient"), asyncHandler(exportBillPdf));

export default router;
