import { Response } from "express";

export function sendResponse<T>(
  res: Response,
  status: number,
  message: string,
  data?: T
): Response {
  return res.status(status).json(data ? { message, ...data } : { message });
}
