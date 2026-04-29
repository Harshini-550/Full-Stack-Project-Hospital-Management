import mongoose from "mongoose";

const hospitalInfoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    contact: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    mission: { type: String, default: "Deliver safe, accessible, patient-first healthcare with clinical excellence." },
    vision: { type: String, default: "Become the region's most trusted digital-first multispecialty hospital." },
    facilities: [{ type: String }]
  },
  { timestamps: true }
);

export default mongoose.model("HospitalInfo", hospitalInfoSchema);
