import { useState, useEffect } from "react";
import { MapPin, Bell, TrendingUp, SlidersHorizontal, Download, ChevronRight, PiggyBank, Copy, CreditCard, X } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import PassengerSidebar from "../../Components/PassengerSidebar";
import { getWalletTransactions, getWalletBalance, topUpWallet } from "../../services/Api.service";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../../firebase";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const statusStyle = {
  Completed: "text-green-600 bg-green-50",
  Failed: "text-yellow-600 bg-yellow-50",
  COMPLETED: "text-green-600 bg-green-50",
  FAILED: "text-yellow-600 bg-yellow-50",
};
const statusDot = {
  Completed: "bg-green-500",
  Failed: "bg-yellow-500",
  COMPLETED: "bg-green-500",
  FAILED: "bg-yellow-500",
};

// ── Stripe Card Form Component ──
function StripeCardForm({ amount, onSuccess, onCancel }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!stripe || !elements) return;
    setError("");
    setLoading(true);

    try {
      // Backend থেকে client secret নাও
      const token = localStorage.getItem("ck_token");
      const res = await fetch("http://localhost:5000/api/wallet/stripe/create-intent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      // Stripe দিয়ে payment confirm করো
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        data.clientSecret,
        { payment_method: { card: elements.getElement(CardElement) } }
      );

      if (stripeError) {
        setError(stripeError.message);
        setLoading(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        // Backend এ wallet update করো
        const confirmRes = await fetch("http://localhost:5000/api/wallet/stripe/confirm", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ amount, paymentIntentId: paymentIntent.id }),
        });
        const confirmData = await confirmRes.json();
        if (confirmData.success) {
          onSuccess(confirmData.newBalance);
        }
      }
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl px-4 py-2.5 mb-4">
          {error}
        </div>
      )}
      <div className="border border-gray-200 rounded-xl px-4 py-3 mb-5">
        <CardElement
          options={{
            hidePostalCode: true,
            style: {
              base: { fontSize: "14px", color: "#374151", "::placeholder": { color: "#9CA3AF" } },
              invalid: { color: "#EF4444" },
            },
          }}
        />
      </div>
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 border border-gray-200 text-gray-600 font-bold py-2.5 rounded-xl hover:bg-gray-50 transition text-sm"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading || !stripe}
          className="flex-1 bg-[#1B2A6B] text-white font-bold py-2.5 rounded-xl hover:bg-[#141F52] transition text-sm disabled:opacity-50"
        >
          {loading ? "Processing..." : `Pay ৳ ${amount}`}
        </button>
      </div>
    </div>
  );
}

export default function MyWallet() {
  const [user] = useAuthState(auth);
  const [selectedAmount, setSelectedAmount] = useState("500");
  const [customAmount, setCustomAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("bKash");
  const [copied, setCopied] = useState(false);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [topupSuccess, setTopupSuccess] = useState("");
  const [topupLoading, setTopupLoading] = useState(false);

  const finalAmount = selectedAmount === "Custom"
    ? parseInt(customAmount) || 0
    : parseInt(selectedAmount);

  // Data load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txRes, balRes] = await Promise.all([
          getWalletTransactions(),
          getWalletBalance(),
        ]);
        if (txRes.transactions) setTransactions(txRes.transactions);
        if (balRes.balance !== undefined) setBalance(balRes.balance);
      } catch (err) {
        console.log("Using fallback data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText("CHOLO-" + (user?.displayName?.split(" ")[0]?.toUpperCase() || "USER") + "-99");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // bKash/Nagad/Rocket top up
  const handleMobileTopup = async () => {
    if (!finalAmount || finalAmount <= 0) return;
    setTopupLoading(true);
    try {
      const res = await topUpWallet({ amount: finalAmount, method: selectedMethod });
      if (res.success) {
        setBalance(res.newBalance);
        setTransactions((prev) => [res.transaction, ...prev]);
        setTopupSuccess(`৳ ${finalAmount} added via ${selectedMethod}!`);
        setShowMobileModal(false);
        setTimeout(() => setTopupSuccess(""), 3000);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setTopupLoading(false);
    }
  };

  // Stripe success
  const handleStripeSuccess = (newBalance) => {
    setBalance(newBalance);
    setShowStripeModal(false);
    setTopupSuccess(`৳ ${finalAmount} added via Card!`);
    setTimeout(() => setTopupSuccess(""), 3000);
  };

  const referralCode = "CHOLO-" + (user?.displayName?.split(" ")[0]?.toUpperCase() || "USER") + "-99";

  return (
    <div className="flex min-h-screen bg-[#F0F2F8]">
      <PassengerSidebar />
      <div className="ml-64 flex-1 flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-8 h-16 flex items-center justify-between sticky top-0 z-40">
          <h1 className="text-xl font-bold text-gray-900">My Wallet</h1>
          <div className="flex items-center gap-3">
            <button className="text-gray-500"><MapPin size={20} /></button>
            <button className="relative text-gray-500">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button
              onClick={() => selectedMethod === "Card" ? setShowStripeModal(true) : setShowMobileModal(true)}
              className="bg-[#1B2A6B] text-white text-sm font-bold px-5 py-2 rounded-xl hover:bg-[#141F52] transition"
            >
              Top Up Wallet
            </button>
          </div>
        </header>

        <main className="p-8 space-y-6">

          {/* Success Message */}
          {topupSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm font-semibold px-5 py-3 rounded-xl">
              ✓ {topupSuccess}
            </div>
          )}

          {/* Balance + Quick Top Up */}
          <div className="grid grid-cols-2 gap-5">

            {/* Balance Card */}
            <div className="bg-[#1B2A6B] rounded-2xl p-7 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-40 h-40 rounded-full bg-white/5 -translate-y-10 translate-x-10" />
              <div className="absolute right-10 bottom-0 w-24 h-24 rounded-full bg-white/5 translate-y-8" />
              <p className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">Current Balance</p>
              <p className="text-5xl font-extrabold text-white mb-4">
                ৳ {loading ? "..." : balance.toLocaleString()}
              </p>
              <div className="flex items-center gap-1.5">
                <TrendingUp size={14} className="text-green-400" />
                <span className="text-green-400 text-sm font-semibold">Updated live</span>
              </div>
            </div>

            {/* Quick Top Up */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-gray-900 mb-4">Quick Top Up</h3>

              {/* Amount Buttons */}
              <div className="grid grid-cols-4 gap-2 mb-5">
                {["500", "1000", "2000", "Custom"].map((a) => (
                  <button
                    key={a}
                    onClick={() => setSelectedAmount(a)}
                    className={`py-2.5 rounded-xl text-sm font-bold border-2 transition ${
                      selectedAmount === a
                        ? "border-[#1B2A6B] text-[#1B2A6B] bg-blue-50"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {a === "Custom" ? "Custom" : `৳ ${a}`}
                  </button>
                ))}
              </div>

              {/* Custom Amount Input */}
              {selectedAmount === "Custom" && (
                <div className="mb-4">
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Enter amount..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#1B2A6B]"
                  />
                </div>
              )}

              {/* Payment Method */}
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Payment Method</p>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  { name: "bKash",  emoji: "💗" },
                  { name: "Nagad",  emoji: "🟠" },
                  { name: "Rocket", emoji: "🟣" },
                  { name: "Card",   emoji: "💳" },
                ].map((m) => (
                  <button
                    key={m.name}
                    onClick={() => setSelectedMethod(m.name)}
                    className={`flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl border-2 text-xs font-bold transition ${
                      selectedMethod === m.name
                        ? "border-[#1B2A6B] bg-blue-50 text-[#1B2A6B]"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-lg">{m.emoji}</span>
                    {m.name}
                  </button>
                ))}
              </div>

              {/* Top Up Button */}
              <button
                onClick={() => selectedMethod === "Card" ? setShowStripeModal(true) : setShowMobileModal(true)}
                disabled={!finalAmount || finalAmount <= 0}
                className="w-full bg-[#1B2A6B] text-white font-bold py-3 rounded-xl hover:bg-[#141F52] transition text-sm disabled:opacity-50"
              >
                Top Up ৳ {finalAmount || 0} via {selectedMethod}
              </button>
            </div>
          </div>

          {/* Transaction History */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Transaction History</h3>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 border border-gray-200 text-gray-600 text-sm font-semibold px-4 py-2 rounded-xl hover:border-gray-300 transition">
                  <SlidersHorizontal size={13} /> Filter
                </button>
                <button className="flex items-center gap-1.5 border border-gray-200 text-gray-600 text-sm font-semibold px-4 py-2 rounded-xl hover:border-gray-300 transition">
                  <Download size={13} /> Export
                </button>
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Transaction ID", "Type", "Date & Time", "Status", "Amount"].map((h) => (
                    <th key={h} className={`px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-widest ${h === "Amount" ? "text-right" : "text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-400">No transactions yet.</td>
                  </tr>
                ) : (
                  transactions.map((t, i) => (
                    <tr key={i} className="border-t border-gray-100 hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-semibold text-gray-700">{t._id?.slice(-8).toUpperCase() || `#TX-${i}`}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm">
                            {t.method === "bKash" ? "💗" : t.method === "Nagad" ? "🟠" : t.method === "Rocket" ? "🟣" : t.method?.includes("Card") ? "💳" : "🏍️"}
                          </div>
                          <span className="text-sm text-gray-700">{t.description || t.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(t.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        {" • "}
                        {new Date(t.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${statusStyle[t.status] || "text-gray-500 bg-gray-100"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusDot[t.status] || "bg-gray-400"}`} />
                          {t.status}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-right text-sm font-bold ${t.type === "Top Up" ? "text-green-600" : "text-red-500"}`}>
                        {t.type === "Top Up" ? "+" : "-"}৳ {t.amount?.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-400">Showing last {transactions.length} transactions</p>
              <button className="text-sm font-bold text-[#1B2A6B] hover:underline uppercase tracking-wide">View All</button>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <PiggyBank size={24} className="text-gray-500" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Wallet Savings</h3>
              <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                Save more by using CholoKhulna Wallet for all your rides!
              </p>
              <button className="text-xs font-extrabold text-gray-600 tracking-widest uppercase hover:text-[#1B2A6B]">Details</button>
            </div>

            <div className="bg-[#1B2A6B] rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute right-4 bottom-4 text-6xl opacity-10">🎁</div>
              <h3 className="text-xl font-extrabold text-white mb-2">Refer & Earn ৳ 50</h3>
              <p className="text-blue-200 text-sm mb-5 leading-relaxed">
                Share your referral code and get ৳ 50 after their first ride.
              </p>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 text-white font-bold text-sm px-4 py-2.5 rounded-xl tracking-wider">
                  {referralCode}
                </div>
                <button
                  onClick={handleCopy}
                  className="border-2 border-white text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-white/10 transition flex items-center gap-1.5"
                >
                  <Copy size={13} />
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ── MODAL: Mobile Payment (bKash/Nagad/Rocket) ── */}
      {showMobileModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-gray-900">Top Up via {selectedMethod}</h3>
              <button onClick={() => setShowMobileModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 mb-5">
              <p className="text-xs text-gray-500 mb-1">Amount to Add</p>
              <p className="text-3xl font-extrabold text-[#1B2A6B]">৳ {finalAmount}</p>
            </div>
            <p className="text-xs text-gray-400 mb-5 leading-relaxed">
              {selectedMethod === "bKash" && "💗 Send ৳ " + finalAmount + " to bKash merchant number: 01XXXXXXXXX, then confirm below."}
              {selectedMethod === "Nagad" && "🟠 Send ৳ " + finalAmount + " to Nagad merchant number: 01XXXXXXXXX, then confirm below."}
              {selectedMethod === "Rocket" && "🟣 Send ৳ " + finalAmount + " to Rocket merchant number: 01XXXXXXXXX, then confirm below."}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowMobileModal(false)} className="flex-1 border border-gray-200 text-gray-600 font-bold py-2.5 rounded-xl hover:bg-gray-50 transition text-sm">Cancel</button>
              <button
                onClick={handleMobileTopup}
                disabled={topupLoading}
                className="flex-1 bg-[#1B2A6B] text-white font-bold py-2.5 rounded-xl hover:bg-[#141F52] transition text-sm disabled:opacity-50"
              >
                {topupLoading ? "Processing..." : "Confirm Payment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Stripe Card Payment ── */}
      {showStripeModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <CreditCard size={18} className="text-[#1B2A6B]" />
                <h3 className="text-base font-bold text-gray-900">Card Payment</h3>
              </div>
              <button onClick={() => setShowStripeModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 mb-5">
              <p className="text-xs text-gray-500 mb-1">Amount to Add</p>
              <p className="text-3xl font-extrabold text-[#1B2A6B]">৳ {finalAmount}</p>
            </div>
            <Elements stripe={stripePromise}>
              <StripeCardForm
                amount={finalAmount}
                onSuccess={handleStripeSuccess}
                onCancel={() => setShowStripeModal(false)}
              />
            </Elements>
            <p className="text-center text-xs text-gray-400 mt-4">🔒 Secured by Stripe</p>
          </div>
        </div>
      )}
    </div>
  );
}
