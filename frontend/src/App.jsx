import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { NotificationProvider } from "./context/NotificationContext";
import Home from "./pages/Home";
import PatientLogin from "./pages/PatientLogin";
import PatientSignup from "./pages/PatientSignup";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorSignup from "./pages/DoctorSignup";
import Chat from "./pages/Chat";
import Dashboard from "./pages/Dashboard";
import Specialties from "./pages/Specialties";
import SecondOpinionRequest from "./pages/SecondOpinionRequest";
import ForgotPassword from "./pages/ForgotPassword";
import FAQ from "./pages/FAQ";
import HighlightDetail from "./pages/HighlightDetail";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <svg className="w-12 h-12 animate-pulse-heart text-brand-red" viewBox="0 0 40 40" fill="none">
          <rect width="40" height="40" rx="10" fill="#F62440" />
          <path d="M20 30s-10-6-10-13a6 6 0 0112 0 6 6 0 0112 0c0 7-10 13-10 13z" fill="white" />
        </svg>
        <p className="text-gray-500 text-sm">Loading…</p>
      </div>
    </div>
  );

  if (!user) {
    if (allowedRole === "doctor") return <Navigate to="/doctor/login" replace />;
    return <Navigate to="/patient/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/patient/login" element={<PatientLogin />} />
                <Route path="/patient/signup" element={<PatientSignup />} />
                <Route path="/doctor/login" element={<DoctorLogin />} />
                <Route path="/doctor/signup" element={<DoctorSignup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/doctors" element={<Navigate to="/" replace />} />
                <Route path="/specialties" element={<Specialties />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/highlights/:id" element={<HighlightDetail />} />
                <Route path="/second-opinion" element={<ProtectedRoute><SecondOpinionRequest /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/chat/:chatId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </LanguageProvider>
    </GoogleOAuthProvider>
  );
}
