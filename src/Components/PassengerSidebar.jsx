import { Search, CalendarDays, User, HelpCircle, LogOut, Bike, Wallet, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

const navItems = [
  { icon: Search,       label: "Find a Ride",     path: "/passenger" },
  { icon: CalendarDays, label: "My Bookings",      path: "/passenger/bookings" },
  { icon: Wallet,       label: "My Wallet",        path: "/passenger/wallet" },
  { icon: User,         label: "Profile Settings", path: "/passenger/profile" },
  { icon: HelpCircle,   label: "Support",          path: "/passenger/support" },
];

export default function PassengerSidebar({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user] = useAuthState(auth);

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("ck_token");
    localStorage.removeItem("ck_role");
    navigate("/");
  };

  const initials = user?.displayName
    ? user.displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  const joinedDate = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";

  return (
    <aside className={`
      w-64 min-h-screen bg-white border-r border-gray-200 flex flex-col
      fixed top-0 left-0 bottom-0 z-50 transition-transform duration-300
      ${open ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0
    `}>
      {/* Mobile close button */}
      <button onClick={onClose} className="absolute top-4 right-4 lg:hidden p-1 rounded-lg hover:bg-gray-100 text-gray-500">
        <X size={18} />
      </button>

      {/* Logo */}
      <Link to="/" onClick={onClose}>
        <div className="px-5 py-6 flex items-center gap-3">
          <Bike className="text-[#1B2A6B]" size={26} />
          <div>
            <p className="text-[#1B2A6B] font-extrabold text-lg leading-tight">CholoKhulna</p>
            <p className="text-gray-400 text-[11px] font-semibold tracking-widest">PASSENGER</p>
          </div>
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

      {/* User Info */}
      <div className="mx-3 mb-4 p-4 bg-gray-50 rounded-xl">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-full bg-[#1B2A6B] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-800 truncate">{user?.displayName || "User"}</p>
            <p className="text-[11px] text-gray-400">Joined {joinedDate}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="mt-3 flex items-center gap-2 text-red-500 text-sm font-semibold hover:text-red-600 transition">
          <LogOut size={15} /> Logout
        </button>
      </div>
    </aside>
  );
}
