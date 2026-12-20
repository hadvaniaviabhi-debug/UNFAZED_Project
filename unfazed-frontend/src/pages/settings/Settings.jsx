
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

function Settings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    qualification: "",
    specialization: "",
    clinicName: "",
    clinicAddress: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setProfile((prev) => ({
          ...prev,
          ...response.data.user,
        }));
      } catch (error) {
        setMessage("Unable to load profile");
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      const response = await API.put("/profile", profile, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProfile((prev) => ({
        ...prev,
        ...response.data.user,
      }));

      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage("Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    ["name", "Full Name"],
    ["email", "Email Address"],
    ["phone", "Phone Number"],
    ["qualification", "Qualification"],
    ["specialization", "Specialization"],
    ["clinicName", "Clinic Name"],
    ["clinicAddress", "Clinic Address"],
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Therapist Profile
          </h1>

          <p className="text-sm sm:text-base text-slate-500 mt-2 mb-6">
            Manage your personal and clinic information.
          </p>

          <form
            onSubmit={handleSubmit}
            className="bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow-md w-full"
          >
            <h2 className="text-lg font-semibold text-slate-800 mb-5">
              Profile Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map(([field, label]) => (
                <div
                  key={field}
                  className={field === "clinicAddress" ? "sm:col-span-2" : ""}
                >
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {label}
                  </label>

                  <input
                    type="text"
                    name={field}
                    value={profile[field] || ""}
                    onChange={handleChange}
                    disabled={field === "email"}
                    className="w-full min-w-0 border border-slate-300 rounded-lg p-3 text-sm sm:text-base outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Profile"}
            </button>

            {message && (
              <p
                className={`mt-4 text-sm ${
                  message.includes("successfully")
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}

export default Settings;
