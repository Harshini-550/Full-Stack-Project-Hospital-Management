import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export const useRealtime = (user) => {
  const [notifications, setNotifications] = useState([]);
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    if (!user) return undefined;
    const socket = io(import.meta.env.VITE_SOCKET_URL || window.location.origin, { transports: ["websocket"] });
    socket.emit("join", { userId: user.id, role: user.role });
    socket.on("notification:new", (notification) => setNotifications((items) => [notification, ...items]));
    socket.on("queue:update", (payload) => setQueue(payload.queue || []));
    return () => socket.disconnect();
  }, [user]);

  return { notifications, queue };
};
