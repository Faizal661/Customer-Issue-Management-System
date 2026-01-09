import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.config";

class Message extends Model {
  public id!: number;
  public ticketId!: number;
  public senderId!: number;
  public messageText!: string;
}

Message.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    ticketId: { type: DataTypes.INTEGER, allowNull: false },
    senderId: { type: DataTypes.INTEGER, allowNull: false },
    messageText: { type: DataTypes.TEXT, allowNull: false },
  },
  { sequelize, modelName: "Message" }
);

export default Message;
