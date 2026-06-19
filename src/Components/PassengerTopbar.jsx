import { Bell, Wallet, X, User, Mail, Phone, Save, CheckCircle, AlertCircle, Venus, Mars, CircleUserRound } from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function PassengerTopbar({ title }) {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", gender: "" });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const panelRef = useRef(null);

  const initials = user?.displayName
    ? user.displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  // Close panel on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Load profile from Firestore
  const handleOpen = async () => {
    setOpen((prev) => !prev);
    if (!loaded && user) {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setForm({
            name:   d.name   || user.displayName || "",
            phone:  d.phone  || user.phoneNumber  || "",
            gender: d.gender || "",
          });
        } else {
          setForm({
            name:   user.displayName || "",
            phone:  user.phoneNumber  || "",
            gender: "",
          });
        }
      } catch {
        setForm({ name: user.displayName || "", phone: "", gender: "" });
      }
      setLoaded(true);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setToast({ type: "error", msg: "Name cannot be empty" });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid), {
        name:      form.name.trim(),
        phone:     form.phone.trim(),
        gender:    form.gender,
        email:     user.email || "",
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      setToast({ type: "success", msg: "Profile saved!" });
    } catch {
      setToast({ type: "error", msg: "Failed to save. Try again." });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const joinedDate = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", year: "numeric",
      })
    : "";

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-200 px-8 flex items-center justify-between sticky top-0 z-40">

        {/* Page Title */}
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* Notification Bell */}
          <button className="relative w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition">
            <Bell size={17} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </button>

          {/* Wallet */}
          <button
            onClick={() => navigate("/passenger/wallet")}
            className="flex items-center gap-2 bg-[#1B2A6B] text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-[#141F52] transition"
          >
            <Wallet size={15} />
            Wallet
          </button>

          {/* User Avatar — click to open profile panel */}
          <button
            onClick={handleOpen}
            className="flex items-center gap-2 hover:bg-gray-50 px-2 py-1 rounded-xl transition"
          >
            <div className="text-right">
              <p className="text-sm font-bold text-gray-800">{user?.displayName || "User"}</p>
              <p className="text-xs text-gray-400">{user?.email || ""}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#1B2A6B] flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
          </button>
        </div>
      </header>

      {/* Profile Dropdown Panel */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-[45]" onClick={() => setOpen(false)} />

          {/* Panel */}
          <div
            ref={panelRef}
            className="fixed top-16 right-6 z-[50] w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
            style={{ animation: "dropIn 0.18s ease-out both" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1B2A6B] flex items-center justify-center text-white font-bold text-sm">
                  {initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{user?.displayName || "User"}</p>
                  <p className="text-[11px] text-gray-400">Joined {joinedDate}</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 transition"
              >
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            {!loaded ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-6 h-6 border-[3px] border-[#1B2A6B] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="px-5 py-4 flex flex-col gap-3">

                {/* Toast inside panel */}
                {toast && (
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold
                    ${toast.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                    {toast.type === "success" ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
                    {toast.msg}
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Full Name</label>
                  <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#1B2A6B] focus-within:ring-2 focus-within:ring-[#1B2A6B]/10 transition">
                    <User size={13} className="text-[#1B2A6B] flex-shrink-0" />
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="flex-1 text-sm text-gray-700 outline-none bg-transparent"
                    />
                  </div>
                </div>

                {/* Email (read-only) */}
                <div>
                  <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Email</label>
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5">
                    <Mail size={13} className="text-gray-400 flex-shrink-0" />
                    <p className="text-sm text-gray-400 truncate">{user?.email || "—"}</p>
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Phone</label>
                  <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#1B2A6B] focus-within:ring-2 focus-within:ring-[#1B2A6B]/10 transition">
                    <Phone size={13} className="text-[#1B2A6B] flex-shrink-0" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="flex-1 text-sm text-gray-700 outline-none bg-transparent"
                    />
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Gender</label>
                  <div className="flex gap-2">
                    {["Male", "Female", "Other"].map((g) => (
                      <button
                        key={g}
                        onClick={() => setForm({ ...form, gender: g.toLowerCase() })}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition
                          ${form.gender === g.toLowerCase()
                            ? "bg-[#1B2A6B] text-white border-[#1B2A6B]"
                            : "bg-white text-gray-500 border-gray-200 hover:border-[#1B2A6B] hover:text-[#1B2A6B]"
                          }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Save Button */}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="mt-1 w-full bg-[#1B2A6B] text-white text-sm font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#141F52] transition disabled:opacity-60"
                >
                  {saving
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Save size={14} />
                  }
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
