import { useNavigate } from "react-router-dom";
import { Bike, MapPin, Shield, Clock, Star, ChevronRight } from "lucide-react";

const popularRoutes = [
  { from: "Shibbari", to: "Gollamari", price: "৳40" },
  { from: "Sonadanga", to: "Royal Mor", price: "৳50" },
  { from: "KUET", to: "Boyra", price: "৳35" },
  { from: "Rupsha", to: "Ferry Ghat", price: "৳100" },
  { from: "Nirala", to: "Khulna University", price: "৳40" },
  { from: "Dakbangla", to: "Moylapota", price: "৳30" },
];

const steps = [
  { icon: MapPin, title: "Set Your Route", desc: "Enter your pickup point and destination anywhere in Khulna city." },
  { icon: Bike, title: "Find a Rider", desc: "Browse available riders near you with ratings and fare details." },
  { icon: Shield, title: "Ride Safely", desc: "Travel with verified local riders. Rate your experience after." },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-100 sticky top-0 bg-white z-50">
        <div className="flex items-center gap-2">
          <Bike className="text-[#1B2A6B]" size={26} />
          <span className="text-[#1B2A6B] font-extrabold text-xl">CholoKhulna</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
          <a href="#how-it-works" className="hover:text-[#1B2A6B] transition">How it Works</a>
          <a href="#categories" className="hover:text-[#1B2A6B] transition">Ride Categories</a>
          <a href="#routes" className="hover:text-[#1B2A6B] transition">Popular Routes</a>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/signin")}
            className="text-sm font-semibold text-gray-700 hover:text-[#1B2A6B] transition px-4 py-2"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="bg-[#1B2A6B] text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-[#141F52] transition"
          >
            Signup
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="px-8 pt-16 pb-12 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div>
            <span className="inline-flex items-center gap-1.5 bg-blue-50 text-[#1B2A6B] text-xs font-bold px-3 py-1.5 rounded-full mb-5">
              🏆 #1 Ride Sharing in Khulna
            </span>
            <h1 className="text-5xl font-extrabold text-gray-900 leading-tight mb-5">
              Your Fast,<br />
              Affordable Ride<br />
              Across <span className="text-[#1B2A6B]">Khulna</span>
            </h1>
            <p className="text-gray-500 text-base leading-relaxed mb-8 max-w-md">
              Experience the easiest way to commute through the heart of Khulna City
              with our trusted bike-sharing community. Reliable, safe, and pocket-friendly.
            </p>
            <button
              onClick={() => navigate("/signup")}
              className="flex items-center gap-2 bg-[#1B2A6B] text-white font-bold px-7 py-3.5 rounded-xl hover:bg-[#141F52] transition text-sm"
            >
              Become a Rider <ChevronRight size={16} />
            </button>
          </div>

          {/* Right — Search Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6">
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">
                  Pickup Point
                </label>
                <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] transition">
                  <MapPin size={15} className="text-gray-400" />
                  <input
                    className="flex-1 outline-none text-sm text-gray-700 bg-transparent"
                    placeholder="Current location"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">
                  Destination
                </label>
                <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1B2A6B] transition">
                  <Bike size={15} className="text-gray-400" />
                  <input
                    className="flex-1 outline-none text-sm text-gray-700 bg-transparent"
                    placeholder="Where to?"
                  />
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate("/signin")}
              className="w-full bg-[#1B2A6B] text-white font-bold py-3.5 rounded-xl hover:bg-[#141F52] transition flex items-center justify-center gap-2 text-sm"
            >
              <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse" />
              Find Nearby Bikes
            </button>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-gray-100">
              {[
                { value: "500+", label: "Riders" },
                { value: "10K+", label: "Rides Done" },
                { value: "4.8★", label: "Avg Rating" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-lg font-extrabold text-[#1B2A6B]">{s.value}</p>
                  <p className="text-xs text-gray-400 font-medium">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-gray-50 py-16 px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-900">How it Works</h2>
            <p className="text-gray-500 text-sm mt-2">Simple steps to get moving in Khulna City</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {steps.map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
                  <Icon size={22} className="text-[#1B2A6B]" />
                </div>
                <span className="text-xs font-bold text-gray-400 mb-2 block">STEP {i + 1}</span>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR ROUTES */}
      <section id="routes" className="py-16 px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-900">Popular Routes</h2>
            <p className="text-gray-500 text-sm mt-2">Most traveled routes in Khulna</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {popularRoutes.map((r) => (
              <div
                key={r.from + r.to}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between hover:border-[#1B2A6B] hover:shadow-md transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Bike size={16} className="text-[#1B2A6B]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{r.from} → {r.to}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Bike ride</p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-[#1B2A6B]">{r.price}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#1B2A6B] py-16 px-8 text-center">
        <h2 className="text-3xl font-extrabold text-white mb-3">
          Ready to Ride Across Khulna?
        </h2>
        <p className="text-blue-200 text-sm mb-7">
          Join thousands of commuters already using CholoKhulna every day.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => navigate("/signup")}
            className="bg-white text-[#1B2A6B] font-bold px-7 py-3.5 rounded-xl hover:bg-blue-50 transition text-sm"
          >
            Get Started Free
          </button>
          <button
            onClick={() => navigate("/signin")}
            className="border border-blue-400 text-white font-bold px-7 py-3.5 rounded-xl hover:bg-white/10 transition text-sm"
          >
            Login
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-6 px-8 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bike className="text-[#1B2A6B]" size={18} />
          <span className="text-[#1B2A6B] font-bold text-sm">CholoKhulna</span>
        </div>
        <p className="text-xs text-gray-400">© 2026 CholoKhulna. All rights reserved.</p>
      </footer>
    </div>
  );
}
