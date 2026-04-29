import Appointment from "../models/Appointment.js";
import { emitQueueUpdate } from "./socketService.js";

const activeStatuses = ["pending", "checked_in", "in_progress"];

export const nextQueueNumber = async (doctorId, date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const last = await Appointment.findOne({
    doctor: doctorId,
    date: { $gte: start, $lt: end },
    status: { $ne: "cancelled" }
  }).sort({ queueNumber: -1 });

  return last ? last.queueNumber + 1 : 1;
};

export const getQueueForDoctor = async (doctorId, date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return Appointment.find({
    doctor: doctorId,
    date: { $gte: start, $lt: end },
    status: { $in: activeStatuses }
  })
    .populate("patient", "name phone")
    .sort({ queueNumber: 1 });
};

export const broadcastQueue = async (doctorId, date) => {
  const queue = await getQueueForDoctor(doctorId, date);
  emitQueueUpdate(doctorId.toString(), { queue });
};
