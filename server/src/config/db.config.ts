import { Sequelize } from "sequelize";
import dotenv from "dotenv";
import { HttpResMsg } from "../constants/http-response.constants";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASSWORD as string,
  {
    host: process.env.DB_HOST as string,
    dialect: "mysql",
    logging: false,
  }
);

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(HttpResMsg.DATABASE_CONNECTION);
  } catch (error) {
    console.error(HttpResMsg.DATABASE_CONNECTION_ERROR, error);
    process.exit(1);
  }
};

export default sequelize;
