import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useNotifications } from "../context/NotificationContext";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, ChevronDown, Menu, X, Bell, Check, Phone, AlertCircle, MessageSquare, FileText, Megaphone } from "lucide-react";

const SOLogo = () => (
  <svg className="w-8 h-8" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="40" height="40" rx="10" fill="#800000" />
    <path d="M20 30s-10-6-10-13a6 6 0 0112 0 6 6 0 0112 0c0 7-10 13-10 13z" fill="white" />
    <path d="M14 17h4l2-4 4 8 2-5 2 3h2" stroke="#F2E8C6" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HelplineBar = ({ t }) => (
  <div className="bg-brand-red text-white text-xs py-2 px-4">
    <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
      <div className="flex items-center gap-5">
        <span className="flex items-center gap-1.5 font-medium">
          <Phone className="w-3 h-3" />
          {t.helpline || "24/7 Helpline:"} <strong className="ml-1">{import.meta.env.VITE_RECEPTIONIST_PHONE || "+91 1800-XXX-XXXX"}</strong>
        </span>
        <span className="hidden sm:flex items-center gap-1.5 font-medium">
          <AlertCircle className="w-3 h-3" />
          {t.emergency || "Emergency:"} <strong className="ml-1">{import.meta.env.VITE_RECEPTIONIST_PHONE || "+91 1800-XXX-XXXX"}</strong>
        </span>
      </div>
      <span className="text-white/70 hidden sm:block text-[11px]">{t.helplineSub || "Expert cardiologists available for online consultation"}</span>
    </div>
  </div>
);

// ── Notification Panel ────────────────────────────────────────────────────────
function NotificationPanel({ onClose: _onClose }) {
  const { notifications, unreadCount, markRead, markAllRead, clearAll } = useNotifications();
  const { t } = useLanguage();

  const typeIcon = (type) => {
    switch (type) {
      case "message":      return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case "consultation": return <Check className="w-4 h-4 text-brand-red" />;
      case "report":       return <FileText className="w-4 h-4 text-green-500" />;
      case "announcement": return <Megaphone className="w-4 h-4 text-teal-500" />;
      case "alert":        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      default:             return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const timeAgo = (iso) => {
    const diff = (Date.now() - new Date(iso)) / 1000;
    if (diff < 60)    return t.justNow || "Just now";
    if (diff < 3600)  return `${Math.floor(diff / 60)}${t.minsAgo || "m ago"}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}${t.hoursAgo || "h ago"}`;
    return `${Math.floor(diff / 86400)}${t.daysAgo || "d ago"}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={{ duration: 0.18 }}
      className="absolute right-0 top-full mt-2 w-80 bg-white/95 backdrop-blur-xl border border-brand-accent/60 rounded-2xl shadow-premium z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-brand-accent/50 bg-brand-accent/20">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-brand-red" />
          <span className="font-bold text-gray-900 text-sm">{t.notifications || "Notifications"}</span>
          {unreadCount > 0 && (
            <span className="bg-brand-red text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-xs text-brand-red hover:underline font-semibold">
              {t.markAllRead || "Mark all read"}
            </button>
          )}
          {notifications.length > 0 && (
            <button onClick={clearAll} className="text-xs text-gray-400 hover:text-gray-600 font-medium">
              {t.clear || "Clear"}
            </button>
          )}
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <Bell className="w-8 h-8 mb-2 opacity-25" />
            <p className="text-sm font-semibold text-gray-500">{t.noNotificationsYet || "No notifications yet"}</p>
            <p className="text-xs mt-1 text-gray-400">{t.notifyImportantUpdates || "We'll notify you of important updates"}</p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => markRead(n.id)}
              className={`w-full text-left px-4 py-3 border-b border-brand-accent/30 last:border-0 transition-colors hover:bg-brand-accent/20 ${
                !n.read ? "bg-brand-accent/10" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 mt-0.5">{typeIcon(n.type)}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${!n.read ? "text-gray-900" : "text-gray-500"}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                  <p className="text-[10px] text-gray-400 mt-1 font-medium">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-brand-red flex-shrink-0 mt-1.5" />
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </motion.div>
  );
}

// ── Main Navbar ───────────────────────────────────────────────────────────────
export default function Navbar() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t, languages, languageName } = useLanguage();
  const { unreadCount, requestPushPermission } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen]   = useState(false);
  const [langOpen, setLangOpen]   = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const langRef  = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (langRef.current  && !langRef.current.contains(e.target))  setLangOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const handleAnchorClick = (e, href) => {
    if (href.startsWith("/#")) {
      e.preventDefault();
      setMenuOpen(false);
      const id = href.replace("/#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        navigate("/");
        setTimeout(() => {
          const target = document.getElementById(id);
          target?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      }
    }
  };

  const navLinks = [
    { label: t.home        || "Home",        href: "/" },
    { label: t.specialties || "Specialties", href: "/specialties" },
    { label: t.about       || "About",       href: "/#about" },
    { label: t.faq         || "FAQ",         href: "/faq" },
    { label: t.contact     || "Contact",     href: "/#contact" },
  ];

  const isActive = (href) => {
    if (href === "/") return location.pathname === "/";
    if (href.includes("#")) return false;
    return location.pathname.startsWith(href);
  };

  const renderNavLink = (link, mobile = false) => {
    const active = isActive(link.href);
    const baseClass = mobile
      ? `flex items-center px-4 py-3.5 text-sm font-semibold rounded-xl transition-all min-h-[44px] ${active ? "bg-brand-red/10 text-brand-red" : "text-gray-700 hover:bg-brand-accent/50 hover:text-brand-red"}`
      : `relative text-sm px-3 py-2 rounded-lg font-semibold transition-all ${active ? "text-brand-red" : "text-gray-600 hover:text-brand-red hover:bg-brand-accent/40"}`;

    if (link.href.includes("#")) {
      return (
        <a key={link.label} href={link.href}
          onClick={(e) => handleAnchorClick(e, link.href)}
          className={baseClass}>
          {link.label}
        </a>
      );
    }
    return (
      <Link key={link.label} to={link.href}
        onClick={() => setMenuOpen(false)}
        className={baseClass}>
        {link.label}
        {active && !mobile && (
          <motion.span 
            layoutId="nav-underline"
            className="absolute bottom-0 left-2 right-2 h-0.5 bg-brand-red rounded-full"
          />
        )}
      </Link>
    );
  };

  return (
    <>
      <HelplineBar t={t} />
      <nav className="sticky top-0 z-50 bg-brand-bg/90 backdrop-blur-lg border-b border-brand-accent/50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <SOLogo />
              </motion.div>
              <div>
                <span className="text-xl font-bold text-gray-900 font-display tracking-tight group-hover:text-brand-red transition-colors">Second</span>
                <span className="text-xl font-bold text-brand-red font-display tracking-tight">Opinion</span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => renderNavLink(link))}
            </div>

            {/* Auth + Language + Notifications — Desktop */}
            <div className="hidden md:flex items-center gap-2.5">

              {/* Language Switcher */}
              <div className="relative" ref={langRef}>
                <button
                  id="navbar-lang-btn"
                  onClick={() => setLangOpen((o) => !o)}
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-brand-red
                    px-3 py-2 rounded-xl hover:bg-brand-accent/50 transition-all border border-brand-accent/80 min-h-[36px]"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className="max-w-[72px] truncate hidden sm:inline">{languageName}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${langOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {langOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-1.5 w-40 bg-white/95 backdrop-blur-xl border border-brand-accent/60 rounded-2xl shadow-premium z-50 overflow-hidden"
                    >
                      <div className="py-1.5">
                        {languages.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-2 font-semibold ${
                              language === lang.code
                                ? "bg-brand-accent/50 text-brand-red"
                                : "text-gray-700 hover:bg-brand-surface"
                            }`}
                          >
                            {language === lang.code && <Check className="w-3.5 h-3.5 text-brand-red" />}
                            {lang.name}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notification Bell */}
              {user && (
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => {
                      setNotifOpen((o) => !o);
                      if (!notifOpen) requestPushPermission();
                    }}
                    className="relative p-2 rounded-xl hover:bg-brand-accent/50 transition-all text-gray-600 hover:text-brand-red min-h-[36px] min-w-[36px] flex items-center justify-center"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                    )}
                  </button>
                  <AnimatePresence>
                    {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
                  </AnimatePresence>
                </div>
              )}

              {/* Auth Buttons */}
              {user ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 font-medium hidden lg:inline">
                    {t.hi || "Hi,"} <span className="text-brand-red font-bold">{user.name}</span>
                  </span>
                  <Link to="/dashboard" className="btn-outline text-xs py-2 px-4 min-h-[36px] rounded-xl">{t.dashboard || "Dashboard"}</Link>
                  <button onClick={handleLogout} className="btn-teal text-xs py-2 px-3 min-h-[36px] rounded-xl">
                    {t.logout || "Sign Out"}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/patient/login"
                    className="text-xs text-gray-700 font-bold px-4 py-2 rounded-xl border-2 border-brand-accent/80
                      hover:border-brand-red hover:text-brand-red transition-all duration-200 min-h-[36px] flex items-center">
                    {t.patientLogin || "Patient Login"}
                  </Link>
                  <Link to="/patient/signup" className="btn-primary text-xs py-2 px-4 min-h-[36px] rounded-xl">
                    {t.signUpPatient || "Register"}
                  </Link>
                  <Link to="/doctor/login"
                    className="text-xs text-gray-700 font-bold px-4 py-2 rounded-xl border-2 border-brand-accent/80
                      hover:border-brand-redDark hover:text-brand-redDark transition-all duration-200 min-h-[36px] flex items-center">
                    {t.doctorLogin || "Doctor Login"}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Hamburger */}
            <motion.button
              className="md:hidden p-2 rounded-xl hover:bg-brand-accent/50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
              whileTap={{ scale: 0.92 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {menuOpen ? (
                  <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X className="w-6 h-6 text-gray-700" />
                  </motion.div>
                ) : (
                  <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Menu className="w-6 h-6 text-gray-700" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden overflow-hidden bg-brand-bg border-t border-brand-accent/50"
            >
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((link) => renderNavLink(link, true))}

                <div className="border-t border-brand-accent/40 pt-3 mt-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">{t.language || "Language"}</p>
                  <div className="flex gap-2 px-1">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                          language === lang.code
                            ? "bg-brand-red text-white border-brand-red shadow-soft"
                            : "bg-white text-gray-600 border-brand-accent/70 hover:border-brand-red"
                        }`}
                      >
                        {lang.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-brand-accent/40 pt-3 space-y-2">
                  {user ? (
                    <>
                      <Link to="/dashboard" onClick={() => setMenuOpen(false)}
                        className="block btn-outline text-center min-h-[44px] rounded-xl text-sm">{t.dashboard || "Dashboard"}</Link>
                      <button onClick={handleLogout} className="w-full btn-ghost border border-brand-accent min-h-[44px] text-sm">
                        {t.logout || "Sign Out"}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/patient/login" onClick={() => setMenuOpen(false)}
                        className="block text-center py-3 px-4 rounded-xl border-2 border-brand-accent/70 font-bold text-gray-700 text-sm
                          hover:border-brand-red hover:text-brand-red transition-all min-h-[44px] flex items-center justify-center">
                        {t.patientLogin || "Patient Login"}
                      </Link>
                      <Link to="/patient/signup" onClick={() => setMenuOpen(false)}
                        className="block btn-primary text-center min-h-[44px] text-sm rounded-xl">
                        {t.signUpPatient || "Register as Patient"}
                      </Link>
                      <Link to="/doctor/login" onClick={() => setMenuOpen(false)}
                        className="block text-center py-3 px-4 rounded-xl border-2 border-brand-accent/70 font-bold text-gray-700 text-sm
                          hover:border-brand-redDark hover:text-brand-redDark transition-all min-h-[44px] flex items-center justify-center">
                        {t.doctorLogin || "Doctor Login"}
                      </Link>
                      <Link to="/doctor/signup" onClick={() => setMenuOpen(false)}
                        className="block btn-teal text-center min-h-[44px] text-sm rounded-xl">
                        {t.joinAsDoctor || "Join as Doctor"}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
