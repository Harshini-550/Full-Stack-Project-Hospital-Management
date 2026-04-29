import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Bill from "../models/Bill.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { sendNotification } from "../services/notificationService.js";
import { broadcastQueue, nextQueueNumber } from "../services/queueService.js";
import { recommendSlots } from "../services/recommendationService.js";

const createBillForAppointment = async (appointment) => {
  if (!appointment) return null;
  const existingBill = await Bill.findOne({ appointment: appointment._id });
  if (existingBill) return existingBill;

  const doctor = await Doctor.findById(appointment.doctor);
  const fee = Number(doctor?.consultationFee || 0);

  const bill = await Bill.create({
    patient: appointment.patient._id || appointment.patient,
    appointment: appointment._id,
    charges: [{ description: "Consultation fee", amount: fee }],
    total: fee
  });

  if (appointment.patient?.user) {
    await sendNotification({
      user: appointment.patient.user,
      title: "Bill generated",
      message: `A bill of Rs. ${bill.total.toFixed(2)} is now available for your appointment.`,
      type: "billing"
    });
  }

  return bill;
};

export const bookAppointment = async (req, res) => {
  const { doctorId, patientId, slotId, reason } = req.body;
  const doctor = await Doctor.findById(doctorId).populate("user", "name");
  const patient = await Patient.findById(patientId);
  if (!doctor || !patient) return res.status(404).json({ message: "Doctor or patient not found" });

  const slot = doctor.availabilitySlots.id(slotId);
  if (!slot) return res.status(404).json({ message: "Availability slot not found" });

  const booked = await Appointment.countDocuments({ doctor: doctorId, slotId, status: { $ne: "cancelled" } });
  if (booked >= slot.maxPatients) return res.status(409).json({ message: "This slot is fully booked" });

  const duplicate = await Appointment.findOne({ doctor: doctorId, patient: patientId, slotId, status: { $ne: "cancelled" } });
  if (duplicate) return res.status(409).json({ message: "Patient already booked this slot" });

  const queueNumber = await nextQueueNumber(doctorId, slot.date);
  const appointment = await Appointment.create({
    doctor: doctorId,
    patient: patientId,
    slotId,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    queueNumber,
    reason
  });

  if (patient.user) {
    await sendNotification({
      user: patient.user,
      title: "Appointment booked",
      message: `Your appointment with Dr. ${doctor.user.name} is booked. Queue number: ${queueNumber}`,
      type: "booking"
    });
  }
  await sendNotification({
    user: doctor.user._id,
    title: "New appointment",
    message: `${patient.name} booked an appointment. Queue number: ${queueNumber}`,
    type: "booking"
  });

  await broadcastQueue(doctorId, slot.date);
  res.status(201).json(await appointment.populate(["patient", { path: "doctor", populate: { path: "user", select: "name" } }]));
};

export const bookAppointmentPublic = async (req, res) => {
  const { doctorId, slotId, reason, patientName, patientPhone, patientEmail } = req.body;
  if (!patientName || !patientPhone) return res.status(400).json({ message: "Patient name and phone are required" });

  const doctor = await Doctor.findById(doctorId).populate("user", "name");
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });

  const slot = doctor.availabilitySlots.id(slotId);
  if (!slot) return res.status(404).json({ message: "Availability slot not found" });

  let patient = await Patient.findOne({ phone: patientPhone });
  if (!patient) {
    patient = await Patient.create({
      name: patientName,
      phone: patientPhone,
      email: patientEmail
    });
  }

  const booked = await Appointment.countDocuments({ doctor: doctorId, slotId, status: { $ne: "cancelled" } });
  if (booked >= slot.maxPatients) return res.status(409).json({ message: "This slot is fully booked" });

  const duplicate = await Appointment.findOne({ doctor: doctorId, patient: patient._id, slotId, status: { $ne: "cancelled" } });
  if (duplicate) return res.status(409).json({ message: "Patient already booked this slot" });

  const queueNumber = await nextQueueNumber(doctorId, slot.date);
  const appointment = await Appointment.create({
    doctor: doctorId,
    patient: patient._id,
    slotId,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    queueNumber,
    reason
  });

  await sendNotification({
    user: doctor.user._id,
    title: "New appointment",
    message: `${patient.name} booked an appointment. Queue number: ${queueNumber}`,
    type: "booking"
  });

  await broadcastQueue(doctorId, slot.date);
  res.status(201).json(await appointment.populate(["patient", { path: "doctor", populate: { path: "user", select: "name" } }]));
};

export const getAppointmentPublic = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate("patient", "name phone email")
    .populate({ path: "doctor", populate: { path: "user", select: "name" } });

  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  const bill = await Bill.findOne({ appointment: appointment._id }).populate("patient", "name phone email");
  res.json({ appointment, bill });
};

export const getPublicSlots = async (req, res) => {
  const doctorId = req.query.doctorId;
  const findQuery = { active: true };
  const doctors = doctorId ? await Doctor.find(findQuery).where("_id").equals(doctorId).populate("user", "name") : await Doctor.find(findQuery).populate("user", "name");

  const slots = [];
  for (const doctor of doctors) {
    if (!doctor) continue;
    for (const slot of doctor.availabilitySlots || []) {
      const booked = await Appointment.countDocuments({ doctor: doctor._id, slotId: slot._id, status: { $ne: "cancelled" } });
      slots.push({
        doctor: {
          _id: doctor._id,
          name: doctor.user?.name,
          specialization: doctor.specialization,
          consultationFee: doctor.consultationFee
        },
        slot,
        remaining: Math.max(0, (slot.maxPatients || 1) - booked)
      });
    }
  }

  res.json(slots);
};

export const getAppointments = async (req, res) => {
  const { status, doctor, patient, date } = req.query;
  const query = {};
  if (status) query.status = status;
  if (doctor) query.doctor = doctor;
  if (patient) query.patient = patient;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    query.date = { $gte: start, $lt: end };
  }

  const appointments = await Appointment.find(query)
    .populate("patient", "name phone")
    .populate({ path: "doctor", select: "specialization consultationFee", populate: { path: "user", select: "name email" } })
    .sort({ date: -1, queueNumber: 1 });
  res.json(appointments);
};

export const getTodayAppointments = async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const appointments = await Appointment.find({ doctor: doctor._id, date: { $gte: start, $lt: end }, status: { $ne: "cancelled" } })
    .populate("patient", "name phone")
    .populate({ path: "doctor", populate: { path: "user", select: "name" } })
    .sort({ queueNumber: 1 });

  res.json(appointments);
};

export const completeAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate("patient")
    .populate({ path: "doctor", populate: { path: "user", select: "name consultationFee" } });

  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  appointment.status = "completed";
  await appointment.save();
  await createBillForAppointment(appointment);

  if (appointment.patient.user) {
    await sendNotification({
      user: appointment.patient.user,
      title: "Appointment completed",
      message: `Your appointment with Dr. ${appointment.doctor.user.name} is complete. A bill has been generated.`,
      type: "billing"
    });
  }

  await broadcastQueue(appointment.doctor._id, appointment.date);
  res.json(appointment);
};

export const addPrescription = async (req, res) => {
  const { diagnosis, prescription, notes } = req.body;
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { diagnosis, prescription, notes, status: "in_progress" },
    { new: true, runValidators: true }
  )
    .populate("patient")
    .populate({ path: "doctor", populate: { path: "user", select: "name" } });

  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  if (appointment.patient.user) {
    await sendNotification({
      user: appointment.patient.user,
      title: "Prescription updated",
      message: `Your doctor has added new diagnosis and prescription details for your appointment.`,
      type: "prescription"
    });
  }

  res.json(appointment);
};

export const updateAppointmentStatus = async (req, res) => {
  const { status, diagnosis, prescription, notes } = req.body;
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status, diagnosis, prescription, notes },
    { new: true, runValidators: true }
  )
    .populate("patient")
    .populate({ path: "doctor", populate: { path: "user", select: "name" } });

  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  if (status === "completed") {
    await createBillForAppointment(appointment);
  }

  if (appointment.patient.user) {
    await sendNotification({
      user: appointment.patient.user,
      title: "Appointment updated",
      message: `Your appointment status is now ${appointment.status}`,
      type: "status"
    });
  }

  await broadcastQueue(appointment.doctor._id, appointment.date);
  res.json(appointment);
};

export const getRecommendations = async (req, res) => {
  res.json(await recommendSlots(req.query));
};
