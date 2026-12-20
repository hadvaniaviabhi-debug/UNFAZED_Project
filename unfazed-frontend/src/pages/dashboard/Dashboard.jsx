
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function Dashboard() {
  const [slug, setSlug] = useState("");

  const [stats, setStats] = useState({
    totalClients: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    upcomingAppointments: 0,
  });

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [profileRes, clientsRes, appointmentsRes, paymentsRes] =
          await Promise.all([
            API.get("/profile", { headers }),
            API.get("/clients", { headers }),
            API.get("/appointments", { headers }),
            API.get("/payments", { headers }),
          ]);

        const clients = clientsRes.data.clients || [];
        const appointments = appointmentsRes.data.appointments || [];
        const payments = paymentsRes.data.payments || [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalRevenue = payments
          .filter((payment) => payment.status === "Paid")
          .reduce(
            (total, payment) => total + Number(payment.amount),
            0
          );

        const pendingPayments = payments
          .filter((payment) => payment.status === "Pending")
          .reduce(
            (total, payment) => total + Number(payment.amount),
            0
          );

        const upcomingAppointments = appointments.filter(
          (appointment) => {
            const appointmentDate = new Date(appointment.date);

            return (
              appointmentDate >= today &&
              appointment.status === "Scheduled"
            );
          }
        ).length;

        setSlug(profileRes.data.user.slug || "");

        setStats({
          totalClients: clients.length,
          totalAppointments: appointments.length,
          totalRevenue,
          pendingPayments,
          upcomingAppointments,
        });
      } catch (error) {
        console.error("Dashboard data fetch failed:", error);
      }
    };

    fetchDashboardData();
  }, []);

  const profileLink = `${window.location.origin}/therapist/${slug}`;

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(profileLink);
      alert("Profile link copied successfully!");
    } catch (error) {
      alert("Unable to copy link. Please copy it manually.");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">

        <h1 className="text-2xl sm:text-3xl font-bold text-blue-700">
          UNFAZED Dashboard
        </h1>

        <p className="text-gray-600 mt-2 text-sm sm:text-base">
          Welcome to your Therapist Dashboard!
        </p>

        {/* Dashboard Statistics */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-8">

          <div className="bg-white p-5 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Total Clients
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-3">
              {stats.totalClients}
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Total Appointments
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-3">
              {stats.totalAppointments}
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Total Revenue
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-purple-600 mt-3 break-words">
              ₹{stats.totalRevenue.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Pending Payments
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-orange-500 mt-3 break-words">
              ₹{stats.pendingPayments.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Upcoming Appointments
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-indigo-600 mt-3">
              {stats.upcomingAppointments}
            </p>
          </div>

        </div>

        {/* Public Therapist Profile */}

        <div className="bg-white p-5 sm:p-6 rounded-xl shadow mt-6 sm:mt-8">

          <h2 className="text-lg sm:text-xl font-bold text-slate-800">
            Your Public Therapist Profile
          </h2>

          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Share your professional profile with your clients.
          </p>

          {slug ? (
            <>
              <p className="text-sm text-blue-600 break-all mt-4">
                {profileLink}
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mt-5">

                <button
                  onClick={() => navigate(`/therapist/${slug}`)}
                  className="w-full sm:w-auto bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                >
                  View Public Profile
                </button>

                <button
                  onClick={copyProfileLink}
                  className="w-full sm:w-auto bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700"
                >
                  Copy Profile Link
                </button>

                <button
                  onClick={async () => {
                    try {
                      if (navigator.share) {
                        await navigator.share({
                          title: "My UNFAZED Therapist Profile",
                          text: "View my therapist profile:",
                          url: profileLink,
                        });
                      } else {
                        await copyProfileLink();
                      }
                    } catch (error) {
                      if (error.name !== "AbortError") {
                        alert("Unable to share profile.");
                      }
                    }
                  }}
                  className="w-full sm:w-auto bg-purple-600 text-white px-5 py-3 rounded-lg hover:bg-purple-700"
                >
                  Share Profile
                </button>

              </div>
            </>
          ) : (
            <p className="text-orange-600 mt-4">
              Please complete your profile in Settings to generate your public link.
            </p>
          )}

        </div>

      </main>
    </div>
  );
}

export default Dashboard;
