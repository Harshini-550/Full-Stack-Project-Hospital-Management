import Appointment from "../models/Appointment.js";
import Bill from "../models/Bill.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";

export const getAnalytics = async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [revenue, appointmentsPerDay, doctorWorkload, counts, totalPatients, totalDoctors, totalAppointments, recentAppointments, recentBills] = await Promise.all([
    Bill.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: "void" } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$total" } } },
      { $sort: { _id: 1 } }
    ]),
    Appointment.aggregate([
      { $match: { date: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Appointment.aggregate([
      { $match: { date: { $gte: since }, status: { $ne: "cancelled" } } },
      { $group: { _id: "$doctor", appointments: { $sum: 1 } } },
      { $lookup: { from: "doctors", localField: "_id", foreignField: "_id", as: "doctor" } },
      { $unwind: "$doctor" },
      { $lookup: { from: "users", localField: "doctor.user", foreignField: "_id", as: "user" } },
      { $unwind: "$user" },
      { $project: { name: "$user.name", appointments: 1 } },
      { $sort: { appointments: -1 } }
    ]),
    Appointment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Patient.countDocuments({ active: { $ne: false } }),
    Doctor.countDocuments({ active: true }),
    Appointment.countDocuments({}),
    Appointment.find({})
      .populate("patient", "name phone")
      .populate({ path: "doctor", populate: { path: "user", select: "name" } })
      .sort({ createdAt: -1 })
      .limit(5),
    Bill.find({ status: { $ne: "void" } }).populate("patient", "name").sort({ createdAt: -1 }).limit(5)
  ]);

  res.json({
    stats: { totalPatients, totalDoctors, totalAppointments },
    revenue,
    appointmentsPerDay,
    doctorWorkload,
    appointmentStatus: counts,
    recentAppointments,
    recentBills
  });
};
