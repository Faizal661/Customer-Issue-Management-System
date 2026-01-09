import toast from "react-hot-toast";
import API from "../api/axios";

const Navbar = () => {
  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      toast.error("Logout failed");
      console.error("Server logout failed, clearing local state anyway", error);
    } finally {
      localStorage.clear();
      toast.success("Logged out successfully");

      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
    }
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm sticky top-0 z-50">
      {/* Brand/Logo Area */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-blue-200 shadow-lg">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        <span className="font-bold text-gray-800 hidden sm:block">
          Customer Support
        </span>
      </div>

      {/* User Actions Area */}
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-end hidden md:flex">
          <span className="text-sm font-bold text-gray-900 leading-none">
            {user.name}
          </span>
          <span className="text-[11px] text-gray-400 font-medium">
            {user.email}
          </span>
        </div>

        <div className="h-8 w-[1px] bg-gray-200 hidden md:block"></div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors active:scale-95 border border-red-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
