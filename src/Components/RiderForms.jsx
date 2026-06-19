import { useState, useEffect } from "react";
import { Navigation, MapPin, Check, X, Bell } from "lucide-react";
import { useSocket } from "../../context/SocketContext";
import { getAvailableRides, acceptRide, completeRide } from "../services/api.service";

const KHULNA_AREAS = [
  "Khalishpur", "Sonadanga", "Boyra", "Daulatpur", "Shiromoni",
  "Rupsha", "Khan Jahan Ali", "Gollamari", "Nirala", "Kazidanga",
  "Tootpara", "Fulbarigate", "Feriwala", "KDA Avenue", "Majhirghat",
  "Circuit House", "Shib Bari More", "Haji Muhammad Mohsin Road",
  "Sankharipotti", "Mirzapur", "Boro Bazar", "Dakbangla More",
];

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}

// ─── POST A RIDE FORM ────────────────────────────────────────────
export function PostRideForm() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [time, setTime] = useState("");
  const [seats, setSeats] = useState("1");
  const [posting, setPosting] = useState(false);
  const [success, setSuccess] = useState("");

  const handlePost = async () => {
    if (!from || !to) { alert("Please enter pickup and destination."); return; }
    setPosting(true);
    try {
      const token = localStorage.getItem("ck_token");
      const res = await fetch("http://localhost:5000/api/rides/post", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ pickupLocation: from, dropoffLocation: to, scheduledTime: time || undefined, seatsAvailable: parseInt(seats) }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("✅ Ride posted successfully!");
        setFrom(""); setTo(""); setTime(""); setSeats("1");
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      alert("Failed to post ride.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
          <Navigation size={16} className="text-[#1B2A6B]" />
        </div>
        <h2 className="text-base font-bold text-gray-900">Post a New Ride</h2>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-2.5 rounded-xl mb-4 font-semibold">
          {success}
        </div>
      )}

      <div className="space-y-3">
        <div className="relative">
          <Navigation size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={from} onChange={(e) => setFrom(e.target.value)}
            list="from-areas"
            className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] focus:ring-1 focus:ring-[#1B2A6B] transition bg-gray-50"
            placeholder="From (e.g. Gollamari)" />
          <datalist id="from-areas">{KHULNA_AREAS.map(a => <option key={a} value={a} />)}</datalist>
        </div>

        <div className="relative">
          <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={to} onChange={(e) => setTo(e.target.value)}
            list="to-areas"
            className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] focus:ring-1 focus:ring-[#1B2A6B] transition bg-gray-50"
            placeholder="To (e.g. Shibbari)" />
          <datalist id="to-areas">{KHULNA_AREAS.map(a => <option key={a} value={a} />)}</datalist>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Departure Time</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] transition bg-gray-50" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Seats Available</label>
            <select value={seats} onChange={(e) => setSeats(e.target.value)}
              className="w-full px-3 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] transition bg-gray-50 cursor-pointer">
              <option value="1">1 Seat</option>
              <option value="2">2 Seats</option>
              <option value="3">3 Seats</option>
            </select>
          </div>
        </div>

        <button onClick={handlePost} disabled={posting}
          className="w-full bg-[#1B2A6B] text-white font-bold text-sm py-3.5 rounded-xl hover:bg-[#141F52] transition mt-1 flex items-center justify-center gap-2 disabled:opacity-60">
          {posting ? <Spinner /> : null}
          Publish Ride Offer
        </button>
      </div>
    </div>
  );
}

// ─── ACTIVE RIDE REQUESTS (Real-time) ────────────────────────────
export function ActiveRideRequests() {
  const socket = useSocket();
  const [requests, setRequests] = useState([]);
  const [accepting, setAccepting] = useState(null);
  const [completing, setCompleting] = useState(null);
  const [activeRide, setActiveRide] = useState(null); // accepted ride
  const [notification, setNotification] = useState("");

  // Load pending rides on mount
  useEffect(() => {
    const loadRides = async () => {
      try {
        const res = await getAvailableRides();
        setRequests(res.rides || []);
      } catch (err) {
        console.log("Could not load available rides:", err.message);
      }
    };
    loadRides();
  }, []);

  // Socket — new ride request আসলে add করো
  useEffect(() => {
    if (!socket) return;

    socket.on("ride:new_request", (ride) => {
      setRequests((prev) => {
        // Duplicate check
        if (prev.some((r) => r._id === ride._id)) return prev;
        return [ride, ...prev];
      });
      setNotification("🔔 নতুন ride request!");
      setTimeout(() => setNotification(""), 4000);
    });

    socket.on("ride:taken", ({ rideId }) => {
      setRequests((prev) => prev.filter((r) => r._id !== rideId));
    });

    socket.on("ride:cancelled", (ride) => {
      setRequests((prev) => prev.filter((r) => r._id !== ride._id));
      if (activeRide?._id === ride._id) setActiveRide(null);
    });

    return () => {
      socket.off("ride:new_request");
      socket.off("ride:taken");
      socket.off("ride:cancelled");
    };
  }, [socket, activeRide]);

  const handleAccept = async (rideId) => {
    setAccepting(rideId);
    try {
      const res = await acceptRide(rideId);
      if (res.success) {
        setActiveRide(res.ride);
        setRequests((prev) => prev.filter((r) => r._id !== rideId));
        setNotification("✅ Ride accepted! Passenger notified.");
        setTimeout(() => setNotification(""), 4000);
      }
    } catch (err) {
      alert(err.message || "Could not accept ride. Try again.");
    } finally {
      setAccepting(null);
    }
  };

  const handleComplete = async () => {
    if (!activeRide) return;
    setCompleting(true);
    try {
      const res = await completeRide(activeRide._id);
      if (res.success) {
        setActiveRide(null);
        setNotification("🎉 Ride completed! Payment transferred.");
        setTimeout(() => setNotification(""), 5000);
      }
    } catch (err) {
      alert(err.message || "Could not complete ride.");
    } finally {
      setCompleting(false);
    }
  };

  const handleReject = (rideId) => {
    setRequests((prev) => prev.filter((r) => r._id !== rideId));
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
            <Bell size={16} className="text-[#1B2A6B]" />
          </div>
          <h2 className="text-base font-bold text-gray-900">Ride Requests</h2>
        </div>
        {requests.length > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
            {requests.length}
          </span>
        )}
      </div>

      {/* Notification */}
      {notification && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold px-4 py-2.5 rounded-xl mb-4">
          {notification}
        </div>
      )}

      {/* Active Ride (accepted) */}
      {activeRide && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
          <p className="text-xs font-bold text-green-700 mb-2 uppercase tracking-wide">Active Ride</p>
          <p className="text-sm font-semibold text-gray-800 mb-1">
            {activeRide.pickupLocation} → {activeRide.dropoffLocation}
          </p>
          <p className="text-xs text-gray-500 mb-3">
            Passenger: {activeRide.passenger?.name} • ৳{activeRide.fare}
          </p>
          <button onClick={handleComplete} disabled={completing}
            className="w-full bg-green-600 text-white font-bold text-sm py-2.5 rounded-xl hover:bg-green-700 transition flex items-center justify-center gap-2 disabled:opacity-60">
            {completing ? <Spinner /> : <Check size={14} />}
            Mark as Completed
          </button>
        </div>
      )}

      {/* Table Header */}
      {requests.length > 0 && (
        <div className="grid grid-cols-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">
          <span>PASSENGER</span>
          <span>ROUTE</span>
          <span className="text-right">ACTIONS</span>
        </div>
      )}

      <div className="space-y-3">
        {requests.length === 0 && !activeRide ? (
          <div className="py-8 text-center">
            <p className="text-2xl mb-2">🏍️</p>
            <p className="text-sm text-gray-500">No ride requests yet</p>
            <p className="text-xs text-gray-400 mt-1">Go online to receive requests</p>
          </div>
        ) : (
          requests.slice(0, 5).map((r) => (
            <div key={r._id} className="grid grid-cols-3 items-center py-3 border-t border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-pink-500 flex items-center justify-center text-white font-bold text-xs">
                  {r.passenger?.name?.[0]?.toUpperCase() || "P"}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{r.passenger?.name || "Passenger"}</p>
                  <p className="text-xs text-gray-400">⭐ {r.passenger?.rating || "5.0"}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-700 truncate">{r.pickupLocation} → {r.dropoffLocation}</p>
                <p className="text-xs text-gray-400">Fare: ৳{r.fare}</p>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button onClick={() => handleReject(r._id)}
                  className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-100 transition">
                  <X size={14} />
                </button>
                <button onClick={() => handleAccept(r._id)} disabled={accepting === r._id || !!activeRide}
                  className="w-8 h-8 rounded-lg bg-[#1B2A6B] flex items-center justify-center text-white hover:bg-[#141F52] transition disabled:opacity-50">
                  {accepting === r._id ? <Spinner /> : <Check size={14} />}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
