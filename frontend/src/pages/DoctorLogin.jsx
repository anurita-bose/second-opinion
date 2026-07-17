import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useGoogleLogin } from "@react-oauth/google";
import api from "../api/axiosClient";
import { motion } from "framer-motion";
import { Lock, Mail, RefreshCw, AlertCircle } from "lucide-react";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const SOLogo = () => (
  <motion.svg 
    className="w-8 h-8" 
    viewBox="0 0 40 40" 
    fill="none"
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
  >
    <rect width="40" height="40" rx="10" fill="#800000" />
    <path d="M20 30s-10-6-10-13a6 6 0 0112 0 6 6 0 0112 0c0 7-10 13-10 13z" fill="white" />
  </motion.svg>
);

const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const DoctorIcon = () => (
  <svg className="w-8 h-8 text-brand-redDark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export default function DoctorLogin() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/doctor/login", form);
      login(res.data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || t.invalidCredentials || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        const res = await api.post("/auth/google/doctor", {
          access_token: tokenResponse.access_token,
        });
        if (res.data?.needs_signup) {
          const prefill = res.data.prefill || {};
          navigate("/doctor/signup", { state: { googlePrefill: prefill } });
          return;
        }
        login(res.data);
        navigate("/dashboard");
      } catch (err) {
        setError(err.response?.data?.detail || t.googleSignInFailed || "Google sign-in failed. Please try again.");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setError(t.googleSignInFailed || "Google sign-in failed. Please try again.");
    },
  });

  return (
    <div className="min-h-screen bg-hero-gradient flex flex-col font-sans selection:bg-brand-red/10 selection:text-brand-red">
      {/* Mini Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-6 py-4 border-b border-brand-accent/50 bg-brand-bg/85 backdrop-blur-md sticky top-0 z-50 shadow-sm"
      >
        <Link to="/" className="flex items-center gap-3 group">
          <SOLogo />
          <span className="font-bold text-gray-900 text-lg font-display tracking-tight transition-colors group-hover:text-brand-red">
            Second<span className="text-brand-red">Opinion</span>
          </span>
        </Link>
        <p className="text-sm text-gray-500">
          {t.newDoctor || "New doctor?"}{" "}
          <Link to="/doctor/signup" className="text-brand-redDark font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">
            {t.joinOurNetwork || "Join our network"}
          </Link>
        </p>
      </motion.div>

      <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="w-full max-w-md z-10">
          {/* Top Header */}
          <div className="text-center mb-8">
            <div className="inline-flex w-16 h-16 bg-brand-accent/30 text-brand-redDark border border-brand-red/10 rounded-2xl items-center justify-center mb-4 shadow-soft">
              <DoctorIcon />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 font-display tracking-tight leading-tight">{t.doctorPortal || "Doctor Portal"}</h1>
            <p className="text-gray-500 mt-2 text-sm">{t.accessConsultations || "Access your consultation dashboard."}</p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300 space-y-6"
          >
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50/50 border border-red-200/50 text-red-700 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.emailAddress || "Email Address"}</label>
                <input
                  id="dl-email"
                  type="email"
                  className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                    focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                    transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="doctor@hospital.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-0">{t.password || "Password"}</label>
                  <Link to="/forgot-password" className="text-xs text-brand-red hover:text-brand-secondary font-semibold">
                    {t.forgotPassword || "Forgot Password?"}
                  </Link>
                </div>
                <input
                  id="dl-password"
                  type="password"
                  className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                    focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                    transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={t.passwordPlaceholder || "Your password"}
                />
              </div>

              <motion.button 
                type="submit" 
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full bg-brand-red text-white py-3.5 rounded-2xl font-semibold text-sm shadow-soft hover:bg-brand-secondary transition-all flex items-center justify-center gap-2 min-h-[48px]"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    {t.signingIn || "Signing in..."}
                  </>
                ) : (t.signInAsDoctor || "Sign In as Doctor")}
              </motion.button>
            </form>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-brand-accent/60" />
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{t.orContinueWith || "or continue with"}</span>
              <div className="flex-1 h-px bg-brand-accent/60" />
            </div>

            {/* Google Login warning/fallback */}
            {!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === "YOUR_GOOGLE_CLIENT_ID_HERE" ? (
              <div className="bg-amber-50/50 border border-amber-200/50 text-amber-800 text-xs px-4 py-3 rounded-2xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-600" />
                <div>
                  <span className="font-bold">Google Sign-In is not configured:</span> Please set a valid client ID in your <code className="bg-amber-100/50 px-1.5 py-0.5 rounded font-mono font-bold text-amber-900">.env</code> file under <code className="bg-amber-100/50 px-1.5 py-0.5 rounded font-mono font-bold text-amber-900">VITE_GOOGLE_CLIENT_ID</code>.
                </div>
              </div>
            ) : null}

            {/* Google Login Button */}
            <motion.button
              type="button"
              onClick={() => googleLogin()}
              disabled={googleLoading || !GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === "YOUR_GOOGLE_CLIENT_ID_HERE"}
              whileHover={{ scale: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_HERE" ? 1.01 : 1 }}
              whileTap={{ scale: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_HERE" ? 0.99 : 1 }}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-brand-accent/80 hover:border-brand-red/40 hover:bg-brand-accent/10
                rounded-2xl font-semibold text-gray-700 hover:text-gray-900
                transition-all duration-200 min-h-[48px] disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
              {googleLoading ? (
                <RefreshCw className="w-5 h-5 animate-spin text-gray-500" />
              ) : <GoogleIcon />}
              {t.signInWithGoogle || "Sign in with Google"}
            </motion.button>
          </motion.div>

          <p className="text-center text-sm text-gray-500 mt-8">
            {t.areYouPatient || "Are you a patient?"}{" "}
            <Link to="/patient/login" className="text-brand-red font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">
              {t.patientLogin || "Patient Login"}
            </Link>
          </p>
          <p className="text-center text-sm text-gray-500 mt-2">
            {t.newToSecondOpinion || "New to SecondOpinion?"}{" "}
            <Link to="/doctor/signup" className="text-brand-redDark font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">
              {t.joinDoctorNetwork || "Join our doctor network"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
