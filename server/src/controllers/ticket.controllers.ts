import { Request, Response } from "express";
import { Ticket, User } from "../models/index";
import sequelize from "../config/db.config";
import { Op, fn, col, literal } from "sequelize";
import { sendResponse } from "../utils/send-response.utils";
import { HttpResCode } from "../constants/http-response.constants";
import { IJwtDecoded } from "../middleware/auth.middleware";

export const ticketController = {
  createTicket: async (req: Request, res: Response) => {
    try {
      const { title, description, category, priority } = req.body;

      const { id: userId } = req.decoded as IJwtDecoded;

      const newTicket = await Ticket.create({
        title,
        description,
        category,
        priority,
        userId,
        status: "open",
      });

      sendResponse(
        res,
        HttpResCode.CREATED,
        "Ticket created successfully",
        newTicket
      );
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Failed to create ticket"
      );
    }
  },
  getAllTickets: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const status = req.query.status as string;
      const priority = req.query.priority as string;

      const offset = (page - 1) * limit;

      let whereClause: any = {};
      if (status && status !== "all") whereClause.status = status;
      if (priority && priority !== "all") whereClause.priority = priority;

      const { count, rows } = await Ticket.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: "creator",
            attributes: ["name", "email"],
          },
        ],
        limit: limit,
        offset: offset,
        order: [["createdAt", "DESC"]],
      });

      sendResponse(res, HttpResCode.OK, "Tickets fetched successfully", {
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        tickets: rows,
      });
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Failed to fetch tickets"
      );
    }
  },
  getMyTickets: async (req: Request, res: Response) => {
    try {
      const { id: userId } = req.decoded as IJwtDecoded;

      const tickets = await Ticket.findAll({
        where: { userId },
        order: [["createdAt", "DESC"]],
      });

      res.json(tickets);
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Error retrieving your tickets"
      );
    }
  },
  getTicketById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { id: userId, role: userRole } = req.decoded as IJwtDecoded;

      const ticket = await Ticket.findByPk(id, {
        include: [
          { model: User, as: "creator", attributes: ["name", "email"] },
        ],
      });

      if (!ticket) {
        sendResponse(res, HttpResCode.NOT_FOUND, "Ticket not found", null);
        return;
      }

      if (userRole !== "admin" && ticket.userId !== userId) {
        sendResponse(res, HttpResCode.FORBIDDEN, "Access denied", null);
        return;
      }

      res.json(ticket);
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Server error fetching ticket"
      );
    }
  },
  updateTicketStatus: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const ticket = await Ticket.findByPk(id);
      if (!ticket) {
        sendResponse(res, HttpResCode.NOT_FOUND, "Ticket not found", null);
        return;
      }

      ticket.status = status;
      await ticket.save();

      sendResponse(res, HttpResCode.OK, "Status updated", ticket);
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Server error updating ticket"
      );
    }
  },
  getAnalytics: async (req: Request, res: Response) => {
    try {
      const { range } = req.query;
      let startDate = new Date();

      if (range === "week") startDate.setDate(startDate.getDate() - 7);
      else if (range === "month") startDate.setMonth(startDate.getMonth() - 1);
      else if (range === "year")
        startDate.setFullYear(startDate.getFullYear() - 1);
      else startDate = new Date(0);

      const statusCounts = await Ticket.findAll({
        attributes: ["status", [fn("COUNT", col("id")), "count"]],
        where: { createdAt: { [Op.gte]: startDate } },
        group: ["status"],
      });

      const volumeData = await Ticket.findAll({
        attributes: [
          [fn("DATE", col("createdAt")), "date"],
          [fn("COUNT", col("id")), "count"],
        ],
        where: { createdAt: { [Op.gte]: startDate } },
        group: [fn("DATE", col("createdAt"))],
        order: [[fn("DATE", col("createdAt")), "ASC"]],
      });

      sendResponse(res, HttpResCode.OK, "Analytics fetched successfully", {
        statusCounts,
        volumeData,
      });
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        "Server error fetching analytics"
      );
    }
  },
};
