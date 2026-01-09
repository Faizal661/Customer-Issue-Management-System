import { Server } from "socket.io";
import { Server as HttpServer } from "http";

export const initSocket = (server: HttpServer) => {
  const io = new Server(server, {
    cors: {
      origin: `${process.env.CLIENT_ORIGIN}`,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("joinTicket", (ticketId) => {
      socket.join(ticketId);
    });

    socket.on("sendMessage", (data) => {
      const { ticketId, message } = data;
      socket.to(ticketId).emit("receiveMessage", message);
    });

    socket.on("updateStatus", (data) => {
      const { ticketId, newStatus } = data;
      socket.to(ticketId).emit("statusUpdated", newStatus);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });

  return io;
};
