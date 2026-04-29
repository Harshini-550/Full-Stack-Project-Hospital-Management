import Doctor from "../models/Doctor.js";
import HospitalInfo from "../models/HospitalInfo.js";

const defaultHospital = {
  name: "Advanced Care Hospital",
  address: "Health Avenue, Hyderabad, Telangana",
  contact: "+91 90000 00000",
  email: "care@advancedhospital.com",
  description:
    "Advanced Care Hospital is a modern multispecialty healthcare center offering compassionate care, digital appointment workflows, real-time queues, billing, and medical history management.",
  mission: "Deliver safe, accessible, patient-first healthcare with clinical excellence.",
  vision: "Become the region's most trusted digital-first multispecialty hospital.",
  facilities: ["24/7 Emergency", "Digital Pharmacy", "ICU", "Diagnostic Lab", "Operation Theatres", "Teleconsultation"]
};

export const getHospitalInfo = async (req, res) => {
  let info = await HospitalInfo.findOne().sort({ createdAt: -1 });
  if (!info) info = await HospitalInfo.create(defaultHospital);
  res.json(info);
};

export const getPublicDoctors = async (req, res) => {
  const doctors = await Doctor.find({ active: true })
    .populate("user", "name email phone")
    .select("specialization experienceYears availabilitySlots consultationFee room profileImage")
    .sort({ specialization: 1 });

  res.json(doctors);
};
