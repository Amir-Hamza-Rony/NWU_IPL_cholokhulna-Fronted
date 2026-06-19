import { useState, useEffect } from "react";
import { User, Mail, Phone, Save, CheckCircle, AlertCircle } from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import PassengerSidebar from "../components/PassengerSidebar";
import PassengerTopbar from "../components/PassengerTopbar";

export default function PassengerProfile() {
  const [user] = useAuthState(auth);
  const [form, setForm] = useState({ name: "", email: "", phone: "", gender: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null); // { type: "success" | "error", msg }

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setForm({
            name:   data.name   || user.displayName || "",
            email:  data.email  || user.email        || "",
            phone:  data.phone  || user.phoneNumber  || "",
            gender: data.gender || "",
          });
        } else {
          setForm({
            name:   user.displayName || "",
            email:  user.email        || "",
            phone:  user.phoneNumber  || "",
            gender: "",
          });
        }
      } catch {
        setForm({
          name:   user.displayName || "",
          email:  user.email        || "",
          phone:  "",
          gender: "",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid), {
        name:   form.name,
        email:  form.email,
        phone:  form.phone,
        gender: form.gender,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      setToast({ type: "success", msg: "Profile updated successfully!" });
    } catch {
      setToast({ type: "error", msg: "Failed to save. Please try again." });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const initials = user?.displayName
    ? user.displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  const joinedDate = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", year: "numeric",
      })
    : "";

  return (
    <div className="flex min-h-screen bg-gray-50">
      <PassengerSidebar />

      <div className="flex-1 ml-64 flex flex-col">
        <PassengerTopbar title="Profile Settings" />

        <main className="flex-1 p-8 max-w-2xl w-full mx-auto">

          {/* Toast */}
          {toast && (
            <div className={`mb-6 flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-semibold shadow
              ${toast.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-600 border border-red-200"}`}
            >
              {toast.type === "success"
                ? <CheckCircle size={17} />
                : <AlertCircle size={17} />}
              {toast.msg}
            </div>
          )}

          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

            {/* Top Banner */}
            <div className="h-20 bg-gradient-to-r from-[#1B2A6B] to-[#2d42a0]" />

            {/* Avatar area */}
            <div className="px-8 pb-6 -mt-10">
              <div className="flex items-end gap-4 mb-6">
                <div className="w-20 h-20 rounded-full bg-[#1B2A6B] border-4 border-white flex items-center justify-center text-white font-bold text-2xl shadow">
                  {initials}
                </div>
                <div className="mb-2">
                  <p className="text-base font-bold text-gray-800">{user?.displayName || "User"}</p>
                  <p className="text-xs text-gray-400">Member since {joinedDate}</p>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center py-10">
                  <div className="w-8 h-8 border-[3px] border-[#1B2A6B] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="flex flex-col gap-5">

                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Full Name</label>
                    <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] focus-within:ring-2 focus-within:ring-[#1B2A6B]/10 transition bg-white">
                      <User size={15} className="text-[#1B2A6B] flex-shrink-0" />
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Enter your full name"
                        className="flex-1 text-sm text-gray-700 outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Address</label>
                    <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                      <Mail size={15} className="text-gray-400 flex-shrink-0" />
                      <input
                        type="email"
                        value={form.email}
                        disabled
                        className="flex-1 text-sm text-gray-400 outline-none bg-transparent cursor-not-allowed"
                      />
                    </div>
                    <p className="text-[11px] text-gray-400 pl-1">Email cannot be changed here</p>
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone Number</label>
                    <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] focus-within:ring-2 focus-within:ring-[#1B2A6B]/10 transition bg-white">
                      <Phone size={15} className="text-[#1B2A6B] flex-shrink-0" />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+880 1XXXXXXXXX"
                        className="flex-1 text-sm text-gray-700 outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Gender</label>
                    <div className="flex gap-3">
                      {["male", "female", "other"].map((g) => (
                        <button
                          key={g}
                          onClick={() => setForm({ ...form, gender: g })}
                          className={`flex-1 py-3 rounded-xl text-sm font-semibold capitalize border transition
                            ${form.gender === g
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
                    className="mt-2 w-full bg-[#1B2A6B] text-white text-sm font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#141F52] transition disabled:opacity-60"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
