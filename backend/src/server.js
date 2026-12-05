require("dotenv").config();
const http = require("node:http");
const { Server } = require("socket.io");
const app = require("./app");
const { connectDatabase } = require("./config/database");
const { configureSockets } = require("./sockets");

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: (process.env.FRONTEND_URL || "http://localhost:3000").split(",").map((origin) => origin.trim()),
    credentials: true,
  },
});

app.set("io", io);
configureSockets(io);

const port = Number(process.env.PORT) || 5000;
server.listen(port, () => {
  console.info(`API server listening on port ${port}.`);
  void connectDatabase();
});

function shutdown(signal) {
  console.info(`${signal} received; closing server.`);
  io.close(() => {
    void require("mongoose").disconnect().finally(() => process.exit(0));
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
