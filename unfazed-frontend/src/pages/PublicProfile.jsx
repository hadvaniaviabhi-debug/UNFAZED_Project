
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";

function PublicProfile() {
  const { slug } = useParams();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get(`/profile/public/${slug}`);
        setProfile(response.data.profile);
      } catch (err) {
        setError("Therapist profile not found.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [slug]);

  if (loading) {
    return <div className="p-10 text-center">Loading profile...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          {profile.name}
        </h1>

        <p className="text-blue-600 font-medium mb-6">
          {profile.qualification}
        </p>

        <div className="space-y-4 text-slate-700">
          <p>
            <strong>Specialization:</strong>{" "}
            {profile.specialization || "Not provided"}
          </p>

          <p>
            <strong>Clinic Name:</strong>{" "}
            {profile.clinicName || "Not provided"}
          </p>

          <p>
            <strong>Clinic Address:</strong>{" "}
            {profile.clinicAddress || "Not provided"}
          </p>
        </div>

        <div className="mt-8 border-t pt-5 text-center text-sm text-slate-500">
          Powered by UNFAZED
        </div>
      </div>
    </div>
  );
}

export default PublicProfile;
