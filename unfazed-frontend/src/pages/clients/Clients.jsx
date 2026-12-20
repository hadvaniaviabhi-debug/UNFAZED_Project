
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function Clients() {
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    notes: "",
    emergencyContact: "",
    reasonForVisit: "",
    medicalHistory: "",
    consentGiven: false,
  });

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const resetForm = () => {
    setEditingClient(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      age: "",
      gender: "",
      notes: "",
      emergencyContact: "",
      reasonForVisit: "",
      medicalHistory: "",
      consentGiven: false,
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

  useEffect(() => {
    fetchClients();
  }, []);

  const filteredClients = clients
    .filter((client) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (client.name || "").toLowerCase().includes(search) ||
        (client.email || "").toLowerCase().includes(search) ||
        (client.phone || "").toLowerCase().includes(search);

      const matchesGender =
        genderFilter === "All" || client.gender === genderFilter;

      return matchesSearch && matchesGender;
    })
    .sort((a, b) => {
      if (sortOrder === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }

      if (sortOrder === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/clients", formData, { headers });

      setMessage("Client added successfully!");
      resetForm();
      setShowForm(false);
      fetchClients();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to add client."
      );
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);

    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      age: client.age ?? "",
      gender: client.gender || "",
      notes: client.notes || "",
      emergencyContact: client.emergencyContact || "",
      reasonForVisit: client.reasonForVisit || "",
      medicalHistory: client.medicalHistory || "",
      consentGiven: client.consentGiven || false,
    });

    setShowForm(true);
    setMessage("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      await API.put(
        `/clients/${editingClient._id}`,
        formData,
        { headers }
      );

      setMessage("Client updated successfully!");
      resetForm();
      setShowForm(false);
      fetchClients();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to update client."
      );
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client?")) {
      return;
    }

    try {
      await API.delete(`/clients/${id}`, { headers });

      setMessage("Client deleted successfully!");
      fetchClients();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete client."
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-700">
          Clients
        </h1>

        <p className="text-gray-600 mt-2 text-sm sm:text-base">
          Manage your therapy clients here.
        </p>

        {message && (
          <p className="mt-4 text-blue-600 text-sm break-words">
            {message}
          </p>
        )}

        <div className="bg-white p-4 sm:p-6 rounded-xl shadow mt-6 sm:mt-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold">
              All Clients ({filteredClients.length})
            </h2>

            <button
              onClick={() => {
                resetForm();
                setMessage("");
                setShowForm(true);
              }}
              className="w-full sm:w-auto bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
            >
              + Add New Client
            </button>
          </div>

          {/* Search, Filter and Sorting */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border p-3 rounded-lg w-full min-w-0"
            />

            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="border p-3 rounded-lg w-full min-w-0"
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="border p-3 rounded-lg w-full min-w-0"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

          {/* Client Intake Form */}
          {showForm && (
            <form
              onSubmit={editingClient ? handleUpdate : handleSubmit}
              className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <h3 className="text-lg font-semibold md:col-span-2">
                {editingClient ? "Edit Client Details" : "Add New Client"}
              </h3>

              <input
                type="text"
                name="name"
                placeholder="Client Name *"
                value={formData.name}
                onChange={handleChange}
                required
                className="border p-3 rounded-lg w-full min-w-0"
              />

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className="border p-3 rounded-lg w-full min-w-0"
              />

              <input
                type="tel"
                name="phone"
                placeholder="Phone Number *"
                value={formData.phone}
                onChange={handleChange}
                required
                className="border p-3 rounded-lg w-full min-w-0"
              />

              <input
                type="number"
                name="age"
                placeholder="Age"
                value={formData.age}
                onChange={handleChange}
                min="1"
                className="border p-3 rounded-lg w-full min-w-0"
              />

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="border p-3 rounded-lg w-full min-w-0"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <input
                type="text"
                name="emergencyContact"
                placeholder="Emergency Contact"
                value={formData.emergencyContact}
                onChange={handleChange}
                className="border p-3 rounded-lg w-full min-w-0"
              />

              <textarea
                name="reasonForVisit"
                placeholder="Reason for Visit"
                value={formData.reasonForVisit}
                onChange={handleChange}
                className="border p-3 rounded-lg md:col-span-2 w-full min-w-0"
                rows="3"
              />

              <textarea
                name="medicalHistory"
                placeholder="Medical History"
                value={formData.medicalHistory}
                onChange={handleChange}
                className="border p-3 rounded-lg md:col-span-2 w-full min-w-0"
                rows="3"
              />

              <textarea
                name="notes"
                placeholder="Additional Notes"
                value={formData.notes}
                onChange={handleChange}
                className="border p-3 rounded-lg md:col-span-2 w-full min-w-0"
                rows="3"
              />

              {/* Digital Consent */}
              <div className="md:col-span-2 border rounded-lg p-4 bg-slate-50">
                <h4 className="font-semibold mb-2">
                  Digital Consent
                </h4>

                <label className="flex items-start gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    name="consentGiven"
                    checked={formData.consentGiven}
                    onChange={handleChange}
                    className="mt-1"
                  />

                  <span>
                    Client has provided consent for therapy services
                    and for the information above to be recorded.
                  </span>
                </label>
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700"
                >
                  {editingClient ? "Update Client" : "Save Client"}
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

          {/* Client List */}
          <div className="mt-6 space-y-4">
            {filteredClients.length === 0 ? (
              <p className="text-gray-500">
                No matching clients found.
              </p>
            ) : (
              filteredClients.map((client) => (
                <div
                  key={client._id}
                  className="border rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
                >
                  <div className="min-w-0">
                    <h3
                      onClick={() => navigate(`/clients/${client._id}`)}
                      className="text-lg font-semibold text-blue-700 cursor-pointer hover:underline break-words"
                    >
                      {client.name}
                    </h3>

                    <p className="text-gray-600 break-all text-sm sm:text-base">
                      {client.email || "No email"}
                    </p>

                    <p className="text-gray-600 text-sm sm:text-base">
                      {client.phone}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Age: {client.age || "Not provided"} | Gender:{" "}
                      {client.gender || "Not provided"}
                    </p>

                    <p className="text-sm mt-2">
                      Consent:{" "}
                      <span className={
                        client.consentGiven
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }>
                        {client.consentGiven ? "Given" : "Not Given"}
                      </span>
                    </p>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => handleEdit(client)}
                      className="flex-1 sm:flex-none bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(client._id)}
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
      </main>
    </div>
  );
}

export default Clients;
