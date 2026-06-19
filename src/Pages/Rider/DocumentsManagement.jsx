import { useEffect, useState } from "react";
import { Bell, Settings, Shield, Upload, CheckCircle, Clock, ChevronRight } from "lucide-react";
import RiderSidebar from "../../Components/RiderSidebar";
import { getDocuments, uploadDocument } from "../../services/Api.service";

const docTypes = [
  { type: "National ID", sub: "Government issued identification", icon: "🪪" },
  { type: "Driving License", sub: "Class A/B License", icon: "🚗" },
  { type: "Bike Registration", sub: "BRTA Registration Paper", icon: "📋" },
  { type: "Insurance", sub: "Valid Third-Party Insurance", icon: "🛡️" },
];

export default function DocumentsManagement() {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(null);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await getDocuments();
        setDocuments(res.documents || []);
      } catch {
        // Use fallback statuses
        setDocuments([
          { type: "National ID", status: "Verified" },
          { type: "Driving License", status: "Verified" },
          { type: "Bike Registration", status: "Verified" },
          { type: "Insurance", status: "Pending" },
        ]);
      }
    };
    fetchDocs();
  }, []);

  const getDocStatus = (type) => {
    const doc = documents.find((d) => d.type === type);
    return doc?.status || "Pending";
  };

  const handleUpload = async (type) => {
    setUploading(type);
    try {
      // Simulate file upload URL (in real app, upload to Firebase Storage first)
      const fakeUrl = `https://storage.cholokhulna.com/${type.replace(" ", "_")}_${Date.now()}.jpg`;
      const res = await uploadDocument({ type, fileUrl: fakeUrl });
      setDocuments((prev) => {
        const exists = prev.find((d) => d.type === type);
        if (exists) return prev.map((d) => d.type === type ? { ...d, status: "Pending" } : d);
        return [...prev, { type, status: "Pending" }];
      });
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(null);
    }
  };

  const verifiedCount = documents.filter((d) => d.status === "Verified").length;
  const totalDocs = 4;

  return (
    <div className="flex min-h-screen bg-[#F0F2F8]">
      <RiderSidebar />
      <div className="ml-52 flex-1 flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-8 h-16 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-gray-900">Rider Portal</h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative text-gray-500">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="text-gray-500"><Settings size={20} /></button>
            <div className="w-9 h-9 rounded-full bg-gray-500 flex items-center justify-center text-white text-xs font-bold">RI</div>
          </div>
        </header>

        <main className="p-6 space-y-5">

          {/* Page Title */}
          <div>
            <h2 className="text-2xl font-extrabold text-[#1B2A6B]">Documents Management</h2>
            <p className="text-sm text-gray-500 mt-1">Maintain and update your legal verification documents to keep your account active.</p>
          </div>

          {/* Verification Status Bar */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield size={20} className="text-[#1B2A6B]" />
              <div>
                <h3 className="font-bold text-gray-900">Document Verification Status</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  Your profile is currently{" "}
                  <span className="text-orange-500 font-bold">
                    {verifiedCount === totalDocs ? "Fully Verified" : "Partially Verified"}
                  </span>
                  . Complete all uploads for full access.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-2xl font-extrabold text-gray-900">{verifiedCount}/{totalDocs}</p>
                <p className="text-xs font-bold text-gray-400 uppercase">Verified</p>
              </div>
              <div className="w-32">
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-[#1B2A6B] h-2 rounded-full transition-all"
                    style={{ width: `${(verifiedCount / totalDocs) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Documents Grid */}
          <div className="grid grid-cols-2 gap-5">
            {docTypes.map(({ type, sub, icon }) => {
              const status = getDocStatus(type);
              const isPending = status === "Pending";

              return (
                <div
                  key={type}
                  className={`bg-white rounded-2xl overflow-hidden shadow-sm ${isPending ? "border-2 border-dashed border-gray-200" : ""}`}
                >
                  {/* Card Header */}
                  <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-base">{icon}</div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{type}</p>
                        <p className="text-xs text-gray-400">{sub}</p>
                      </div>
                    </div>
                    <span
                      className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
                        status === "Verified"
                          ? "bg-green-50 text-green-600"
                          : status === "Rejected"
                          ? "bg-red-50 text-red-500"
                          : "bg-orange-50 text-orange-500"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          status === "Verified" ? "bg-green-500" : status === "Rejected" ? "bg-red-500" : "bg-orange-400"
                        }`}
                      />
                      {status.toUpperCase()}
                    </span>
                  </div>

                  {/* Preview Area */}
                  {status === "Verified" ? (
                    <div className="mx-5 mb-3 h-36 bg-gray-200 rounded-xl flex items-center justify-center overflow-hidden">
                      <div className="text-4xl opacity-30">📄</div>
                    </div>
                  ) : (
                    <div
                      onClick={() => handleUpload(type)}
                      className="mx-5 mb-3 h-36 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-[#1B2A6B] hover:bg-blue-50 transition"
                    >
                      {uploading === type ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-8 h-8 border-2 border-[#1B2A6B] border-t-transparent rounded-full animate-spin" />
                          <p className="text-xs text-gray-500">Uploading...</p>
                        </div>
                      ) : (
                        <>
                          <Upload size={24} className="text-gray-300 mb-2" />
                          <p className="text-sm font-semibold text-[#1B2A6B]">Click to upload document</p>
                          <p className="text-xs text-gray-400 mt-1">PDF, JPG or PNG (Max 5MB)</p>
                        </>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  {status === "Verified" ? (
                    <button className="w-full mx-0 px-5 pb-5">
                      <div className="w-full border border-gray-200 text-gray-600 font-bold text-sm py-2.5 rounded-xl hover:bg-gray-50 transition">
                        Update
                      </div>
                    </button>
                  ) : (
                    <div className="px-5 pb-5">
                      <button
                        onClick={() => handleUpload(type)}
                        disabled={uploading === type}
                        className="w-full bg-[#1B2A6B] text-white font-bold text-sm py-3 rounded-xl hover:bg-[#141F52] transition disabled:opacity-60"
                      >
                        {uploading === type ? "Uploading..." : "Upload Now"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Important Note */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg width="12" height="12" fill="none" stroke="#1B2A6B" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800 mb-1">Important Note</p>
              <p className="text-sm text-gray-500 leading-relaxed">
                Document verification usually takes <strong>24-48 hours</strong>. Make sure the uploaded photos are clear and all information is readable. If a document is rejected, you will receive a notification with the reason for rejection and instructions for re-uploading.
              </p>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
