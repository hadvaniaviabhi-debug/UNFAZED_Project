
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [message, setMessage] = useState("");

  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(
    today.getFullYear() +
      "-" +
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0")
  );

  const [formData, setFormData] = useState({
    client: "",
    date: "",
    time: "",
    duration: 60,
    sessionNotes: "",
  });

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const getDateKey = (date) => {
    const d = new Date(date);

    return (
      d.getUTCFullYear() +
      "-" +
      String(d.getUTCMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getUTCDate()).padStart(2, "0")
    );
  };

  const resetForm = () => {
    setEditingAppointment(null);
    setFormData({
      client: "",
      date: "",
      time: "",
      duration: 60,
      sessionNotes: "",
    });
  };

  const fetchClients = async () => {
    try {
      const response = await API.get("/clients", { headers });
      setClients(response.data.clients || []);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointments", { headers });
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchAppointments();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/appointments", formData, { headers });

      setMessage("Appointment booked successfully!");
      resetForm();
      setShowForm(false);
      fetchAppointments();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to book appointment."
      );
    }
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);

    setFormData({
      client: appointment.client?._id || "",
      date: getDateKey(appointment.date),
      time: appointment.time || "",
      duration: appointment.duration || 60,
      sessionNotes: appointment.sessionNotes || "",
    });

    setShowForm(true);
    setMessage("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      await API.put(
        `/appointments/${editingAppointment._id}`,
        formData,
        { headers }
      );

      setMessage("Appointment updated successfully!");
      resetForm();
      setShowForm(false);
      fetchAppointments();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to update appointment."
      );
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
    setMessage("");
  };

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/appointments/${id}`, { status }, { headers });

      setMessage("Appointment status updated!");
      fetchAppointments();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to update status."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this appointment?")) {
      return;
    }

    try {
      await API.delete(`/appointments/${id}`, { headers });

      setMessage("Appointment deleted successfully!");
      fetchAppointments();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete appointment."
      );
    }
  };

  // Calendar calculations
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const getAppointmentsForDate = (dateKey) => {
    return appointments.filter(
      (appointment) => getDateKey(appointment.date) === dateKey
    );
  };

  const selectedAppointments = getAppointmentsForDate(selectedDate);

  const changeMonth = (direction) => {
    setCurrentMonth(new Date(year, month + direction, 1));
  };

  const formatSelectedDate = () => {
    const [y, m, d] = selectedDate.split("-").map(Number);

    return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-700">
          Appointments
        </h1>

        <p className="text-gray-600 mt-2 text-sm sm:text-base">
          Manage your therapy appointments here.
        </p>

        {message && (
          <p className="mt-4 text-green-600 text-sm sm:text-base">
            {message}
          </p>
        )}

        <div className="bg-white p-3 sm:p-5 md:p-6 rounded-xl shadow mt-6 sm:mt-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold">
              Appointment Calendar
            </h2>

            <button
              onClick={() => {
                resetForm();
                setMessage("");
                setShowForm(true);
              }}
              className="w-full sm:w-auto bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
            >
              + Book Appointment
            </button>
          </div>

          {/* Appointment Form */}
          {showForm && (
            <form
              onSubmit={editingAppointment ? handleUpdate : handleSubmit}
              className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <h3 className="text-lg font-semibold md:col-span-2">
                {editingAppointment
                  ? "Edit Appointment"
                  : "Book New Appointment"}
              </h3>

              <select
                name="client"
                value={formData.client}
                onChange={handleChange}
                required
                className="w-full min-w-0 border p-3 rounded-lg"
              >
                <option value="">Select Client *</option>

                {clients.map((client) => (
                  <option key={client._id} value={client._id}>
                    {client.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full min-w-0 border p-3 rounded-lg"
              />

              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="w-full min-w-0 border p-3 rounded-lg"
              />

              <select
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="w-full min-w-0 border p-3 rounded-lg"
              >
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes</option>
                <option value={90}>90 Minutes</option>
              </select>

              <textarea
                name="sessionNotes"
                placeholder="Session Notes"
                value={formData.sessionNotes}
                onChange={handleChange}
                className="w-full min-w-0 border p-3 rounded-lg md:col-span-2"
                rows="3"
              />

              <div className="md:col-span-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700"
                >
                  {editingAppointment
                    ? "Update Appointment"
                    : "Save Appointment"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full sm:w-auto bg-gray-500 text-white px-5 py-3 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Calendar */}
          <div className="mt-8">
            <div className="flex justify-between items-center gap-2 mb-5">
              <button
                onClick={() => changeMonth(-1)}
                className="bg-gray-200 px-2 sm:px-4 py-2 rounded-lg hover:bg-gray-300 text-xs sm:text-sm"
              >
                ← Previous
              </button>

              <h2 className="text-sm sm:text-lg md:text-xl font-bold text-blue-700 text-center">
                {currentMonth.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>

              <button
                onClick={() => changeMonth(1)}
                className="bg-gray-200 px-2 sm:px-4 py-2 rounded-lg hover:bg-gray-300 text-xs sm:text-sm"
              >
                Next →
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div
                    key={day}
                    className="text-center font-semibold text-gray-600 py-2 text-xs sm:text-sm"
                  >
                    {day}
                  </div>
                )
              )}

              {calendarCells.map((day, index) => {
                if (!day) {
                  return <div key={`empty-${index}`} />;
                }

                const dateKey =
                  year +
                  "-" +
                  String(month + 1).padStart(2, "0") +
                  "-" +
                  String(day).padStart(2, "0");

                const dayAppointments =
                  getAppointmentsForDate(dateKey);

                const isSelected = selectedDate === dateKey;

                const isToday =
                  today.getFullYear() === year &&
                  today.getMonth() === month &&
                  today.getDate() === day;

                return (
                  <button
                    key={dateKey}
                    onClick={() => setSelectedDate(dateKey)}
                    className={`min-w-0 min-h-14 sm:min-h-20 md:min-h-24 p-1 sm:p-2 border rounded-lg text-left transition ${
                      isSelected
                        ? "bg-blue-100 border-blue-600"
                        : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`text-xs sm:text-sm md:text-base font-semibold ${
                        isToday ? "text-blue-700" : "text-gray-700"
                      }`}
                    >
                      {day}
                    </span>

                    {dayAppointments.length > 0 && (
                      <div className="mt-1">
                        <span className="inline-block bg-green-100 text-green-700 text-[10px] sm:text-xs px-1 sm:px-2 py-1 rounded">
                          {dayAppointments.length}
                          <span className="hidden sm:inline">
                            {" "}Appointment(s)
                          </span>
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Appointments */}
          <div className="mt-8">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">
              Appointments on {formatSelectedDate()}
            </h2>

            <div className="mt-4 space-y-4">
              {selectedAppointments.length === 0 ? (
                <p className="text-gray-500 bg-slate-50 p-4 rounded-lg text-sm sm:text-base">
                  No appointments on this date.
                </p>
              ) : (
                selectedAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="border rounded-lg p-3 sm:p-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
                  >
                    <div className="min-w-0 w-full">
                      <h3 className="text-lg font-semibold break-words">
                        {appointment.client?.name || "Unknown Client"}
                      </h3>

                      <p className="text-gray-600 text-sm sm:text-base">
                        Time: {appointment.time}
                      </p>

                      <p className="text-gray-600 text-sm sm:text-base">
                        Duration: {appointment.duration} minutes
                      </p>

                      <p className="text-sm text-gray-600 mt-1">
                        Status: {appointment.status}
                      </p>

                      {appointment.sessionNotes && (
                        <p className="text-sm text-gray-500 mt-1 break-words">
                          {appointment.sessionNotes}
                        </p>
                      )}

                      <select
                        value={appointment.status}
                        onChange={(e) =>
                          handleStatusChange(
                            appointment._id,
                            e.target.value
                          )
                        }
                        className="w-full sm:w-auto border p-2 rounded-lg mt-3"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => handleEdit(appointment)}
                        className="flex-1 sm:flex-none bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(appointment._id)}
                        className="flex-1 sm:flex-none bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Appointments;
