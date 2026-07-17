import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useLanguage } from "../context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown as ChevronDownLucide, Phone, Mail } from "lucide-react";

const ChevronDownIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

// Each item carries short translation keys (qKey/aKey) + English fallbacks
const FAQ_CATEGORIES = [
  {
    category: "About Second Opinions",
    categoryKey: "About Second Opinions",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    items: [
      {
        qKey: "faqPageQ1", q: "What is a cardiac second opinion and when do I need one?",
        aKey: "faqPageA1", a: "A cardiac second opinion is a formal review of your diagnosis, test results, and proposed treatment plan by an independent senior cardiologist. You should consider one before any major cardiac procedure such as bypass surgery (CABG), valve replacement, complex angioplasty, TAVI, or implantation of a defibrillator (ICD/CRT). It is also valuable if you have received a diagnosis you are uncertain about, or if you want to explore non-surgical alternatives.",
      },
      {
        qKey: "faqPageQ2", q: "Is getting a second opinion disrespectful to my current doctor?",
        aKey: "faqPageA2", a: "Not at all. Seeking a second opinion is standard, widely accepted medical practice endorsed by all major medical associations. It is an informed patient's right. Most responsible physicians actually encourage it for complex or high-stakes decisions.",
      },
      {
        qKey: "faqPageQ3", q: "How is SecondOpinion different from a general teleconsultation app?",
        aKey: "faqPageA3", a: "SecondOpinion is specifically built for structured case review by senior cardiac specialists. Doctors receive your full case file and produce a written, clinically detailed opinion document — fundamentally different from a quick audio call.",
      },
    ],
  },
  {
    category: "Preparing Your Case",
    categoryKey: "Preparing Your Case",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    items: [
      {
        qKey: "faqPageQ4", q: "What documents should I upload for my second opinion?",
        aKey: "faqPageA4", a: "Upload all available: ECG, Echocardiogram report, Coronary angiogram images (CD/DICOM), Stress test results, Blood tests, previous catheterization or surgical reports, and current medication list. The more information you provide, the more accurate the opinion will be.",
      },
      {
        qKey: "faqPageQ5", q: "I don't have DICOM files — can I still submit my case?",
        aKey: "faqPageA5", a: "Yes. Good-quality photographs or scans of printed reports are accepted. Upload what you have and note any missing items in the symptoms field. The doctor may request additional materials before finalizing.",
      },
      {
        qKey: "faqPageQ6", q: "What if my reports are in a regional language?",
        aKey: "faqPageA6", a: "You can upload reports in any language. If major parts are not in English, type a brief summary of key findings in English in the medical history field so the cardiologist can act promptly.",
      },
      {
        qKey: "faqPageQ7", q: "Do I need to prepare anything specific before an audio consultation follow-up?",
        aKey: "faqPageA7", a: "Ensure you have: your written second opinion document, a quiet space with a stable connection, your current medication bottles nearby, a list of questions to ask, and a notebook to jot key points.",
      },
    ],
  },
  {
    category: "Process & Timeline",
    categoryKey: "Process & Timeline",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    items: [
      {
        qKey: "faqPageQ8", q: "How long does it take to receive a written second opinion?",
        aKey: "faqPageA8", a: "The standard turnaround is 24–48 hours from the time you submit a complete case. Complex cases may take up to 72 hours. You will receive a notification when your opinion is ready.",
      },
      {
        qKey: "faqPageQ9", q: "What if my case is urgent?",
        aKey: "faqPageA9", a: "If your situation is clinically urgent, please call our 24/7 helpline. For life-threatening emergencies, go directly to your nearest hospital emergency department. SecondOpinion is designed for non-emergency second opinions.",
      },
      {
        qKey: "faqPageQ10", q: "What does the written second opinion document contain?",
        aKey: "faqPageA10", a: "The opinion includes: summary of documents reviewed, clinical interpretation of test results, assessment of diagnosis and treatment plan, alternative options if applicable, recommendations for further investigations, and the doctor's conclusion and signature.",
      },
      {
        qKey: "faqPageQ11", q: "Can I ask follow-up questions after receiving the opinion?",
        aKey: "faqPageA11", a: "Yes. After reading your written opinion, you can book a 15 or 30-minute audio consultation with the same doctor to discuss details, ask clarifying questions, or discuss next steps.",
      },
    ],
  },
  {
    category: "Privacy & Security",
    categoryKey: "Privacy & Security",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    items: [
      {
        qKey: "faqPageQ12", q: "How is my medical data protected?",
        aKey: "faqPageA12", a: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256), stored in HIPAA-compliant cloud infrastructure. Access is strictly limited to you and the assigned doctor. No data is shared with third parties.",
      },
      {
        qKey: "faqPageQ13", q: "Will my current doctor or hospital be informed that I sought a second opinion?",
        aKey: "faqPageA13", a: "No. Your second opinion request is completely confidential. We do not share information with your treating hospital, insurance company, or any third party unless you explicitly request it.",
      },
      {
        qKey: "faqPageQ14", q: "Can I delete my account and medical data?",
        aKey: "faqPageA14", a: "Yes. You can request full account and data deletion from your profile settings. Deletion is processed within 30 days. Only de-identified, anonymized aggregate data is retained for platform improvement.",
      },
    ],
  },
  {
    category: "When to Consult a Cardiologist",
    categoryKey: "When to Consult a Cardiologist",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    items: [
      {
        qKey: "faqPageQ15", q: "What symptoms should prompt me to see a cardiologist?",
        aKey: "faqPageA15", a: "Seek a cardiologist if you experience chest pain or pressure, shortness of breath, unexplained palpitations, dizziness or fainting, swelling of legs/ankles, or persistent fatigue. Risk factors like hypertension, diabetes, high cholesterol, or family history of heart disease also warrant assessment.",
      },
      {
        qKey: "faqPageQ16", q: "I've been advised bypass surgery. Should I get a second opinion?",
        aKey: "faqPageA16", a: "Absolutely yes. Bypass surgery (CABG) is a major procedure. A second opinion can confirm surgery is the right choice or reveal whether interventional options (angioplasty/stenting) or medical management might be equally effective for your case.",
      },
      {
        qKey: "faqPageQ17", q: "How do I prepare for my first cardiologist visit?",
        aKey: "faqPageA17", a: "Bring: all previous cardiac test reports, a list of current medications with doses, written list of symptoms and when they started, blood pressure readings from the past 2 weeks, family history of heart disease, and your insurance card if applicable.",
      },
    ],
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-2 rounded-2xl overflow-hidden bg-white/90 backdrop-blur-sm transition-all duration-300 ${open ? "border-brand-red/30 shadow-soft" : "border-brand-accent/60 hover:border-brand-red/20"}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between px-5 py-4.5 text-left hover:bg-brand-accent/10 transition-colors min-h-[56px] gap-4"
      >
        <span className={`font-semibold text-sm sm:text-base leading-snug transition-colors ${open ? "text-brand-red" : "text-gray-900"}`}>{q}</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 mt-0.5"
        >
          <ChevronDownLucide className={`w-5 h-5 transition-colors ${open ? "text-brand-red" : "text-gray-400"}`} />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-brand-accent/40 pt-4 bg-brand-accent/10">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState(null);

  const displayedCategories = activeCategory
    ? FAQ_CATEGORIES.filter(c => c.category === activeCategory)
    : FAQ_CATEGORIES;

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      {/* Header */}
      <div className="bg-maroon-gradient text-white">
        <div className="section-wrapper py-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur border border-white/20 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider mb-5">
              <span className="w-2 h-2 rounded-full bg-white/70" />
              {t.helpCenter || "Help Center"}
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold font-display mb-4 tracking-tight">
              {t.frequentlyAskedQuestionsTitle || "Frequently Asked Questions"}
            </h1>
            <p className="text-white/75 text-base max-w-2xl mx-auto font-medium">
              {t.faqPageSubtitle || "Everything you need to know about SecondOpinion, the process, and cardiac consultations."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="section-wrapper py-12">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[36px] ${
              activeCategory === null
                ? "bg-brand-red text-white shadow-glow"
                : "bg-white border border-slate-200 text-gray-600 hover:border-brand-red hover:text-brand-red"
            }`}
          >
            {t.allTopics || "All Topics"}
          </button>
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat.category}
              onClick={() => setActiveCategory(cat.category === activeCategory ? null : cat.category)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[36px] ${
                activeCategory === cat.category
                  ? "bg-brand-red text-white shadow-glow"
                  : "bg-white border border-slate-200 text-gray-600 hover:border-brand-red hover:text-brand-red"
              }`}
            >
              {cat.icon}
              {t[cat.categoryKey] || cat.category}
            </button>
          ))}
        </div>

        {/* FAQ Sections */}
        <div className="max-w-3xl mx-auto space-y-10">
          {displayedCategories.map((cat, i) => (
            <div key={cat.category} className="animate-fade-in-up" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 bg-brand-accent rounded-xl flex items-center justify-center text-brand-red">
                  {cat.icon}
                </div>
                <h2 className="text-xl font-bold text-gray-900 font-display">
                  {t[cat.categoryKey] || cat.category}
                </h2>
              </div>
              <div className="space-y-3">
                {cat.items.map((item) => (
                  <FAQItem
                    key={item.qKey}
                    q={t[item.qKey] || item.q}
                    a={t[item.aKey] || item.a}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Still have questions CTA */}
        <div className="max-w-3xl mx-auto mt-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-8 text-center shadow-card"
          >
            <div className="w-14 h-14 bg-brand-red/10 border border-brand-red/15 text-brand-red rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-soft">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 font-display mb-2">
              {t.stillHaveQuestions || "Still have questions?"}
            </h3>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
              {t.supportTeamAvailabilityDesc || "Our support team is available 24/7 to help you with any questions."}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a href="tel:+911800XXXXXXX" className="btn-primary min-h-[44px] rounded-xl">
                <Phone className="w-4 h-4" />
                {t.callHelpline || "Call Helpline"}
              </a>
              <a href="mailto:support@secondopinion.in" className="btn-outline min-h-[44px] rounded-xl">
                <Mail className="w-4 h-4" />
                {t.emailSupport || "Email Support"}
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
