
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function Reports() {
  const [clients, setClients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [clientRes, appointmentRes, paymentRes] =
          await Promise.all([
            API.get("/clients", { headers }),
            API.get("/appointments", { headers }),
            API.get("/payments", { headers }),
          ]);

        setClients(clientRes.data.clients || []);
        setAppointments(appointmentRes.data.appointments || []);
        setPayments(paymentRes.data.payments || []);
      } catch (error) {
        console.error("Error fetching reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const totalRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const pendingPayments = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "Completed"
  ).length;

  const cancelledAppointments = appointments.filter(
    (appointment) => appointment.status === "Cancelled"
  ).length;

  const scheduledAppointments = appointments.filter(
    (appointment) => appointment.status === "Scheduled"
  ).length;

  // Monthly revenue for the current year
  const currentYear = new Date().getFullYear();

  const monthlyRevenue = Array.from({ length: 12 }, (_, index) => {
    const monthPayments = payments.filter((payment) => {
      const date = new Date(payment.date);

      return (
        date.getFullYear() === currentYear &&
        date.getMonth() === index &&
        payment.status === "Paid"
      );
    });

    return monthPayments.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );
  });

  const maxRevenue = Math.max(...monthlyRevenue, 1);

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const stats = [
    {
      title: "Total Clients",
      value: clients.length,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Total Appointments",
      value: appointments.length,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Pending Payments",
      value: `₹${pendingPayments.toLocaleString("en-IN")}`,
      color: "bg-orange-100 text-orange-700",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar />
        <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">
          Loading reports...
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">

        {/* Page Header */}
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-700">
          Reports & Analytics
        </h1>

        <p className="text-gray-600 mt-2 text-sm sm:text-base">
          Track your therapy practice performance.
        </p>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mt-6 sm:mt-8">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-white p-4 sm:p-6 rounded-xl shadow min-w-0"
            >
              <p className="text-gray-500 text-sm sm:text-base">
                {stat.title}
              </p>

              <h2 className="text-xl sm:text-2xl font-bold mt-3 break-words">
                {stat.value}
              </h2>

              <span
                className={`inline-block mt-3 px-3 py-1 rounded-lg text-xs sm:text-sm ${stat.color}`}
              >
                Report Summary
              </span>
            </div>
          ))}
        </div>

        {/* Appointment Reports */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow mt-6 sm:mt-8">
          <h2 className="text-lg sm:text-xl font-semibold mb-5">
            Appointment Reports
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            <div className="bg-blue-50 p-4 sm:p-5 rounded-lg">
              <p className="text-gray-600 text-sm sm:text-base">
                Scheduled
              </p>

              <h3 className="text-2xl font-bold text-blue-700 mt-2">
                {scheduledAppointments}
              </h3>
            </div>

            <div className="bg-green-50 p-4 sm:p-5 rounded-lg">
              <p className="text-gray-600 text-sm sm:text-base">
                Completed
              </p>

              <h3 className="text-2xl font-bold text-green-700 mt-2">
                {completedAppointments}
              </h3>
            </div>

            <div className="bg-red-50 p-4 sm:p-5 rounded-lg">
              <p className="text-gray-600 text-sm sm:text-base">
                Cancelled
              </p>

              <h3 className="text-2xl font-bold text-red-700 mt-2">
                {cancelledAppointments}
              </h3>
            </div>
          </div>
        </div>

        {/* Monthly Revenue Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow mt-6 sm:mt-8">
          <h2 className="text-lg sm:text-xl font-semibold mb-2">
            Monthly Revenue - {currentYear}
          </h2>

          <p className="text-gray-500 text-xs sm:text-sm mb-6">
            Paid payments only
          </p>

          <div className="w-full overflow-x-auto">
            <div className="flex items-end gap-2 sm:gap-4 h-64 min-w-[500px] sm:min-w-0 border-b border-l p-3">
              {monthlyRevenue.map((revenue, index) => (
                <div
                  key={monthNames[index]}
                  className="flex-1 min-w-0 flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="text-[10px] sm:text-xs text-gray-600 text-center whitespace-nowrap">
                    {revenue > 0
                      ? `₹${revenue.toLocaleString("en-IN")}`
                      : ""}
                  </span>

                  <div
                    className="w-full bg-blue-500 hover:bg-blue-600 rounded-t-md transition"
                    style={{
                      height: `${(revenue / maxRevenue) * 75}%`,
                      minHeight: revenue > 0 ? "6px" : "0px",
                    }}
                    title={`₹${revenue.toLocaleString("en-IN")}`}
                  />

                  <span className="text-[10px] sm:text-xs text-gray-500">
                    {monthNames[index]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow mt-6 sm:mt-8">
          <h2 className="text-lg sm:text-xl font-semibold mb-5">
            Payment Summary
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <div className="border p-4 sm:p-5 rounded-lg">
              <p className="text-gray-500 text-sm sm:text-base">
                Total Paid Payments
              </p>

              <h3 className="text-2xl font-bold text-green-700 mt-2">
                {payments.filter((p) => p.status === "Paid").length}
              </h3>
            </div>

            <div className="border p-4 sm:p-5 rounded-lg">
              <p className="text-gray-500 text-sm sm:text-base">
                Total Pending Payments
              </p>

              <h3 className="text-2xl font-bold text-orange-600 mt-2">
                {payments.filter((p) => p.status === "Pending").length}
              </h3>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

export default Reports;
