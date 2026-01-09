import { Request, Response, NextFunction } from "express";
import { HttpResCode, HttpResMsg } from "../constants/http-response.constants";
import { IJwtDecoded } from "./auth.middleware";
import { sendResponse } from "../utils/send-response.utils";

export const verifyAdminMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { role } = req.decoded as IJwtDecoded;
    if (role !== "admin") {
      sendResponse(res, HttpResCode.FORBIDDEN, HttpResMsg.FORBIDDEN);
    }
    next();
  } catch (error) {
    sendResponse(
      res,
      HttpResCode.INTERNAL_SERVER_ERROR,
      HttpResMsg.INTERNAL_SERVER_ERROR
    );
  }
};
