import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useGoogleLogin } from "@react-oauth/google";
import api from "../api/axiosClient";
import LanguagePicker from "../components/LanguagePicker";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Phone, User, Calendar, Droplet, BookOpen, Lock, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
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

const EyeIcon = ({ open }) => open ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />;

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
function validatePhone(phone) {
  return /^(\+91[-\s]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ""));
}
function validatePassword(pw) {
  return pw.length >= 8 && /[A-Z]/.test(pw) && /\d/.test(pw);
}

export default function PatientSignup() {
  const { login } = useAuth();
  const { setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const googlePrefill = location.state?.googlePrefill || null;

  const [form, setForm] = useState({
    fullName: googlePrefill?.fullName || "",
    age: "",
    gender: "Male",
    email: googlePrefill?.email || "",
    password: "",
    confirmPassword: "",
    phone: "",
    whatsappNumber: "",
    sameAsPhone: false,
    bloodGroup: "A+",
    medicalHistory: "",
    preferredLanguage: "English",
  });

  const [googleId, setGoogleId] = useState(googlePrefill?.googleId || null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [showPass, setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading]         = useState(false);

  const set = (k, v) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === "phone" && f.sameAsPhone) next.whatsappNumber = v;
      if (k === "sameAsPhone" && v) next.whatsappNumber = f.phone;
      return next;
    });
    if (fieldErrors[k]) setFieldErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const errors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2)
      errors.fullName = "Full name must be at least 2 characters.";
    if (!form.age || Number(form.age) < 1 || Number(form.age) > 120)
      errors.age = "Please enter a valid age (1–120).";
    if (!validateEmail(form.email))
      errors.email = "Please enter a valid email address.";
    if (!googleId) {
      if (!validatePassword(form.password))
        errors.password = "Password must be ≥8 characters, include 1 uppercase letter and 1 digit.";
      if (form.password !== form.confirmPassword)
        errors.confirmPassword = "Passwords do not match.";
    }
    if (!validatePhone(form.phone))
      errors.phone = "Enter a valid Indian mobile number (e.g. +91 9876543210).";
    if (form.whatsappNumber && !validatePhone(form.whatsappNumber))
      errors.whatsappNumber = "Enter a valid WhatsApp number.";
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setLoading(true);
    try {
      let res;
      if (googleId) {
        res = await api.post("/auth/google/patient/complete-signup", {
          fullName: form.fullName.trim(),
          age: Number(form.age),
          gender: form.gender,
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          whatsappNumber: form.whatsappNumber.trim() || form.phone.trim(),
          bloodGroup: form.bloodGroup,
          medicalHistory: form.medicalHistory.trim() || undefined,
          preferredLanguage: form.preferredLanguage,
          googleId,
        });
      } else {
        const payload = {
          fullName: form.fullName.trim(),
          age: Number(form.age),
          gender: form.gender,
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone: form.phone.trim(),
          whatsappNumber: form.whatsappNumber.trim() || form.phone.trim(),
          bloodGroup: form.bloodGroup,
          medicalHistory: form.medicalHistory.trim() || undefined,
          preferredLanguage: form.preferredLanguage,
        };
        res = await api.post("/auth/patient/signup", payload);
      }
      login(res.data);
      setLanguage(form.preferredLanguage);
      navigate("/dashboard");
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === "string") {
        setServerError(detail);
      } else {
        setServerError("Signup failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const googleSignup = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setServerError("");
      try {
        const res = await api.post("/auth/google/patient", {
          access_token: tokenResponse.access_token,
        });
        if (res.data?.needs_signup) {
          const pf = res.data.prefill || {};
          setGoogleId(pf.googleId || null);
          setForm((f) => ({
            ...f,
            fullName: pf.fullName || f.fullName,
            email: pf.email || f.email,
          }));
        } else if (res.data?.token) {
          login(res.data);
          navigate("/dashboard");
        }
      } catch (err) {
        setServerError(err.response?.data?.detail || "Google sign-in failed. Please try again.");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setServerError("Google sign-in failed. Please try again.");
    },
  });

  const FieldError = ({ name }) =>
    fieldErrors[name] ? (
      <p className="field-error text-red-600 text-xs mt-1.5 flex items-center gap-1.5 font-medium">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-red-500" />
        {fieldErrors[name]}
      </p>
    ) : null;

  return (
    <div className="min-h-screen bg-hero-gradient flex flex-col font-sans selection:bg-brand-red/10 selection:text-brand-red">
      {/* Header */}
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
          Already have an account?{" "}
          <Link to="/patient/login" className="text-brand-red font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">Log in</Link>
        </p>
      </motion.div>

      <div className="flex-1 flex items-start justify-center px-4 py-10 relative overflow-hidden">
        <div className="w-full max-w-2xl z-10">
          {/* Header text */}
          <div className="text-center mb-8">
            <div className="inline-flex w-16 h-16 bg-brand-red/5 text-brand-red border border-brand-red/10 rounded-2xl items-center justify-center mb-4 shadow-soft">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 font-display tracking-tight leading-tight">Create Patient Account</h1>
            <p className="text-gray-500 mt-2 text-sm">Register to connect with expert cardiologists.</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {serverError && (
                <div className="bg-red-50/50 border border-red-200/50 text-red-700 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Google Signup connected banner */}
              {googleId && (
                <div className="bg-green-50/50 border border-green-200/50 text-green-800 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-600" />
                  <span>
                    <strong>Google account connected.</strong> Your name and email have been pre-filled. Complete the remaining fields to finish registration.
                  </span>
                </div>
              )}

              {/* Google Signup button */}
              {!googleId && (
                <>
                  {!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === "YOUR_GOOGLE_CLIENT_ID_HERE" ? null : (
                    <>
                      <motion.button
                        type="button"
                        onClick={() => googleSignup()}
                        disabled={googleLoading}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-brand-accent/80 hover:border-brand-red/40 hover:bg-brand-accent/10
                          rounded-2xl font-semibold text-gray-700 hover:text-gray-900
                          transition-all duration-200 min-h-[48px] disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                      >
                        {googleLoading ? (
                          <RefreshCw className="w-5 h-5 animate-spin text-gray-500" />
                        ) : <GoogleIcon />}
                        Continue with Google
                      </motion.button>
                      <div className="flex items-center gap-4">
                        <div className="flex-1 h-px bg-brand-accent/60" />
                        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">or fill in manually</span>
                        <div className="flex-1 h-px bg-brand-accent/60" />
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Full Name + Age */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Full Name *</label>
                  <div className="relative">
                    <input id="ps-fullname" 
                      className={`w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 ${fieldErrors.fullName ? "border-red-400" : "border-brand-accent/60"}`}
                      required value={form.fullName}
                      onChange={(e) => set("fullName", e.target.value)}
                      placeholder="Ravi Kumar" />
                  </div>
                  <FieldError name="fullName" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Age *</label>
                  <div className="relative">
                    <input id="ps-age" type="number" 
                      className={`w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 ${fieldErrors.age ? "border-red-400" : "border-brand-accent/60"}`}
                      required min={1} max={120}
                      value={form.age} onChange={(e) => set("age", e.target.value)} placeholder="35" />
                  </div>
                  <FieldError name="age" />
                </div>
              </div>

              {/* Gender + Blood Group */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Gender *</label>
                  <select id="ps-gender" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 text-gray-800"
                    value={form.gender}
                    onChange={(e) => set("gender", e.target.value)}>
                    {["Male", "Female", "Other"].map((g) => <option key={g} className="bg-white">{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Blood Group *</label>
                  <select id="ps-blood" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 text-gray-800"
                    value={form.bloodGroup}
                    onChange={(e) => set("bloodGroup", e.target.value)}>
                    {BLOOD_GROUPS.map((b) => <option key={b} className="bg-white">{b}</option>)}
                  </select>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Email Address *</label>
                <input id="ps-email" type="email"
                  className={`w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 ${fieldErrors.email ? "border-red-400" : "border-brand-accent/60"}`}
                  required value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="ravi@example.com" />
                <FieldError name="email" />
              </div>

              {/* Password + Confirm Password */}
              {!googleId && (
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Password *</label>
                    <div className="relative">
                      <input id="ps-password"
                        type={showPass ? "text" : "password"}
                        className={`w-full pl-4 pr-10 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 ${fieldErrors.password ? "border-red-400" : "border-brand-accent/60"}`}
                        required value={form.password}
                        onChange={(e) => set("password", e.target.value)}
                        placeholder="Min. 8 chars, 1 uppercase, 1 digit" />
                      <button type="button" onClick={() => setShowPass((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-red transition-colors p-1">
                        <EyeIcon open={showPass} />
                      </button>
                    </div>
                    <FieldError name="password" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Confirm Password *</label>
                    <div className="relative">
                      <input id="ps-confirm"
                        type={showConfirm ? "text" : "password"}
                        className={`w-full pl-4 pr-10 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 ${fieldErrors.confirmPassword ? "border-red-400" : "border-brand-accent/60"}`}
                        required value={form.confirmPassword}
                        onChange={(e) => set("confirmPassword", e.target.value)}
                        placeholder="Re-enter password" />
                      <button type="button" onClick={() => setShowConfirm((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-red transition-colors p-1">
                        <EyeIcon open={showConfirm} />
                      </button>
                    </div>
                    <FieldError name="confirmPassword" />
                  </div>
                </div>
              )}

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Mobile Number *</label>
                <input id="ps-phone"
                  className={`w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 ${fieldErrors.phone ? "border-red-400" : "border-brand-accent/60"}`}
                  required value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+91 9876543210" />
                <FieldError name="phone" />
              </div>

              {/* WhatsApp Number */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-0">WhatsApp Number</label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer font-semibold">
                    <input type="checkbox" checked={form.sameAsPhone}
                      onChange={(e) => set("sameAsPhone", e.target.checked)}
                      className="rounded border-brand-accent text-brand-red focus:ring-brand-red w-3.5 h-3.5" />
                    Same as mobile
                  </label>
                </div>
                <input id="ps-whatsapp"
                  className={`w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 disabled:opacity-50 ${fieldErrors.whatsappNumber ? "border-red-400" : "border-brand-accent/60"}`}
                  value={form.whatsappNumber}
                  disabled={form.sameAsPhone}
                  onChange={(e) => set("whatsappNumber", e.target.value)}
                  placeholder="+91 9876543210" />
                <FieldError name="whatsappNumber" />
              </div>

              {/* Preferred Language */}
              <LanguagePicker
                id="ps-lang"
                value={form.preferredLanguage}
                onChange={(v) => { set("preferredLanguage", v); setLanguage(v); }}
                label="Preferred Language *"
              />

              {/* Medical History */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Medical History (optional)</label>
                <textarea id="ps-history" 
                  className="w-full pl-4 pr-4 py-3 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800" 
                  rows={3}
                  value={form.medicalHistory}
                  onChange={(e) => set("medicalHistory", e.target.value)}
                  placeholder="e.g., Hypertension since 2018, Diabetes Type 2" />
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
                    Creating account...
                  </>
                ) : "Create Account"}
              </motion.button>

              <p className="text-center text-xs text-gray-400 mt-4 leading-relaxed">
                By creating an account you agree to our{" "}
                <a href="#" className="text-brand-red hover:text-brand-secondary transition-colors underline">Terms of Service</a>{" "}and{" "}
                <a href="#" className="text-brand-red hover:text-brand-secondary transition-colors underline">Privacy Policy</a>.
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
