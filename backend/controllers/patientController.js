import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";

export const createPatient = async (req, res) => {
  const patient = await Patient.create(req.body);
  res.status(201).json(patient);
};

export const getPatients = async (req, res) => {
  const { search } = req.query;
  const query = { active: { $ne: false } };
  if (search) {
    query.$or = [{ name: new RegExp(search, "i") }, { email: new RegExp(search, "i") }, { phone: new RegExp(search, "i") }];
  }
  const patients = await Patient.find(query).sort({ createdAt: -1 });
  res.json(patients);
};

export const getPatient = async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json(patient);
};

export const updatePatient = async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json(patient);
};

export const deletePatient = async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json({ message: "Patient removed" });
};

export const getMedicalHistory = async (req, res) => {
  const history = await Appointment.find({ patient: req.params.id })
    .populate({ path: "doctor", populate: { path: "user", select: "name" } })
    .sort({ date: -1 });
  res.json(history);
};
