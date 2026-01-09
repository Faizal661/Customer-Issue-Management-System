import { createClient } from "redis";
import dotenv from "dotenv";
import { HttpResMsg } from "../constants/http-response.constants";
dotenv.config();

const { REDIS_USERNAME, REDIS_PASSWORD, REDIS_HOST, REDIS_PORT } = process.env;

export const redisClient = createClient({
  ...(REDIS_USERNAME ? { username: REDIS_USERNAME } : {}),
  ...(REDIS_PASSWORD ? { password: REDIS_PASSWORD } : {}),
  socket: {
    host: REDIS_HOST || "localhost",
    port: parseInt(REDIS_PORT || "6379"),
    reconnectStrategy: (retries) => {
      if (retries > 20) return new Error("Max retries");
      return Math.min(retries * 50, 2000);
    },
  },
});

redisClient.on("error", (err) =>
  console.log(HttpResMsg.REDIS_CLIENT_ERROR, err)
);
redisClient.on("connect", () => console.log(HttpResMsg.REDIS_CONNECTION));

export const connectRedis = async () => {
  try {
    await redisClient.connect();
  } catch (err) {
    console.error(HttpResMsg.REDIS_CLIENT_ERROR, err);
  }
};
