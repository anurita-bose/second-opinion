import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import api from "../api/axiosClient";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, ArrowLeft, RefreshCw, Key, AlertCircle, CheckCircle2 } from "lucide-react";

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

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [step, setStep] = useState("email"); // email, otp, reset, done
  const [contact, setContact] = useState({ email: "", method: "email" });
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!contact.email) return;
    setLoading(true);
    try {
      await api.post("/auth/patient/forgot-password", { email: contact.email, method: "email" });
      setLoading(false);
      setStep("otp");
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.detail || t.failedToSend || "Failed to send OTP. Please try again.");
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const code = otp.join("");
    if (code.length < 6) { 
      setError(t.otpIncompleteError || "Please enter the complete 6-digit OTP."); 
      return; 
    }
    setLoading(true);
    try {
      const payload = { email: contact.email, otp: code };
      await api.post("/auth/patient/verify-otp", payload);
      setLoading(false);
      setStep("reset");
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.detail || "Invalid OTP. Please try again.");
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) { 
      setError(t.passwordsMismatchError || "Passwords do not match."); 
      return; 
    }
    if (password.length < 6) { 
      setError(t.passwordTooShortError || "Password must be at least 6 characters."); 
      return; 
    }
    setLoading(true);
    try {
      const payload = { email: contact.email, otp: otp.join(""), newPassword: password };
      await api.post("/auth/patient/reset-password", payload);
      setLoading(false);
      setStep("done");
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.detail || "Failed to reset password. Please try again.");
    }
  };

  const handleOtpInput = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value.replace(/\D/g, "").slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleResend = async () => {
    setError("");
    setLoading(true);
    try {
      const payload = { email: contact.email, method: "email" };
      await api.post("/auth/patient/forgot-password", payload);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.detail || t.failedToSend || "Failed to resend OTP.");
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 25, scale: 0.98 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        type: "spring",
        stiffness: 100,
        damping: 15,
        staggerChildren: 0.08,
        delayChildren: 0.05
      } 
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      scale: 0.98,
      transition: { 
        duration: 0.2, 
        ease: "easeInOut" 
      } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 100, 
        damping: 15 
      } 
    }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex flex-col font-sans selection:bg-brand-red/10 selection:text-brand-red">
      {/* Premium Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between px-6 py-4 border-b border-brand-accent/50 bg-brand-bg/85 backdrop-blur-md sticky top-0 z-50 shadow-sm"
      >
        <Link to="/" className="flex items-center gap-3 group">
          <SOLogo />
          <span className="font-bold text-gray-900 text-lg font-display tracking-tight transition-colors group-hover:text-brand-red">
            Second<span className="text-brand-red">Opinion</span>
          </span>
        </Link>
        <Link 
          to="/patient/login" 
          className="text-sm text-brand-red font-semibold hover:text-brand-secondary flex items-center gap-1.5 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          {t.backToLogin || "Back to Login"}
        </Link>
      </motion.div>

      {/* Main Body */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="w-full max-w-md z-10">
          <AnimatePresence mode="wait">
            {step === "email" && (
              <motion.div
                key="email-step"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="text-center mb-8">
                  <motion.div 
                    variants={itemVariants}
                    className="inline-flex w-16 h-16 bg-brand-red/5 text-brand-red border border-brand-red/10 rounded-2xl items-center justify-center mb-4 shadow-soft"
                  >
                    <Mail className="w-7 h-7" />
                  </motion.div>
                  <motion.h1 
                    variants={itemVariants}
                    className="text-3xl font-bold text-gray-900 font-display tracking-tight leading-tight"
                  >
                    {t.forgotPasswordTitle || "Forgot Password?"}
                  </motion.h1>
                  <motion.p 
                    variants={itemVariants}
                    className="text-gray-500 mt-2 text-sm max-w-xs mx-auto"
                  >
                    {t.forgotPasswordDesc || "Enter your registered email address and we'll send you a reset OTP."}
                  </motion.p>
                </div>

                <motion.div 
                  variants={itemVariants}
                  className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300"
                >
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-50/50 border border-red-200/50 text-red-700 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5 mb-5"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form onSubmit={handleEmailSubmit} className="space-y-6">
                    <motion.div variants={itemVariants}>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        {t.emailAddress || "Email Address"}
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={contact.email}
                          onChange={(e) => setContact({...contact, email: e.target.value})}
                          placeholder="you@example.com"
                          className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                            focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                            transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                        />
                      </div>
                    </motion.div>

                    <motion.button 
                      variants={itemVariants}
                      type="submit" 
                      disabled={loading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full bg-brand-red text-white py-3.5 rounded-2xl font-semibold text-sm shadow-soft hover:bg-brand-secondary transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          {t.sendingOtp || "Sending OTP..."}
                        </>
                      ) : (
                        t.sendResetOtp || "Send Reset OTP"
                      )}
                    </motion.button>
                  </form>
                </motion.div>
              </motion.div>
            )}

            {step === "otp" && (
              <motion.div
                key="otp-step"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="text-center mb-8">
                  <motion.div 
                    variants={itemVariants}
                    className="inline-flex w-16 h-16 bg-amber-500/5 text-amber-600 border border-amber-500/10 rounded-2xl items-center justify-center mb-4 shadow-soft"
                  >
                    <Key className="w-7 h-7" />
                  </motion.div>
                  <motion.h1 
                    variants={itemVariants}
                    className="text-3xl font-bold text-gray-900 font-display tracking-tight leading-tight"
                  >
                    {t.enterOtp || "Enter OTP"}
                  </motion.h1>
                  <motion.p 
                    variants={itemVariants}
                    className="text-gray-500 mt-2 text-sm max-w-xs mx-auto"
                  >
                    {t.sentCodeTo || "We sent a 6-digit code to"} <strong className="text-gray-800">{contact.email}</strong>
                  </motion.p>
                </div>

                <motion.div 
                  variants={itemVariants}
                  className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300"
                >
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-50/50 border border-red-200/50 text-red-700 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5 mb-5"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form onSubmit={handleOtpSubmit} className="space-y-6">
                    <motion.div variants={itemVariants}>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider text-center mb-4">
                        {t.digitOtp || "6-Digit OTP"}
                      </label>
                      <div className="flex gap-2 justify-center">
                        {otp.map((digit, i) => (
                          <input
                            key={i}
                            id={`otp-${i}`}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpInput(e.target.value, i)}
                            onKeyDown={(e) => handleOtpKeyDown(e, i)}
                            className="w-12 h-14 text-center text-xl font-bold border-2 border-brand-accent/60 rounded-2xl
                              focus:outline-none focus:border-brand-red focus:ring-4 focus:ring-brand-red/5
                              transition-all duration-200 min-h-[56px] bg-brand-bg/10 text-gray-800"
                          />
                        ))}
                      </div>
                    </motion.div>

                    <motion.button 
                      variants={itemVariants}
                      type="submit" 
                      disabled={loading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full bg-brand-red text-white py-3.5 rounded-2xl font-semibold text-sm shadow-soft hover:bg-brand-secondary transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          {t.verifying || "Verifying..."}
                        </>
                      ) : (
                        t.verifyOtp || "Verify OTP"
                      )}
                    </motion.button>

                    <motion.button 
                      variants={itemVariants}
                      type="button" 
                      onClick={handleResend} 
                      disabled={loading}
                      className="w-full text-center text-xs font-bold text-brand-red hover:text-brand-secondary flex items-center justify-center gap-1.5 py-2 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {t.resendOtpChangeEmail || "Resend OTP / Change contact"}
                    </motion.button>
                  </form>
                </motion.div>
              </motion.div>
            )}

            {step === "reset" && (
              <motion.div
                key="reset-step"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="text-center mb-8">
                  <motion.div 
                    variants={itemVariants}
                    className="inline-flex w-16 h-16 bg-brand-red/5 text-brand-red border border-brand-red/10 rounded-2xl items-center justify-center mb-4 shadow-soft"
                  >
                    <Lock className="w-7 h-7" />
                  </motion.div>
                  <motion.h1 
                    variants={itemVariants}
                    className="text-3xl font-bold text-gray-900 font-display tracking-tight leading-tight"
                  >
                    {t.setNewPassword || "Set New Password"}
                  </motion.h1>
                  <motion.p 
                    variants={itemVariants}
                    className="text-gray-500 mt-2 text-sm max-w-xs mx-auto"
                  >
                    {t.chooseStrongPassword || "Choose a strong password for your account."}
                  </motion.p>
                </div>

                <motion.div 
                  variants={itemVariants}
                  className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300"
                >
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-50/50 border border-red-200/50 text-red-700 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5 mb-5"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form onSubmit={handleResetSubmit} className="space-y-6">
                    <motion.div variants={itemVariants}>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        {t.newPassword || "New Password"}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.passwordMinLengthPlaceholder || "Min. 6 characters"}
                        className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                          focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                          transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                      />
                    </motion.div>

                    <motion.div variants={itemVariants}>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        {t.confirmNewPassword || "Confirm New Password"}
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t.confirmPasswordPlaceholder || "Repeat your password"}
                        className="w-full pl-4 pr-4 py-3.5 bg-brand-bg/20 border-2 border-brand-accent/60 rounded-2xl text-sm
                          focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                          transition-all duration-200 placeholder:text-gray-400 text-gray-800"
                      />
                    </motion.div>

                    <motion.button 
                      variants={itemVariants}
                      type="submit" 
                      disabled={loading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full bg-brand-red text-white py-3.5 rounded-2xl font-semibold text-sm shadow-soft hover:bg-brand-secondary transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          {t.updating || "Updating..."}
                        </>
                      ) : (
                        t.updatePassword || "Update Password"
                      )}
                    </motion.button>
                  </form>
                </motion.div>
              </motion.div>
            )}

            {step === "done" && (
              <motion.div
                key="done-step"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 shadow-card text-center py-12"
              >
                <div className="flex justify-center mb-5 text-green-500">
                  <CheckCircle2 className="w-16 h-16 animate-bounce-subtle" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 font-display tracking-tight mb-2">
                  {t.passwordResetSuccess || "Password Reset!"}
                </h1>
                <p className="text-gray-500 text-sm mb-8 max-w-xs mx-auto">
                  {t.passwordResetSuccessDesc || "Your password has been updated successfully. You can now log in with your new password."}
                </p>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Link 
                    to="/patient/login" 
                    className="block w-full bg-brand-red text-white py-3.5 rounded-2xl font-semibold text-sm shadow-soft hover:bg-brand-secondary transition-all text-center min-h-[48px]"
                  >
                    {t.goToLogin || "Go to Login"}
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Decorative Glow Blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-red/5 blur-[120px]" />
        <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-brand-red/5 blur-[150px]" />
      </div>
    </div>
  );
}