
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-[60] bg-slate-900 text-white px-4 py-2 rounded-lg shadow"
      >
        {isOpen ? "✕ Close" : "☰ Menu"}
      </button>

      {/* Mobile Background Overlay */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="md:hidden fixed inset-0 bg-black/50 z-40"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 z-50 w-64 min-h-screen bg-slate-900 text-white p-6 transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        <h1 className="text-2xl font-bold mb-10 mt-12 md:mt-0">
          UNFAZED
        </h1>

        <nav className="flex flex-col gap-5">
          <Link to="/dashboard" onClick={closeSidebar}>Dashboard</Link>
          <Link to="/clients" onClick={closeSidebar}>Clients</Link>
          <Link to="/appointments" onClick={closeSidebar}>Appointments</Link>
          <Link to="/availability" onClick={closeSidebar}>Availability</Link>
          <Link to="/payments" onClick={closeSidebar}>Payments</Link>
          <Link to="/reports" onClick={closeSidebar}>Reports & Analytics</Link>
          <Link to="/settings" onClick={closeSidebar}>Settings</Link>

          <button
            onClick={handleLogout}
            className="text-left text-red-400 hover:text-red-300 mt-5"
          >
            Logout
          </button>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
