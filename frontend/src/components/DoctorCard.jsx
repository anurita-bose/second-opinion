import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../api/axiosClient";

// Star rating display
function StarRating({ rating = 4.5 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.floor(rating) ? "text-amber-400" : "text-slate-200"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs text-gray-500 ml-1 font-medium">{rating}</span>
    </div>
  );
}

export default function DoctorCard({ doctor }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [error, setError] = React.useState(null);

  const handleBookNow = async () => {
    if (loading) return;
    if (!user) {
      navigate("/patient/login");
      return;
    }
    if (user.role === "doctor") {
      navigate("/dashboard");
      return;
    }
    try {
      setError(null);
      const res = await api.post("/chat/start", { doctorId: doctor.id });
      navigate(`/chat/${res.data.chatId}`);
    } catch {
      setError("Could not start consultation. Please try again.");
    }
  };

  const initials = doctor.fullName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const experience = doctor.yearsOfExperience || 15;
  const subSpecialties = doctor.subSpecialties || ["Interventional Cardiology", "Complex Angioplasty"];

  return (
    <div className="card-dark p-6 flex flex-col group hover:-translate-y-1 transition-all duration-300 animate-fade-in-up">
      {/* Header: Photo + Basic Info */}
      <div className="flex items-start gap-4 mb-4">
        <div className="relative flex-shrink-0">
          {doctor.profilePhotoUrl ? (
            <img
              src={doctor.profilePhotoUrl}
              alt={doctor.fullName}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-accent shadow-md"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center border-2 border-brand-accent shadow-md">
              <span className="text-white text-xl font-bold font-display">{initials}</span>
            </div>
          )}
          {/* Availability dot */}
          <span
            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
              doctor.availabilityStatus ? "bg-green-400" : "bg-slate-300"
            }`}
            title={doctor.availabilityStatus ? "Available" : "Unavailable"}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-base leading-tight truncate">
            Dr. {doctor.fullName}
          </h3>
          <p className="text-brand-accent text-xs font-semibold mt-0.5 truncate">
            {doctor.specialization || "Senior Cardiologist"}
          </p>
          <p className="text-white/80 text-xs mt-0.5 truncate">
            {doctor.hospitalAffiliation || "KEM Hospital, Mumbai"}
          </p>
        </div>
      </div>

      {/* Sub-specialty tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {subSpecialties.slice(0, 2).map((tag) => (
          <span key={tag} className="bg-white/10 text-brand-accent border border-white/15 px-2 py-0.5 rounded-full text-[10px] font-medium">{tag}</span>
        ))}
      </div>

      {/* Stats row */}
      <div className="mb-4 bg-white/10 rounded-xl p-3 text-center">
        <p className="text-sm font-bold text-white">{experience}+ Years Experience</p>
      </div>

      {/* Languages */}
      {doctor.languagesSpoken?.length > 0 && (
        <div className="flex items-center gap-1.5 mb-4 flex-wrap">
          <svg className="w-3.5 h-3.5 text-white/60 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
          </svg>
          {doctor.languagesSpoken.slice(0, 3).map((lang) => (
            <span key={lang} className="text-xs text-white bg-white/15 px-2 py-0.5 rounded-full border border-white/20">
              {lang}
            </span>
          ))}
        </div>
      )}

      {/* CTAs */}
      <div className="mt-auto flex flex-col gap-2">
        <button
          onClick={handleBookNow}
          disabled={!doctor.availabilityStatus || loading}
          className="w-full bg-white text-brand-red font-bold py-2.5 px-4 rounded-xl text-sm min-h-[44px] hover:bg-brand-accent active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Book Appointment
        </button>
        {error && (
          <p className="text-xs text-white font-medium text-center mt-1 animate-fade-in">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
