import { PlusCircle, Wallet, Bike, FileText, LogOut, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useState } from "react";
import { toggleOnline } from "../services/api.service";

const navItems = [
  { icon: PlusCircle, label: "Post a Ride",     path: "/rider" },
  { icon: Wallet,     label: "My Earnings",     path: "/rider/earnings" },
  { icon: Bike,       label: "Bike Management", path: "/rider/bike" },
  { icon: FileText,   label: "Documents",       path: "/rider/documents" },
];

export default function RiderSidebar({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user] = useAuthState(auth);
  const [isOnline, setIsOnline] = useState(false);
  const [toggling, setToggling] = useState(false);

  const initials = user?.displayName
    ? user.displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "RI";

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("ck_token");
    localStorage.removeItem("ck_role");
    navigate("/");
  };

  const handleToggleOnline = async () => {
    setToggling(true);
    try {
      const res = await toggleOnline();
      setIsOnline(res.isOnline);
    } catch (err) {
      console.log("Toggle error:", err);
    } finally {
      setToggling(false);
    }
  };

  return (
    <aside className={`
      w-52 min-h-screen bg-white border-r border-gray-200 flex flex-col
      fixed top-0 left-0 bottom-0 z-50 transition-transform duration-300
      ${open ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0
    `}>
      {/* Mobile close */}
      <button onClick={onClose} className="absolute top-4 right-4 lg:hidden p-1 rounded-lg hover:bg-gray-100 text-gray-500">
        <X size={18} />
      </button>

      {/* Logo */}
      <Link to="/" onClick={onClose}>
        <div className="px-5 py-6 flex items-center gap-2">
          <Bike className="text-[#1B2A6B]" size={24} />
          <span className="text-[#1B2A6B] font-extrabold text-lg">CholoKhulna</span>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 px-3 flex flex-col gap-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <Link key={label} to={path} onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all w-full
                ${isActive ? "bg-[#1B2A6B] text-white font-semibold" : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"}`}>
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="mx-3 mb-4 p-3 bg-gray-50 rounded-xl">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-9 h-9 rounded-full bg-[#1B2A6B] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">{user?.displayName || "Rider"}</p>
            <p className="text-xs text-gray-400">Verified Rider</p>
          </div>
        </div>

        <button onClick={handleToggleOnline} disabled={toggling}
          className={`w-full text-white text-xs font-bold py-2 rounded-lg transition mb-2 disabled:opacity-60 ${isOnline ? "bg-green-500 hover:bg-green-600" : "bg-[#1B2A6B] hover:bg-[#141F52]"}`}>
          {toggling ? "..." : isOnline ? "🟢 Online" : "📡 Go Online"}
        </button>

        <button onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 text-red-500 text-xs font-semibold hover:text-red-600 transition">
          <LogOut size={13} /> Logout
        </button>
      </div>
    </aside>
  );
}
