import User from "./User.model";
import Ticket from "./Ticket.model";
import Message from "./Message.model";

User.hasMany(Ticket, {
  foreignKey: "userId",
  as: "tickets",
});
Ticket.belongsTo(User, {
  foreignKey: "userId",
  as: "creator",
});

Ticket.hasMany(Message, {
  foreignKey: "ticketId",
  as: "messages",
  onDelete: "CASCADE",
});
Message.belongsTo(Ticket, {
  foreignKey: "ticketId",
});

User.hasMany(Message, {
  foreignKey: "senderId",
  as: "sentMessages",
});
Message.belongsTo(User, {
  foreignKey: "senderId",
  as: "sender",
});

export { User, Ticket, Message };
