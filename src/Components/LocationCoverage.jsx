export default function LocationCoverage() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-gray-900">Active Location Coverage</h2>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-semibold text-green-600">Live Traffic</span>
        </div>
      </div>

      {/* Map placeholder — replace with real Leaflet/Mapbox map */}
      <div className="relative h-56 bg-[#e5e3df]">
        {/* Fake road lines */}
        <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="80" x2="100%" y2="80" stroke="#b0a898" strokeWidth="3"/>
          <line x1="0" y1="150" x2="100%" y2="150" stroke="#b0a898" strokeWidth="2"/>
          <line x1="200" y1="0" x2="200" y2="100%" stroke="#b0a898" strokeWidth="2"/>
          <line x1="500" y1="0" x2="500" y2="100%" stroke="#b0a898" strokeWidth="3"/>
          <path d="M100 0 Q200 100 300 80 T600 120" stroke="#b0a898" strokeWidth="2" fill="none"/>
        </svg>

        {/* Coverage circle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-28 h-28 rounded-full bg-[#1B2A6B]/10 border-2 border-[#1B2A6B]/20 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-[#1B2A6B]" />
          </div>
        </div>

        {/* Zone label */}
        <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-xl shadow text-xs font-semibold text-gray-700">
          <span>📍</span> Current Zone: Gollamari
        </div>
      </div>
    </div>
  );
}
