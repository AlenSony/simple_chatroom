import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import http from "http";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const PORT = process.env.PORT || 3001;

const app = express();
const server = http.createServer(app);

// Enable CORS
app.use(
  cors({
    origin: "http://localhost:5173", // Vite dev server
    methods: ["GET", "POST"],
  })
);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Store connected users
const connectedUsers = new Map();

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Handle user joining
  socket.on("joinChat", (username) => {
    connectedUsers.set(socket.id, username);
    socket.username = username;

    // Broadcast to all other users
    socket.broadcast.emit("userJoined", {
      username,
      timestamp: new Date().toLocaleTimeString(),
    });

    // Send current users list to the new user
    const users = Array.from(connectedUsers.values());
    socket.emit("userList", users);

    console.log(`${username} joined the chat`);
  });

  // Handle new messages
  socket.on("sendMessage", (messageData) => {
    const message = {
      id: Date.now(),
      text: messageData.text,
      sender: socket.username,
      timestamp: new Date().toLocaleTimeString(),
    };

    // Broadcast to all users (including sender)
    io.emit("newMessage", message);

    console.log(`Message from ${socket.username}: ${messageData.text}`);
  });

  // Handle user typing
  socket.on("typing", (isTyping) => {
    socket.broadcast.emit("userTyping", {
      username: socket.username,
      isTyping,
    });
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    const username = connectedUsers.get(socket.id);
    if (username) {
      connectedUsers.delete(socket.id);

      // Broadcast to all other users
      socket.broadcast.emit("userLeft", {
        username,
        timestamp: new Date().toLocaleTimeString(),
      });

      console.log(`${username} left the chat`);
    }
    console.log("User disconnected:", socket.id);
  });
});

// Serve static files (if needed)
app.use(express.static(path.join(__dirname, "public")));

// Add a root route
app.get("/", (req, res) => {
  res.json({
    message: "ChatRoom Socket.IO Server is running!",
    status: "connected",
    timestamp: new Date().toISOString(),
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
