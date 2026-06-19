import { useState } from "react";
import RiderSidebar from "../Components/RiderSidebar";
import { RiderTopbar, EarningsCards } from "../Components/RiderTopbarEarnings";
import WeeklyEarningsChart from "../Components/WeeklyEarningsChart";
import { PostRideForm, ActiveRideRequests } from "../Components/RiderForms";
import LocationCoverage from "../Components/LocationCoverage";
import { Menu } from "lucide-react";

export default function RiderDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <RiderSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col lg:ml-52">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100">
            <Menu size={20} className="text-gray-600" />
          </button>
          <span className="font-bold text-[#1B2A6B]">CholoKhulna</span>
        </div>

        <RiderTopbar />
        <main className="p-4 md:p-6 flex-1 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <WeeklyEarningsChart />
            </div>
            <EarningsCards />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <PostRideForm />
            <ActiveRideRequests />
          </div>
          <LocationCoverage />
        </main>
      </div>
    </div>
  );
}
