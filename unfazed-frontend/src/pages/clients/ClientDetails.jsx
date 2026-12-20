
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function ClientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const response = await API.get(`/clients/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setClient(response.data.client);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Failed to fetch client details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchClient();
  }, [id]);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 p-8">
        <button
          onClick={() => navigate("/clients")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
        >
          ← Back to Clients
        </button>

        <h1 className="text-3xl font-bold text-blue-700 mt-6">
          Client Details
        </h1>

        {loading ? (
          <p className="mt-6 text-gray-600">Loading client details...</p>
        ) : error ? (
          <p className="mt-6 text-red-600">{error}</p>
        ) : client ? (
          <div className="bg-white p-8 rounded-xl shadow mt-6 max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-800">
              {client.name}
            </h2>

            <div className="mt-6 space-y-4">
              <p><strong>Email:</strong> {client.email || "Not provided"}</p>
              <p><strong>Phone:</strong> {client.phone}</p>
              <p><strong>Age:</strong> {client.age || "Not provided"}</p>
              <p><strong>Gender:</strong> {client.gender || "Not provided"}</p>

              <div>
                <strong>Therapy Notes:</strong>
                <p className="mt-2 text-gray-600 whitespace-pre-wrap">
                  {client.notes || "No notes available"}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/clients")}
              className="mt-8 bg-amber-500 text-white px-5 py-2 rounded-lg hover:bg-amber-600"
            >
              Back
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ClientDetails;
