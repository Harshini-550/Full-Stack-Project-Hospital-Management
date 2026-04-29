import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Appointment from "../models/Appointment.js";
import Bill from "../models/Bill.js";
import Doctor from "../models/Doctor.js";
import HospitalInfo from "../models/HospitalInfo.js";
import Notification from "../models/Notification.js";
import Patient from "../models/Patient.js";
import User from "../models/User.js";

dotenv.config();

const futureDate = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(10, 0, 0, 0);
  return date;
};

const run = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Doctor.deleteMany({}),
    HospitalInfo.deleteMany({}),
    Patient.deleteMany({}),
    Appointment.deleteMany({}),
    Bill.deleteMany({}),
    Notification.deleteMany({})
  ]);

  const admin = await User.create({ name: "Admin User", email: "admin@hms.com", password: "password123", role: "admin", phone: "9000000001" });
  const cardiologistUser = await User.create({ name: "Asha Rao", email: "asha.rao@hms.com", password: "password123", role: "doctor", phone: "9000000002" });
  const orthoUser = await User.create({ name: "Vikram Mehta", email: "vikram.mehta@hms.com", password: "password123", role: "doctor", phone: "9000000003" });
  const patientUser = await User.create({ name: "Riya Sharma", email: "riya@demo.com", password: "password123", role: "patient", phone: "9000000004" });

  await HospitalInfo.create({
    name: "Advanced Care Hospital",
    address: "Health Avenue, Hyderabad, Telangana",
    contact: "+91 90000 00000",
    email: "care@advancedhospital.com",
    description:
      "Advanced Care Hospital is a modern multispecialty hospital combining compassionate clinical care with digital appointment booking, real-time queue tracking, billing, and patient history management.",
    mission: "Deliver safe, accessible, patient-first healthcare with clinical excellence.",
    vision: "Become the region's most trusted digital-first multispecialty hospital.",
    facilities: ["24/7 Emergency", "ICU", "Diagnostic Lab", "Digital Pharmacy", "Operation Theatres", "Teleconsultation"]
  });

  const doctor1 = await Doctor.create({
    user: cardiologistUser._id,
    specialization: "Cardiology",
    licenseNumber: "MED-CARD-1001",
    consultationFee: 900,
    profileImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    experienceYears: 12,
    room: "A-203",
    availabilitySlots: [
      { date: futureDate(1), startTime: "10:00", endTime: "10:30", maxPatients: 2 },
      { date: futureDate(1), startTime: "10:30", endTime: "11:00", maxPatients: 2 },
      { date: futureDate(2), startTime: "12:00", endTime: "12:30", maxPatients: 1 }
    ]
  });

  const doctor2 = await Doctor.create({
    user: orthoUser._id,
    specialization: "Orthopedics",
    licenseNumber: "MED-ORTH-1002",
    consultationFee: 700,
    profileImage: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
    experienceYears: 9,
    room: "B-110",
    availabilitySlots: [
      { date: futureDate(1), startTime: "09:00", endTime: "09:30", maxPatients: 3 },
      { date: futureDate(3), startTime: "14:00", endTime: "14:30", maxPatients: 2 }
    ]
  });

  const patient = await Patient.create({
    user: patientUser._id,
    name: "Riya Sharma",
    email: "riya@demo.com",
    phone: "9000000004",
    gender: "female",
    bloodGroup: "B+",
    allergies: ["Penicillin"],
    emergencyContact: { name: "Neha Sharma", phone: "9000000005", relation: "Sister" }
  });

  const slot = doctor1.availabilitySlots[0];
  const appointment = await Appointment.create({
    doctor: doctor1._id,
    patient: patient._id,
    slotId: slot._id,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    queueNumber: 1,
    reason: "Routine cardiac checkup"
  });

  await Bill.create({
    patient: patient._id,
    appointment: appointment._id,
    charges: [
      { description: "Consultation", amount: 900 },
      { description: "ECG", amount: 500 }
    ],
    total: 1400,
    status: "unpaid"
  });

  await Notification.create({
    user: admin._id,
    title: "Seed complete",
    message: "Sample hospital data is ready",
    type: "system"
  });

  console.log("Sample data seeded");
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
