let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;

  io.on("connection", (socket) => {
    socket.on("join", ({ userId, role }) => {
      if (userId) socket.join(`user:${userId}`);
      if (role) socket.join(`role:${role}`);
    });
  });
};

export const getIO = () => ioInstance;

export const emitToUser = (userId, event, payload) => {
  if (ioInstance && userId) ioInstance.to(`user:${userId}`).emit(event, payload);
};

export const emitQueueUpdate = (doctorId, payload) => {
  if (ioInstance) ioInstance.emit("queue:update", { doctorId, ...payload });
};
