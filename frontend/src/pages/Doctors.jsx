import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import DoctorCard from "../components/DoctorCard";
import api from "../api/axiosClient";

const SPECIALTIES = [
  "All Specialties",
  "Interventional Cardiology",
  "Structural Heart Disease",
  "Complex Coronary Cases",
  "Electrophysiology",
  "Pediatric Cardiology",
  "Heart Failure & Transplantation",
  "Preventive Cardiology",
  "General Cardiology",
];

const EXPERIENCE_RANGES = ["Any", "0-5 years", "5-10 years", "10-20 years", "20+ years"];
const LANGUAGES = ["Any", "English", "Hindi", "Marathi", "Bengali", "Tamil", "Telugu", "Gujarati", "Kannada"];

const SearchIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const FilterIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);
const UserMdIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

// Sample fallback doctors for demo
const DEMO_DOCTORS = [
  {
    id: "demo-1",
    fullName: "Ajay Mahajan",
    specialization: "Interventional Cardiology",
    hospitalAffiliation: "KEM Hospital, Mumbai",
    yearsOfExperience: 25,
    rating: 4.9,
    consultationFee: "₹2,500",
    availabilityStatus: true,
    languagesSpoken: ["English", "Hindi", "Marathi"],
    subSpecialties: ["TAVI", "Complex Angioplasty", "Structural Heart"],
  },
  {
    id: "demo-2",
    fullName: "Priya Sharma",
    specialization: "Structural Heart Disease",
    hospitalAffiliation: "Fortis Hospital, Delhi",
    yearsOfExperience: 18,
    rating: 4.8,
    consultationFee: "₹2,000",
    availabilityStatus: true,
    languagesSpoken: ["English", "Hindi"],
    subSpecialties: ["MitraClip", "TMVR", "LAA Closure"],
  },
  {
    id: "demo-3",
    fullName: "Rajan Kulkarni",
    specialization: "Electrophysiology",
    hospitalAffiliation: "Apollo Hospital, Hyderabad",
    yearsOfExperience: 15,
    rating: 4.7,
    consultationFee: "₹1,800",
    availabilityStatus: true,
    languagesSpoken: ["English", "Telugu", "Kannada"],
    subSpecialties: ["AICD", "CRT", "Ablation"],
  },
  {
    id: "demo-4",
    fullName: "Meena Reddy",
    specialization: "Pediatric Cardiology",
    hospitalAffiliation: "Rainbow Hospital, Bangalore",
    yearsOfExperience: 12,
    rating: 4.9,
    consultationFee: "₹1,500",
    availabilityStatus: false,
    languagesSpoken: ["English", "Telugu"],
    subSpecialties: ["Congenital Heart Disease", "Pediatric Echo"],
  },
  {
    id: "demo-5",
    fullName: "Suresh Iyer",
    specialization: "Complex Coronary Cases",
    hospitalAffiliation: "Nanavati Hospital, Mumbai",
    yearsOfExperience: 20,
    rating: 4.8,
    consultationFee: "₹2,200",
    availabilityStatus: true,
    languagesSpoken: ["English", "Hindi", "Tamil"],
    subSpecialties: ["High-Risk PCI", "Rotablation", "IVUS Guided"],
  },
  {
    id: "demo-6",
    fullName: "Anita Gupta",
    specialization: "Preventive Cardiology",
    hospitalAffiliation: "AIIMS, New Delhi",
    yearsOfExperience: 14,
    rating: 4.6,
    consultationFee: "₹1,200",
    availabilityStatus: true,
    languagesSpoken: ["English", "Hindi", "Bengali"],
    subSpecialties: ["Lipid Management", "Cardiac Risk", "Lifestyle Medicine"],
  },
];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    specialty: "All Specialties",
    experience: "Any",
    language: "Any",
    availableOnly: false,
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    api.get("/doctors")
      .then((res) => {
        // Use API data if available, else fallback to demo
        setDoctors(res.data.length > 0 ? res.data : DEMO_DOCTORS);
      })
      .catch(() => setDoctors(DEMO_DOCTORS))
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter((doc) => {
    const nameMatch = doc.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      doc.specialization?.toLowerCase().includes(search.toLowerCase()) ||
      doc.hospitalAffiliation?.toLowerCase().includes(search.toLowerCase());
    const specMatch = filters.specialty === "All Specialties" || doc.specialization === filters.specialty;
    const langMatch = filters.language === "Any" || doc.languagesSpoken?.includes(filters.language);
    const availMatch = !filters.availableOnly || doc.availabilityStatus;
    return nameMatch && specMatch && langMatch && availMatch;
  });

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 text-sm mb-3">Specialty</h3>
        <div className="space-y-1.5">
          {SPECIALTIES.map((sp) => (
            <button
              key={sp}
              onClick={() => setFilters(f => ({ ...f, specialty: sp }))}
              className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors min-h-[36px] ${
                filters.specialty === sp
                  ? "bg-brand-accent text-brand-red font-semibold border-l-4 border-brand-red"
                  : "text-gray-600 hover:bg-brand-accent/40"
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <h3 className="font-semibold text-gray-900 text-sm mb-3">Language</h3>
        <select
          className="input-field text-sm"
          value={filters.language}
          onChange={(e) => setFilters(f => ({ ...f, language: e.target.value }))}
        >
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <h3 className="font-semibold text-gray-900 text-sm mb-3">Availability</h3>
        <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
          <div
            onClick={() => setFilters(f => ({ ...f, availableOnly: !f.availableOnly }))}
            className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer ${
              filters.availableOnly ? "bg-brand-red" : "bg-slate-200"
            }`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
              filters.availableOnly ? "translate-x-5" : ""
            }`} />
          </div>
          <span className="text-sm text-gray-700 font-medium">Available only</span>
        </label>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <button
          onClick={() => setFilters({ specialty: "All Specialties", experience: "Any", language: "Any", availableOnly: false })}
          className="btn-ghost text-sm w-full border border-slate-200"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="section-wrapper py-8">
          <h1 className="text-3xl font-extrabold text-gray-900 font-display mb-2">Find a Cardiologist</h1>
          <p className="text-gray-500">Search and connect with verified cardiac specialists for a second opinion.</p>

          {/* Search Bar */}
          <div className="relative mt-5 max-w-2xl">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              className="input-field pl-12 pr-4 text-base shadow-sm"
              placeholder="Search by name, specialty, or hospital..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 mt-3">
            <span className="text-sm text-gray-500 font-medium">
              {loading ? "Loading..." : `${filtered.length} doctor${filtered.length !== 1 ? "s" : ""} found`}
            </span>
            <button
              className="md:hidden flex items-center gap-1.5 text-sm text-brand-red font-semibold"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            >
              <FilterIcon className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>
      </div>

      <div className="section-wrapper py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters — Desktop */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <div className="card p-5 sticky top-24">
              <div className="flex items-center gap-2 mb-5">
                <FilterIcon className="w-4 h-4 text-gray-500" />
                <h2 className="font-bold text-gray-900 text-sm">Filters</h2>
              </div>
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile Filters Drawer */}
          {mobileFiltersOpen && (
            <div className="md:hidden fixed inset-0 z-50 flex">
              <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
              <div className="relative ml-auto w-72 bg-brand-surface h-full overflow-y-auto p-5 shadow-xl animate-slide-in-right">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-gray-900">Filters</h2>
                  <button onClick={() => setMobileFiltersOpen(false)}>
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Doctors Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="card p-6 animate-pulse">
                    <div className="flex gap-4 mb-4">
                      <div className="w-20 h-20 rounded-2xl bg-brand-accent flex-shrink-0" />
                      <div className="flex-1 space-y-2 pt-1">
                        <div className="h-4 bg-brand-accent rounded w-3/4" />
                        <div className="h-3 bg-brand-accent rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-10 bg-brand-accent rounded-xl" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-brand-accent/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <UserMdIcon className="w-8 h-8 text-brand-red" />
                </div>
                <p className="text-gray-500 text-lg font-semibold mb-2">No doctors found</p>
                <p className="text-gray-400 text-sm">Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((doc) => (
                  <DoctorCard key={doc.id} doctor={doc} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
