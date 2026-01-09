import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import API from "../../api/axios";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";

const TicketDetails = ({ isAdmin }: { isAdmin: boolean }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [ticket, setTicket] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const loadTicketData = async () => {
      try {
        const [ticketRes, messagesRes] = await Promise.all([
          API.get(`/tickets/${id}`),
          API.get(`/messages/${id}`),
        ]);
        console.log("ticketRes", ticketRes.data);
        console.log("messagesRes", messagesRes.data);
        setTicket(ticketRes.data);
        setMessages(messagesRes.data);
        scrollToBottom();
      } catch (err) {
        toast.error("Unauthorized or Ticket not found");
        navigate(isAdmin ? "/admin" : "/dashboard");
      }
    };

    loadTicketData();

    if (!socket || !id) return;

    socket.emit("joinTicket", id);
    socket.on("receiveMessage", (newMessage: any) => {
      setMessages((prev) => {
        const exists = prev.find((m) => m.id === newMessage.id);
        return exists ? prev : [...prev, newMessage];
      });
    });

    socket.on("statusUpdated", (updatedStatus: string) => {
      setTicket((prevTicket: any) => ({
        ...prevTicket,
        status: updatedStatus,
      }));

      toast(`Ticket status updated to: ${updatedStatus}`, {
        icon: "🔔",
        duration: 4000,
      });
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("statusUpdated");
    };
  }, [id, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      const response = await API.post("/messages", {
        ticketId: id,
        text: message,
      });

      const savedMsg = response.data;
      socket.emit("sendMessage", {
        ticketId: id,
        message: savedMsg,
      });

      setMessages((prev) => [...prev, savedMsg]);
      setMessage("");
    } catch (err) {
      toast.error("Failed to send message");
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await API.patch(`/tickets/${id}/status`, { status: newStatus });
      setTicket({ ...ticket, status: newStatus });
      if (socket) {
        socket.emit("updateStatus", {
          ticketId: id,
          newStatus: newStatus,
        });
      }
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  if (!ticket)
    return <div className="p-10 text-center">Loading conversation...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex h-screen bg-gray-100">
        <div className="flex-1 flex flex-col">
          <header className="bg-white shadow-sm border-b sticky top-16 z-10">
            {/* Row 1: Title and Actions */}
            <div className="p-4 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                    {ticket.title}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      ticket.priority === "urgent"
                        ? "bg-red-100 text-red-600"
                        : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    {ticket.priority}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-blue-600 font-bold uppercase tracking-wide">
                    {ticket.category}
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="text-xs text-gray-400 font-medium">
                    #{ticket.id}
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate(-1)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                title="Close"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Row 2: Description Box */}
            <div className="px-4 pb-4">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Issue Description
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium italic">
                    Opened {new Date(ticket.createdAt).toLocaleDateString()} at{" "}
                    {new Date(ticket.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap italic">
                  "{ticket.description}"
                </p>
              </div>
            </div>
          </header>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="relative">
              <div
                className="absolute inset-0 flex items-center"
                aria-hidden="true"
              >
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-gray-100 px-3 text-xs text-gray-500 uppercase tracking-widest font-bold">
                  Conversation Thread
                </span>
              </div>
            </div>
            {messages.map((msg) => {
              // Logic to determine if "I" sent the message
              const isMe = isAdmin
                ? msg.senderRole === "admin"
                : msg.senderRole === "user";

              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-md p-3 rounded-2xl shadow-sm ${
                      isMe
                        ? "bg-blue-600 text-white rounded-tr-none"
                        : "bg-white text-gray-800 rounded-tl-none"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.messageText}</p>
                    <span className="text-[9px] block text-right mt-1 opacity-60">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 bg-white border-t flex gap-3 sticky bottom-0 z-10"
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 border border-gray-200 rounded-full px-6 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Write your reply..."
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition active:scale-95 shadow-lg shadow-blue-200"
            >
              Send
            </button>
          </form>
        </div>

        {/* Sidebar */}
        <div className="w-72 bg-white border-l p-6 hidden lg:block">
          <h3 className="font-bold mb-6 text-gray-400 text-[10px] uppercase tracking-widest">
            Properties
          </h3>
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase">
                Current Status
              </label>

              {/* CASE 1: Ticket is Closed (Locked for everyone) */}
              {ticket.status === "closed" ? (
                <div className="mt-2 flex items-center gap-2 text-gray-500 font-bold uppercase text-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Closed
                </div>
              ) : isAdmin ? (
                /* CASE 2: Admin View (Can change anything except closed) */
                <select
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full mt-2 border rounded-lg p-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="open">Open</option>
                  <option value="inprogress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              ) : (
                /* CASE 3: User View */
                <div className="mt-1">
                  <p className="font-bold text-blue-600 uppercase text-sm mb-2">
                    {ticket.status === "resolved"
                      ? "✅ Resolved"
                      : ticket.status}
                  </p>

                  {/* Show Reopen button ONLY if status is 'resolved' */}
                  {ticket.status === "resolved" && (
                    <button
                      onClick={() => handleStatusChange("reopened")}
                      className="w-full bg-orange-50 text-orange-600 border border-orange-200 py-2 rounded-lg text-xs font-black uppercase hover:bg-orange-100 transition-colors"
                    >
                      Not fixed? Reopen Ticket
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase">
                Priority
              </label>
              <p
                className={`mt-1 font-black uppercase text-sm ${
                  ticket.priority === "urgent"
                    ? "text-red-500"
                    : "text-gray-700"
                }`}
              >
                {ticket.priority}
              </p>
            </div>
            <div className="pt-6 border-t">
              <label className="text-[10px] font-bold text-gray-400 uppercase">
                Customer
              </label>
              <p className="text-sm font-semibold text-gray-800">
                {ticket.creator?.name}
              </p>
              <p className="text-xs text-gray-500">{ticket.creator?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;
