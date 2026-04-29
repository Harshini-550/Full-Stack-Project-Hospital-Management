import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    dob: Date,
    gender: { type: String, enum: ["male", "female", "other", "prefer_not_to_say"], default: "prefer_not_to_say" },
    address: String,
    bloodGroup: String,
    allergies: [String],
    active: { type: Boolean, default: true },
    emergencyContact: {
      name: String,
      phone: String,
      relation: String
    }
  },
  { timestamps: true }
);

patientSchema.index({ name: "text", email: "text", phone: "text" });

export default mongoose.model("Patient", patientSchema);
