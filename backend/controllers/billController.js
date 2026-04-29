import mongoose from "mongoose";
import Bill from "../models/Bill.js";
import { sendNotification } from "../services/notificationService.js";
import { streamBillPdf } from "../services/pdfService.js";

const totalCharges = (charges = []) => charges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0);

const findBillByAppointmentOrId = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  let bill = await Bill.findOne({ appointment: id });
  if (!bill) bill = await Bill.findById(id);
  return bill;
};

export const createBill = async (req, res) => {
  const bill = await Bill.create({
    patient: req.body.patient,
    appointment: req.body.appointment,
    charges: req.body.charges || [],
    total: totalCharges(req.body.charges)
  });
  const populated = await bill.populate("patient");

  if (populated.patient.user) {
    await sendNotification({
      user: populated.patient.user,
      title: "Bill generated",
      message: `A bill of Rs. ${populated.total.toFixed(2)} has been generated`,
      type: "billing"
    });
  }

  res.status(201).json(populated);
};

export const getBills = async (req, res) => {
  const query = {};
  if (req.query.patient) query.patient = req.query.patient;
  if (req.query.appointment) query.appointment = req.query.appointment;

  const bills = await Bill.find(query)
    .populate("patient", "name phone")
    .populate({
      path: "appointment",
      populate: { path: "doctor", select: "specialization", populate: { path: "user", select: "name" } }
    })
    .sort({ createdAt: -1 });
  res.json(bills);
};

export const addCharge = async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  bill.charges.push(req.body);
  bill.total = totalCharges(bill.charges);
  await bill.save();
  res.json(await bill.populate("patient", "name phone"));
};

export const updateBillStatus = async (req, res) => {
  const update = { status: req.body.status };
  if (req.body.status === "paid") update.paidAt = new Date();
  const bill = await Bill.findByIdAndUpdate(req.params.id, update, { new: true }).populate("patient", "name phone");
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  res.json(bill);
};

export const exportBillPdf = async (req, res) => {
  const bill = await Bill.findById(req.params.id).populate("patient", "name phone");
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  streamBillPdf(bill, res);
};

export const getBillPublic = async (req, res) => {
  const bill = await findBillByAppointmentOrId(req.params.id);
  if (!bill) return res.status(404).json({ message: "Bill not found" });

  const populated = await bill
    .populate("patient", "name phone email")
    .populate({
      path: "appointment",
      populate: { path: "doctor", populate: { path: "user", select: "name" } }
    });

  res.json(populated);
};

export const exportBillPdfPublic = async (req, res) => {
  const bill = await findBillByAppointmentOrId(req.params.id);
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  streamBillPdf(bill, res);
};
