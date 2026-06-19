import { useEffect, useState } from "react";
import { Bell, Settings, MapPin, Plus, CheckCircle, AlertCircle, ChevronRight, Save, X } from "lucide-react";
import RiderSidebar from "../../Components/RiderSidebar";
import { getMyBikes, updateBike, addBike } from "../../services/Api.service";

const fallbackBike = {
  _id: "local",
  name: "Yamaha R15 V3",
  plateNumber: "KHULNA-METRO-LA-12-3456",
  engineNumber: "",
  chassisNumber: "",
  yearOfManufacture: "2024",
  fuelType: "Octane",
  ownership: "Self Owned",
  nextFitnessCheck: "Dec 15, 2024",
  isActive: true,
  isVerified: true,
  healthScore: 94,
  healthDetails: { enginePerformance: "Excellent", tirePressure: "Validated", brakeFluid: "Check in 12 days" },
};

const previousBikes = [
  { name: "Honda CG125", plate: "K-METRO-10-8821" },
  { name: "Suzuki Gixxer", plate: "K-METRO-11-4040" },
];

export default function BikeManagement() {
  const [activeBike, setActiveBike] = useState(fallbackBike);
  const [engineNumber, setEngineNumber] = useState("");
  const [chassisNumber, setChassisNumber] = useState("");
  const [year, setYear] = useState("2024");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const res = await getMyBikes();
        const active = res.bikes?.find((b) => b.isActive);
        if (active) {
          setActiveBike(active);
          setEngineNumber(active.engineNumber || "");
          setChassisNumber(active.chassisNumber || "");
          setYear(active.yearOfManufacture || "2024");
        }
      } catch (err) {
        console.log("Using fallback bike data");
      }
    };
    fetchBikes();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (activeBike._id !== "local") {
        await updateBike(activeBike._id, { engineNumber, chassisNumber, yearOfManufacture: year });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F0F2F8]">
      <RiderSidebar />
      <div className="ml-52 flex-1 flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-8 h-16 flex items-center justify-between sticky top-0 z-40">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Bike Management</h1>
            <p className="text-xs text-gray-400">Manage your vehicles and registration details</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative text-gray-500">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="text-gray-500"><Settings size={20} /></button>
            <div className="flex items-center gap-1.5 text-sm font-medium text-gray-600">
              <MapPin size={14} className="text-gray-400" /> KHULNA, BD
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="grid grid-cols-3 gap-6">

            {/* Left: Active Bike + Update Form */}
            <div className="col-span-2 space-y-5">

              {/* Active Bike Card */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
                <div className="grid grid-cols-2">
                  {/* Bike Image */}
                  <div className="relative bg-gray-800 h-52 flex items-center justify-center">
                    <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" /> ACTIVE & VERIFIED
                    </span>
                    <div className="text-6xl">🏍️</div>
                  </div>

                  {/* Bike Info */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-extrabold text-gray-900">{activeBike.name}</h2>
                      <button className="text-gray-400 hover:text-[#1B2A6B]">
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {[
                        { label: "Plate Number", value: activeBike.plateNumber, bold: true, color: "text-[#1B2A6B]" },
                        { label: "Ownership", value: activeBike.ownership },
                        { label: "Next Fitness Check", value: activeBike.nextFitnessCheck || "Dec 15, 2024", color: "text-orange-500" },
                        { label: "Fuel Type", value: activeBike.fuelType },
                      ].map((f) => (
                        <div key={f.label}>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{f.label}</p>
                          <p className={`text-sm font-semibold ${f.color || "text-gray-800"}`}>{f.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-blue-50 rounded-xl px-4 py-3 flex items-center gap-2">
                      <CheckCircle size={15} className="text-[#1B2A6B]" />
                      <p className="text-xs text-[#1B2A6B] font-medium">All documents are up to date. You are ready to ride!</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Update Bike Details Form */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-5">
                  <span className="text-lg">⚙️</span>
                  <h3 className="font-bold text-gray-900">Update Bike Details</h3>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Engine Number</label>
                    <input
                      value={engineNumber}
                      onChange={(e) => setEngineNumber(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] bg-gray-50"
                      placeholder="E.g. XYZ12345678"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Chassis Number</label>
                    <input
                      value={chassisNumber}
                      onChange={(e) => setChassisNumber(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] bg-gray-50"
                      placeholder="E.g. CHA98765432"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Year of Manufacture</label>
                    <div className="relative">
                      <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] bg-gray-50 appearance-none cursor-pointer"
                      >
                        {[2024, 2023, 2022, 2021, 2020, 2019, 2018].map((y) => (
                          <option key={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Registration Status</label>
                    <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                      <svg width="14" height="14" fill="none" stroke="#9CA3AF" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                      <span className="text-sm text-gray-500">Automatic Update via BRTA</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => { setEngineNumber(""); setChassisNumber(""); setYear("2024"); }}
                    className="text-sm font-semibold text-gray-500 hover:text-gray-700 px-5 py-2.5"
                  >
                    Discard Changes
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-[#1B2A6B] text-white font-bold text-sm px-7 py-2.5 rounded-xl hover:bg-[#141F52] transition disabled:opacity-60"
                  >
                    {loading ? "Saving..." : "Save Specifications"}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Previous Bikes + Health + Help */}
            <div className="space-y-4">

              {/* Previous Vehicles */}
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Previous Vehicles</p>
                  <span className="text-xs font-bold bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">2 Archived</span>
                </div>
                <div className="space-y-3">
                  {previousBikes.map((b) => (
                    <div key={b.name} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50">
                      <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center text-xl">🏍️</div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-800">{b.name}</p>
                        <p className="text-xs text-gray-400">{b.plate}</p>
                      </div>
                      <button className="text-gray-300 hover:text-gray-500">
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 3h5l2 4-3 2a11 11 0 0 0 8 8l2-3 4 2v5a2 2 0 0 1-2 2A18 18 0 0 1 1 5a2 2 0 0 1 2-2z"/></svg>
                      </button>
                    </div>
                  ))}
                  <button className="w-full border-2 border-dashed border-gray-200 rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-semibold text-gray-400 hover:border-[#1B2A6B] hover:text-[#1B2A6B] transition">
                    <Plus size={15} /> Add New Bike
                  </button>
                </div>
              </div>

              {/* Bike Health Score */}
              <div className="bg-[#1B2A6B] rounded-2xl p-5">
                <p className="text-blue-300 text-xs font-bold uppercase tracking-wider mb-2">Bike Health Score</p>
                <p className="text-5xl font-extrabold text-white mb-1">
                  {activeBike.healthScore} <span className="text-xl font-normal text-blue-300">/ 100</span>
                </p>
                <div className="w-full bg-white/20 rounded-full h-2 mb-4">
                  <div className="bg-green-400 h-2 rounded-full" style={{ width: `${activeBike.healthScore}%` }} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-white">
                    <CheckCircle size={13} className="text-green-400" />
                    Engine performance: {activeBike.healthDetails?.enginePerformance || "Excellent"}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white">
                    <CheckCircle size={13} className="text-green-400" />
                    Tire pressure: {activeBike.healthDetails?.tirePressure || "Validated"}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white">
                    <AlertCircle size={13} className="text-orange-400" />
                    Brake fluid: {activeBike.healthDetails?.brakeFluid || "Check in 12 days"}
                  </div>
                </div>
              </div>

              {/* Registration Help */}
              <button className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition text-left">
                <div className="w-10 h-10 rounded-xl border-2 border-gray-200 flex items-center justify-center">
                  <svg width="16" height="16" fill="none" stroke="#1B2A6B" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">Registration Help</p>
                  <p className="text-xs text-gray-400">BRTA guide for riders</p>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </button>
            </div>
          </div>
        </main>

        {/* Success Toast */}
        {saved && (
          <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce">
            <CheckCircle size={18} className="text-green-400" />
            <div>
              <p className="text-sm font-bold">Vehicle details updated</p>
              <p className="text-xs text-gray-400">Your changes have been saved successfully.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
