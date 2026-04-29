import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

export const recommendSlots = async ({ specialization, date }) => {
  const day = date ? new Date(date) : new Date();
  day.setHours(0, 0, 0, 0);
  const next30Days = new Date(day);
  next30Days.setDate(next30Days.getDate() + 30);

  const doctorQuery = { active: true };
  if (specialization) doctorQuery.specialization = new RegExp(specialization, "i");

  const doctors = await Doctor.find(doctorQuery).populate("user", "name email");
  const recommendations = [];

  for (const doctor of doctors) {
    for (const slot of doctor.availabilitySlots) {
      const slotDay = new Date(slot.date);
      if (slotDay < day || slotDay > next30Days) continue;

      const booked = await Appointment.countDocuments({
        doctor: doctor._id,
        slotId: slot._id,
        status: { $ne: "cancelled" }
      });

      if (booked < slot.maxPatients) {
        recommendations.push({
          doctor,
          slot,
          booked,
          remaining: slot.maxPatients - booked,
          score: booked / slot.maxPatients
        });
      }
    }
  }

  return recommendations
    .sort((a, b) => a.score - b.score || new Date(a.slot.date) - new Date(b.slot.date))
    .slice(0, 10);
};
