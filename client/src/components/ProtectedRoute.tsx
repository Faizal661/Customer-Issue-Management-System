import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRouteProps {
  allowedRoles: ("user" | "admin")[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const user = localStorage.getItem("user");
  const userRole = localStorage.getItem("role");

  if (!user || !userRole) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(userRole as "user" | "admin")) {
    return (
      <Navigate to={userRole === "admin" ? "/admin" : "/dashboard"} replace />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
