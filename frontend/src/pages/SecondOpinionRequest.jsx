import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../api/axiosClient";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  { id: 1, label: "Specialty" },
  { id: 2, label: "Patient Info" },
  { id: 3, label: "Medical History" },
  { id: 4, label: "Upload Reports" },
  { id: 5, label: "Confirmation" },
];

const PRIMARY_SPECIALTIES = [
  {
    id: "heart-failure",
    title: "Heart Failure",
    titleKey: "Heart Failure",
    descKey: "Heart FailureDesc",
    desc: "For patients experiencing breathlessness, swelling, or reduced heart pumping function.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    id: "blocked-arteries",
    title: "Blocked Heart Arteries",
    titleKey: "Blocked Heart Arteries",
    descKey: "Blocked Heart ArteriesDesc",
    desc: "For chest pain, angioplasty, bypass surgery, or blocked artery concerns.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    id: "heart-valve",
    title: "Heart Valve Problems",
    titleKey: "Heart Valve Problems",
    descKey: "Heart Valve ProblemsDesc",
    desc: "For leaking, narrowed, or damaged heart valves.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    id: "pacemaker-rhythm",
    title: "Pacemaker & Heart Rhythm Problems",
    titleKey: "Pacemaker & Heart Rhythm Problems",
    descKey: "Pacemaker & Heart Rhythm ProblemsDesc",
    desc: "For slow heartbeat, irregular heartbeat, or pacemaker-related concerns.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: "childrens-heart",
    title: "Children's Heart Problems",
    titleKey: "Children's Heart Problems",
    descKey: "Children's Heart ProblemsDesc",
    desc: "For heart conditions affecting babies, children, and teenagers.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
];

const SECONDARY_SPECIALTIES = [
  {
    id: "interventional",
    title: "Interventional Cardiology",
    titleKey: "Interventional Cardiology",
    descKey: "Interventional CardiologyDesc",
    desc: "Interventional cardiology involves minimally invasive procedures performed through a catheter to diagnose and treat cardiovascular disease without open-heart surgery.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    id: "structural",
    title: "Structural Heart Disease",
    titleKey: "Structural Heart Disease",
    descKey: "Structural Heart DiseaseDesc",
    desc: "Structural heart disease encompasses defects affecting the heart's valves, walls, and chambers. Modern interventions allow treatment without open-heart surgery.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    id: "complex-coronary",
    title: "Complex Coronary Cases",
    titleKey: "Complex Coronary Cases",
    descKey: "Complex Coronary CasesDesc",
    desc: "Complex coronary cases involve patients with challenging anatomy, severely calcified vessels, or chronic total occlusions requiring expert management and advanced techniques.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    id: "ep",
    title: "Electrophysiology",
    titleKey: "Electrophysiology",
    descKey: "ElectrophysiologyDesc",
    desc: "Electrophysiology (EP) is the study of the heart's electrical system. EP specialists diagnose and treat arrhythmias using catheter-based ablation and implantable devices.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: "pediatric",
    title: "Pediatric Cardiology",
    titleKey: "Pediatric Cardiology",
    descKey: "Pediatric CardiologyDesc",
    desc: "Pediatric cardiologists diagnose and treat heart conditions in infants, children, and adolescents, including congenital heart defects and acquired heart disease.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
];

const ArrowRightIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);
const ArrowLeftIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
  </svg>
);
const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);
const UploadIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const INDIAN_INSURERS = [
  "Star Health Insurance",
  "Niva Bupa Health Insurance",
  "HDFC ERGO Health Insurance",
  "Care Health Insurance",
  "ICICI Lombard Health Insurance",
  "Aditya Birla Health Insurance",
  "ManipalCigna Health Insurance",
  "Bajaj Allianz Health Insurance",
  "New India Assurance",
  "Oriental Insurance",
  "SBI General Insurance",
  "Reliance General Insurance",
  "Tata AIG Health Insurance",
  "ACKO Health Insurance",
  "Future Generali",
  "Liberty General Insurance",
  "Cholamandalam MS Health Insurance",
  "National Insurance",
  "United India Insurance",
  "Kotak Mahindra Health Insurance"
];

const INTERNATIONAL_INSURERS = [
  "Cigna",
  "Aetna",
  "Bupa Global",
  "Allianz Care",
  "AXA Global Healthcare",
  "GeoBlue",
  "UnitedHealthcare Global",
  "Blue Cross Blue Shield Global",
  "IMG Global",
  "William Russell",
  "April International",
  "Now Health International"
];

function SearchableInsuranceDropdown({ selectedValue, onChange }) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = React.useRef(null);
  const listRef = React.useRef(null);

  const options = React.useMemo(() => {
    const all = [
      ...INDIAN_INSURERS.map(name => ({ name, group: "Indian Insurance Companies" })),
      ...INTERNATIONAL_INSURERS.map(name => ({ name, group: "International Insurance Companies" })),
      { name: "Other (Please Specify)", group: "Other" }
    ];
    if (!search) return all;
    return all.filter(opt => opt.name.toLowerCase().includes(search.toLowerCase()));
  }, [search]);

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    setFocusedIndex(-1);
  }, [search]);

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex(prev => (prev + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex(prev => (prev - 1 + options.length) % options.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < options.length) {
        selectOption(options[focusedIndex]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  };

  const selectOption = (opt) => {
    onChange(opt.name);
    setSearch("");
    setIsOpen(false);
  };

  React.useEffect(() => {
    if (focusedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.querySelector(`[data-index="${focusedIndex}"]`);
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [focusedIndex]);

  const groupedOptions = React.useMemo(() => {
    const groups = {};
    options.forEach((opt, idx) => {
      if (!groups[opt.group]) groups[opt.group] = [];
      groups[opt.group].push({ ...opt, originalIndex: idx });
    });
    return groups;
  }, [options]);

  return (
    <div className="relative w-full" ref={containerRef} onKeyDown={handleKeyDown}>
      <label className="label">{t.selectInsuranceCompany || "Select your Insurance Company *"}</label>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(prev => !prev)}
        className="w-full text-left bg-white border-2 border-slate-200 rounded-2xl p-3.5 text-sm font-semibold text-gray-800 focus:outline-none focus:border-brand-red focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:border-brand-red flex items-center justify-between min-h-[48px] shadow-sm hover:border-slate-300 transition-all"
      >
        <span className={selectedValue ? "text-gray-900" : "text-gray-400"}>
          {selectedValue || (t.chooseInsuranceCompany || "Choose insurance company...")}
        </span>
        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute z-30 w-full bg-white border border-slate-200 rounded-2xl shadow-xl mt-1 overflow-hidden"
          >
            <div className="p-3 border-b border-slate-100 bg-slate-50/50">
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchInsuranceCompany || "Search insurance company..."}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs font-semibold text-gray-800 focus:outline-none focus:border-brand-red focus:ring-2 focus:ring-brand-red/10"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
                <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            <div ref={listRef} role="listbox" className="max-h-60 overflow-y-auto p-2 scrollbar-thin">
              {options.length === 0 ? (
                <p className="text-xs font-semibold text-gray-400 text-center py-4">{t.noInsurersFound || "No insurers found"}</p>
              ) : (
                Object.keys(groupedOptions).map(groupName => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    {groupName !== "Other" && (
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {groupName}
                      </div>
                    )}
                    <div className="space-y-0.5">
                      {groupedOptions[groupName].map((opt) => {
                        const isFocused = focusedIndex === opt.originalIndex;
                        const isSelected = selectedValue === opt.name;
                        return (
                          <button
                            key={opt.name}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            data-index={opt.originalIndex}
                            onClick={() => selectOption(opt)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors min-h-[38px] ${
                              isSelected
                                ? "bg-brand-red text-white"
                                : isFocused
                                ? "bg-brand-accent/40 text-brand-red"
                                : "text-gray-700 hover:bg-slate-50"
                            }`}
                          >
                            <span>{opt.name}</span>
                            {isSelected && (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SecondOpinionRequest() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Pre-fill patient info from the logged-in user profile
  const [data, setData] = useState({
    specialty: "",
    patientInfo: {
      fullName: user?.name || "",
      age: user?.age || "",
      gender: user?.gender || "Male",
      mobile: user?.phone || user?.mobile || "",
      whatsappNumber: "",
      email: user?.email || "",
      address: user?.address || "",
      hasInsurance: "No",
      insuranceCompany: "",
      customInsuranceCompany: "",
    },
    medicalHistory: user?.medicalHistory || "",
    currentSymptoms: "",
    files: [],
  });

  // Fetch patient profile from backend for complete details (Section 15)
  useEffect(() => {
    async function loadPatientProfile() {
      try {
        const res = await api.get("/auth/patient/profile");
        const p = res.data;
        setData((prev) => ({
          ...prev,
          patientInfo: {
            fullName: p.fullName || prev.patientInfo.fullName || user?.name || "",
            age: p.age || prev.patientInfo.age || "",
            gender: p.gender || prev.patientInfo.gender || "Male",
            mobile: p.phone || prev.patientInfo.mobile || "",
            whatsappNumber: p.whatsappNumber || prev.patientInfo.whatsappNumber || "",
            email: p.email || prev.patientInfo.email || "",
            address: p.address || prev.patientInfo.address || "",
            hasInsurance: prev.patientInfo.hasInsurance || "No",
            insuranceCompany: prev.patientInfo.insuranceCompany || "",
            customInsuranceCompany: prev.patientInfo.customInsuranceCompany || "",
          },
          medicalHistory: p.medicalHistory || prev.medicalHistory || "",
        }));
      } catch (err) {
        console.error("Failed to load patient profile details:", err);
      }
    }
    if (user && user.role === "patient") {
      loadPatientProfile();
    }
  }, [user]);

  const set = (key, value) => setData(d => ({ ...d, [key]: value }));
  const setPatient = (key, value) => setData(d => ({ ...d, patientInfo: { ...d.patientInfo, [key]: value } }));

  const canProceed = () => {
    if (currentStep === 1) return !!data.specialty;
    if (currentStep === 2) {
      const p = data.patientInfo;
      const basicFields = p.fullName && p.age && p.mobile && p.whatsappNumber && p.email;
      if (!basicFields) return false;
      if (p.hasInsurance === "Yes") {
        if (!p.insuranceCompany) return false;
        if (p.insuranceCompany === "Other (Please Specify)" && !p.customInsuranceCompany?.trim()) {
          return false;
        }
      }
      return true;
    }
    return true;
  };

  const next = () => { if (canProceed() && currentStep < 5) setCurrentStep(s => s + 1); };
  const prev = () => { if (currentStep > 1) setCurrentStep(s => s - 1); };

  const handleSubmitRequest = async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const docRes = await api.get("/doctors");
      if (!docRes.data || docRes.data.length === 0) {
        setSubmitError("No doctors available at the moment. Please try again later.");
        setSubmitting(false);
        return;
      }
      // Always route to Dr. Ajay Mahajan — find by name, fall back to first doctor
      const doctors = docRes.data;
      const drAjay = doctors.find(
        (d) => d.fullName?.toLowerCase().includes("ajay") ||
               d.name?.toLowerCase().includes("ajay") ||
               d.email?.toLowerCase().includes("ajay")
      ) || doctors[0];
      const doctorId = drAjay.id;

      const p = data.patientInfo;
      const resolvedInsuranceCompany = p.hasInsurance === "Yes"
        ? (p.insuranceCompany === "Other (Please Specify)"
          ? p.customInsuranceCompany
          : p.insuranceCompany)
        : "Not Applicable";

      const chatRes = await api.post("/chat/start", {
        doctorId,
        specialty: data.specialty,
        hasInsurance: p.hasInsurance,
        insuranceCompany: resolvedInsuranceCompany,
      });
      const chatId = chatRes.data.chatId;

      const formatVal = (val, defaultValue = "Not Provided") => {
        if (!val || val.trim() === "" || val.trim().toUpperCase() === "N/A") {
          return defaultValue;
        }
        const trimmed = val.trim();
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      };

      const formattedName = p.fullName || "Not Provided";
      const formattedAge = p.age || "Not Provided";
      const formattedGender = p.gender || "Not Provided";
      const formattedMobile = p.mobile || "Not Provided";
      const formattedWhatsApp = p.whatsappNumber || "Not Provided";
      const formattedEmail = p.email || "Not Provided";
      const formattedAddress = formatVal(p.address);

      const formattedSpecialty = data.specialty || "Not Provided";
      const formattedHasInsurance = p.hasInsurance || "No";
      const formattedInsuranceCompany = formatVal(resolvedInsuranceCompany, "Not Applicable");

      const formattedMedicalHistory = formatVal(data.medicalHistory);
      const formattedCurrentSymptoms = formatVal(data.currentSymptoms, "None");

      const currentDateTime = new Date().toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      const infoText = `NEW SECOND OPINION REQUEST\n\n` +
        `--------------------------------------------------\n\n` +
        `PATIENT INFORMATION\n\n` +
        `Name:\n${formattedName}\n\n` +
        `Age:\n${formattedAge}\n\n` +
        `Gender:\n${formattedGender}\n\n` +
        `Mobile Number:\n${formattedMobile}\n\n` +
        `WhatsApp Number:\n${formattedWhatsApp}\n\n` +
        `Email Address:\n${formattedEmail}\n\n` +
        `Address:\n${formattedAddress}\n\n` +
        `--------------------------------------------------\n\n` +
        `CONSULTATION DETAILS\n\n` +
        `Requested Specialty:\n${formattedSpecialty}\n\n` +
        `Medical Insurance:\n${formattedHasInsurance}\n\n` +
        `Insurance Company:\n${formattedInsuranceCompany}\n\n` +
        `--------------------------------------------------\n\n` +
        `MEDICAL INFORMATION\n\n` +
        `Medical History:\n${formattedMedicalHistory}\n\n` +
        `Current Symptoms:\n${formattedCurrentSymptoms}\n\n` +
        `--------------------------------------------------\n\n` +
        `Request Submitted:\n${currentDateTime}\n\n` +
        `--------------------------------------------------`;

      await api.post("/chat/message", { chatId, content: infoText });

      for (const file of data.files) {
        const form = new FormData();
        form.append("chatId", chatId);
        form.append("file", file);
        await api.post("/chat/upload", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      navigate(`/chat/${chatId}`);
    } catch {
      setSubmitError("Failed to submit request. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Labels from translation or English fallback
  const stepLabels = [
    t.stepSpecialty || "Specialty",
    t.stepPatientInfo || "Patient Info",
    t.stepMedicalHistory || "Medical History",
    t.stepUploadReports || "Upload Reports",
    t.stepConfirmation || "Confirmation",
  ];

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <div className="section-wrapper py-10">
        <div className="max-w-3xl mx-auto">
          {/* Page Title */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 bg-brand-accent/60 border border-brand-red/15 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-red mb-4">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              {t.secureOnlineConsultation || "Secure Online Consultation"}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display mb-2 tracking-tight">
              {t.requestSecondOpinion || "Request a Second Opinion"}
            </h1>
            <p className="text-gray-500 text-sm max-w-md mx-auto">
              {t.requestSecondOpinionDesc || "Complete the steps below to submit your case to our expert cardiologist."}
            </p>
          </motion.div>

          {/* Step Progress Bar */}
          <motion.div
            className="mb-8 bg-white/70 backdrop-blur-sm border border-brand-accent/60 rounded-2xl p-5 shadow-soft"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-3">
              {STEPS.map((step, i) => (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center">
                    <motion.div
                      className={`step-circle ${
                        currentStep > step.id ? "step-circle-done" :
                        currentStep === step.id ? "step-circle-active" :
                        "step-circle-inactive"
                      }`}
                      animate={{ scale: currentStep === step.id ? 1.1 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      {currentStep > step.id ? <CheckIcon /> : step.id}
                    </motion.div>
                    <span className={`text-xs mt-1 font-semibold hidden sm:block ${
                      currentStep === step.id ? "text-brand-red" : "text-gray-400"
                    }`}>
                      {stepLabels[i]}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 h-1 mx-1 rounded-full overflow-hidden bg-brand-accent/50">
                      <motion.div
                        className="h-full bg-brand-red rounded-full"
                        initial={{ width: "0%" }}
                        animate={{ width: currentStep > step.id ? "100%" : "0%" }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="text-center text-xs text-gray-500 font-medium">
              {t.step || "Step"} {currentStep} {t.of || "of"} {STEPS.length}:{" "}
              <strong className="text-brand-red">{stepLabels[currentStep - 1]}</strong>
            </p>
          </motion.div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="form-card"
            >

            {/* Step 1: Select Specialty */}
            {currentStep === 1 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {t.selectSpecialty || "Select a Specialty"}
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  {t.selectSpecialtyDesc || "Choose the area of cardiology most relevant to your case."}
                </p>

                {/* Section 1: Primary Specialties */}
                <div className="mb-8">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                    {t.primarySpecialtiesHeading || "Primary Specialties"}
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {PRIMARY_SPECIALTIES.map((sp) => {
                      const isSelected = data.specialty === sp.title;
                      const title = t[sp.titleKey] || sp.title;
                      const desc = t[sp.descKey] || sp.desc;
                      return (
                        <motion.button
                          key={sp.id}
                          type="button"
                          onClick={() => set("specialty", sp.title)}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          className={`text-left p-5 rounded-2xl border-2 transition-all min-h-[92px] w-full flex items-start gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:border-brand-red ${
                            isSelected
                              ? "border-brand-red bg-brand-accent/30 shadow-md shadow-brand-red/5"
                              : "border-slate-200 hover:border-brand-red/30 hover:bg-slate-50"
                          }`}
                          aria-pressed={isSelected}
                        >
                          <div className={`flex-shrink-0 p-2.5 rounded-xl transition-colors ${
                            isSelected ? "bg-brand-red text-white" : "bg-slate-100 text-gray-500"
                          }`}>
                            {sp.icon}
                          </div>
                          <div className="flex-1">
                            <p className={`font-bold text-sm leading-snug transition-colors ${
                              isSelected ? "text-brand-red" : "text-gray-900"
                            }`}>
                              {title}
                            </p>
                            <p className="text-xs text-gray-500 mt-1 leading-normal font-medium">{desc}</p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Section 2: Secondary Specialties */}
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 pt-4 border-t border-slate-100">
                    {t.otherSpecialtiesHeading || "Other Heart Conditions & Specialized Care"}
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {SECONDARY_SPECIALTIES.map((sp) => {
                      const isSelected = data.specialty === sp.title;
                      const title = t[sp.titleKey] || sp.title;
                      const desc = t[sp.descKey] || sp.desc;
                      return (
                        <motion.button
                          key={sp.id}
                          type="button"
                          onClick={() => set("specialty", sp.title)}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          className={`text-left p-5 rounded-2xl border-2 transition-all min-h-[92px] w-full flex items-start gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:border-brand-red ${
                            isSelected
                              ? "border-brand-red bg-brand-accent/30 shadow-md shadow-brand-red/5"
                              : "border-slate-200 hover:border-brand-red/30 hover:bg-slate-50"
                          }`}
                          aria-pressed={isSelected}
                        >
                          <div className={`flex-shrink-0 p-2.5 rounded-xl transition-colors ${
                            isSelected ? "bg-brand-red text-white" : "bg-slate-100 text-gray-500"
                          }`}>
                            {sp.icon}
                          </div>
                          <div className="flex-1">
                            <p className={`font-bold text-sm leading-snug transition-colors ${
                              isSelected ? "text-brand-red" : "text-gray-900"
                            }`}>
                              {title}
                            </p>
                            <p className="text-xs text-gray-500 mt-1 leading-normal font-medium">{desc}</p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Patient Information — Pre-filled from user profile */}
            {currentStep === 2 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {t.patientInformation || "Patient Information"}
                </h2>
                <p className="text-gray-500 text-sm mb-1">
                  {t.patientInfoDesc || "Please verify your personal details."}
                </p>
                {user && (
                  <div className="flex items-center gap-2 mb-5 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 text-sm text-green-700">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {t.profilePreFilled || "Your profile details have been pre-filled. Please review and update if needed."}
                  </div>
                )}
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">{t.fullName || "Full Name"} *</label>
                      <input className="input-field" required value={data.patientInfo.fullName}
                        onChange={(e) => setPatient("fullName", e.target.value)} placeholder="Ravi Kumar" />
                    </div>
                    <div>
                      <label className="label">{t.age || "Age"} *</label>
                      <input type="number" className="input-field" required value={data.patientInfo.age}
                        onChange={(e) => setPatient("age", e.target.value)} placeholder="45" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">{t.gender || "Gender"} *</label>
                      <select className="input-field" value={data.patientInfo.gender}
                        onChange={(e) => setPatient("gender", e.target.value)}>
                        {["Male", "Female", "Other"].map(g => <option key={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">{t.mobile || "Mobile"} *</label>
                      <input className="input-field" required value={data.patientInfo.mobile}
                        onChange={(e) => setPatient("mobile", e.target.value)} placeholder="+91 9876543210" />
                    </div>
                    <div>
                      <label className="label">WhatsApp Number *</label>
                      <input className="input-field" required value={data.patientInfo.whatsappNumber}
                        onChange={(e) => setPatient("whatsappNumber", e.target.value)} placeholder="+91 9876543210" />
                    </div>
                  </div>
                  <div>
                    <label className="label">{t.emailAddress || "Email"} *</label>
                    <input type="email" className="input-field" required value={data.patientInfo.email}
                      onChange={(e) => setPatient("email", e.target.value)} placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className="label">{t.address || "Address"}</label>
                    <input className="input-field" value={data.patientInfo.address}
                      onChange={(e) => setPatient("address", e.target.value)} placeholder="City, State, Country" />
                  </div>
                  <div>
                    <label className="label">{t.hasInsurance || "Do you have health insurance?"}</label>
                    <div className="flex gap-3 mb-4">
                      {["Yes", "No"].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setPatient("hasInsurance", opt);
                            if (opt === "No") {
                              setPatient("insuranceCompany", "");
                              setPatient("customInsuranceCompany", "");
                            }
                          }}
                          className={`px-6 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all min-h-[44px] focus:outline-none focus:ring-2 focus:ring-brand-red/50 ${
                            data.patientInfo.hasInsurance === opt
                              ? "border-brand-red bg-brand-accent/40 text-brand-red"
                              : "border-slate-200 text-gray-600 hover:border-slate-300"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>

                    <AnimatePresence initial={false}>
                      {data.patientInfo.hasInsurance === "Yes" && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          style={{ overflow: "visible" }}
                          className="space-y-4"
                        >
                          <SearchableInsuranceDropdown
                            selectedValue={data.patientInfo.insuranceCompany}
                            onChange={(val) => {
                              setPatient("insuranceCompany", val);
                              if (val !== "Other (Please Specify)") {
                                setPatient("customInsuranceCompany", "");
                              }
                            }}
                          />

                          <AnimatePresence initial={false}>
                            {data.patientInfo.insuranceCompany === "Other (Please Specify)" && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                className="overflow-hidden"
                              >
                                <label className="label">{t.enterInsuranceName || "Enter your Insurance Company Name *"}</label>
                                <input
                                  className="input-field min-h-[48px]"
                                  required
                                  value={data.patientInfo.customInsuranceCompany || ""}
                                  onChange={(e) => setPatient("customInsuranceCompany", e.target.value)}
                                  placeholder={t.enterInsurancePlaceholder || "Enter your Insurance Company Name"}
                                />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Medical History + Symptoms */}
            {currentStep === 3 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {t.medicalHistoryTitle || "Medical History & Symptoms"}
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  {t.medicalHistoryDesc || "Provide as much detail as possible to help the doctor understand your case."}
                </p>
                <div className="space-y-5">
                  <div>
                    <label className="label">{t.medicalHistory || "Medical History"}</label>
                    <textarea className="input-field" rows={4}
                      value={data.medicalHistory}
                      onChange={(e) => set("medicalHistory", e.target.value)}
                      placeholder={t.medicalHistoryPlaceholder || "e.g., Hypertension for 10 years, Diabetes Type 2 since 2015, previous angioplasty in 2020..."} />
                  </div>
                  <div>
                    <label className="label">{t.currentSymptoms || "Current Symptoms"}</label>
                    <textarea className="input-field" rows={4}
                      value={data.currentSymptoms}
                      onChange={(e) => set("currentSymptoms", e.target.value)}
                      placeholder={t.currentSymptomsPlaceholder || "e.g., Chest pain on exertion since 3 months, shortness of breath while climbing stairs..."} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Upload Reports */}
            {currentStep === 4 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {t.uploadReports || "Upload Medical Reports"}
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  {t.uploadReportsDesc || "Upload all relevant medical documents. Accepted: PDF, JPG, PNG, JPEG, DICOM."}
                </p>
                <div
                  className="border-2 border-dashed border-brand-accent rounded-2xl p-10 text-center cursor-pointer hover:border-brand-red hover:bg-brand-accent/20 transition-all"
                  onClick={() => document.getElementById("file-upload").click()}
                >
                  <div className="flex justify-center text-brand-red/50 mb-3">
                    <UploadIcon />
                  </div>
                  <p className="font-semibold text-gray-700">
                    {t.dragDropFiles || "Drag & drop files here, or"}{" "}
                    <span className="text-brand-red">{t.browse || "browse"}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {t.acceptedFiles || "PDF, JPG, PNG, JPEG, DICOM — Max 25MB per file"}
                  </p>
                  <input
                    id="file-upload"
                    type="file"
                    multiple
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png,.dcm"
                    onChange={(e) => {
                      const newFiles = Array.from(e.target.files || []);
                      set("files", [...data.files, ...newFiles]);
                    }}
                  />
                </div>
                {data.files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {data.files.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
                        <svg className="w-5 h-5 text-brand-red flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-gray-700 flex-1 truncate">{f.name}</span>
                        <span className="text-xs text-gray-400">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                        <button onClick={() => set("files", data.files.filter((_, j) => j !== i))}
                          className="text-gray-400 hover:text-red-500 transition-colors ml-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Confirmation */}
            {currentStep === 5 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {t.reviewConfirm || "Review & Confirm"}
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  {t.reviewConfirmDesc || "Please review your details before submitting."}
                </p>
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-4">{t.summary || "Summary"}</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t.specialty || "Specialty"}</span>
                      <span className="font-medium text-gray-900">{data.specialty}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t.patientName || "Patient Name"}</span>
                      <span className="font-medium text-gray-900">{data.patientInfo.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t.filesUploaded || "Files Uploaded"}</span>
                      <span className="font-medium text-gray-900">
                        {data.files.length} {data.files.length !== 1 ? (t.files || "files") : (t.file || "file")}
                      </span>
                    </div>
                    <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between font-bold text-base">
                      <span className="text-gray-900">{t.consultationFee || "Consultation Fee"}</span>
                      <span className="text-brand-red">{t.freeConsultation || "Free (Consultation)"}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={handleSubmitRequest}
                    disabled={submitting}
                    className="btn-primary w-full py-4 text-base min-h-[48px] flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        {t.submitting || "Submitting..."}
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {t.confirmAndSubmit || "Confirm and Submit"}
                      </>
                    )}
                  </button>
                  {submitError && (
                    <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 text-center">
                      {submitError}
                    </div>
                  )}
                </div>
              </div>
            )}

          </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-6">
            {currentStep > 1 ? (
              <button onClick={prev} className="btn-ghost border border-slate-200 min-h-[44px]">
                <ArrowLeftIcon />
                {t.back || "Back"}
              </button>
            ) : (
              <div />
            )}
            {currentStep < 5 ? (
              <button
                onClick={next}
                disabled={!canProceed()}
                className="btn-primary min-h-[44px] disabled:opacity-50"
              >
                {t.continue || "Continue"}
                <ArrowRightIcon />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
