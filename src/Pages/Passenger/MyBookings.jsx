import { useState, useEffect } from "react";
import PassengerSidebar from "../../Components/PassengerSidebar";
import PassengerTopbar from "../../Components/PassengerTopbar";
import { getMyRides, cancelRide } from "../../services/api.service";

const RIDE_TYPES = {
  bike:     { label: "Bike",     icon: "🏍️" },
  cng:      { label: "CNG",      icon: "🛺" },
  car:      { label: "Car",      icon: "🚗" },
  microbus: { label: "Microbus", icon: "🚐" },
};

const STATUS_CONFIG = {
  Pending:   { bg: "bg-yellow-100", text: "text-yellow-700", dot: "bg-yellow-400", label: "Searching" },
  Accepted:  { bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-500",   label: "Driver Found" },
  Ongoing:   { bg: "bg-indigo-100", text: "text-indigo-700", dot: "bg-indigo-500", label: "Ongoing" },
  Completed: { bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500",  label: "Completed" },
  Cancelled: { bg: "bg-red-100",    text: "text-red-700",    dot: "bg-red-400",    label: "Cancelled" },
};

const TABS = [
  { id: "all",       label: "All" },
  { id: "active",    label: "Active" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

function Spinner({ sm }) {
  return (
    <svg className={`animate-spin ${sm ? "w-3.5 h-3.5" : "w-5 h-5"}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}

function StatusBadge({ status }) {
  const s = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.dot} ${status === "Pending" ? "animate-pulse" : ""}`} />
      {s.label}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-BD", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function formatDateShort(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-BD", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function RideDetailModal({ ride, onClose, onCancel, cancelling }) {
  const type = RIDE_TYPES[ride.rideType] || RIDE_TYPES.cng;
  const canCancel = ride.status === "Pending" || ride.status === "Accepted";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{type.icon}</span>
            <div>
              <h2 className="text-base font-semibold text-gray-800">{type.label} Ride</h2>
              <p className="text-xs text-gray-400">{formatDate(ride.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={ride.status} />
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400">✕</button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center mt-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <div className="w-0.5 h-10 bg-gray-300 my-1" />
                <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Pickup</p>
                  <p className="text-sm font-semibold text-gray-800">{ride.pickupLocation}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Destination</p>
                  <p className="text-sm font-semibold text-gray-800">{ride.dropoffLocation}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 mb-1">Fare</p>
                <p className="text-2xl font-bold text-gray-900">৳{ride.fare}</p>
              </div>
            </div>
          </div>

          {ride.rider && (
            <div className="flex items-center gap-3 bg-blue-50 rounded-xl px-4 py-3">
              <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold">
                {ride.rider.name?.[0] || "R"}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{ride.rider.name}</p>
                <p className="text-xs text-gray-500">{ride.rider.phone || "Driver"}</p>
              </div>
              {ride.rider.phone && (
                <a href={`tel:${ride.rider.phone}`} className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm">📞</a>
              )}
            </div>
          )}

          {ride.note && (
            <div className="bg-amber-50 rounded-xl px-4 py-3 border border-amber-100">
              <p className="text-xs text-amber-600 font-medium mb-1">📝 Your Note</p>
              <p className="text-sm text-gray-700">{ride.note}</p>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
            <span>Ride ID</span>
            <span className="font-mono text-gray-500">{ride._id?.slice(0, 12).toUpperCase()}</span>
          </div>
        </div>

        {canCancel && (
          <div className="px-6 pb-6">
            <button
              onClick={() => onCancel(ride._id)}
              disabled={cancelling}
              className="w-full py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {cancelling && <Spinner sm />}
              Cancel this Ride
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function RideCard({ ride, onClick }) {
  const type = RIDE_TYPES[ride.rideType] || RIDE_TYPES.cng;
  return (
    <div onClick={onClick} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all cursor-pointer p-5 group">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-blue-50 transition-colors">
          {type.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{ride.pickupLocation}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-gray-300 text-xs">↓</span>
                <p className="text-sm text-gray-500 truncate">{ride.dropoffLocation}</p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-base font-bold text-gray-900">৳{ride.fare}</p>
              <p className="text-xs text-gray-400">{type.label}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusBadge status={ride.status} />
              {ride.rider?.name && <span className="text-xs text-gray-400">• {ride.rider.name}</span>}
            </div>
            <span className="text-xs text-gray-400">{formatDateShort(ride.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsBar({ rides }) {
  const total     = rides.length;
  const completed = rides.filter((r) => r.status === "Completed").length;
  const cancelled = rides.filter((r) => r.status === "Cancelled").length;
  const spent     = rides.filter((r) => r.status === "Completed").reduce((s, r) => s + (r.fare || 0), 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {[
        { label: "Total Rides", value: total,       icon: "🚗" },
        { label: "Completed",   value: completed,   icon: "✅" },
        { label: "Cancelled",   value: cancelled,   icon: "❌" },
        { label: "Total Spent", value: `৳${spent}`, icon: "💰" },
      ].map((c) => (
        <div key={c.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3.5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-400">{c.label}</p>
            <span className="text-base">{c.icon}</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{c.value}</p>
        </div>
      ))}
    </div>
  );
}

export default function MyBookings() {
  const [rides, setRides]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [tab, setTab]               = useState("all");
  const [search, setSearch]         = useState("");
  const [selected, setSelected]     = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    getMyRides()
      .then((data) => setRides(data.rides || []))
      .catch(() => setRides([]))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (rideId) => {
    setCancelling(true);
    try {
      await cancelRide(rideId);
      setRides((prev) => prev.map((r) => r._id === rideId ? { ...r, status: "Cancelled" } : r));
      setSelected((prev) => prev ? { ...prev, status: "Cancelled" } : null);
    } catch {
      alert("Failed to cancel. Try again.");
    } finally {
      setCancelling(false);
    }
  };

  const filtered = rides.filter((r) => {
    const matchTab =
      tab === "all"       ? true :
      tab === "active"    ? ["Pending", "Accepted", "Ongoing"].includes(r.status) :
      tab === "completed" ? r.status === "Completed" :
      tab === "cancelled" ? r.status === "Cancelled" : true;

    const matchSearch =
      !search ||
      r.pickupLocation?.toLowerCase().includes(search.toLowerCase()) ||
      r.dropoffLocation?.toLowerCase().includes(search.toLowerCase()) ||
      r.rider?.name?.toLowerCase().includes(search.toLowerCase());

    return matchTab && matchSearch;
  });

  const tabCount = (id) => {
    if (id === "all")       return rides.length;
    if (id === "active")    return rides.filter((r) => ["Pending","Accepted","Ongoing"].includes(r.status)).length;
    if (id === "completed") return rides.filter((r) => r.status === "Completed").length;
    if (id === "cancelled") return rides.filter((r) => r.status === "Cancelled").length;
    return 0;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <PassengerSidebar />
      <div className="ml-64 flex-1 flex flex-col">
        <PassengerTopbar />
        <main className="p-8 flex-1">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-sm text-gray-500 mt-1">View and manage all your rides</p>
          </div>

          {!loading && rides.length > 0 && <StatsBar rides={rides} />}

          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1 max-w-xs">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search by location or driver…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-4 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 bg-white"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 text-xs">✕</button>
              )}
            </div>

            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              {TABS.map((t) => {
                const count = tabCount(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                      tab === t.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {t.label}
                    {count > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.id ? "bg-blue-100 text-blue-600" : "bg-gray-200 text-gray-500"}`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Spinner />
              <p className="text-sm text-gray-400">Loading your rides…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <span className="text-5xl">{search ? "🔍" : "🚗"}</span>
              <p className="text-base font-semibold text-gray-700">{search ? "No results found" : "No rides here"}</p>
              <p className="text-sm text-gray-400">{search ? `No rides match "${search}"` : "Your rides will appear here"}</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {filtered.map((ride) => (
                <RideCard key={ride._id} ride={ride} onClick={() => setSelected(ride)} />
              ))}
            </div>
          )}
        </main>
      </div>

      {selected && (
        <RideDetailModal
          ride={selected}
          onClose={() => setSelected(null)}
          onCancel={handleCancel}
          cancelling={cancelling}
        />
      )}
    </div>
  );
}