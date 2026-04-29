import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";

export const createDoctor = async (req, res) => {
  const { name, email, password, phone, specialization, licenseNumber, consultationFee, experienceYears, room, profileImage, availabilitySlots = [] } = req.body;

  const user = await User.create({ name, email, password: password || "doctor123", phone, role: "doctor" });
  const doctor = await Doctor.create({
    user: user._id,
    specialization,
    licenseNumber,
    consultationFee,
    profileImage,
    experienceYears,
    room,
    availabilitySlots
  });

  res.status(201).json(await doctor.populate("user", "name email phone role"));
};

export const getDoctors = async (req, res) => {
  const { search, specialization } = req.query;
  const query = { active: true };
  if (specialization) query.specialization = new RegExp(specialization, "i");
  if (search) query.$or = [{ specialization: new RegExp(search, "i") }, { licenseNumber: new RegExp(search, "i") }];

  const doctors = await Doctor.find(query).populate("user", "name email phone role").sort({ createdAt: -1 });
  res.json(doctors);
};

export const getDoctorsPublic = async (req, res) => {
  const doctors = await Doctor.find({ active: true }).populate("user", "name").sort({ createdAt: -1 });
  res.json(doctors);
};

export const getDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate("user", "name email phone role");
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json(doctor);
};

export const getDoctorPublic = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate("user", "name");
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json(doctor);
};

export const updateAvailability = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });

  doctor.availabilitySlots = req.body.availabilitySlots || [];
  await doctor.save();
  res.json(await doctor.populate("user", "name email phone role"));
};

export const deleteDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  doctor.active = false;
  await doctor.save();
  await User.findByIdAndUpdate(doctor.user, { active: false });
  res.json({ message: "Doctor removed" });
};

export const getDoctorAppointments = async (req, res) => {
  const appointments = await Appointment.find({ doctor: req.params.id })
    .populate("patient", "name phone")
    .populate({ path: "doctor", populate: { path: "user", select: "name" } })
    .sort({ date: 1, queueNumber: 1 });
  res.json(appointments);
};
