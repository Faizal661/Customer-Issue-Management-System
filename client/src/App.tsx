import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login.tsx";
import Register from "./pages/auth/Register.tsx";
import UserDashboard from "./pages/user/UserDashboard.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import ProtectedRoute from "./components/ProtectedRoute";
import TicketDetails from "./pages/shared/TicketDetails.tsx";
import { Toaster } from "react-hot-toast";
import AdminAnalytics from "./pages/admin/AdminAnalytics.tsx";
import NotFound from "./pages/shared/NotFount.tsx";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route
          path="/login"
          element={
            localStorage.getItem("role") ? (
              <Navigate
                to={
                  localStorage.getItem("role") === "admin"
                    ? "/admin"
                    : "/dashboard"
                }
                replace
              />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/register"
          element={
            localStorage.getItem("role") ? (
              <Navigate
                to={
                  localStorage.getItem("role") === "admin"
                    ? "/admin"
                    : "/dashboard"
                }
                replace
              />
            ) : (
              <Register />
            )
          }
        />

        <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route
            path="/ticket/:id"
            element={<TicketDetails isAdmin={false} />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminAnalytics />} />
          <Route path="/admin/all-tickets" element={<AdminDashboard />} />
          <Route
            path="/admin/ticket/:id"
            element={<TicketDetails isAdmin={true} />}
          />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
