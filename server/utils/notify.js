const notify = (req, userId, event, data) => {
  const io          = req.app.get("io");
  const userSockets = req.app.get("userSockets");
  const socketId    = userSockets[userId?.toString()];
  if (io && socketId) {
    io.to(socketId).emit(event, data);
  }
};

module.exports = { notify };
