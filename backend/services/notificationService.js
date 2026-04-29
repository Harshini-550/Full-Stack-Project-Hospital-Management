import Notification from "../models/Notification.js";
import { emitToUser } from "./socketService.js";

export const sendNotification = async ({ user, title, message, type = "system" }) => {
  if (!user) return null;

  const notification = await Notification.create({ user, title, message, type });
  emitToUser(user.toString(), "notification:new", notification);
  return notification;
};
