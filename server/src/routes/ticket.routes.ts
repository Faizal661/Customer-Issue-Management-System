import express from "express";
import { ticketController } from "../controllers/ticket.controllers";
import { authenticateJWT } from "../middleware/auth.middleware";
import { verifyAdminMiddleware } from "../middleware/verify-admin.middleware";

const router = express.Router();

//admin only
router.get(
  "/all",
  authenticateJWT,
  verifyAdminMiddleware,
  ticketController.getAllTickets
);
router.get(
  "/analytics",
  authenticateJWT,
  verifyAdminMiddleware,
  ticketController.getAnalytics
);

router.post("/", authenticateJWT, ticketController.createTicket);
router.get("/my-tickets", authenticateJWT, ticketController.getMyTickets);
router.get("/:id", authenticateJWT, ticketController.getTicketById);
router.patch(
  "/:id/status",
  authenticateJWT,
  ticketController.updateTicketStatus
);

export default router;
