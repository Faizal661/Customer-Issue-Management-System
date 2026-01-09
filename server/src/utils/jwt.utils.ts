import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

export const generateTokens = (user: any) => {
  const jti = uuidv4();

  const accessToken = jwt.sign(
    { id: user.id, role: user.role, jti },
    process.env.ACCESS_TOKEN_SECRET!,
    { expiresIn: "15m" }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.REFRESH_TOKEN_SECRET!,
    { expiresIn: "7d" }
  );

  return { accessToken, refreshToken };
};
