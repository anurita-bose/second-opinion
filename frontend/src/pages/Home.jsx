import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useLanguage } from "../context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axiosClient";

// ── SVG Icon set (no emojis) ──────────────────────────────────────────────────
const ShieldCheckIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);
const UserMdIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const ClockIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const DocumentIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const SearchIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const ArrowRightIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);
const CheckCircleIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const StarIcon = ({ className, filled }) => (
  <svg className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);
const HeartIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);
const AwardIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
  </svg>
);
const ChevronDownIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);
const PhoneIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);
const MailIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

// ── FAQ Item ──────────────────────────────────────────────────────────────────
function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      className="border border-brand-accent/60 rounded-2xl overflow-hidden bg-white"
      whileHover={{ scale: 1.002 }}
      transition={{ duration: 0.15 }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-brand-surface/60 transition-colors duration-200 min-h-[52px]"
        aria-expanded={open}
      >
        <span className="font-semibold text-gray-900 pr-4"
          style={{ fontSize: 'clamp(0.875rem,1.1vw,1rem)' }}>
          {q}
        </span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: [0.16,1,0.3,1] }}
          className="flex-shrink-0"
        >
          <ChevronDownIcon className="w-5 h-5 text-brand-red/60" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="faq-answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="px-6 pb-5 pt-0 text-gray-500 leading-relaxed border-t border-brand-accent/40 bg-brand-surface/30"
              style={{ fontSize: 'clamp(0.875rem,1vw,0.95rem)', paddingTop: '1rem' }}>
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Specialties data ──────────────────────────────────────────────────────────
const SPECIALTIES = [
  {
    title: "Interventional Cardiology",
    desc: "Catheter-based treatments for coronary artery disease, including angioplasty and stenting.",
    icon: <HeartIcon className="w-7 h-7" />,
    color: "from-brand-red to-brand-redDark",
    bg: "bg-brand-surface",
    textColor: "text-brand-red",
  },
  {
    title: "Structural Heart Disease",
    desc: "TAVI, TMVR, MitraClip, LAA closure and other advanced structural interventions.",
    icon: <ShieldCheckIcon className="w-7 h-7" />,
    color: "from-[#982B1C] to-[#800000]",
    bg: "bg-[#982B1C]/5",
    textColor: "text-brand-redDark",
  },
  {
    title: "Complex Coronary Cases",
    desc: "Expert management of challenging coronary anatomy and high-risk angioplasty cases.",
    icon: <AwardIcon className="w-7 h-7" />,
    color: "from-[#800000] to-[#5C0000]",
    bg: "bg-[#800000]/5",
    textColor: "text-[#800000]",
  },
  {
    title: "Electrophysiology",
    desc: "Diagnosis and treatment of heart rhythm disorders, AICD, CRT implantation.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    color: "from-[#B85C4A] to-[#982B1C]",
    bg: "bg-[#B85C4A]/5",
    textColor: "text-[#982B1C]",
  },
  {
    title: "Pediatric Cardiology",
    desc: "Specialized cardiac care for infants, children and adolescents with heart conditions.",
    icon: <UserMdIcon className="w-7 h-7" />,
    color: "from-[#B85C4A] to-brand-red",
    bg: "bg-[#DAD4B5]/20",
    textColor: "text-[#B85C4A]",
  },
];

const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Choose a Specialist",
    desc: "Browse our verified cardiologists, filter by sub-specialty, language, or let our Smart Match assign the next available expert.",
    icon: <SearchIcon className="w-6 h-6" />,
  },
  {
    step: 2,
    title: "Submit Your Case",
    desc: "Fill in your symptoms, medical history and upload reports (PDF, DICOM, images). Our secure platform handles all files.",
    icon: <DocumentIcon className="w-6 h-6" />,
  },
  {
    step: 3,
    title: "Doctor Reviews & Responds",
    desc: "Your cardiologist reviews your case and prepares a detailed written second opinion, typically within 24–48 hours.",
    icon: <UserMdIcon className="w-6 h-6" />,
  },
  {
    step: 4,
    title: "Receive Your Opinion",
    desc: "Download the PDF opinion. If needed, book a follow-up audio consultation directly with the same doctor.",
    icon: <PhoneIcon className="w-6 h-6" />,
  },
];

const TESTIMONIALS = [
  {
    name: "Ramesh Iyer",
    location: "Mumbai",
    text: "After my angiogram, I was unsure about proceeding with bypass surgery. SecondOpinion connected me with Dr. Mahajan who reviewed my reports and gave me clarity within 24 hours. His recommendation changed my treatment plan entirely.",
    rating: 5,
    specialty: "Interventional Cardiology",
  },
  {
    name: "Priya Sharma",
    location: "Pune",
    text: "The platform is incredibly easy to use. I uploaded my echo reports, filled in my history and received a comprehensive written opinion. The doctor even suggested a non-invasive alternative I hadn't been told about.",
    rating: 5,
    specialty: "Structural Heart Disease",
  },
  {
    name: "Anil Verma",
    location: "Delhi",
    text: "My father had a complex coronary case and our local doctor had already suggested surgery. The second opinion from SecondOpinion saved us from an unnecessary procedure and gave us a safe medical management plan.",
    rating: 5,
    specialty: "Complex Coronary Cases",
  },
];

const FAQS = [
  { qKey: "faqQ1", aKey: "faqA1",
    q: "What is a second opinion and why should I get one?",
    a: "A second opinion is an evaluation of your diagnosis or treatment plan by a different specialist. It is recommended before major cardiac procedures such as bypass surgery, valve replacement, or complex angioplasty, as it can confirm the plan, suggest alternatives, or catch important details that may have been missed."
  },
  { qKey: "faqQ2", aKey: "faqA2",
    q: "What documents should I upload for my second opinion request?",
    a: "You should upload your recent ECG, echocardiogram report, coronary angiogram images or report, blood test results, and any clinical summary from your treating physician. Our platform accepts PDF, JPEG, PNG and DICOM files."
  },
  { qKey: "faqQ3", aKey: "faqA3",
    q: "How long does it take to receive a second opinion?",
    a: "Most opinions are delivered within 24–48 hours of submitting your complete case. Complex cases with extensive imaging may take up to 72 hours. You will receive a notification once the opinion is ready to download."
  },
  { qKey: "faqQ4", aKey: "faqA4",
    q: "Will the consulting doctor see all my uploaded reports?",
    a: "Yes. The assigned cardiologist has secure access to all documents you upload. Your data is encrypted and stored in a HIPAA-compliant manner, accessible only to you and the treating doctor."
  },
  { qKey: "faqQ5", aKey: "faqA5",
    q: "Can I book an audio consultation after receiving the opinion?",
    a: "Absolutely. After you receive your written opinion, you can opt for a live audio consultation with the same doctor to ask follow-up questions, discuss treatment options in detail, or get further clarification."
  },
  { qKey: "faqQ6", aKey: "faqA6",
    q: "When should I consult a cardiologist?",
    a: "You should seek cardiologist advice if you experience chest pain, shortness of breath on exertion, palpitations, unexplained fainting, or if you have risk factors such as diabetes, hypertension, high cholesterol, or a family history of heart disease."
  },
];


const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 }
  }
};

// ── Patient Review Submission Form ───────────────────────────────────────────
function PatientReviewForm() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [hover, setHover] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("patient_reviews");
    if (stored) {
      try { setReviews(JSON.parse(stored)); } catch {}
    }
    setLoadingReviews(false);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setSubmitting(true);
    const newReview = {
      id: Date.now(),
      name: name.trim(),
      location: location.trim() || "India",
      rating,
      text: text.trim(),
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    };
    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem("patient_reviews", JSON.stringify(updated));
    setTimeout(() => {
      setSubmitted(true);
      setSubmitting(false);
      setName(""); setLocation(""); setRating(5); setText("");
      setTimeout(() => setSubmitted(false), 4000);
    }, 600);
  };

  return (
    <div className="mt-16 pt-14 border-t border-brand-accent/40">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-2 bg-brand-red/8 border border-brand-red/15 text-brand-red text-[11px] font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-4">
          Share Your Experience
        </span>
        <h3 className="text-2xl font-extrabold text-gray-900 font-display mb-2">Have a Story to Share?</h3>
        <p className="text-gray-500 text-sm max-w-md mx-auto">Your feedback helps other patients make informed decisions. Share how your second opinion experience helped you.</p>
      </div>

      {/* Review submission form */}
      <div className="max-w-2xl mx-auto mb-12">
        {submitted ? (
          <div className="bg-green-50 border border-green-200 rounded-3xl p-8 text-center">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="font-bold text-green-800 text-lg mb-1">Thank you for sharing!</p>
            <p className="text-green-600 text-sm">Your review has been added to the page.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-brand-accent/50 rounded-3xl p-7 shadow-card space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Your Name *</label>
                <input className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Ramesh Iyer" required />
              </div>
              <div>
                <label className="label">City / Location</label>
                <input className="input-field" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Mumbai" />
              </div>
            </div>
            <div>
              <label className="label">Your Rating *</label>
              <div className="flex gap-1 mt-1">
                {[1,2,3,4,5].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}
                    className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                  >
                    <StarIcon className="w-7 h-7" filled={(hover || rating) >= s} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Your Experience *</label>
              <textarea className="input-field" rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="Tell us how the second opinion helped you or your family member..." required />
            </div>
            <button type="submit" disabled={submitting} className="w-full bg-brand-red text-white py-3.5 rounded-2xl font-bold text-sm uppercase tracking-wider hover:bg-brand-secondary transition-all shadow-soft disabled:opacity-60 flex items-center justify-center gap-2 min-h-[48px] cursor-pointer">
              {submitting ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
              {submitting ? "Submitting..." : "Submit Your Review"}
            </button>
          </form>
        )}
      </div>

      {/* Community reviews list */}
      {reviews.length > 0 && (
        <div>
          <h4 className="font-bold text-gray-900 text-base mb-5 text-center">Community Reviews <span className="text-brand-red">({reviews.length})</span></h4>
          <div className="grid md:grid-cols-2 gap-5">
            {reviews.slice(0, 6).map(r => (
              <div key={r.id} className="bg-white border border-brand-accent/50 rounded-2xl p-5 shadow-soft">
                <div className="flex items-center gap-0.5 mb-2">
                  {[1,2,3,4,5].map(s => <StarIcon key={s} className="w-3.5 h-3.5" filled={s <= r.rating} />)}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-3 italic">&ldquo;{r.text}&rdquo;</p>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-red to-brand-redDark flex items-center justify-center text-white font-bold text-xs flex-shrink-0">{r.name[0]}</div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">{r.name}</p>
                    <p className="text-[10px] text-gray-400 font-medium">{r.location} · {r.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Home() {
  const { t } = useLanguage();
  const [featuredHighlight, setFeaturedHighlight] = useState(null);

  useEffect(() => {
    api.get("/highlights/featured")
      .then((res) => setFeaturedHighlight(res.data))
      .catch(() => setFeaturedHighlight(null));
  }, []);

  // Scroll-reveal IntersectionObserver
  useEffect(() => {
    const els = document.querySelectorAll(".reveal-on-scroll");
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-brand-bg relative overflow-x-hidden animate-fade-in">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-hero-gradient">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-red/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 -left-32 w-80 h-80 bg-brand-redDark/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-brand-accent/40 rounded-full blur-2xl" />
        </div>

        <div className="relative section-wrapper py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-white border border-brand-accent rounded-full px-4 py-2 text-sm font-medium text-brand-red mb-6 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                {t.expertCardiacCareOnline || "Expert Cardiac Care, Online"}
              </motion.div>
              <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6 font-display">
                {t.heroTitlePart1 || "Get a second opinion from"}{" "}
                <span className="gradient-text">{t.heroTitlePart2 || "expert cardiologists"}</span>
              </motion.h1>
              <motion.p variants={itemVariants} className="text-lg text-gray-600 mb-8 leading-relaxed max-w-lg">
                {t.heroDesc || "Upload your reports, describe your symptoms, and receive a comprehensive written opinion from India's leading interventional cardiologists — within 24 hours."}
              </motion.p>
              <motion.div variants={itemVariants} className="flex flex-wrap gap-3 mb-12">
                <Link to="/second-opinion" className="btn-primary text-base px-7 py-3.5 min-h-[48px]">
                  <DocumentIcon className="w-5 h-5" />
                  {t.requestSecondOpinion || "Request Second Opinion"}
                </Link>
              </motion.div>

              {/* Stats */}
              <motion.div variants={itemVariants} className="flex flex-wrap gap-8">
                {[
                  { label: t.languagesSupportedLabel || "Languages Supported", value: "3" },
                  { label: t.patientsServedLabel || "Patients Served", value: "10K+" },
                  { label: t.avgResponseTimeLabel || "Avg. Response Time", value: "<24h" },
                ].map((s) => (
                  <div key={s.label} className="stat-item">
                    <p className="text-3xl font-extrabold text-brand-red font-display">{s.value}</p>
                    <p className="text-sm text-gray-500 font-medium">{s.label}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Anatomical heart animation */}
            <div className="hidden lg:flex justify-center items-center animate-fade-in relative">
              {/* Floating particles background */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(6)].map((_, i) => (
                  <span
                    key={i}
                    className="particle"
                    style={{
                      left: `${10 + i * 15}%`,
                      top: `${15 + (i % 3) * 22}%`,
                      "--duration": `${7 + i * 1.5}s`,
                      "--delay": `${i * 1.0}s`,
                      "--drift": `${(i % 2 === 0 ? 1 : -1) * 28}px`,
                      width: `${8 + (i % 3) * 5}px`,
                      height: `${8 + (i % 3) * 5}px`
                    }}
                  />
                ))}
              </div>

              <div className="relative w-[380px] h-[340px] flex items-center justify-center">
                {/* Glow ring layers */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-56 h-56 rounded-full bg-brand-red/8 animate-glow-pulse" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-40 rounded-full bg-brand-red/10 animate-pulse" style={{ animationDuration: "1.2s" }} />
                </div>

                {/* Anatomical heart SVG */}
                <div className="relative animate-heartbeat z-10">
                  <svg
                    viewBox="0 0 200 190"
                    className="w-52 h-52 drop-shadow-[0_0_28px_rgba(128,0,0,0.5)]"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    {/* Outer heart shape */}
                    <path
                      d="M100 175 C60 145, 10 115, 10 70 C10 40, 35 15, 65 15 C78 15, 92 22, 100 32 C108 22, 122 15, 135 15 C165 15, 190 40, 190 70 C190 115, 140 145, 100 175Z"
                      fill="url(#heartGrad)"
                      stroke="#6B0000"
                      strokeWidth="2"
                    />
                    {/* Highlight/gloss */}
                    <ellipse cx="72" cy="55" rx="18" ry="10" fill="white" fillOpacity="0.18" transform="rotate(-30 72 55)" />
                    {/* Aorta arch */}
                    <path
                      d="M88 32 C82 20, 68 14, 60 20 C52 26, 54 38, 62 42"
                      stroke="#982B1C"
                      strokeWidth="5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Pulmonary artery */}
                    <path
                      d="M112 32 C118 20, 130 16, 136 22 C142 28, 138 40, 130 44"
                      stroke="#800000"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Left ventricle highlight */}
                    <path
                      d="M72 90 C68 110, 72 135, 100 160"
                      stroke="#982B1C"
                      strokeWidth="3"
                      strokeOpacity="0.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Right ventricle highlight */}
                    <path
                      d="M128 90 C132 110, 128 135, 100 160"
                      stroke="#982B1C"
                      strokeWidth="3"
                      strokeOpacity="0.35"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Gradient definition */}
                    <defs>
                      <radialGradient id="heartGrad" cx="45%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#B85C4A" />
                        <stop offset="40%" stopColor="#982B1C" />
                        <stop offset="100%" stopColor="#5C0000" />
                      </radialGradient>
                    </defs>
                  </svg>

                  {/* ECG pulse line below heart */}
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-48">
                    <svg viewBox="0 0 200 32" className="w-full text-brand-red opacity-70">
                      <path
                        className="ecg-path"
                        d="M 0 16 L 40 16 L 48 10 L 56 22 L 64 2 L 76 30 L 84 16 L 160 16 L 168 10 L 176 22 L 184 2 L 196 30 L 200 16"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </svg>
                  </div>
                </div>

                {/* Floating info card */}
                <div className="absolute bottom-2 right-2 bg-white/85 backdrop-blur px-4 py-2.5 rounded-2xl border border-brand-accent shadow-card flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center text-white animate-pulse-heart">
                    <HeartIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400">{t.liveStatus || "Live Status"}</p>
                    <p className="text-xs font-semibold text-gray-800">{t.cardioCareActive || "Second Opinion Active"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DR. AJAY MAHAJAN SPOTLIGHT ────────────────────────────────────────── */}
      <section className="py-16 bg-white" id="spotlight">
        <div className="section-wrapper">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-red via-brand-red to-brand-redDark shadow-xl">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white blur-3xl" />
              <div className="absolute bottom-0 left-1/3 w-48 h-48 rounded-full bg-white blur-2xl" />
            </div>

            <div className="relative flex flex-col md:flex-row items-center gap-8 p-8 sm:p-10 lg:p-14">
              {/* Doctor Photo */}
              <div className="flex-shrink-0">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl border-4 border-white/40 flex items-center justify-center shadow-2xl overflow-hidden bg-white/10">
                  <img
                    src="https://content.jdmagicbox.com/v2/comp/mumbai/t2/022pxx22.xx22.140305181345.f9t2/catalogue/dr-ajay-mahajan-cardiocare-heart-clinic-sion-mumbai-cardiologists-44i91-250.jpg"
                    alt="Dr. Ajay Mahajan"
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                  <div className="w-full h-full bg-gradient-to-br from-white/30 to-white/10 items-center justify-center hidden">
                    <UserMdIcon className="w-20 h-20 text-white/70" />
                  </div>
                </div>
              </div>

              {/* Doctor Info */}
              <div className="text-white text-center md:text-left">
                <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
                  <AwardIcon className="w-4 h-4" />
                  {t.featuredSpecialist || "Featured Specialist"}
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold font-display mb-2">Dr. Ajay Mahajan</h2>
                <p className="text-blue-100 font-semibold text-lg mb-1">{t.seniorInterventionalCardiologist || "Senior Interventional Cardiologist"}</p>
                <p className="text-blue-200 text-sm mb-3">MD, DM, DNB, FSCAI, FACC, FESC and FCI</p>
                <p className="text-blue-100 text-sm mb-5">{t.kemHospitalDesignation || "Professor and Head, Dept of Cardiology, KEM Hospital"}</p>

                <div className="bg-white/15 backdrop-blur rounded-2xl px-5 py-4 border border-white/20 text-left">
                  <p className="text-white/90 text-sm leading-relaxed italic">
                    "{t.spotlightQuote || "Proficient in structural heart interventions like TAVI, TMVR, LAA closure, MitraClip, AICD, CRT and complex angioplasties."}"
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 mt-5 justify-center md:justify-start">
                  {["TAVI", "TMVR", "LAA Closure", "MitraClip", "Complex Angioplasty"].map((tag) => (
                    <span key={tag} className="bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full border border-white/30">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="flex-shrink-0 flex flex-col gap-3 w-full md:w-auto md:ml-auto">
                <Link to="/second-opinion" className="bg-white text-brand-red font-bold px-6 py-3 rounded-xl
                  hover:shadow-lg hover:scale-105 transition-all duration-200 text-sm whitespace-nowrap flex items-center justify-center gap-2 min-h-[44px] w-full md:w-auto">
                  <DocumentIcon className="w-4 h-4" />
                  {t.requestOpinion || "Request Opinion"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────────────────── */}
      <section className="py-20 bg-brand-bg" id="contact">
        <div className="section-wrapper">
          <div className="rounded-3xl bg-gradient-to-r from-brand-red to-brand-redDark p-10 sm:p-14 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-white blur-3xl" />
            </div>
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display mb-4">
                {t.readyForExpertClarity || "Ready for Expert Clarity?"}
              </h2>
              <p className="text-red-100 text-lg mb-8 max-w-xl mx-auto">
                {t.ctaBannerDesc || "Join thousands of patients who made better cardiac decisions with a verified second opinion."}
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link to="/second-opinion" className="bg-white text-brand-red font-bold px-8 py-4 rounded-xl
                  hover:shadow-lg hover:scale-105 transition-all duration-200 min-h-[48px] flex items-center gap-2">
                  <DocumentIcon className="w-5 h-5" />
                  {t.requestSecondOpinion || "Request Second Opinion"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WEEKLY HIGHLIGHT CASE ─────────────────────────────────────────── */}
      {featuredHighlight && (
        <section className="py-20 bg-brand-bg" id="weekly-highlight">
          <div className="section-wrapper">
            <div className="text-center mb-12">
              <span className="inline-flex items-center gap-2 bg-brand-red/8 border border-brand-red/15 text-brand-red text-[11px] font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-4">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                Weekly Highlight Case
              </span>
              <h2 className="section-title">Featured <span className="gradient-text">Case Study</span></h2>
              <p className="section-subtitle">A real-world case reviewed by our cardiologists, shared to educate and empower patients.</p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white border border-brand-accent/50 rounded-3xl overflow-hidden shadow-card hover:shadow-card-hover transition-all group">
                {featuredHighlight.featuredImage && (
                  <div className="aspect-[21/9] w-full bg-slate-100 overflow-hidden">
                    <img
                      src={featuredHighlight.featuredImage.startsWith("http") ? featuredHighlight.featuredImage : `${import.meta.env.VITE_API_URL || "http://localhost:8000"}${featuredHighlight.featuredImage}`}
                      alt={featuredHighlight.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-8">
                  <div className="flex flex-wrap items-center gap-3 mb-5">
                    <span className="bg-brand-red/10 border border-brand-red/20 text-brand-red font-bold text-[10px] tracking-wider uppercase px-3 py-1.5 rounded-xl">{featuredHighlight.category}</span>
                    <span className="text-xs font-semibold text-gray-400 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      {featuredHighlight.readingTime || 1} min read
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-gray-900 font-display leading-tight mb-4">{featuredHighlight.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">{featuredHighlight.summary}</p>
                  <Link
                    to={`/highlights/${featuredHighlight.id}`}
                    className="inline-flex items-center gap-2 bg-brand-red text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-brand-secondary transition-all shadow-soft min-h-[44px]"
                  >
                    Read Full Case
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ── WHY CHOOSE US ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-brand-bg" id="about">
        <div className="section-wrapper">
          <div className="text-center mb-14">
            <h2 className="section-title">
              {t.whyChooseTitlePart1 || "Why Choose"}{" "}
              <span className="gradient-text">SecondOpinion</span>?
            </h2>
            <p className="section-subtitle">
              {t.whyChooseSubtitle || "World-class cardiac expertise delivered securely to your device."}
            </p>
          </div>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              {
                icon: <ShieldCheckIcon className="w-7 h-7 text-brand-red" />,
                title: t.verifiedSpecialists || "Verified Specialists",
                desc: t.verifiedSpecialistsDesc || "Every doctor is individually verified for qualifications, hospital affiliations, and clinical experience before joining SecondOpinion.",
                bg: "bg-rose-50",
              },
              {
                icon: <ClockIcon className="w-7 h-7 text-orange-600" />,
                title: t.turnaround24h || "24-Hour Turnaround",
                desc: t.turnaround24hDesc || "Receive a comprehensive written second opinion from a senior cardiologist within 24 to 48 hours of submitting your case.",
                bg: "bg-orange-50",
              },
              {
                icon: <DocumentIcon className="w-7 h-7 text-amber-600" />,
                title: t.secureFileHandling || "Secure File Handling",
                desc: t.secureFileHandlingDesc || "Upload ECG, echo, angiogram, DICOM and blood reports. All files are encrypted and HIPAA-compliant.",
                bg: "bg-amber-50",
              },
              {
                icon: <PhoneIcon className="w-7 h-7 text-red-600" />,
                title: t.audioConsultations || "Audio Consultations",
                desc: t.audioConsultationsDesc || "Follow up with the same specialist over a live audio consultation to discuss your opinion and ask questions.",
                bg: "bg-red-50",
              },
            ].map((f) => (
              <motion.div key={f.title} variants={itemVariants} className="card p-6 transition-all duration-300">
                <div className={`w-14 h-14 rounded-2xl ${f.bg} flex items-center justify-center mb-5`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 text-base mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white" id="how-it-works">
        <div className="section-wrapper">
          <div className="text-center mb-14">
            <h2 className="section-title">
              {t.howItWorksTitlePart1 || "How It"}{" "}
              <span className="gradient-text">{t.howItWorksTitlePart2 || "Works"}</span>
            </h2>
            <p className="section-subtitle">
              {t.howItWorksSubtitle || "Getting an expert second opinion is simple and takes just minutes to set up."}
            </p>
          </div>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative"
          >
            {/* Connecting line (desktop) */}
            <div className="hidden lg:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-brand-red to-brand-redDark" />
            {[
              {
                step: 1,
                title: t.chooseSpecialist || "Choose a Specialist",
                desc: t.chooseSpecialistDesc || "Browse our verified cardiologists, filter by sub-specialty, language, or let our Smart Match assign the next available expert.",
                icon: <SearchIcon className="w-6 h-6" />,
              },
              {
                step: 2,
                title: t.submitCase || "Submit Your Case",
                desc: t.submitCaseDesc || "Fill in your symptoms, medical history and upload reports (PDF, DICOM, images). Our secure platform handles all files.",
                icon: <DocumentIcon className="w-6 h-6" />,
              },
              {
                step: 3,
                title: t.doctorReviews || "Doctor Reviews & Responds",
                desc: t.doctorReviewsDesc || "Your cardiologist reviews your case and prepares a detailed written second opinion, typically within 24–48 hours.",
                icon: <UserMdIcon className="w-6 h-6" />,
              },
              {
                step: 4,
                title: t.receiveOpinion || "Receive Your Opinion",
                desc: t.receiveOpinionDesc || "Download the PDF opinion. If needed, book a follow-up audio consultation directly with the same doctor.",
                icon: <PhoneIcon className="w-6 h-6" />,
              },
            ].map((step) => (
              <motion.div key={step.step} variants={itemVariants} className="flex flex-col items-center text-center">
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-red to-brand-redDark
                  flex items-center justify-center text-white shadow-glow mb-5">
                  {step.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border-2 border-brand-red
                    text-brand-red text-xs font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
          <div className="text-center mt-12">
            <Link to="/second-opinion" className="btn-primary text-base px-8 py-4 min-h-[48px]">
              {t.startYourRequest || "Start Your Request"}
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SPECIALTIES ──────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white" id="specialties">
        <div className="section-wrapper">
          <div className="text-center mb-14">
            <h2 className="section-title">
              {t.ourSpecialtiesTitlePart1 || "Our"}{" "}
              <span className="gradient-text">{t.ourSpecialtiesTitlePart2 || "Specialties"}</span>
            </h2>
            <p className="section-subtitle">
              {t.specialtiesSubtitle || "Focused expertise across the full spectrum of cardiovascular medicine."}
            </p>
          </div>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {SPECIALTIES.map((sp) => {
              const translatedTitle = t[sp.title] || sp.title;
              const translatedDesc = t[sp.title + "Desc"] || sp.desc;
              return (
                <motion.div variants={itemVariants} key={sp.title}>
                  <Link to="/specialties" className="specialty-card group h-full block">
                    <div className={`w-14 h-14 rounded-2xl ${sp.bg} ${sp.textColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      {sp.icon}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 text-base">{translatedTitle}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{translatedDesc}</p>
                    <div className={`mt-4 flex items-center gap-1 ${sp.textColor} text-sm font-semibold`}>
                      {t.learnMore || "Learn more"} <ArrowRightIcon className="w-4 h-4" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
            {/* Expandable slot */}
            <motion.div variants={itemVariants} className="specialty-card border-dashed border-2 border-slate-200 flex flex-col items-center justify-center text-center p-8">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-slate-400 font-semibold text-sm">{t.moreSpecialtiesComingSoon || "More Specialties Coming Soon"}</p>
              <p className="text-slate-300 text-xs mt-1">{t.platformSupportsUnlimited || "Platform supports unlimited specialties"}</p>
            </motion.div>
          </motion.div>
        </div>
      </section>


      {/* ── PATIENT EXPERIENCES (static) + SUBMIT A REVIEW ────────────────────── */}
      <section className="py-20 bg-brand-surface" id="testimonials">
        <div className="section-wrapper">
          <div className="text-center mb-14">
            <h2 className="section-title">
              {t.patientExperiencesTitlePart1 || "Patient"}{" "}
              <span className="gradient-text">{t.patientExperiencesTitlePart2 || "Experiences"}</span>
            </h2>
            <p className="section-subtitle">
              {t.patientExperiencesSubtitle || "Real stories from patients who found clarity through a second opinion."}
            </p>
          </div>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid md:grid-cols-3 gap-6"
          >
            {TESTIMONIALS.map((testimonial) => (
              <motion.div key={testimonial.name} variants={itemVariants} className="card p-7 flex flex-col gap-5 relative overflow-hidden">
                {/* Accent top border */}
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-red/60 via-brand-red to-brand-redDark/60" />
                {/* Quotation mark */}
                <div className="text-brand-red/12 font-serif font-black leading-none select-none"
                  style={{ fontSize: 'clamp(4rem,8vw,6rem)', lineHeight: 1, marginTop: '-0.25rem', marginBottom: '-1rem' }}>
                  &ldquo;
                </div>
                {/* Stars */}
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map(s => (
                    <StarIcon key={s} className="w-4 h-4 text-amber-400" filled={s <= testimonial.rating} />
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed flex-1"
                  style={{ fontSize: 'clamp(0.875rem,1.1vw,0.95rem)' }}>
                  {testimonial.text}
                </p>
                <div className="flex items-center gap-3 pt-3 border-t border-brand-accent/40">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-red to-brand-redDark flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-soft">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900" style={{ fontSize: 'clamp(0.85rem,1vw,0.95rem)' }}>{testimonial.name}</p>
                    <p className="text-gray-400 font-medium" style={{ fontSize: 'clamp(0.75rem,0.85vw,0.8rem)' }}>{testimonial.location} · {t[testimonial.specialty] || testimonial.specialty}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* ── Community Reviews form ── */}
          <PatientReviewForm />
        </div>
      </section>

      {/* ── FAQs ─────────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white" id="faq">
        <div className="section-wrapper">
          <div className="text-center mb-14">
            <h2 className="section-title">
              {t.frequentlyAskedQuestionsPart1 || "Frequently Asked"}{" "}
              <span className="gradient-text">{t.frequentlyAskedQuestionsPart2 || "Questions"}</span>
            </h2>
            <p className="section-subtitle">
              {t.faqSubtitle || "Everything you need to know before requesting your second opinion."}
            </p>
          </div>
          <div className="max-w-3xl mx-auto space-y-3">
            {FAQS.map((faq) => (
              <FAQItem key={faq.q} q={t[faq.qKey] || faq.q} a={t[faq.aKey] || faq.a} />
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/faq" className="btn-ghost text-brand-red font-semibold">
              {t.viewAllFaqs || "View All FAQs"} <ArrowRightIcon className="w-4 h-4 inline" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────────────── */}
      <footer className="bg-gray-950 text-white py-14">
        <div className="section-wrapper">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-brand-red flex items-center justify-center">
                  <HeartIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold font-display">
                  Second<span className="text-brand-redLight">Opinion</span>
                </span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                {t.footerDesc || "Expert cardiac care, accessible to every patient in their preferred language."}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{t.platform || "Platform"}</h4>
              <ul className="space-y-2.5">
                {[
                  { name: t.specialties || "Specialties", href: "/specialties" },
                  { name: t.secondOpinion || "Second Opinion", href: "/second-opinion" },
                  { name: t.faq || "FAQ", href: "/faq" }
                ].map((l) => (
                  <li key={l.name}>
                    <Link to={l.href} className="text-gray-400 hover:text-white text-sm transition-colors">{l.name}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{t.forDoctors || "For Doctors"}</h4>
              <ul className="space-y-2.5">
                <li>
                  <Link to="/doctor/signup" className="text-gray-400 hover:text-white text-sm transition-colors">{t.joinAsDoctor || "Join as Doctor"}</Link>
                </li>
                <li>
                  <Link to="/doctor/login" className="text-gray-400 hover:text-white text-sm transition-colors">{t.doctorLogin || "Doctor Login"}</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{t.contact || "Contact"}</h4>
              <div className="space-y-3">
                <a href={`tel:${import.meta.env.VITE_RECEPTIONIST_PHONE || "+91 1800-XXX-XXXX"}`} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
                  <PhoneIcon className="w-4 h-4 flex-shrink-0" />
                  {import.meta.env.VITE_RECEPTIONIST_PHONE || "+91 1800-XXX-XXXX"} (24/7)
                </a>
                <a href={`mailto:${import.meta.env.VITE_RECEPTIONIST_EMAIL || "reception@hospital.com"}`} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
                  <MailIcon className="w-4 h-4 flex-shrink-0" />
                  {import.meta.env.VITE_RECEPTIONIST_EMAIL || "reception@hospital.com"}
                </a>
                <div className="flex gap-3 mt-4">
                  {["T", "F", "Li", "Yt"].map((s) => (
                    <button key={s} className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-brand-red flex items-center justify-center transition-colors text-xs font-bold">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-500 text-sm">
            <p>&copy; {new Date().getFullYear()} SecondOpinion. {t.allRightsReserved || "All rights reserved."}</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">{t.privacyPolicy || "Privacy Policy"}</a>
              <a href="#" className="hover:text-white transition-colors">{t.termsOfService || "Terms of Service"}</a>
              <a href="#" className="hover:text-white transition-colors">{t.cookiePolicy || "Cookie Policy"}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
