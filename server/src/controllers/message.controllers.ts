import { Request, Response } from "express";
import User from "../models/User.model";
import Ticket from "../models/Ticket.model";
import { Message } from "../models";
import { sendResponse } from "../utils/send-response.utils";
import { HttpResCode } from "../constants/http-response.constants";
import { IJwtDecoded } from "../middleware/auth.middleware";

export const messageController = {
  getMessagesByTicket: async (req: Request, res: Response) => {
    try {
      const { ticketId } = req.params;
      const messages = await Message.findAll({
        where: { ticketId },
        include: [{ model: User, as: "sender", attributes: ["name", "role"] }],
        order: [["createdAt", "ASC"]],
      });
      const formatted = messages.map((m: any) => ({
        ...m.toJSON(),
        senderRole: m.sender.role,
      }));
      res.json(formatted);
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Failed to fetch messages"
      );
    }
  },
  createMessage: async (req: Request, res: Response) => {
    try {
      const { ticketId, text } = req.body;
      const { id: senderId } = req.decoded as IJwtDecoded;

      const newMessage = await Message.create({
        ticketId,
        senderId,
        messageText: text,
      });

      const savedMsg = await Message.findByPk(newMessage.id, {
        include: [{ model: User, as: "sender", attributes: ["role"] }],
      });

      res.status(201).json({
        ...savedMsg?.toJSON(),
        senderRole: (savedMsg as any).sender.role,
      });
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Failed to create message"
      );
    }
  },
};
