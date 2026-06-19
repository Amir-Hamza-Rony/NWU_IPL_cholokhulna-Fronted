import { Bell, Settings, MapPin, TrendingUp } from "lucide-react";

export function RiderTopbar() {
  return (
    <header className="h-15 bg-white border-b border-gray-200 px-8 flex items-center justify-between sticky top-0 z-40">
      <h1 className="text-xl font-bold text-gray-900">Rider Dashboard</h1>
      <div className="flex items-center gap-3">
        <button className="relative w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition">
          <Bell size={17} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
        <button className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition">
          <Settings size={17} />
        </button>
        <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700 ml-1">
          <MapPin size={14} className="text-gray-400" />
          Khulna, BD
        </div>
      </div>
    </header>
  );
}

export function EarningsCards() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Total Income */}
      <div className="bg-[#1B2A6B] text-white rounded-2xl p-6">
        <p className="text-sm font-medium text-blue-200 mb-2">Total Income</p>
        <p className="text-4xl font-extrabold tracking-tight">৳12,500.00</p>
        <div className="flex items-center gap-1.5 mt-3">
          <TrendingUp size={14} className="text-green-300" />
          <span className="text-sm text-green-300 font-semibold">+12% vs last week</span>
        </div>
      </div>

      {/* Commission */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <p className="text-sm font-medium text-gray-500 mb-2">Commission (17%)</p>
        <p className="text-3xl font-extrabold text-red-500">- ৳2,125.00</p>
        <p className="text-xs text-gray-400 mt-3">Deducted on payout</p>
      </div>
    </div>
  );
}
