import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { Navbar } from "./components/layout/Navbar.jsx";
import { Footer } from "./components/layout/Footer.jsx";
import { ProtectedRoute } from "./components/layout/ProtectedRoute.jsx";
import { AdminRoute } from "./components/layout/AdminRoute.jsx";

// Pages
import { Home } from "./pages/Home.jsx";
import { EventDetails } from "./pages/EventDetails.jsx";
import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { VerifyOtp } from "./pages/VerifyOtp.jsx";
import { UserDashboard } from "./pages/UserDashboard.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";
import { AdminEvents } from "./pages/AdminEvents.jsx";
import { AdminBookings } from "./pages/AdminBookings.jsx";
import { PaymentSuccess } from "./pages/PaymentSuccess.jsx";
import { PaymentFailed } from "./pages/PaymentFailed.jsx";
import { NotFound } from "./pages/NotFound.jsx";

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
            <Navbar />
            <main className="flex-1 pt-20">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/verify-otp" element={<VerifyOtp />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/payment-failed" element={<PaymentFailed />} />

                {/* Attendee Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <UserDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Management Protected Routes */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/events"
                  element={
                    <AdminRoute>
                      <AdminEvents />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/bookings"
                  element={
                    <AdminRoute>
                      <AdminBookings />
                    </AdminRoute>
                  }
                />

                {/* 404 Fallback */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <FooterOutsideAuth />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

// Auth screens are full-height split layouts, so they skip the big footer
const AUTH_PAGES = ["/login", "/register", "/verify-otp"];
function FooterOutsideAuth() {
  const { pathname } = useLocation();
  return AUTH_PAGES.includes(pathname) ? null : <Footer />;
}

export default App;

