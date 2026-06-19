import { useState, useEffect, useRef } from "react";
import { auth } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { useSocket } from "../../context/SocketContext";
import {
  requestRide,
  cancelRide,
  getMyRides,
} from "../services/api.service";

// ─── Constants ────────────────────────────────────────────────────────────────
const KHULNA_AREAS = [
  "Khalishpur", "Sonadanga", "Boyra", "Daulatpur", "Shiromoni",
  "Rupsha", "Khan Jahan Ali", "Gollamari", "Nirala", "Kazidanga",
  "Tootpara", "Fulbarigate", "Feriwala", "KDA Avenue", "Majhirghat",
  "Circuit House", "Shib Bari More", "Haji Muhammad Mohsin Road",
  "Sankharipotti", "Mirzapur", "Boro Bazar", "Dakbangla More",
];

const RIDE_TYPES = [
  { id: "bike",     label: "Bike",     icon: "🏍️", base: 30,  perKm: 8  },
  { id: "cng",      label: "CNG",      icon: "🛺", base: 50,  perKm: 12 },
  { id: "car",      label: "Car",      icon: "🚗", base: 80,  perKm: 18 },
  { id: "microbus", label: "Microbus", icon: "🚐", base: 120, perKm: 22 },
];

function estimateFare(from, to, type) {
  if (!from || !to || from === to) return 0;
  const fi = KHULNA_AREAS.indexOf(from);
  const ti = KHULNA_AREAS.indexOf(to);
  const km = Math.max(1, Math.abs(fi - ti) * 1.4);
  const t = RIDE_TYPES.find((r) => r.id === type);
  return Math.round(t.base + km * t.perKm);
}

function StatusBadge({ status }) {
  const s = status?.toLowerCase();
  const map = {
    pending:   { bg: "bg-yellow-100", text: "text-yellow-700", dot: "bg-yellow-400", label: "Searching..." },
    accepted:  { bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-500",   label: "Driver Found"  },
    ongoing:   { bg: "bg-indigo-100", text: "text-indigo-700", dot: "bg-indigo-500", label: "On the way"   },
    completed: { bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500",  label: "Completed"    },
    cancelled: { bg: "bg-red-100",    text: "text-red-700",    dot: "bg-red-400",    label: "Cancelled"    },
  };
  const st = map[s] || map.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${st.bg} ${st.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${st.dot} ${s === "pending" ? "animate-pulse" : ""}`} />
      {st.label}
    </span>
  );
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}

function LocationInput({ label, value, onChange, placeholder, icon }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(value);
  const ref = useRef();

  useEffect(() => { setQ(value); }, [value]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = KHULNA_AREAS.filter((a) => a.toLowerCase().includes(q.toLowerCase()) && a !== value);

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{icon}</span>
        <input
          type="text" value={q} placeholder={placeholder}
          onChange={(e) => { setQ(e.target.value); setOpen(true); onChange(""); }}
          onFocus={() => setOpen(true)}
          className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all bg-white"
        />
        {q && (
          <button onClick={() => { setQ(""); onChange(""); setOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">✕</button>
        )}
      </div>
      {open && filtered.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full bg-white border border-gray-100 rounded-xl shadow-lg max-h-44 overflow-y-auto">
          {filtered.map((area) => (
            <li key={area} onMouseDown={() => { setQ(area); onChange(area); setOpen(false); }}
              className="px-4 py-2.5 text-sm hover:bg-blue-50 cursor-pointer text-gray-700 first:rounded-t-xl last:rounded-b-xl">
              {area}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ActiveRideCard({ ride, onCancel, cancelling }) {
  const type = RIDE_TYPES.find((r) => r.id === ride.rideType) || RIDE_TYPES[1];
  const status = ride.status?.toLowerCase();

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden mb-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{type.icon}</span>
          <span className="text-white font-medium text-sm">Active Ride</span>
        </div>
        <StatusBadge status={ride.status} />
      </div>
      <div className="px-5 py-4">
        <div className="flex items-start gap-3 mb-4">
          <div className="flex flex-col items-center mt-1">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <div className="w-0.5 h-8 bg-gray-200 my-1" />
            <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-xs text-gray-400">From</p>
              <p className="text-sm font-medium text-gray-800">{ride.pickupLocation}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">To</p>
              <p className="text-sm font-medium text-gray-800">{ride.dropoffLocation}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Fare</p>
            <p className="text-lg font-bold text-gray-900">৳{ride.fare}</p>
            <p className="text-xs text-gray-400">{type.label}</p>
          </div>
        </div>

        {(status === "accepted" || status === "ongoing") && ride.rider && (
          <div className="bg-blue-50 rounded-xl px-4 py-3 mb-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-sm">
              {ride.rider?.name?.[0] || "D"}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{ride.rider?.name || "Driver"}</p>
              <p className="text-xs text-gray-500">{ride.rider?.phone || "Driver on the way"}</p>
            </div>
            {ride.rider?.phone && (
              <a href={`tel:${ride.rider.phone}`} className="ml-auto w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white">📞</a>
            )}
          </div>
        )}

        {status === "pending" && (
          <div className="flex items-center gap-3 bg-yellow-50 rounded-xl px-4 py-3 mb-4">
            <Spinner />
            <p className="text-sm text-yellow-700">Looking for a driver nearby…</p>
          </div>
        )}

        {(status === "pending" || status === "accepted") && (
          <button onClick={() => onCancel(ride._id)} disabled={cancelling}
            className="w-full py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {cancelling ? <Spinner /> : null}
            Cancel Ride
          </button>
        )}
      </div>
    </div>
  );
}

export default function FindRideSection() {
  const [user] = useAuthState(auth);
  const socket = useSocket();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [rideType, setRideType] = useState("cng");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [booking, setBooking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
  const [recentRides, setRecentRides] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [tab, setTab] = useState("book");
  const [notification, setNotification] = useState(null);

  const fare = estimateFare(from, to, rideType);

  const loadRides = async () => {
    try {
      const res = await getMyRides();
      const allRides = res.rides || [];
      const active = allRides.find((r) => ["Pending", "Accepted", "Ongoing"].includes(r.status));
      setActiveRide(active || null);
      const recent = allRides.filter((r) => ["Completed", "Cancelled"].includes(r.status));
      setRecentRides(recent.slice(0, 10));
    } catch (err) {
      console.error("Rides load error:", err);
    } finally {
      setLoadingRecent(false);
    }
  };

  useEffect(() => { loadRides(); }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on("ride:accepted", ({ ride, rider }) => {
      setActiveRide(ride);
      setNotification(`🏍️ ${rider.name} আপনার ride accept করেছে!`);
      setTimeout(() => setNotification(null), 5000);
    });

    socket.on("ride:completed", () => {
      setNotification("✅ Ride completed! Payment processed.");
      setTimeout(() => setNotification(null), 5000);
      loadRides();
    });

    return () => {
      socket.off("ride:accepted");
      socket.off("ride:completed");
    };
  }, [socket]);

  const handleBook = async () => {
    if (!from || !to) return;
    if (from === to) { alert("Pickup and destination cannot be the same!"); return; }
    setBooking(true);
    try {
      await requestRide({ pickupLocation: from, dropoffLocation: to, fare, rideType, note: note.trim(), paymentMethod });
      setFrom(""); setTo(""); setNote("");
      await loadRides();
    } catch (err) {
      alert(err.message || "Failed to book. Try again.");
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (rideId) => {
    setCancelling(true);
    try {
      await cancelRide(rideId);
      setActiveRide(null);
      await loadRides();
    } catch {
      alert("Failed to cancel.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-2xl w-full">
      {notification && (
        <div className="mb-4 bg-blue-50 border border-blue-200 text-blue-700 text-sm font-semibold px-5 py-3 rounded-xl">
          {notification}
        </div>
      )}

      {activeRide && <ActiveRideCard ride={activeRide} onCancel={handleCancel} cancelling={cancelling} />}

      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-5 w-fit">
        {[{ id: "book", label: "Book a Ride" }, { id: "history", label: "Ride History" }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === t.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "book" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50">
            <h2 className="text-base font-semibold text-gray-800">Find a Ride</h2>
            <p className="text-xs text-gray-400 mt-0.5">Book your ride anywhere in Khulna</p>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div className="relative">
              <LocationInput label="Pickup Location" value={from} onChange={setFrom} placeholder="Where are you?" icon="📍" />
              <button onClick={() => { setFrom(to); setTo(from); }}
                className="absolute right-0 top-6 w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 flex items-center justify-center text-gray-500 hover:text-blue-600 transition-all z-10">⇅</button>
            </div>
            <LocationInput label="Destination" value={to} onChange={setTo} placeholder="Where to go?" icon="🏁" />

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Ride Type</label>
              <div className="grid grid-cols-4 gap-2">
                {RIDE_TYPES.map((r) => (
                  <button key={r.id} onClick={() => setRideType(r.id)}
                    className={`flex flex-col items-center py-3 px-2 rounded-xl border transition-all ${rideType === r.id ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 hover:border-gray-300 text-gray-600"}`}>
                    <span className="text-xl mb-1">{r.icon}</span>
                    <span className="text-xs font-medium">{r.label}</span>
                    <span className="text-xs text-gray-400 mt-0.5">৳{r.base}+</span>
                  </button>
                ))}
              </div>
            </div>

            {fare > 0 && (
              <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl px-4 py-3 border border-blue-100">
                <div>
                  <p className="text-xs text-gray-500">Estimated Fare</p>
                  <p className="text-xl font-bold text-blue-700">৳{fare}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">{from} → {to}</p>
                  <p className="text-xs text-gray-400">{RIDE_TYPES.find(r => r.id === rideType)?.label}</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "Cash on Delivery", label: "💵 Cash on Delivery" },
                  { id: "Wallet", label: "💳 Wallet" },
                ].map((m) => (
                  <button key={m.id} onClick={() => setPaymentMethod(m.id)}
                    className={`py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${paymentMethod === m.id ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Note for Driver <span className="text-gray-300">(optional)</span></label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Please call when arrived" rows={2} maxLength={200}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all resize-none" />
            </div>

            <button onClick={handleBook} disabled={booking || !from || !to || !!activeRide}
              className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-blue-200">
              {booking ? <Spinner /> : null}
              {activeRide ? "You have an active ride" : booking ? "Booking…" : "Book Now"}
            </button>
            {activeRide && <p className="text-center text-xs text-gray-400">Cancel your active ride to book a new one</p>}
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Ride History</h2>
              <p className="text-xs text-gray-400 mt-0.5">Your past rides</p>
            </div>
            <span className="text-xs text-gray-400">{recentRides.length} rides</span>
          </div>
          <div className="divide-y divide-gray-50">
            {loadingRecent ? (
              <div className="py-12 flex flex-col items-center gap-3"><Spinner /><p className="text-sm text-gray-400">Loading rides…</p></div>
            ) : recentRides.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-3xl mb-2">🚗</p>
                <p className="text-sm font-medium text-gray-700">No rides yet</p>
                <p className="text-xs text-gray-400 mt-1">Your completed rides will appear here</p>
              </div>
            ) : (
              recentRides.map((ride) => {
                const type = RIDE_TYPES.find((r) => r.id === ride.rideType) || RIDE_TYPES[1];
                const date = ride.createdAt ? new Date(ride.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" }) : "—";
                return (
                  <div key={ride._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">{type.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium text-gray-800 truncate">{ride.pickupLocation}</p>
                          <span className="text-gray-300 text-xs flex-shrink-0">→</span>
                          <p className="text-sm text-gray-600 truncate">{ride.dropoffLocation}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="text-xs text-gray-400">{date}</p>
                          <StatusBadge status={ride.status} />
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold text-gray-900">৳{ride.fare}</p>
                        <p className="text-xs text-gray-400">{type.label}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
