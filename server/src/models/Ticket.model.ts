import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.config";

class Ticket extends Model {
  public id!: number;
  public title!: string;
  public description!: string;
  public status!: "open" | "inprogress" | "resolved" | "reopened" | "closed";
  public priority!: "low" | "medium" | "high" | "urgent";
  public category!:
    | "Technical Support"
    | "Billing & Payments"
    | "Account Management"
    | "Feature Requests"
    | "Others";
  public userId!: number;
}

Ticket.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM(
        "open",
        "inprogress",
        "resolved",
        "reopened",
        "closed"
      ),
      defaultValue: "open",
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high", "urgent"),
      defaultValue: "low",
    },
    category: {
      type: DataTypes.ENUM(
        "Technical Support",
        "Billing & Payments",
        "Account Management",
        "Feature Requests",
        "Others"
      ),
      allowNull: false,
    },
    userId: { type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, modelName: "Ticket" }
);

export default Ticket;
