
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    client: "",
    amount: "",
    date: "",
    paymentMethod: "UPI",
    status: "Paid",
    notes: "",
  });

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchClients = async () => {
    try {
      const response = await API.get("/clients", { headers });
      setClients(response.data.clients || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load clients");
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await API.get("/payments", { headers });
      setPayments(response.data.payments || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load payments");
    }
  };

  useEffect(() => {
    fetchClients();
    fetchPayments();
  }, []);

  const resetForm = () => {
    setFormData({
      client: "",
      amount: "",
      date: "",
      paymentMethod: "UPI",
      status: "Paid",
      notes: "",
    });
    setEditingPayment(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingPayment) {
        await API.put(
          `/payments/${editingPayment._id}`,
          formData,
          { headers }
        );
        setMessage("Payment updated successfully!");
      } else {
        await API.post("/payments", formData, { headers });
        setMessage("Payment added successfully!");
      }

      resetForm();
      fetchPayments();
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (payment) => {
    setEditingPayment(payment);
    setFormData({
      client: payment.client?._id || "",
      amount: payment.amount,
      date: payment.date?.slice(0, 10) || "",
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      notes: payment.notes || "",
    });
    setShowForm(true);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) {
      return;
    }

    try {
      await API.delete(`/payments/${id}`, { headers });
      setMessage("Payment deleted successfully!");
      fetchPayments();
    } catch (error) {
      setMessage(error.response?.data?.message || "Delete failed");
    }
  };

  const handleStatusChange = async (payment, status) => {
    try {
      await API.put(
        `/payments/${payment._id}`,
        { status },
        { headers }
      );
      setMessage("Payment status updated!");
      fetchPayments();
    } catch (error) {
      setMessage(error.response?.data?.message || "Status update failed");
    }
  };

  const totalRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  const pendingPayments = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-700">
              Payments
            </h1>

            <p className="text-gray-600 mt-2 text-sm sm:text-base">
              Manage your therapy payments here.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setMessage("");
              setShowForm(true);
            }}
            className="w-full sm:w-auto bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
          >
            + Add New Payment
          </button>
        </div>

        {message && (
          <p className="mt-4 text-blue-700 text-sm sm:text-base">
            {message}
          </p>
        )}

        {/* Revenue Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8">
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Total Revenue
            </h2>

            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-3 break-words">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl shadow">
            <h2 className="text-base sm:text-lg font-semibold">
              Pending Payments
            </h2>

            <p className="text-2xl sm:text-3xl font-bold text-orange-500 mt-3 break-words">
              ₹{pendingPayments.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Payment Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-4 sm:p-6 rounded-xl shadow mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
          >
            <h2 className="text-lg sm:text-xl font-semibold md:col-span-2">
              {editingPayment ? "Edit Payment" : "Add New Payment"}
            </h2>

            <select
              name="client"
              value={formData.client}
              onChange={handleChange}
              required
              className="w-full min-w-0 border p-3 rounded-lg"
            >
              <option value="">Select Client</option>

              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              name="amount"
              placeholder="Amount (₹)"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              required
              className="w-full min-w-0 border p-3 rounded-lg"
            />

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full min-w-0 border p-3 rounded-lg"
            />

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full min-w-0 border p-3 rounded-lg"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full min-w-0 border p-3 rounded-lg"
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>

            <textarea
              name="notes"
              placeholder="Payment Notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              className="w-full min-w-0 border p-3 rounded-lg md:col-span-2"
            />

            <div className="flex flex-col sm:flex-row gap-3 md:col-span-2">
              <button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                {editingPayment ? "Update Payment" : "Save Payment"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="w-full sm:w-auto bg-gray-300 px-6 py-3 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Payment History */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow mt-6 sm:mt-8">
          <h2 className="text-lg sm:text-xl font-semibold mb-5">
            Payment History
          </h2>

          {payments.length === 0 ? (
            <p className="text-gray-500">
              No payments available yet.
            </p>
          ) : (
            <div className="space-y-4">
              {payments.map((payment) => (
                <div
                  key={payment._id}
                  className="border rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4"
                >
                  <div className="min-w-0 w-full">
                    <h3 className="font-semibold text-base sm:text-lg break-words">
                      {payment.client?.name || "Unknown Client"}
                    </h3>

                    <p className="text-gray-600 mt-1 text-sm sm:text-base">
                      Amount: ₹{Number(payment.amount).toLocaleString("en-IN")}
                    </p>

                    <p className="text-gray-500 text-sm sm:text-base">
                      Date: {new Date(payment.date).toLocaleDateString("en-IN")}
                    </p>

                    <p className="text-gray-500 text-sm sm:text-base">
                      Method: {payment.paymentMethod}
                    </p>

                    {payment.notes && (
                      <p className="text-gray-500 mt-1 text-sm break-words">
                        Notes: {payment.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:items-center w-full lg:w-auto">
                    <select
                      value={payment.status}
                      onChange={(e) =>
                        handleStatusChange(payment, e.target.value)
                      }
                      className="w-full sm:w-auto border p-2 rounded-lg"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                    </select>

                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => handleEdit(payment)}
                        className="flex-1 sm:flex-none bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(payment._id)}
                        className="flex-1 sm:flex-none bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default Payments;
