import express from "express";
import { messageController } from "../controllers/message.controllers";
import { authenticateJWT } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/", authenticateJWT, messageController.createMessage);
router.get(
  "/:ticketId",
  authenticateJWT,
  messageController.getMessagesByTicket
);

export default router;
