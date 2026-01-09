import http from "http";
import dotenv from "dotenv";
import app from "./app";
import { initSocket } from "./socket";
import sequelize, { connectDB } from "./config/db.config";
import { connectRedis } from "./config/redis.config";
import "./models/index";
import { HttpResMsg } from "./constants/http-response.constants";
dotenv.config();

const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

initSocket(server);

const startApp = async () => {
  try {
    await connectRedis();

    await connectDB();
    await sequelize.sync({ force: false });

    server.listen(PORT, () => {
      console.log(HttpResMsg.SERVER_CONNECTION, PORT);
    });
  } catch (error) {
    console.error(HttpResMsg.SERVER_CONNECTION_ERROR, error);
    process.exit(1);
  }
};

startApp();
