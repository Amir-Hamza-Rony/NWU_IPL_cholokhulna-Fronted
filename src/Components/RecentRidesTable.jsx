import { SlidersHorizontal } from "lucide-react";

const rides = [
  {
    date: "Today",
    time: "10:45 AM",
    initials: "RH",
    color: "bg-blue-500",
    rider: "Rony Hossen",
    route: "Dakbangla → Boyra",
    fare: "৳60",
    status: "Pending",
  },
  {
    date: "Feb 27, 2026",
    time: "08:15 AM",
    initials: "RM",
    color: "bg-purple-500",
    rider: "Rantu Mondal",
    route: "Moylapota → Shibbari",
    fare: "৳15",
    status: "Accepted",
  },
  {
    date: "Feb 27, 2026",
    time: "06:30 PM",
    initials: "RK",
    color: "bg-green-500",
    rider: "Rajesh Kumar",
    route: "Rupsha → Ferry Ghat",
    fare: "৳100",
    status: "Completed",
  },
];

const statusStyle = {
  Pending:   "bg-yellow-100 text-yellow-800",
  Accepted:  "bg-blue-100 text-blue-800",
  Completed: "bg-green-100 text-green-700",
};

const statusDot = {
  Pending:   "bg-yellow-400",
  Accepted:  "bg-blue-500",
  Completed: "bg-green-500",
};

export default function RecentRidesTable() {
  return (
    <div className="mt-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Recent Rides</h2>
        <button className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-700">
          Filter <SlidersHorizontal size={14} />
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              {["DATE", "RIDER", "ROUTE", "FARE", "STATUS"].map((h) => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-[11px] font-bold text-gray-400 tracking-widest uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rides.map((r, i) => (
              <tr
                key={i}
                className="border-t border-gray-100 hover:bg-gray-50 transition"
              >
                {/* Date */}
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-gray-800">{r.date}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{r.time}</p>
                </td>

                {/* Rider */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full ${r.color} flex items-center justify-center text-white font-bold text-xs`}
                    >
                      {r.initials}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{r.rider}</span>
                  </div>
                </td>

                {/* Route */}
                <td className="px-5 py-4 text-sm text-gray-700">{r.route}</td>

                {/* Fare */}
                <td className="px-5 py-4 text-sm font-semibold text-gray-800">{r.fare}</td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusStyle[r.status]}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusDot[r.status]}`} />
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}

            {/* View All */}
            <tr className="border-t border-gray-100">
              <td colSpan={5} className="text-center py-4">
                <button className="text-sm font-bold text-[#2B3FD4] hover:underline">
                  View All History
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
