import { useEffect, useState } from "react";
import { Bell, Settings, MapPin, TrendingUp, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
import RiderSidebar from "../../Components/RiderSidebar";
import { getRiderEarnings, getRiderTransactions } from "../../services/Api.service";

const fallbackWeekly = [
  { day: "MON", grossFare: 900, netEarning: 747 },
  { day: "TUE", grossFare: 1400, netEarning: 1162 },
  { day: "WED", grossFare: 1100, netEarning: 913 },
  { day: "THU", grossFare: 1700, netEarning: 1411 },
  { day: "FRI", grossFare: 1300, netEarning: 1079 },
  { day: "SAT", grossFare: 1900, netEarning: 1577 },
  { day: "SUN", grossFare: 1100, netEarning: 913 },
];

const fallbackTransactions = [
  { rideId: "#CK-98210", date: "Oct 24, 2023", time: "09:15 AM", route: "Sonadanga Bus Ter... → Khulna University", fare: 250, commission: 42.50, netEarning: 207.50 },
  { rideId: "#CK-98198", date: "Oct 24, 2023", time: "08:00 AM", route: "Doulatpur Bazaar → Rail Station", fare: 320, commission: 54.40, netEarning: 265.60 },
  { rideId: "#CK-98055", date: "Oct 23, 2023", time: "06:45 PM", route: "City Inn Hotel → Gollamari Bridge", fare: 180, commission: 30.60, netEarning: 149.40 },
  { rideId: "#CK-97942", date: "Oct 23, 2023", time: "04:20 PM", route: "Boyra Bazar → Dakbangla Moat", fare: 210, commission: 35.70, netEarning: 174.30 },
];

export default function MyEarnings() {
  const [weeklyData, setWeeklyData] = useState(fallbackWeekly);
  const [transactions, setTransactions] = useState(fallbackTransactions);
  const [stats, setStats] = useState({ totalRides: 42, totalEarnings: 12450, totalDistance: 184, walletBalance: 12450 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [earningsRes, txRes] = await Promise.all([
          getRiderEarnings(),
          getRiderTransactions(),
        ]);
        if (earningsRes.weeklyData?.length) setWeeklyData(earningsRes.weeklyData);
        if (earningsRes.stats) setStats(earningsRes.stats);
        if (txRes.transactions?.length) setTransactions(txRes.transactions);
      } catch (err) {
        console.log("Using fallback data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#F0F2F8]">
      <RiderSidebar />
      <div className="ml-52 flex-1 flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-8 h-16 flex items-center justify-between sticky top-0 z-40">
          <h1 className="text-xl font-bold text-gray-900">Earnings Overview</h1>
          <div className="flex items-center gap-3">
            <button className="relative text-gray-500">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="text-gray-500"><Settings size={20} /></button>
            <button className="text-gray-500"><MapPin size={20} /></button>
          </div>
        </header>

        <main className="p-6 space-y-5">

          {/* Top Row: Wallet + Stats */}
          <div className="grid grid-cols-3 gap-5">
            {/* Wallet Card */}
            <div className="bg-[#1B2A6B] rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-white/5 -translate-y-8 translate-x-8" />
              <span className="inline-block bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-4">Current Wallet Balance</span>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <p className="text-blue-300 text-xs mb-1">Total Available</p>
                  <p className="text-3xl font-extrabold text-white">৳ {stats.walletBalance?.toLocaleString()}.00</p>
                </div>
              </div>
              <button className="w-full mt-4 bg-white text-[#1B2A6B] font-bold text-sm py-3 rounded-xl hover:bg-blue-50 transition">
                Withdraw Cash
              </button>
            </div>

            {/* Weekly Performance */}
            <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Weekly Performance</h3>
                <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg">Last 7 Days</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Total Rides", value: stats.totalRides, sub: "+12%", color: "text-green-500" },
                  { label: "Total Distance", value: `${stats.totalDistance} KM`, sub: "This week", color: "text-gray-400" },
                  { label: "Rating Avg.", value: "4.92", sub: "★★★★★", color: "text-yellow-400" },
                ].map((s) => (
                  <div key={s.label} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 mb-1">{s.label}</p>
                    <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
                    <p className={`text-xs font-semibold mt-1 ${s.color}`}>{s.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly Earnings Graph */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-bold text-gray-900">Weekly Earnings Graph</h3>
                <p className="text-xs text-gray-400 mt-0.5">Visual breakdown of your daily income</p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#1B2A6B]" /> Gross Fare</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-200" /> Net Earnings</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} barSize={20} barGap={4}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF", fontWeight: 600 }} />
                <YAxis hide />
                <Tooltip
                  formatter={(value, name) => [`৳${value}`, name === "grossFare" ? "Gross Fare" : "Net Earning"]}
                  contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                />
                <Bar dataKey="grossFare" fill="#1B2A6B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="netEarning" fill="#C7CCE8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Recent Transactions</h3>
              <button className="text-sm font-bold text-[#1B2A6B] hover:underline">View All History</button>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  {["RIDE ID", "DATE & TIME", "ROUTE", "FARE (BDT)", "COMMISSION (17%)", "NET EARNING"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, i) => (
                  <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-700">{t.rideId}</td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">{t.date}</p>
                      <p className="text-xs text-gray-400">{t.time}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700 max-w-xs truncate">{t.route}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">৳ {t.fare?.toFixed(2)}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-red-500">- ৳ {t.commission?.toFixed(2)}</td>
                    <td className="px-5 py-4 text-sm font-bold text-green-600">৳ {t.netEarning?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-center gap-2">
              <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#1B2A6B]">
                <ChevronLeft size={14} />
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-bold transition ${page === p ? "bg-[#1B2A6B] text-white" : "border border-gray-200 text-gray-600 hover:border-[#1B2A6B]"}`}
                >
                  {p}
                </button>
              ))}
              <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#1B2A6B]">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
