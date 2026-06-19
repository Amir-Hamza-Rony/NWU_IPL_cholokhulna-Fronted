import { useState, useEffect } from "react";
import { auth, db } from "../../firebase"; 
import {
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import PassengerSidebar from "../../Components/PassengerSidebar";
import PassengerTopbar from "../../Components/PassengerTopbar";

// ─── Toast ───────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: "bg-green-600",
    error: "bg-red-500",
    info: "bg-blue-600",
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl text-white text-sm shadow-lg ${colors[type] ?? "bg-gray-700"}`}>
      {type === "success" && (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )}
      {type === "error" && (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span>{msg}</span>
    </div>
  );
}

// ─── Personal Information Section ─────────────────────────────────────────────
function PersonalInfoSection({ userId, user, showToast }) {
  const [form, setForm] = useState({ name: "", phone: "", gender: "" });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) return;
    getDoc(doc(db, "users", userId)).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setForm({
          name:   d.name   || user?.displayName || "",
          phone:  d.phone  || user?.phoneNumber  || "",
          gender: d.gender || "",
        });
      } else {
        setForm({
          name:   user?.displayName || "",
          phone:  user?.phoneNumber  || "",
          gender: "",
        });
      }
      setLoaded(true);
    });
  }, [userId, user]);

  const handleSave = async () => {
    if (!form.name.trim()) { showToast("Name cannot be empty", "error"); return; }
    setSaving(true);
    try {
      await setDoc(doc(db, "users", userId), {
        name:   form.name.trim(),
        phone:  form.phone.trim(),
        gender: form.gender,
        email:  user?.email || "",
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      showToast("Profile updated successfully!", "success");
    } catch {
      showToast("Failed to save. Try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) return <div className="h-24 flex items-center justify-center text-sm text-gray-400">Loading…</div>;

  return (
    <div className="space-y-4">
      {/* Name */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Full Name</label>
        <input
          type="text"
          placeholder="Enter your full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all"
        />
      </div>

      {/* Email (read-only) */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Email Address</label>
        <input
          type="email"
          value={user?.email || ""}
          disabled
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-sm text-gray-400 cursor-not-allowed outline-none"
        />
        <p className="text-[11px] text-gray-400 mt-1 pl-1">Email cannot be changed</p>
      </div>

      {/* Phone */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Phone Number</label>
        <input
          type="tel"
          placeholder="01XXXXXXXXX"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all"
        />
      </div>

      {/* Gender */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-2">Gender</label>
        <div className="flex gap-2">
          {["Male", "Female", "Other"].map((g) => (
            <button
              key={g}
              onClick={() => setForm({ ...form, gender: g.toLowerCase() })}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all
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
        className="w-full py-2.5 rounded-xl bg-[#1B2A6B] text-white text-sm font-semibold hover:bg-[#141F52] transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
      >
        {saving ? (
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
        {saving ? "Saving…" : "Save Changes"}
      </button>
    </div>
  );
}

// ─── Change Password Modal ────────────────────────────────────────────────────
function ChangePasswordModal({ onClose, showToast }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.current) e.current = "Current password required";
    if (form.next.length < 6) e.next = "Minimum 6 characters";
    if (form.next !== form.confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const user = auth.currentUser;
      const credential = EmailAuthProvider.credential(user.email, form.current);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, form.next);
      showToast("Password changed successfully!", "success");
      onClose();
    } catch (err) {
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setErrors({ current: "Current password is incorrect" });
      } else {
        showToast(err.message, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const strength = (pw) => {
    if (!pw) return 0;
    let s = 0;
    if (pw.length >= 6) s++;
    if (pw.length >= 10) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };
  const str = strength(form.next);
  const strLabel = ["", "Weak", "Fair", "Good", "Strong", "Very Strong"][str];
  const strColor = ["", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-400", "bg-green-500"][str];

  const toggle = (field) => setShowPw((p) => ({ ...p, [field]: !p[field] }));

  const EyeIcon = ({ on }) => (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      {on ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm-3-9C6.477 3 2 9 2 12s4.477 9 10 9 10-6 10-9-4.477-9-10-9z" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-6-10-9 0-.83.19-1.618.527-2.337M6.34 6.34A9.956 9.956 0 0112 5c5.523 0 10 6 10 9 0 1.146-.297 2.225-.82 3.18M15 12a3 3 0 01-4.243 4.243M9.757 9.757A3 3 0 0115 12M3 3l18 18" />
      )}
    </svg>
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-800">Change Password</h2>
              <p className="text-xs text-gray-400">Keep your account secure</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Current Password</label>
            <div className="relative">
              <input type={showPw.current ? "text" : "password"} placeholder="Enter current password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all pr-10 ${errors.current ? "border-red-300 bg-red-50" : "border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-50"}`} />
              <button type="button" onClick={() => toggle("current")} className="absolute right-3 top-1/2 -translate-y-1/2"><EyeIcon on={showPw.current} /></button>
            </div>
            {errors.current && <p className="text-xs text-red-500 mt-1">{errors.current}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">New Password</label>
            <div className="relative">
              <input type={showPw.next ? "text" : "password"} placeholder="Enter new password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all pr-10 ${errors.next ? "border-red-300 bg-red-50" : "border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-50"}`} />
              <button type="button" onClick={() => toggle("next")} className="absolute right-3 top-1/2 -translate-y-1/2"><EyeIcon on={showPw.next} /></button>
            </div>
            {form.next && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1,2,3,4,5].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= str ? strColor : "bg-gray-100"}`} />
                  ))}
                </div>
                <p className={`text-xs font-medium ${str <= 1 ? "text-red-400" : str <= 2 ? "text-orange-400" : str <= 3 ? "text-yellow-500" : "text-green-500"}`}>{strLabel}</p>
              </div>
            )}
            {errors.next && <p className="text-xs text-red-500 mt-1">{errors.next}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Confirm New Password</label>
            <div className="relative">
              <input type={showPw.confirm ? "text" : "password"} placeholder="Re-enter new password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all pr-10 ${errors.confirm ? "border-red-300 bg-red-50" : "border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-50"}`} />
              <button type="button" onClick={() => toggle("confirm")} className="absolute right-3 top-1/2 -translate-y-1/2"><EyeIcon on={showPw.confirm} /></button>
            </div>
            {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm}</p>}
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>}
            {loading ? "Updating…" : "Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Account Modal ─────────────────────────────────────────────────────
function DeleteAccountModal({ onClose, showToast }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const CONFIRM_TEXT = "DELETE";

  const handleDelete = async () => {
    if (confirm !== CONFIRM_TEXT) { setError(`Type "${CONFIRM_TEXT}" to confirm`); return; }
    setLoading(true);
    try {
      const user = auth.currentUser;
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, credential);
      await deleteDoc(doc(db, "users", user.uid));
      await deleteUser(user);
      showToast("Account deleted.", "info");
    } catch (err) {
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setError("Incorrect password");
      } else {
        setError(err.message);
      }
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="px-6 pt-6 pb-4 text-center">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-800">Delete Account</h2>
          <p className="text-sm text-gray-500 mt-1">This action is permanent and cannot be undone.</p>
        </div>
        <div className="px-6 pb-2 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Your Password</label>
            <input type="password" placeholder="Enter your password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-300 focus:ring-2 focus:ring-red-50 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Type <span className="font-bold text-red-500">{CONFIRM_TEXT}</span> to confirm</label>
            <input type="text" placeholder={CONFIRM_TEXT} value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-300 focus:ring-2 focus:ring-red-50 transition-all" />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
        <div className="flex gap-3 px-6 py-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={handleDelete} disabled={loading || confirm !== CONFIRM_TEXT || !password} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>}
            {loading ? "Deleting…" : "Delete My Account"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Section Wrapper ──────────────────────────────────────────────────────────
function SettingCard({ title, subtitle, icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-50">
        <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600">{icon}</div>
        <div>
          <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ─── Payment Method Section ───────────────────────────────────────────────────
const PAYMENT_METHODS = [
  { id: "bkash",  label: "bKash",  color: "bg-pink-50 text-pink-600 border-pink-200",     logo: "b" },
  { id: "nagad",  label: "Nagad",  color: "bg-orange-50 text-orange-600 border-orange-200", logo: "n" },
  { id: "rocket", label: "Rocket", color: "bg-purple-50 text-purple-600 border-purple-200", logo: "r" },
];

function PaymentSection({ userId, showToast }) {
  const [methods, setMethods] = useState({ bkash: "", nagad: "", rocket: "" });
  const [saving, setSaving] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) return;
    getDoc(doc(db, "users", userId)).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setMethods({ bkash: d.payment?.bkash || "", nagad: d.payment?.nagad || "", rocket: d.payment?.rocket || "" });
      }
      setLoaded(true);
    });
  }, [userId]);

  const saveMethod = async (id) => {
    const num = methods[id].trim();
    const digits = num.replace(/\D/g, "");
    if (!num) { showToast("Enter a number first", "error"); return; }
    if (digits.length !== 11) { showToast("Enter a valid 11-digit number", "error"); return; }
    setSaving(id);
    try {
      await setDoc(doc(db, "users", userId), { payment: { [id]: num } }, { merge: true });
      showToast(`${PAYMENT_METHODS.find((m) => m.id === id).label} number saved!`, "success");
    } catch {
      showToast("Failed to save. Try again.", "error");
    } finally {
      setSaving(null);
    }
  };

  if (!loaded) return <div className="h-24 flex items-center justify-center text-sm text-gray-400">Loading…</div>;

  return (
    <div className="space-y-4">
      {PAYMENT_METHODS.map(({ id, label, color, logo }) => (
        <div key={id} className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-sm uppercase flex-shrink-0 ${color}`}>{logo}</div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 mb-1">{label} Number</label>
            <div className="flex gap-2">
              <input type="tel" placeholder="01XXXXXXXXX" maxLength={11} value={methods[id]} onChange={(e) => setMethods({ ...methods, [id]: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all" />
              <button onClick={() => saveMethod(id)} disabled={saving === id} className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-medium hover:bg-gray-700 transition-colors disabled:opacity-50 flex items-center gap-1.5">
                {saving === id ? (
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                )}
                Save
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Notification Section ─────────────────────────────────────────────────────
const NOTIF_PREFS = [
  { id: "ride_updates",   label: "Ride Updates",           desc: "Get notified when your ride status changes" },
  { id: "promotions",     label: "Promotions & Offers",    desc: "Deals, discounts and special offers" },
  { id: "payment_alerts", label: "Payment Alerts",         desc: "Transaction confirmations and receipts" },
  { id: "chat_messages",  label: "Chat Messages",          desc: "Messages from your driver" },
  { id: "app_updates",    label: "App Updates",            desc: "New features and important announcements" },
];

function NotificationSection({ userId, showToast }) {
  const [prefs, setPrefs] = useState({});
  const [saving, setSaving] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) return;
    getDoc(doc(db, "users", userId)).then((snap) => {
      const defaults = NOTIF_PREFS.reduce((a, p) => ({ ...a, [p.id]: true }), {});
      setPrefs(snap.exists() ? { ...defaults, ...(snap.data().notifications || {}) } : defaults);
      setLoaded(true);
    });
  }, [userId]);

  const toggle = async (id) => {
    const next = { ...prefs, [id]: !prefs[id] };
    setPrefs(next);
    setSaving(id);
    try {
      await setDoc(doc(db, "users", userId), { notifications: { [id]: next[id] } }, { merge: true });
      showToast(`${NOTIF_PREFS.find((p) => p.id === id).label} ${next[id] ? "enabled" : "disabled"}`, "success");
    } catch {
      setPrefs(prefs);
      showToast("Failed to update preference", "error");
    } finally {
      setSaving(null);
    }
  };

  if (!loaded) return <div className="h-24 flex items-center justify-center text-sm text-gray-400">Loading…</div>;

  return (
    <div className="divide-y divide-gray-50">
      {NOTIF_PREFS.map(({ id, label, desc }) => (
        <div key={id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
          <div className="flex-1 pr-4">
            <p className="text-sm font-medium text-gray-800">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
          </div>
          <button onClick={() => toggle(id)} disabled={saving === id} className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0 disabled:opacity-70 focus:outline-none ${prefs[id] ? "bg-blue-600" : "bg-gray-200"}`}>
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${prefs[id] ? "translate-x-5" : "translate-x-0"}`} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PassengerAccountSettings() {
  const [user, setUser] = useState(null);
  const [showPwModal, setShowPwModal] = useState(false);
  const [showDelModal, setShowDelModal] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(setUser);
    return unsub;
  }, []);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <PassengerSidebar />

      <div className="ml-64 flex-1 flex flex-col">
        <PassengerTopbar title="Profile Settings" />

        <main className="p-8 flex-1 max-w-2xl">
          <div className="mb-8">
            <h1 className="text-xl font-bold text-gray-900">Profile Settings</h1>
            <p className="text-sm text-gray-500 mt-1">Manage your personal info, password and preferences</p>
          </div>

          <div className="space-y-5">

            {/* ── Personal Information (NEW) ── */}
            <SettingCard
              title="Personal Information"
              subtitle="Update your name, phone number and gender"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              }
            >
              <PersonalInfoSection userId={user?.uid} user={user} showToast={showToast} />
            </SettingCard>

            {/* ── Change Password ── */}
            <SettingCard
              title="Change Password"
              subtitle="Update your login password"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Keep your account secure</p>
                <button onClick={() => setShowPwModal(true)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
                  Change Password
                </button>
              </div>
            </SettingCard>

            {/* ── Payment Methods ── */}
            <SettingCard
              title="Payment Methods"
              subtitle="Save your mobile banking numbers"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              }
            >
              <PaymentSection userId={user?.uid} showToast={showToast} />
            </SettingCard>

            {/* ── Notification Preferences ── */}
            <SettingCard
              title="Notification Preferences"
              subtitle="Choose what you want to be notified about"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              }
            >
              <NotificationSection userId={user?.uid} showToast={showToast} />
            </SettingCard>

            {/* ── Delete Account ── */}
            <div className="bg-red-50 border border-red-100 rounded-2xl px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-red-700">Delete Account</h3>
                  <p className="text-xs text-red-400 mt-1 leading-relaxed">Permanently delete your account and all associated data. This action cannot be undone.</p>
                </div>
                <button onClick={() => setShowDelModal(true)} className="flex-shrink-0 px-4 py-2 rounded-xl border border-red-300 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors">
                  Delete Account
                </button>
              </div>
            </div>

          </div>
        </main>
      </div>

      {showPwModal && <ChangePasswordModal onClose={() => setShowPwModal(false)} showToast={showToast} />}
      {showDelModal && <DeleteAccountModal onClose={() => setShowDelModal(false)} showToast={showToast} />}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
