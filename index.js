import express from "express";
import http from "http";
import path from "path";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const users = {};

app.use(express.static(path.resolve("./public")))

io.on("connection", (socket) => {
  users[socket.id] = socket.id;
  io.emit("users", users);

  socket.on("chat-message", ({ message, socketId }) => {
    // io.emit("message", message);
    io.broadcast.emit("message", { message, socketId });
  });

  socket.on("private-message", ({ message, to, from }) => {
    io.to(to).emit("message", { message, socketId: from });
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("users", users);
  });
});

// server
app.get("/", (req, res) => {
  res.sendFile("/public/index.html");
});

server.listen(5000, () => {
  console.log("Server is running on post: 5000")
});