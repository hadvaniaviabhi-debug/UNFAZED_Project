
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../services/api";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function Availability() {
  const [schedule, setSchedule] = useState(
    days.map((day) => ({
      day,
      isAvailable: false,
      startTime: "09:00",
      endTime: "17:00",
    }))
  );

  const [sessionDurations, setSessionDurations] = useState([60]);
  const [bufferTime, setBufferTime] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const response = await API.get("/availability");
        const data = response.data;

        if (data.weeklySchedule?.length) {
          setSchedule(
            days.map((day) => {
              const existing = data.weeklySchedule.find(
                (item) => item.day === day
              );

              return (
                existing || {
                  day,
                  isAvailable: false,
                  startTime: "09:00",
                  endTime: "17:00",
                }
              );
            })
          );
        }

        setSessionDurations(data.sessionDurations || [60]);
        setBufferTime(data.bufferTime ?? 0);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            "Unable to load availability."
        );
      }
    };

    fetchAvailability();
  }, []);

  const updateDay = (index, field, value) => {
    setSchedule((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const toggleDuration = (duration) => {
    setSessionDurations((previous) =>
      previous.includes(duration)
        ? previous.filter((item) => item !== duration)
        : [...previous, duration]
    );
  };

  const handleSave = async () => {
    setMessage("");

    if (sessionDurations.length === 0) {
      setMessage("Please select at least one session duration.");
      return;
    }

    const invalidDay = schedule.find(
      (item) =>
        item.isAvailable && item.startTime >= item.endTime
    );

    if (invalidDay) {
      setMessage(
        `Please check the timings for ${invalidDay.day}.`
      );
      return;
    }

    try {
      setLoading(true);

      await API.put("/availability", {
        weeklySchedule: schedule,
        sessionDurations,
        bufferTime: Number(bufferTime),
      });

      setMessage("Availability saved successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to save availability."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 min-w-0 p-4 md:p-8">
        <h1 className="text-2xl md:text-3xl font-bold text-blue-700">
          Availability
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Manage your weekly working hours.
        </p>

        {message && (
          <div className="mb-4 rounded-lg bg-white p-3 text-sm text-blue-700">
            {message}
          </div>
        )}

        <div className="bg-white rounded-xl shadow p-4 md:p-6">
          <h2 className="text-xl font-semibold mb-5">
            Weekly Schedule
          </h2>

          <div className="space-y-5">
            {schedule.map((item, index) => (
              <div
                key={item.day}
                className="border-b pb-5 last:border-b-0"
              >
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <input
                    type="checkbox"
                    checked={item.isAvailable}
                    onChange={(e) =>
                      updateDay(
                        index,
                        "isAvailable",
                        e.target.checked
                      )
                    }
                    className="w-4 h-4"
                  />

                  <span className="font-semibold w-28">
                    {item.day}
                  </span>

                  <span className="text-sm text-gray-500">
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>

                {item.isAvailable && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:ml-7">
                    <div>
                      <label className="block text-sm mb-1">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={item.startTime}
                        onChange={(e) =>
                          updateDay(
                            index,
                            "startTime",
                            e.target.value
                          )
                        }
                        className="w-full border rounded-lg p-2"
                      />
                    </div>

                    <div>
                      <label className="block text-sm mb-1">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={item.endTime}
                        onChange={(e) =>
                          updateDay(
                            index,
                            "endTime",
                            e.target.value
                          )
                        }
                        className="w-full border rounded-lg p-2"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4 md:p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">
            Session Duration
          </h2>

          <div className="flex flex-wrap gap-5">
            {[30, 45, 60, 90].map((duration) => (
              <label
                key={duration}
                className="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={sessionDurations.includes(duration)}
                  onChange={() => toggleDuration(duration)}
                />
                {duration} Minutes
              </label>
            ))}
          </div>

          <div className="mt-6 max-w-xs">
            <label className="block font-medium mb-2">
              Buffer Time (Minutes)
            </label>

            <input
              type="number"
              min="0"
              value={bufferTime}
              onChange={(e) =>
                setBufferTime(Math.max(0, Number(e.target.value)))
              }
              className="w-full border rounded-lg p-2"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="mt-6 bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Availability"}
        </button>
      </div>
    </div>
  );
}

export default Availability;
