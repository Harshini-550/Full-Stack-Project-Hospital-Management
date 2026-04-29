import mongoose from "mongoose";

const chargeSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const billSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    charges: [chargeSchema],
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["unpaid", "paid", "void"], default: "unpaid" },
    paidAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("Bill", billSchema);
