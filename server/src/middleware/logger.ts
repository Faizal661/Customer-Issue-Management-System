import { NextFunction, Request, Response } from "express";

export const logRequestBoundaries = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.log("request-body=>", req.body);
  console.log("request-params=>", req.params);
  console.log("request-query=>", req.query);
  console.log("---- ---- ---- ---- ----- ---- ---- ----");
  next();
};
