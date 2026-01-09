import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import Navbar from "../../components/Navbar";

const STATUS_COLORS: any = {
  open: "#ef4444", // Red
  inprogress: "#EAB308", // Yellow
  resolved: "#22c55e", // Green
  reopened: "#f97316", // Orange
  closed: "#64748b", // Slate
};

interface StatusCount {
  name: string;
  value: number;
  [key: string]: any;
}

interface VolumeData {
  name: string;
  tickets: number;
  [key: string]: any;
}

interface AnalyticsData {
  statusCounts: StatusCount[];
  volumeData: VolumeData[];
}

const AdminAnalytics = () => {
  const navigate = useNavigate();
  const [range, setRange] = useState("all");
  const [data, setData] = useState<AnalyticsData>({
    statusCounts: [],
    volumeData: [],
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await API.get(`/tickets/analytics?range=${range}`);
        // Map backend data to Recharts format
        const statusData = res.data.statusCounts.map(
          (s: { status: string; count: number }) => ({
            name: s.status,
            value: s.count,
          })
        );
        const volumeData = res.data.volumeData.map(
          (v: { date: string; count: number }) => ({
            name: new Date(v.date).toLocaleDateString(undefined, {
              weekday: "short",
              day: "numeric",
            }),
            tickets: v.count,
          })
        );

        setData({ statusCounts: statusData, volumeData });
      } catch (err) {
        toast.error("Failed to load analytics");
      }
    };
    fetchAnalytics();
  }, [range]);

  const totalTickets = data.statusCounts.reduce(
    (acc, curr) => acc + curr.value,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Support Analytics
            </h1>
            <p className="text-sm text-gray-500">
              Real-time performance metrics
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="border rounded-lg px-4 py-2 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last Month</option>
              <option value="year">Last Year</option>
              <option value="all">All Time</option>
            </select>
            <button
              onClick={() => navigate("/admin/all-tickets")}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition shadow-md"
            >
              Manage Tickets →
            </button>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-blue-500">
            <p className="text-gray-400 text-xs font-bold uppercase">
              Total Volume
            </p>
            <h3 className="text-3xl font-black text-gray-800">
              {totalTickets}
            </h3>
          </div>
          {data.statusCounts.map((stat) => (
            <div
              key={stat.name}
              className="bg-white p-6 rounded-xl shadow-sm border-t-4"
              style={{ borderColor: STATUS_COLORS[stat.name] }}
            >
              <p className="text-gray-400 text-xs font-bold uppercase">
                {stat.name}
              </p>
              <h3 className="text-3xl font-black text-gray-800">
                {stat.value}
              </h3>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bar Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-700 mb-6">
              Ticket Volume Trend
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.volumeData}>
                  <XAxis
                    dataKey="name"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: "#f3f4f6" }}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "none",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Bar
                    dataKey="tickets"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                    barSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-700 mb-6">
              Status Distribution
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusCounts}
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {data.statusCounts.map((entry: any) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] || "#ccc"}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend
                    iconType="circle"
                    verticalAlign="bottom"
                    height={36}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
