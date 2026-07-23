// src/AppRoutes.jsx
import { Routes, Route } from 'react-router-dom';

// Pages
import Home from './pages/Home.jsx';
import Booking from './pages/Booking.jsx';
import LoginPage from './pages/login.jsx';
import SignupPage from './pages/SignUp.jsx';
import CompleteProfile from './pages/CompleteProfile.jsx';
import Jibambe from "./pages/Jibambe";
import ResetPassword from './pages/ResetPassword.jsx';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard.jsx';
import AdminCabins from './pages/Admin/Cabins.jsx';
import Passengers from './pages/Admin/Passengers.jsx';
import Payments from './pages/Admin/Payments.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/book" element={<Booking />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/complete-profile" element={<CompleteProfile />} />
      <Route path="/jibambe" element={<Jibambe />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/cabins" element={<AdminCabins />} />
      <Route path="/admin/passengers" element={<Passengers />} />
      <Route path="/admin/payments" element={<Payments />} />

      {/* 404 */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex items-center justify-center text-2xl text-white">
            404 - Not Found
          </div>
        }
      />
    </Routes>
  );
}