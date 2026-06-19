import { useState } from "react";
import PassengerSidebar from "../Components/PassengerSidebar";
import PassengerTopbar from "../Components/PassengerTopbar";
import FindRideSection from "../Components/FindRideSection";
import RecentRidesTable from "../Components/RecentRidesTable";
import { Menu } from "lucide-react";

export default function PassengerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <PassengerSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Mobile topbar with hamburger */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100">
            <Menu size={20} className="text-gray-600" />
          </button>
          <span className="font-bold text-[#1B2A6B]">CholoKhulna</span>
        </div>

        <PassengerTopbar />
        <main className="p-4 md:p-8 flex-1">
          <FindRideSection />
          <RecentRidesTable />
        </main>
      </div>
    </div>
  );
}
