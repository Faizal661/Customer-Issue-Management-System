import { redisClient } from "../config/redis.config";
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { HttpResCode, HttpResMsg } from "../constants/http-response.constants";
import { sendResponse } from "../utils/send-response.utils";

export interface IJwtDecoded extends JwtPayload {
  id: number;
  role: "user" | "admin";
  jti: string;
  iat: number;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      decoded?: IJwtDecoded;
    }
  }
}

export const authenticateJWT = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies.accessToken;

  if (!token) {
    sendResponse(res, HttpResCode.UNAUTHORIZED, HttpResMsg.NO_ACCESS_TOKEN);
    return;
  }

  try {
    const decoded: IJwtDecoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET!
    ) as IJwtDecoded;

    const isBlacklisted = await redisClient.get(`blacklist:${decoded.jti}`);
    if (isBlacklisted) {
      sendResponse(
        res,
        HttpResCode.UNAUTHORIZED,
        HttpResMsg.INVALID_ACCESS_TOKEN
      );
      return;
    }

    req.decoded = decoded;
    next();
  } catch (error) {
    sendResponse(
      res,
      HttpResCode.UNAUTHORIZED,
      HttpResMsg.INVALID_ACCESS_TOKEN
    );
  }
};
