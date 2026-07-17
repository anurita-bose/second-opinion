import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useGoogleLogin } from "@react-oauth/google";
import api from "../api/axiosClient";
import LanguagePicker from "../components/LanguagePicker";
import { motion } from "framer-motion";
import { Lock, Mail, Phone, RefreshCw, AlertCircle, CheckCircle, FileText, Upload, User } from "lucide-react";

const SPECIALIZATIONS = [
  "Interventional Cardiology",
  "Structural Heart Disease",
  "Complex Coronary Cases",
  "Electrophysiology",
  "Pediatric Cardiology",
  "Heart Failure & Transplantation",
  "Preventive Cardiology",
  "Nuclear Cardiology",
  "Cardiac Imaging",
  "General Cardiology",
];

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

export default function DoctorSignup() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const googlePrefill = location.state?.googlePrefill || null;

  const [form, setForm] = useState({
    fullName: googlePrefill?.fullName || "",
    email: googlePrefill?.email || "",
    password: "",
    phone: "",
    whatsappNumber: "",
    sameAsPhone: false,
    specialization: SPECIALIZATIONS[0],
    hospitalAffiliation: "",
    yearsOfExperience: "",
    languagesSpoken: ["English"],
    licenseNumber: "",
  });

  const [googleId, setGoogleId] = useState(googlePrefill?.googleId || null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === "phone" && f.sameAsPhone) next.whatsappNumber = v;
      if (k === "sameAsPhone" && v) next.whatsappNumber = f.phone;
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const submitData = { ...form };
      delete submitData.sameAsPhone;
      submitData.whatsappNumber = submitData.whatsappNumber.trim() || submitData.phone.trim();

      let res;
      if (googleId) {
        const randomPwd = `Goog_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`;
        res = await api.post("/auth/doctor/signup", {
          ...submitData,
          password: randomPwd,
          yearsOfExperience: Number(submitData.yearsOfExperience),
        });
        if (res.data?.id) {
          await api.post("/auth/google/doctor/link", {
            doctorId: res.data.id,
            googleId,
          }).catch(() => {});
        }
      } else {
        res = await api.post("/auth/doctor/signup", {
          ...submitData,
          yearsOfExperience: Number(submitData.yearsOfExperience),
        });
      }
      login(res.data);

      if (photo && res.data.id) {
        const fd = new FormData();
        fd.append("file", photo);
        await api.post(`/doctors/${res.data.id}/photo`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const googleSignup = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        const res = await api.post("/auth/google/doctor", {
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
        setError(err.response?.data?.detail || "Google sign-in failed. Please try again.");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setError("Google sign-in failed. Please try again.");
    },
  });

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
          Already registered?{" "}
          <Link to="/doctor/login" className="text-brand-red font-semibold hover:text-brand-secondary transition-colors underline decoration-brand-red/35 decoration-2 underline-offset-4">Doctor Login</Link>
        </p>
      </motion.div>

      <div className="flex-1 flex items-start justify-center px-4 py-10 relative overflow-hidden">
        <div className="w-full max-w-2xl z-10">
          {/* Top Header */}
          <div className="text-center mb-8">
            <div className="inline-flex w-16 h-16 bg-brand-accent/30 text-brand-redDark border border-brand-red/10 rounded-2xl items-center justify-center mb-4 shadow-soft">
              <svg className="w-8 h-8 text-brand-redDark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 font-display tracking-tight leading-tight">Join as a Cardiologist</h1>
            <p className="text-gray-500 mt-2 text-sm">Join our network of verified cardiac specialists.</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50/50 border border-red-200/50 text-red-700 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Google connected banner */}
              {googleId && (
                <div className="bg-green-50/50 border border-green-200/50 text-green-800 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-600" />
                  <span><strong>Google account connected.</strong> Name and email pre-filled. Complete remaining fields to register.</span>
                </div>
              )}

              {/* Google Signup button */}
              {!googleId && GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_HERE" && (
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

              {/* Photo Upload */}
              <div className="flex items-center gap-6 bg-brand-bg/15 p-4 rounded-2xl border border-brand-accent/60">
                <div className="w-20 h-20 rounded-2xl bg-white border-2 border-dashed border-brand-accent/80 overflow-hidden flex-shrink-0 flex items-center justify-center relative group">
                  {photo ? (
                    <img src={URL.createObjectURL(photo)} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-slate-400 flex flex-col items-center justify-center">
                      <User className="w-6 h-6 mb-1 text-gray-400" />
                      <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Photo</span>
                    </div>
                  )}
                </div>
                <div className="flex-grow">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Profile Photo</label>
                  <div className="relative">
                    <input id="doctor-photo" type="file" accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setPhoto(e.target.files[0] || null)}
                      className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl
                        file:border-0 file:text-xs file:font-semibold file:bg-brand-red file:text-white
                        hover:file:bg-brand-secondary cursor-pointer file:shadow-soft" />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 font-medium">JPG, PNG or WebP. Max 5MB.</p>
                </div>
              </div>

              {/* Full Name + Phone */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Full Name *</label>
                  <input id="ds-name" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                    required value={form.fullName}
                    onChange={(e) => set("fullName", e.target.value)} placeholder="Dr. Priya Sharma" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Phone *</label>
                  <input id="ds-phone" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                    required value={form.phone}
                    onChange={(e) => set("phone", e.target.value)} placeholder="+91 9876543210" />
                </div>
              </div>

              {/* WhatsApp Number */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-0">WhatsApp Number</label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer font-semibold">
                    <input type="checkbox" checked={form.sameAsPhone}
                      onChange={(e) => set("sameAsPhone", e.target.checked)}
                      className="rounded border-brand-accent text-brand-red focus:ring-brand-red w-3.5 h-3.5" />
                    Same as Phone
                  </label>
                </div>
                <input id="ds-whatsapp"
                  className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 disabled:opacity-50"
                  value={form.whatsappNumber}
                  disabled={form.sameAsPhone}
                  onChange={(e) => set("whatsappNumber", e.target.value)}
                  placeholder="+91 9876543210" />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Email Address *</label>
                <input id="ds-email" type="email" 
                  className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800 disabled:opacity-50"
                  required value={form.email}
                  onChange={(e) => set("email", e.target.value)} placeholder="doctor@hospital.com"
                  readOnly={!!googleId} />
              </div>

              {/* Password */}
              {!googleId && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Password *</label>
                  <input id="ds-password" type="password" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                    required minLength={6}
                    value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min. 6 characters" />
                </div>
              )}

              {/* Specialization + YOE */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Specialization *</label>
                  <select id="ds-spec" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 text-gray-800"
                    value={form.specialization}
                    onChange={(e) => set("specialization", e.target.value)}>
                    {SPECIALIZATIONS.map((s) => <option key={s} className="bg-white">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Years of Experience *</label>
                  <input id="ds-exp" type="number" 
                    className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                    required min={0}
                    value={form.yearsOfExperience} onChange={(e) => set("yearsOfExperience", e.target.value)} placeholder="10" />
                </div>
              </div>

              {/* Hospital Affiliation */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Hospital Affiliation *</label>
                <input id="ds-hospital" 
                  className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                  required value={form.hospitalAffiliation}
                  onChange={(e) => set("hospitalAffiliation", e.target.value)} placeholder="KEM Hospital, Mumbai" />
              </div>

              {/* License Number */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Medical Council License Number *</label>
                <input id="ds-license" 
                  className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5 transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                  required value={form.licenseNumber}
                  onChange={(e) => set("licenseNumber", e.target.value)} placeholder="MCI-XXXXXXXXX" />
              </div>

              <LanguagePicker
                value={form.languagesSpoken}
                onChange={(v) => set("languagesSpoken", v)}
                multiple={true}
                label="Languages Spoken *"
              />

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
                    Registering...
                  </>
                ) : "Register as Doctor"}
              </motion.button>

              <p className="text-center text-xs text-gray-400 mt-4 leading-relaxed">
                Your profile will be reviewed by our team before going live. Typically approved within 24 hours.
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
