import express, { Application } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import ticketRoutes from "./routes/ticket.routes";
import messageRoutes from "./routes/message.routes";
// import { logRequestBoundaries } from "./middleware/logger";

const app: Application = express();

// Middleware
app.use(cors({ origin: `${process.env.CLIENT_ORIGIN}`, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(logRequestBoundaries);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/messages", messageRoutes);

export default app;
