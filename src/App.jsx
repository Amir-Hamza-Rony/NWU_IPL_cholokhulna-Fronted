import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SocketProvider } from "../context/SocketContext";
import LandingPage from "./Pages/LandingPage";
import SignIn from "./Pages/SignIn";
import SignUp from "./Pages/SignUp";
import PassengerDashboard from "./Pages/PassengerDashboard";
import RiderDashboard from "./Pages/RiderDashboard";
import MyBookings from "./Pages/Passenger/MyBookings";
import ProfileSettings from "./Pages/Passenger/ProfileSettings";
import MyWallet from "./Pages/Passenger/MyWallet";
import SupportCenter from "./Pages/Passenger/SupportCenter";
import MyEarning from "./Pages/Rider/MyEarning";
import BikeManagement from "./Pages/Rider/BikeManagement";
import DocumentsManagement from "./Pages/Rider/DocumentsManagement";

export default function App() {
  return (
    <BrowserRouter>
      <SocketProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/passenger" element={<PassengerDashboard />} />
          <Route path="/passenger/bookings" element={<MyBookings />} />
          <Route path="/passenger/profile" element={<ProfileSettings />} />
          <Route path="/passenger/wallet" element={<MyWallet />} />
          <Route path="/passenger/support" element={<SupportCenter />} />
          <Route path="/rider" element={<RiderDashboard />} />
          <Route path="/rider/earnings" element={<MyEarning />} />
          <Route path="/rider/bike" element={<BikeManagement />} />
          <Route path="/rider/documents" element={<DocumentsManagement />} />
        </Routes>
      </SocketProvider>
    </BrowserRouter>
  );
}
