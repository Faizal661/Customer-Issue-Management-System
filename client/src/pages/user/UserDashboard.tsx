import { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [tickets, setTickets] = useState([]); // State for actual data
  const [loading, setLoading] = useState(true);

  // --- 1. Fetch Actual Data ---
  const fetchUserTickets = async () => {
    try {
      const response = await API.get("/tickets/my-tickets");
      setTickets(response.data);
    } catch (error: any) {
      toast.error("Failed to load your tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserTickets();
  }, []);

  // --- 2. Helper for Priority Styling ---
  const getPriorityStyles = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "urgent":
        return "border-red-500 bg-red-100 text-red-700";
      case "high":
        return "border-orange-500 bg-orange-100 text-orange-700";
      case "medium":
        return "border-yellow-500 bg-yellow-100 text-yellow-700";
      default:
        return "border-blue-500 bg-blue-100 text-blue-700";
    }
  };

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      category: "Technical Support",
      priority: "low", // Lowercase to match DB ENUMs
    },
    validationSchema: Yup.object({
      title: Yup.string().required("Required"),
      description: Yup.string()
        .min(10, "Details are too short")
        .required("Required"),
      category: Yup.string().required("Required"),
      priority: Yup.string().required("Required"),
    }),
    onSubmit: async (values) => {
      const loadingToast = toast.loading("Creating your ticket...");
      try {
        await API.post("/tickets", values);
        toast.success("Ticket raised successfully!", { id: loadingToast });
        setShowModal(false);
        formik.resetForm();
        fetchUserTickets(); // --- 3. Refresh list after creation ---
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Something went wrong", {
          id: loadingToast,
        });
      }
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            My Support Tickets
          </h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-md"
          >
            + Create New Ticket
          </button>
        </div>

        {/* --- 4. Render Actual Tickets or Loading State --- */}
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            Loading your tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200 text-gray-400">
            You haven't raised any tickets yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tickets.map((ticket: any) => {
              const styles = getPriorityStyles(ticket.priority);
              return (
                <div
                  key={ticket.id}
                  onClick={() => navigate(`/ticket/${ticket.id}`)}
                  className={`bg-white p-5 rounded-xl shadow-sm cursor-pointer hover:shadow-lg transition-all border-l-4 ${
                    styles.split(" ")[0]
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-mono text-gray-400 uppercase">
                      ID: {ticket.id}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${styles
                        .split(" ")
                        .slice(1)
                        .join(" ")}`}
                    >
                      {ticket.priority}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-800 line-clamp-1">
                    {ticket.title}
                  </h3>
                  <p className="text-xs text-blue-500 font-medium mt-1">
                    {ticket.category}
                  </p>

                  <div className="mt-6 flex justify-between items-center pt-3 border-t border-gray-50">
                    <span
                      className={`text-xs font-bold uppercase ${
                        ticket.status === "open"
                          ? "text-green-500"
                          : "text-orange-500"
                      }`}
                    >
                      {ticket.status}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Formik Modal for Creating Ticket */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="bg-blue-600 p-4">
                <h2 className="text-xl font-bold text-white text-center">
                  Raise a Support Ticket
                </h2>
              </div>

              <form onSubmit={formik.handleSubmit} className="p-6 space-y-4">
                {/* Title Input */}
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                    Issue Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cannot access dashboard"
                    className="w-full mt-1 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    {...formik.getFieldProps("title")}
                  />
                  {formik.touched.title && formik.errors.title && (
                    <p className="text-red-500 text-xs mt-1">
                      {formik.errors.title}
                    </p>
                  )}
                </div>

                {/* Category Dropdown */}
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                    Category
                  </label>
                  <select
                    className="w-full mt-1 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    {...formik.getFieldProps("category")}
                  >
                    <option value="Technical Support">Technical Support</option>
                    <option value="Billing & Payments">
                      Billing & Payments
                    </option>
                    <option value="Account Management">
                      Account Management
                    </option>
                    <option value="Feature Requests">Feature Requests</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                {/* Priority Dropdown */}
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                    Priority Level
                  </label>
                  <select
                    className="w-full mt-1 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    {...formik.getFieldProps("priority")}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                {/* Description Textarea */}
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                    Description
                  </label>
                  <textarea
                    placeholder="Describe your problem in detail..."
                    className="w-full mt-1 border border-gray-300 p-2.5 rounded-lg h-28 focus:ring-2 focus:ring-blue-500 outline-none resize-none transition"
                    {...formik.getFieldProps("description")}
                  />
                  {formik.touched.description && formik.errors.description && (
                    <p className="text-red-500 text-xs mt-1">
                      {formik.errors.description}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      formik.resetForm();
                    }}
                    className="px-5 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition"
                  >
                    Submit Ticket
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
