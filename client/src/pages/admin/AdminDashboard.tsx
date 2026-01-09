import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";

const AdminDashboard = () => {
  const navigate = useNavigate();

  // Data States
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Filter States
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Fetch data from backend whenever filters or page change
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await API.get("/tickets/all", {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          status: statusFilter,
          priority: priorityFilter,
        },
      });

      // Backend should return { tickets, totalPages, totalItems, currentPage }
      setTickets(response.data.tickets);
      setTotalPages(response.data.totalPages);
      setTotalItems(response.data.totalItems);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to fetch tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [currentPage, itemsPerPage, statusFilter, priorityFilter]);

  // Reset to page 1 when filters change
  const handleFilterChange = (setter: any, value: string) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6 bg-gray-50 min-h-screen">
        {/* Top Navigation Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/admin")}
              className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-100 transition shadow-sm"
            >
              ← Back to Analytics
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              Ticket Management
            </h1>
          </div>

          <div className="text-sm text-gray-500 bg-white px-4 py-2 rounded-full shadow-sm border">
            Total Records:{" "}
            <span className="font-bold text-blue-600">{totalItems}</span>
          </div>
        </div>

        {/* Filter & Page Size Bar */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-wrap items-center gap-6">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase">
              Items Per Page
            </label>
            <select
              value={itemsPerPage}
              onChange={(e) =>
                handleFilterChange(setItemsPerPage, e.target.value)
              }
              className="border-gray-200 border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {[5, 10, 20, 40].map((v) => (
                <option key={v} value={v}>
                  {v} items
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase">
              Filter Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) =>
                handleFilterChange(setStatusFilter, e.target.value)
              }
              className="border-gray-200 border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="inprogress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="reopened">Re-Opened</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase">
              Filter Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) =>
                handleFilterChange(setPriorityFilter, e.target.value)
              }
              className="border-gray-200 border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Issue Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">
                      Loading tickets...
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">
                      No tickets found matching these filters.
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket: any) => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-blue-50/30 transition-colors group"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          {ticket.creator?.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {ticket.creator?.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                        {ticket.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {ticket.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${
                            ticket.priority === "urgent"
                              ? "bg-red-100 text-red-600"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-[10px] rounded-full font-bold uppercase ${
                            ticket.status === "open"
                              ? "bg-green-100 text-green-700"
                              : ticket.status === "resolved"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => navigate(`/admin/ticket/${ticket.id}`)}
                          className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition active:scale-95 shadow-sm"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination UI */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Page{" "}
              <span className="font-bold text-gray-900">{currentPage}</span> of{" "}
              <span className="font-bold text-gray-900">{totalPages}</span>
            </div>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1 || loading}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="px-4 py-2 border rounded-lg text-sm font-semibold bg-white disabled:opacity-50 hover:bg-gray-50 transition shadow-sm"
              >
                Previous
              </button>
              <button
                disabled={currentPage === totalPages || loading}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="px-4 py-2 border rounded-lg text-sm font-semibold bg-white disabled:opacity-50 hover:bg-gray-50 transition shadow-sm"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
