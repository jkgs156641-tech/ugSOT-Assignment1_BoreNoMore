/**
 * BoreNoMore Express Server
 * Serves the React app and handles any future backend logic.
 */
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createServer } from "http";
import { Server } from "socket.io";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  // Real-time Squad Logic
  io.on("connection", (socket) => {
    console.log("Tactical link established:", socket.id);

    socket.on("join-squad", (squadId) => {
      socket.join(squadId);
      console.log(`User ${socket.id} joined squad: ${squadId}`);
      // Notify others in squad
      socket.to(squadId).emit("squad-update", { type: "user-joined", userId: socket.id });
    });

    socket.on("leave-squad", (squadId) => {
      socket.leave(squadId);
      socket.to(squadId).emit("squad-update", { type: "user-left", userId: socket.id });
    });

    socket.on("sync-activity", ({ squadId, activity }) => {
      // Broadcast new activity to everyone in squad
      io.to(squadId).emit("activity-synced", { activity, sender: socket.id });
    });

    socket.on("chat-msg", ({ squadId, msg }) => {
      io.to(squadId).emit("squad-chat", msg);
    });

    socket.on("disconnect", () => {
      console.log("Tactical link severed");
    });
  });

  // Middleware for JSON parsing
  app.use(express.json());

  // API Route placeholder
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "BoreNoMore Server" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
