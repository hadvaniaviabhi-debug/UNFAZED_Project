
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../services/api";

function SessionNotes() {
  const [notes, setNotes] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    client: "",
    title: "",
    content: "",
    template: "General",
    visibility: "Private",
  });

  // Fetch Notes and Clients
  const fetchData = async () => {
    try {
      setLoading(true);
      setMessage("");

      const [notesRes, clientsRes] = await Promise.all([
        API.get("/session-notes"),
        API.get("/clients"),
      ]);

      const notesData = notesRes.data;
      const clientsData = clientsRes.data;
      console.log("Clients API Response:", clientsRes.data);
      console.log("Clients List:", clientsRes.data.clients);

      setNotes(
        Array.isArray(notesData)
          ? notesData
          : Array.isArray(notesData?.notes)
          ? notesData.notes
          : []
      );

      setClients(
        Array.isArray(clientsData)
          ? clientsData
          : Array.isArray(clientsData?.clients)
          ? clientsData.clients
          : []
      );
    } catch (error) {
      console.error("Fetch Error:", error.response?.data || error);

      setMessage(
        error.response?.data?.message || "Failed to load data"
      );

      setNotes([]);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Reset Form
  const resetForm = () => {
    setFormData({
      client: "",
      title: "",
      content: "",
      template: "General",
      visibility: "Private",
    });

    setEditingNote(null);
    setShowForm(false);
  };

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add or Update Session Note
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingNote) {
        await API.put(
          `/session-notes/${editingNote._id}`,
          formData
        );

        setMessage("Session note updated successfully");
      } else {
        await API.post("/session-notes", formData);

        setMessage("Session note created successfully");
      }

      resetForm();
      await fetchData();
    } catch (error) {
      console.error("Save Error:", error.response?.data || error);

      setMessage(
        error.response?.data?.message || "Something went wrong"
      );
    }
  };

  // Edit Session Note
  const handleEdit = (note) => {
    setEditingNote(note);

    setFormData({
      client: note.client?._id || "",
      title: note.title || "",
      content: note.content || "",
      template: note.template || "General",
      visibility: note.visibility || "Private",
    });

    setShowForm(true);
  };

  // Delete Session Note
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      await API.delete(`/session-notes/${id}`);

      setMessage("Session note deleted successfully");

      await fetchData();
    } catch (error) {
      console.error("Delete Error:", error.response?.data || error);

      setMessage(
        error.response?.data?.message || "Delete failed"
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 p-6 md:p-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-blue-700">
              Session Notes
            </h1>

            <p className="mt-2 text-gray-600">
              Manage your client session notes.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
          >
            + Add Session Note
          </button>
        </div>

        {/* Message */}
        {message && (
          <p className="mt-4 rounded-lg bg-white p-3 text-blue-700">
            {message}
          </p>
        )}

        {/* Add / Edit Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 grid gap-4 rounded-xl bg-white p-6 shadow"
          >
            <h2 className="text-xl font-semibold">
              {editingNote ? "Edit Session Note" : "New Session Note"}
            </h2>

            {/* Client */}
            <select
              name="client"
              value={formData.client}
              onChange={handleChange}
              required
              className="rounded-lg border p-3"
            >
              <option value="">Select Client</option>

              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </select>

            {clients.length === 0 && (
              <p className="text-sm text-red-600">
                No clients found. Please add a client first or check the Clients API.
              </p>
            )}

            {/* Title */}
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Note Title"
              required
              className="rounded-lg border p-3"
            />

            {/* Template */}
            <select
              name="template"
              value={formData.template}
              onChange={handleChange}
              className="rounded-lg border p-3"
            >
              <option value="General">General</option>
              <option value="SOAP">SOAP</option>
              <option value="DAP">DAP</option>
            </select>

            {/* Visibility */}
            <select
              name="visibility"
              value={formData.visibility}
              onChange={handleChange}
              className="rounded-lg border p-3"
            >
              <option value="Private">Private</option>
              <option value="Shared">Shared</option>
            </select>

            {/* Content */}
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Write session notes here..."
              rows="6"
              required
              className="rounded-lg border p-3"
            />

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={clients.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editingNote ? "Update Note" : "Save Note"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-gray-200 px-5 py-3"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Notes List */}
        <div className="mt-6 grid gap-4">

          {loading ? (
            <div className="rounded-xl bg-white p-6 text-gray-500 shadow">
              Loading session notes...
            </div>
          ) : notes.length === 0 ? (
            <div className="rounded-xl bg-white p-6 text-gray-500 shadow">
              No session notes found.
            </div>
          ) : (
            notes.map((note) => (
              <div
                key={note._id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <div className="flex flex-wrap justify-between gap-3">

                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {note.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Client: {note.client?.name || "Unknown"}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                      {note.template}
                    </span>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                      {note.visibility}
                    </span>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-gray-700">
                  {note.content}
                </p>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleEdit(note)}
                    className="rounded-lg bg-yellow-500 px-4 py-2 text-white"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(note._id)}
                    className="rounded-lg bg-red-600 px-4 py-2 text-white"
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
  );
}

export default SessionNotes;
