import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

const data = [
  { day: "MON", amount: 900 },
  { day: "TUE", amount: 1400 },
  { day: "WED", amount: 1100 },
  { day: "THU", amount: 1700 },
  { day: "FRI", amount: 1300 },
  { day: "SAT", amount: 1900 },
  { day: "SUN", amount: 1100 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-[#1B2A6B] text-white text-xs font-bold px-2 py-1 rounded-lg shadow">
        ৳{payload[0].value}
      </div>
    );
  }
  return null;
};

export default function WeeklyEarningsChart() {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-base font-bold text-gray-900">Weekly Earnings Visualization</h2>
        <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg">
          Last 7 Days
        </span>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barSize={28}>
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#9CA3AF", fontWeight: 600 }}
          />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.day === "SUN" ? "#1B2A6B" : "#C7CCE8"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
