import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  const handleRedirect = () => {
    const token = localStorage.getItem("token");
    const userString = localStorage.getItem("user");

    if (token && userString) {
      const user = JSON.parse(userString);
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="text-center">
        {/* Large 404 Graphic */}
        <h1 className="text-9xl font-black text-blue-100 relative">
          404
          <span className="absolute inset-0 flex items-center justify-center text-4xl text-blue-600 font-bold">
            Oops!
          </span>
        </h1>

        <h2 className="mt-4 text-3xl font-bold text-gray-800">
          Page Not Found
        </h2>
        <p className="mt-2 text-gray-500 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved. Let's get
          you back on track.
        </p>

        <button
          onClick={handleRedirect}
          className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95"
        >
          Take Me Home
        </button>
      </div>

      {/* Decorative background element */}
      <div className="fixed bottom-0 left-0 w-full overflow-hidden leading-none opacity-20 pointer-events-none">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="relative block w-full h-32 fill-blue-600"
        >
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V0C41.13,24.16,134,44.2,217.77,54.75Z"></path>
        </svg>
      </div>
    </div>
  );
};

export default NotFound;
