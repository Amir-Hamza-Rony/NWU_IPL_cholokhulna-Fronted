const API_URL = "http://localhost:5000/api";

const getToken = () => localStorage.getItem("ck_token");

const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
};

// ─── AUTH ────────────────────────────────────────────
export const registerUser = (userData) =>
  apiFetch("/auth/register", { method: "POST", body: JSON.stringify(userData) });

export const loginUser = (credentials) =>
  apiFetch("/auth/login", { method: "POST", body: JSON.stringify(credentials) });

export const getMe = () => apiFetch("/auth/me");

// ─── RIDES ───────────────────────────────────────────
export const requestRide = (rideData) =>
  apiFetch("/rides/request", { method: "POST", body: JSON.stringify(rideData) });

export const postRide = (rideData) =>
  apiFetch("/rides/post", { method: "POST", body: JSON.stringify(rideData) });

export const getAvailableRides = () => apiFetch("/rides/available");

export const getMyRides = () => apiFetch("/rides/my");

export const acceptRide = (id) =>
  apiFetch(`/rides/${id}/accept`, { method: "PUT" });

export const cancelRide = (id) =>
  apiFetch(`/rides/${id}/cancel`, { method: "PUT" });

export const completeRide = (id) =>
  apiFetch(`/rides/${id}/complete`, { method: "PUT" });

// ─── RIDER ───────────────────────────────────────────
export const getRiderEarnings = () => apiFetch("/rider/earnings");

export const getRiderTransactions = () => apiFetch("/rider/transactions");

export const toggleOnline = () =>
  apiFetch("/rider/toggle-online", { method: "PUT" });

export const getRiderProfile = () => apiFetch("/rider/profile");

// ─── PASSENGER ───────────────────────────────────────
export const getPassengerProfile = () => apiFetch("/passenger/profile");

export const updatePassengerProfile = (data) =>
  apiFetch("/passenger/profile", { method: "PUT", body: JSON.stringify(data) });

export const addEmergencyContact = (contact) =>
  apiFetch("/passenger/emergency-contact", { method: "POST", body: JSON.stringify(contact) });

// ─── WALLET ──────────────────────────────────────────
export const getWalletTransactions = () => apiFetch("/wallet/transactions");

export const topUpWallet = (data) =>
  apiFetch("/wallet/topup", { method: "POST", body: JSON.stringify(data) });

export const getWalletBalance = () => apiFetch("/wallet/balance");

// ─── BIKE ─────────────────────────────────────────────
export const getMyBikes = () => apiFetch("/bike");

export const addBike = (bikeData) =>
  apiFetch("/bike", { method: "POST", body: JSON.stringify(bikeData) });

export const updateBike = (id, bikeData) =>
  apiFetch(`/bike/${id}`, { method: "PUT", body: JSON.stringify(bikeData) });

export const getDocuments = () => apiFetch("/bike/documents");

export const uploadDocument = (data) =>
  apiFetch("/bike/documents", { method: "POST", body: JSON.stringify(data) });