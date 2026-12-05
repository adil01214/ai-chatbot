const cookie = require("cookie");
const jwt = require("jsonwebtoken");

function configureSockets(io) {
  io.use((socket, next) => {
    const token = cookie.parse(socket.handshake.headers.cookie || "").token;
    if (!token || !process.env.JWT_SECRET) return next(new Error("Authentication required."));
    try {
      const { sub } = jwt.verify(token, process.env.JWT_SECRET);
      if (!sub) return next(new Error("Authentication required."));
      socket.data.userId = sub;
      return next();
    } catch {
      return next(new Error("Your session has expired. Please sign in again."));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.data.userId}`);
  });
}

module.exports = { configureSockets };
