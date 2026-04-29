import mongoose from "mongoose";

const availabilitySlotSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    maxPatients: { type: Number, default: 1, min: 1 }
  },
  { _id: true }
);

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    specialization: { type: String, required: true, index: true },
    licenseNumber: { type: String, required: true, unique: true },
    consultationFee: { type: Number, default: 500, min: 0 },
    profileImage: { type: String, trim: true },
    availabilitySlots: [availabilitySlotSchema],
    experienceYears: { type: Number, default: 0, min: 0 },
    room: { type: String, trim: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

doctorSchema.index({ specialization: "text" });

export default mongoose.model("Doctor", doctorSchema);
