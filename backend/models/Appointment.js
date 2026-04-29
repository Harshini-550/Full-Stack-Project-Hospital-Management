import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, required: true },
    date: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "checked_in", "in_progress", "completed", "cancelled"],
      default: "pending",
      index: true
    },
    queueNumber: { type: Number, required: true },
    reason: String,
    diagnosis: String,
    prescription: String,
    notes: String
  },
  { timestamps: true }
);

appointmentSchema.index({ doctor: 1, slotId: 1, patient: 1, status: 1 });

export default mongoose.model("Appointment", appointmentSchema);
