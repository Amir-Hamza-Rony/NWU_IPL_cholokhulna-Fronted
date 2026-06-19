import { useState } from "react";
import { MapPin, Bell, Search, HelpCircle, Mail, Phone, Building2, MessageSquare, Send, ChevronDown, ChevronUp, Wallet } from "lucide-react";
import PassengerSidebar from "../../Components/PassengerSidebar";
import PassengerTopbar from "../../Components/PassengerTopbar";

const faqs = [
  {
    q: "How do I report a lost item in a CholoKhulna ride?",
    a: `Go to "My Bookings", select the specific ride, and tap "Report an Issue". Select "Lost Item" and provide details. Our local Khulna center will contact the driver immediately.`,
  },
  {
    q: "What are the cancellation charges?",
    a: "Cancellations made within 2 minutes of booking are free. After that, a ৳ 20 cancellation fee applies. No charge if the rider cancels first.",
  },
  {
    q: "Can I pre-book a ride for a future trip?",
    a: `Yes! Use the "Schedule Ride" option on the Find a Ride page. You can schedule up to 7 days in advance.`,
  },
];

export default function SupportCenter() {
  const [openFaq, setOpenFaq] = useState(0);
  const [category, setCategory] = useState("Payment & Refunds");
  const [rideId, setRideId] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="flex min-h-screen bg-[#F0F2F8]">
      <PassengerSidebar />
      <div className="ml-64 flex-1 flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-8 h-16 flex items-center justify-between sticky top-0 z-40">
          <h1 className="text-xl font-bold text-gray-900">Support Center</h1>
          <div className="flex items-center gap-3">
            <button className="text-gray-500"><MapPin size={20} /></button>
            <button className="relative text-gray-500">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-gray-800">S. Rahman</p>
              <div className="w-9 h-9 rounded-full bg-[#1B2A6B] flex items-center justify-center text-white text-xs font-bold">SR</div>
            </div>
          </div>
        </header>

        <main className="p-8 space-y-6">

          {/* Hero Banner */}
          <div className="bg-[#1B2A6B] rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute right-8 top-1/2 -translate-y-1/2 text-white/10 text-[120px] leading-none select-none">?</div>
            <h2 className="text-2xl font-extrabold text-white mb-2">How can we help you today?</h2>
            <p className="text-blue-300 text-sm mb-5">
              Search our knowledge base or get in touch with our 24/7 localized support team in Khulna.
            </p>
            <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 max-w-xl">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input
                className="flex-1 outline-none text-sm text-gray-500 bg-transparent"
                placeholder="Search for 'refund', 'lost item', 'driver behavior'..."
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 items-start">
            {/* Left Column */}
            <div className="col-span-2 space-y-5">

              {/* FAQ */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <HelpCircle size={18} className="text-[#1B2A6B]" />
                    <h3 className="text-base font-bold text-[#1B2A6B]">Frequently Asked Questions</h3>
                  </div>
                  <button className="text-sm font-bold text-[#1B2A6B] hover:underline">View All</button>
                </div>
                <div className="space-y-1">
                  {faqs.map((faq, i) => (
                    <div key={i} className="border-t border-gray-100 pt-4 pb-2">
                      <button
                        onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                        className="w-full flex items-center justify-between text-left text-sm font-medium text-gray-800"
                      >
                        {faq.q}
                        {openFaq === i
                          ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0 ml-2" />
                          : <ChevronDown size={16} className="text-gray-400 flex-shrink-0 ml-2" />
                        }
                      </button>
                      {openFaq === i && (
                        <p className="mt-3 text-sm text-gray-500 leading-relaxed">{faq.a}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Send Message Form */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-5">
                  <Mail size={18} className="text-[#1B2A6B]" />
                  <h3 className="text-base font-bold text-[#1B2A6B]">Send us a message</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Issue Category</p>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-[#1B2A6B]"
                    >
                      <option>Payment & Refunds</option>
                      <option>Ride Issues</option>
                      <option>Driver Behavior</option>
                      <option>App Problem</option>
                    </select>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ride ID (Optional)</p>
                    <input
                      type="text"
                      value={rideId}
                      onChange={(e) => setRideId(e.target.value)}
                      placeholder="#CK-9921"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-[#1B2A6B]"
                    />
                  </div>
                </div>
                <div className="mb-5">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Message</p>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder="Describe your concern in detail..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#1B2A6B] resize-none"
                  />
                </div>
                <button className="flex items-center gap-2 bg-[#1B2A6B] text-white font-bold px-6 py-2.5 rounded-xl hover:bg-[#141F52] transition text-sm">
                  <Send size={14} /> Submit Ticket
                </button>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5">

              {/* Live Chat */}
              <div className="bg-[#1B2A6B] rounded-2xl overflow-hidden">
                <div className="h-24 bg-[#243580] flex items-center justify-center">
                  <MessageSquare size={40} className="text-white/50" />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-green-400 text-xs font-bold mb-2">
                    <span className="w-2 h-2 bg-green-400 rounded-full" /> LIVE CHAT ONLINE
                  </div>
                  <p className="text-white font-bold text-base mb-1">Talk to an Agent</p>
                  <p className="text-blue-300 text-xs mb-4">
                    Current wait time: <span className="text-white font-bold">Under 2 mins</span>
                  </p>
                  <button className="w-full bg-white text-[#1B2A6B] font-bold text-sm py-2.5 rounded-xl hover:bg-gray-100 transition">
                    Start Live Chat
                  </button>
                </div>
              </div>

              {/* Direct Contact */}
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <p className="text-sm font-bold text-gray-800 mb-4">Direct Contact</p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                    <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
                      <Phone size={15} className="text-gray-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Hotline</p>
                      <p className="text-sm font-bold text-gray-800">+880 41 555 0123</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                    <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
                      <Building2 size={15} className="text-gray-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Office</p>
                      <p className="text-sm font-bold text-gray-800">Sonadanga, Khulna</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Status */}
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <p className="text-sm font-bold text-gray-800 mb-4">Service Status</p>
                <div className="space-y-3">
                  {["App Services", "Payment Gateway", "Booking Logic"].map((s) => (
                    <div key={s} className="flex items-center justify-between text-sm border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                      <span className="text-gray-600">{s}</span>
                      <span className="text-green-600 font-bold text-xs">Operational</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>

      {/* SOS FAB */}
      <button className="fixed bottom-6 right-6 w-12 h-12 bg-red-500 hover:bg-red-600 text-white font-extrabold text-xs rounded-full shadow-lg transition z-50">
        SOS
      </button>
    </div>
  );
}

