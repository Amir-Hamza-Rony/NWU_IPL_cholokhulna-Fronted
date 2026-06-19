import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import { Bike, Mail, Lock, Eye, EyeOff, User } from "lucide-react";

export default function SignUp() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [role, setRole] = useState("passenger");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPass) { setError("Passwords do not match."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }

    setLoading(true);
    try {
      // ১. Firebase register
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });

      // ২. Backend register — JWT নাও
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem("ck_token", data.token);
        localStorage.setItem("ck_role", data.user.role);
      }

      if (role === "rider") navigate("/rider");
      else navigate("/passenger");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please sign in.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Bike className="text-[#1B2A6B]" size={28} />
            <span className="text-[#1B2A6B] font-extrabold text-2xl">CholoKhulna</span>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Join Khulna's #1 ride sharing platform</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
            <button type="button" onClick={() => setRole("passenger")}
              className={`py-2.5 rounded-lg text-sm font-bold transition ${role === "passenger" ? "bg-white text-[#1B2A6B] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              🧍 Passenger
            </button>
            <button type="button" onClick={() => setRole("rider")}
              className={`py-2.5 rounded-lg text-sm font-bold transition ${role === "rider" ? "bg-white text-[#1B2A6B] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              🏍️ Rider
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-5">{error}</div>
          )}

          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Full Name</label>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] focus-within:ring-1 focus-within:ring-[#1B2A6B] transition">
                <User size={15} className="text-gray-400" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent" placeholder="Your full name" required />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Email Address</label>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] focus-within:ring-1 focus-within:ring-[#1B2A6B] transition">
                <Mail size={15} className="text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent" placeholder="you@example.com" required />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Password</label>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] focus-within:ring-1 focus-within:ring-[#1B2A6B] transition">
                <Lock size={15} className="text-gray-400" />
                <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent" placeholder="Min. 6 characters" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Confirm Password</label>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] focus-within:ring-1 focus-within:ring-[#1B2A6B] transition">
                <Lock size={15} className="text-gray-400" />
                <input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent" placeholder="Re-enter password" required />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-[#1B2A6B] text-white font-bold py-3.5 rounded-xl hover:bg-[#141F52] transition text-sm disabled:opacity-60 disabled:cursor-not-allowed mt-2">
              {loading ? "Creating account..." : `Create ${role === "rider" ? "Rider" : "Passenger"} Account`}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{" "}
          <Link to="/signin" className="font-bold text-[#1B2A6B] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
