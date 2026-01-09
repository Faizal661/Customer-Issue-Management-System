import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.model";
import { redisClient } from "../config/redis.config";
import { generateTokens } from "../utils/jwt.utils";
import { HttpResCode, HttpResMsg } from "../constants/http-response.constants";
import { sendResponse } from "../utils/send-response.utils";
import { IJwtDecoded } from "../middleware/auth.middleware";

export const authController = {
  register: async (req: Request, res: Response) => {
    try {
      const { name, email, password, role } = req.body;

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        sendResponse(res, HttpResCode.CONFLICT, HttpResMsg.EMAIL_CONFLICT);
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || "user",
      });

      sendResponse(res, HttpResCode.CREATED, HttpResMsg.USER_CREATED, {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      });
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        HttpResMsg.INTERNAL_SERVER_ERROR
      );
    }
  },

  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        sendResponse(res, HttpResCode.NOT_FOUND, HttpResMsg.USER_NOT_FOUND);
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        sendResponse(
          res,
          HttpResCode.UNAUTHORIZED,
          HttpResMsg.INVALID_CREDENTIALS
        );
        return;
      }

      const { accessToken, refreshToken } = generateTokens(user);

      await redisClient.set(`refresh_token:${user.id}`, refreshToken, {
        EX: 7 * 24 * 60 * 60,
      });

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api/auth/refresh",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      sendResponse(res, HttpResCode.OK, "Login successful", {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } catch (error) {
      sendResponse(
        res,
        HttpResCode.INTERNAL_SERVER_ERROR,
        HttpResMsg.INTERNAL_SERVER_ERROR
      );
    }
  },
  logout: async (req: Request, res: Response) => {
    try {
      const token = req.cookies.accessToken;
      const { id: userId } = req.decoded as IJwtDecoded;

      if (token) {
        const decoded: any = jwt.decode(token);
        const timeLeft = decoded.exp - Math.floor(Date.now() / 1000);

        if (timeLeft > 0) {
          await redisClient.set(`blacklist:${decoded.jti}`, "true", {
            EX: timeLeft,
          });
        }
      }
      await redisClient.del(`refresh_token:${userId}`);

      res.clearCookie("accessToken");
      res.clearCookie("refreshToken", { path: "/api/auth/refresh" });

      sendResponse(res, HttpResCode.OK, "Logged out successfully");
    } catch (error) {
      sendResponse(res, HttpResCode.INTERNAL_SERVER_ERROR, "Logout failed");
    }
  },
  refresh: async (req: Request, res: Response) => {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) {
        sendResponse(res, HttpResCode.UNAUTHORIZED, "No refresh token");
        return;
      }

      const decoded: IJwtDecoded = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET!
      ) as IJwtDecoded;

      const storedToken = await redisClient.get(`refresh_token:${decoded.id}`);

      if (!storedToken || storedToken !== refreshToken) {
        sendResponse(res, HttpResCode.FORBIDDEN, "Invalid or expired session");
        return;
      }

      const { accessToken, refreshToken: newRefreshToken } =
        generateTokens(decoded);

      await redisClient.set(`refresh_token:${decoded.id}`, newRefreshToken, {
        EX: 7 * 24 * 60 * 60,
      });

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });
      res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api/auth/refresh",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      sendResponse(res, HttpResCode.OK, "Token refreshed");
    } catch (error) {
      sendResponse(res, HttpResCode.FORBIDDEN, "Session expired");
    }
  },
};
