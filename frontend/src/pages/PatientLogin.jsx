import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useGoogleLogin } from "@react-oauth/google";
import api from "../api/axiosClient";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, Lock, RefreshCw, Eye, EyeOff, AlertCircle } from "lucide-react";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const EyeIcon = ({ open }) => open ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />;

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

export default function PatientLogin() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [loginMethod, setLoginMethod] = useState("email");
  const [form, setForm] = useState({ 
    email: "", 
    phone: "", 
    password: "" 
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = loginMethod === "email" 
        ? { email: form.email, password: form.password }
        : { phone: form.phone, password: form.password };
      
      const res = await api.post("/auth/patient/login", payload);
      login(res.data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || t.invalidCredentials || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        const res = await api.post("/auth/google/patient", {
          access_token: tokenResponse.access_token,
        });
        if (res.data?.needs_signup) {
          const prefill = res.data.prefill || {};
          navigate("/patient/signup", { state: { googlePrefill: prefill } });
          return;
        }
        login(res.data);
        navigate("/dashboard");
      } catch (err) {
        const detail = err.response?.data?.detail;
        if (typeof detail === "string") {
          setError(detail);
        } else if (err.code === "ERR_NETWORK") {
          setError("Network error. Please check your connection and try again.");
        } else {
          setError(t.googleSignInFailed || "Google sign-in failed. Please try again.");
        }
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: (error) => {
      if (error?.error === "popup_closed_by_user") {
        setError("Sign-in popup was closed. Please try again.");
      } else if (error?.error === "access_denied") {
        setError("Access was denied. Please allow permissions to sign in with Google.");
      } else {
        setError(t.googleSignInFailed || "Google sign-in failed. Please try again.");
      }
    },
  });

  return (
    <div className="min-h-screen bg-hero-gradient flex flex-col font-sans relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-40 -right-32 w-[600px] h-[600px] rounded-full bg-brand-red/4 blur-[100px]" />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] rounded-full bg-brand-redDark/4 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-brand-accent/50 blur-3xl" />
      </div>
      {/* Mini Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16,1,0.3,1] }}
        className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-brand-accent/40 bg-white/70 backdrop-blur-xl sticky top-0 z-50"
        style={{ boxShadow: '0 1px 0 rgba(128,0,0,0.04)' }}
      >
        <Link to="/" className="flex items-center gap-3 group">
          <SOLogo />
          <span className="font-bold text-gray-900 text-lg font-display tracking-tight transition-colors group-hover:text-brand-red">
            Second<span className="text-brand-red">Opinion</span>
          </span>
        </Link>
        <p className="text-sm text-gray-500">
          {t.newPatient || "New patient?"}{" "}
          <Link to="/patient/signup" className="text-brand-red font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">
            {t.createAccount || "Create account"}
          </Link>
        </p>
      </motion.div>

      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12 overflow-hidden">
        <div className="w-full max-w-md">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16,1,0.3,1] }}
            className="text-center mb-8"
          >
            <div className="inline-flex w-16 h-16 items-center justify-center mb-5 rounded-2xl"
              style={{ background: 'linear-gradient(135deg,rgba(128,0,0,0.08) 0%,rgba(152,43,28,0.05) 100%)', border: '1px solid rgba(128,0,0,0.10)' }}>
              <svg className="w-7 h-7 text-brand-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h1 className="font-bold text-gray-900 font-display tracking-tight leading-tight mb-2"
              style={{ fontSize: 'clamp(1.5rem,3vw,2rem)' }}>
              {t.patientLoginTitle || "Patient Login"}
            </h1>
            <p className="text-gray-500" style={{ fontSize: 'clamp(0.875rem,1vw,0.95rem)' }}>
              {t.welcomeBack || "Welcome back. Sign in to your account."}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16,1,0.3,1] }}
            className="form-card space-y-6"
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
              {/* Login Method Toggle */}
              <div className="flex bg-brand-bg/40 p-1.5 rounded-2xl gap-1 border border-brand-accent/40" role="radiogroup" aria-label="Login method">
                <button
                  type="button"
                  role="radio"
                  aria-checked={loginMethod === "email"}
                  onClick={() => setLoginMethod("email")}
                  className={`flex-grow py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    loginMethod === "email"
                      ? "bg-brand-red text-white shadow-soft"
                      : "text-gray-600 hover:text-gray-900 hover:bg-brand-accent/30"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={loginMethod === "phone"}
                  onClick={() => setLoginMethod("phone")}
                  className={`flex-grow py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    loginMethod === "phone"
                      ? "bg-brand-red text-white shadow-soft"
                      : "text-gray-600 hover:text-gray-900 hover:bg-brand-accent/30"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  Phone
                </button>
              </div>

              {/* Input fields with slide transitions */}
              <AnimatePresence mode="wait">
                {loginMethod === "email" ? (
                  <motion.div
                    key="email-field"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.emailAddress || "Email Address"}</label>
                    <input
                      id="pl-email"
                      type="email"
                      className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                        focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                        transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="phone-field"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.mobile || "Mobile Number"}</label>
                    <input
                      id="pl-phone"
                      type="tel"
                      className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                        focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                        transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 9876543210"
                      autoComplete="tel"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-0">{t.password || "Password"}</label>
                  <Link to="/forgot-password" className="text-xs text-brand-red hover:text-brand-secondary font-semibold">
                    {t.forgotPassword || "Forgot Password?"}
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="pl-password"
                    type={showPass ? "text" : "password"}
                    className="w-full pl-4 pr-10 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                      focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                      transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={t.passwordPlaceholder || "Your password"}
                    autoComplete="current-password"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPass((s) => !s)} 
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-red transition-colors p-1"
                  >
                    <EyeIcon open={showPass} />
                  </button>
                </div>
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
                ) : (t.signIn || "Sign In")}
              </motion.button>
            </form>

            {/* Divider */}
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
            {t.areYouDoctor || "Are you a doctor?"}{" "}
            <Link to="/doctor/login" className="text-brand-red font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">
              {t.doctorLogin || "Doctor Login"}
            </Link>
          </p>
          <p className="text-center text-sm text-gray-500 mt-2">
            {t.dontHaveAccount || "Don't have an account?"}{" "}
            <Link to="/patient/signup" className="text-brand-red font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">
              {t.createAccountShort || "Create one"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}