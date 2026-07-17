import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useLanguage } from "../context/LanguageContext";
import { motion } from "framer-motion";

const SPECIALTIES = [
  {
    id: "interventional",
    title: "Interventional Cardiology",
    taglineKey: "taglineInterventional",
    tagline: "Advanced catheter-based cardiac procedures",
    descKey: "Interventional CardiologyDesc",
    desc: "Interventional cardiology involves minimally invasive procedures performed through a catheter inserted into blood vessels to diagnose and treat cardiovascular disease without open-heart surgery.",
    procedures: ["Coronary Angioplasty", "Stenting (BMS, DES)", "Primary PCI for Heart Attack", "Fractional Flow Reserve (FFR)", "IVUS / OCT Guided PCI", "Rotational Atherectomy"],
    conditions: ["Coronary Artery Disease", "Acute Myocardial Infarction", "Unstable Angina", "Chronic Total Occlusion"],
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    gradient: "from-brand-red to-brand-redDark",
    bg: "bg-brand-surface",
    textColor: "text-brand-red",
  },
  {
    id: "structural",
    title: "Structural Heart Disease",
    taglineKey: "taglineStructural",
    tagline: "Minimally invasive structural interventions",
    descKey: "Structural Heart DiseaseDesc",
    desc: "Structural heart disease encompasses defects and conditions affecting the heart's valves, walls, chambers, or other structures. Modern interventions allow treatment without open-heart surgery.",
    procedures: ["TAVI / TAVR", "TMVR (Transcatheter Mitral Valve)", "MitraClip Repair", "LAA Closure (Watchman)", "ASD / VSD Closure", "AICD / CRT Implantation"],
    conditions: ["Aortic Stenosis", "Mitral Regurgitation", "Atrial Septal Defect", "Atrial Fibrillation (LAA)"],
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    gradient: "from-[#982B1C] to-[#800000]",
    bg: "bg-[#982B1C]/5",
    textColor: "text-brand-redDark",
  },
  {
    id: "complex-coronary",
    title: "Complex Coronary Cases",
    taglineKey: "taglineComplexCoronary",
    tagline: "High-risk and challenging coronary interventions",
    descKey: "Complex Coronary CasesDesc",
    desc: "Complex coronary cases involve patients with challenging anatomy, severely calcified vessels, chronic total occlusions, or multiple co-morbidities requiring expert management and advanced techniques.",
    procedures: ["CTO (Chronic Total Occlusion) PCI", "High-Risk PCI with Hemodynamic Support", "Bifurcation Stenting", "Left Main PCI", "Rotablation", "Laser Atherectomy"],
    conditions: ["Multivessel Disease", "Chronic Total Occlusion", "Left Main Disease", "Severely Calcified Arteries"],
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    gradient: "from-[#800000] to-[#5C0000]",
    bg: "bg-[#800000]/5",
    textColor: "text-[#800000]",
  },
  {
    id: "ep",
    title: "Electrophysiology",
    taglineKey: "taglineEP",
    tagline: "Diagnosis and treatment of heart rhythm disorders",
    descKey: "ElectrophysiologyDesc",
    desc: "Electrophysiology (EP) is the study of the heart's electrical system. EP specialists diagnose and treat arrhythmias using catheter-based ablation and implantable devices.",
    procedures: ["EP Study", "Radiofrequency Ablation", "Cryoablation", "AICD Implantation", "CRT (Cardiac Resynchronization)", "Pacemaker Implantation"],
    conditions: ["Atrial Fibrillation", "Ventricular Tachycardia", "WPW Syndrome", "Heart Block", "Sick Sinus Syndrome"],
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    gradient: "from-[#B85C4A] to-[#982B1C]",
    bg: "bg-[#B85C4A]/5",
    textColor: "text-[#982B1C]",
  },
  {
    id: "pediatric",
    title: "Pediatric Cardiology",
    taglineKey: "taglinePediatric",
    tagline: "Specialized cardiac care for children",
    descKey: "Pediatric CardiologyDesc",
    desc: "Pediatric cardiologists diagnose and treat heart conditions in infants, children, and adolescents, including congenital heart defects (present from birth) and acquired heart disease.",
    procedures: ["Pediatric Echo / Fetal Echo", "Device Closure (ASD, VSD, PDA)", "Balloon Valvuloplasty", "Coarctation Stenting", "Pediatric EP", "Fontan Completion"],
    conditions: ["Ventricular Septal Defect (VSD)", "Atrial Septal Defect (ASD)", "Patent Ductus Arteriosus (PDA)", "Tetralogy of Fallot", "Coarctation of Aorta"],
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    gradient: "from-[#B85C4A] to-brand-red",
    bg: "bg-[#DAD4B5]/20",
    textColor: "text-[#B85C4A]",
  },
];

const CheckIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const ArrowRightIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);

export default function Specialties() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      {/* Page Header */}
      <div className="bg-maroon-gradient text-white">
        <div className="section-wrapper py-16">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur border border-white/20 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider mb-5">
                <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
                {t.focusedCardiacExpertise || "Focused Cardiac Expertise"}
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold font-display mb-4 tracking-tight">
                {t.ourMedicalSpecialties || "Our Medical Specialties"}
              </h1>
              <p className="text-white/75 text-base leading-relaxed max-w-2xl">
                {t.specialtiesIntro || "SecondOpinion provides expert consultation across the full spectrum of cardiovascular medicine. Each specialty is staffed by verified, senior-level cardiologists."}
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Specialties List */}
      <div className="section-wrapper py-16 space-y-10">
        {SPECIALTIES.map((sp, i) => {
          const translatedTitle = t[sp.title] || sp.title;
          const translatedTagline = t[sp.taglineKey] || sp.tagline;
          const translatedDesc = t[sp.descKey] || t[sp.title + "Desc"] || sp.desc;
          
          return (
            <motion.div
              key={sp.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="bg-white/85 backdrop-blur-md border border-brand-accent/60 rounded-3xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-400"
            >
              <div className={`flex flex-col lg:flex-row ${i % 2 === 1 ? "lg:flex-row-reverse" : ""}`}>
                {/* Left: Icon + Title block */}
                <div className={`bg-gradient-to-br ${sp.gradient} text-white p-8 lg:p-10 lg:w-80 flex-shrink-0 flex flex-col justify-between`}>
                  <div>
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-5">
                      {sp.icon}
                    </div>
                    <h2 className="text-2xl font-extrabold font-display mb-2 tracking-tight">{translatedTitle}</h2>
                    <p className="text-white/75 text-sm font-medium">{translatedTagline}</p>
                  </div>
                  <Link
                    to="/second-opinion"
                    className="mt-8 bg-white/20 hover:bg-white/30 text-white font-bold px-5 py-3 rounded-xl
                      transition-all duration-200 text-xs uppercase tracking-wider flex items-center gap-2 min-h-[44px] w-fit border border-white/30"
                  >
                    {t.requestOpinion || "Request Opinion"}
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>

                {/* Right: Details */}
                <div className="flex-1 p-8 lg:p-10">
                  <p className="text-gray-600 leading-relaxed mb-6 text-sm">{translatedDesc}</p>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <h3 className={`font-bold text-xs uppercase tracking-wider ${sp.textColor} mb-3`}>
                        {t.procedures || "Procedures"}
                      </h3>
                      <ul className="space-y-2">
                        {sp.procedures.map((proc) => (
                          <li key={proc} className="flex items-center gap-2 text-sm text-gray-700">
                            <div className={`w-5 h-5 rounded-full ${sp.bg} ${sp.textColor} flex items-center justify-center flex-shrink-0`}>
                              <CheckIcon className="w-3 h-3" />
                            </div>
                            {t[proc] || proc}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className={`font-bold text-xs uppercase tracking-wider ${sp.textColor} mb-3`}>
                        {t.conditionsTreated || "Conditions Treated"}
                      </h3>
                      <ul className="space-y-2">
                        {sp.conditions.map((cond) => (
                          <li key={cond} className="flex items-center gap-2 text-sm text-gray-700">
                            <div className={`w-5 h-5 rounded-full ${sp.bg} ${sp.textColor} flex items-center justify-center flex-shrink-0`}>
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                              </svg>
                            </div>
                            {t[cond] || cond}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-8">
                    <Link to="/" className="btn-outline text-xs py-2.5 min-h-[44px] rounded-xl">
                      {t.findSpecialist || "Find Specialist"}
                    </Link>
                    <Link to="/second-opinion" className="btn-primary text-xs py-2.5 min-h-[44px] rounded-xl">
                      {t.getSecondOpinion || "Get Second Opinion"}
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Expandable notice */}
        <div className="card border-dashed border-2 border-slate-200 p-10 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h3 className="font-bold text-gray-500 text-lg mb-2">{t.moreSpecialtiesComingSoon || "More Specialties Coming Soon"}</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            {t.platformSupportsUnlimitedDesc || "The SecondOpinion platform is designed to support unlimited specialties. Heart Failure, Preventive Cardiology, Nuclear Cardiology and more are being onboarded."}
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-white border-t border-slate-200 py-12">
        <div className="section-wrapper text-center">
          <h2 className="text-2xl font-bold text-gray-900 font-display mb-3">
            {t.notSureSpecialty || "Not sure which specialty applies to your case?"}
          </h2>
          <p className="text-gray-500 mb-6">{t.notSureSpecialtyDesc || "Use Smart Match and we'll assign the right specialist based on your symptoms."}</p>
          <Link to="/second-opinion" className="btn-primary text-base px-8 py-4 min-h-[48px]">
            {t.requestSecondOpinion || "Request a Second Opinion"}
            <ArrowRightIcon className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
