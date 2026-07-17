import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { MapPin, Phone, Mail, FileDown, Globe, Check, CheckCheck, MessageSquare, Mic, CalendarDays } from "lucide-react";
import AppointmentModal from "./AppointmentModal";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

function formatTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function ReceptionistCard({ phone, email }) {
  return (
    <div className="mx-auto max-w-sm bg-amber-50/60 border-2 border-amber-200/50 rounded-2xl p-5 shadow-soft">
      <div className="flex items-start gap-2.5 mb-3.5">
        <div className="w-8 h-8 rounded-xl bg-amber-100/70 flex items-center justify-center flex-shrink-0 text-amber-700">
          <Phone className="w-4 h-4" />
        </div>
        <div>
          <p className="font-bold text-amber-900 text-sm">All doctors are currently offline.</p>
          <p className="text-amber-700/80 text-xs mt-0.5 leading-normal">Please contact our receptionist directly to schedule or get support.</p>
        </div>
      </div>
      <div className="space-y-2">
        <a
          href={`tel:${phone}`}
          className="flex items-center gap-2 bg-brand-red text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-brand-secondary transition-all w-full justify-center shadow-soft min-h-[40px]"
        >
          <Phone className="w-3.5 h-3.5" />
          Call Now: {phone}
        </a>
        <a
          href={`mailto:${email}`}
          className="flex items-center gap-2 border-2 border-amber-200 text-amber-800 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-amber-100/50 transition-all w-full justify-center min-h-[40px]"
        >
          <Mail className="w-3.5 h-3.5" />
          {email}
        </a>
      </div>
    </div>
  );
}


function AppointmentCard({ message }) {
  const [apptOpen, setApptOpen] = useState(false);
  const doctorId = message.originalText.split("|")[1] || "";
  return (
    <div className="flex justify-center my-4 w-full">
      <div className="mx-auto max-w-sm bg-green-50/60 border-2 border-green-200/50 rounded-3xl p-5 shadow-soft text-center w-full">
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-xl bg-green-100/70 flex items-center justify-center text-green-700">
            <CalendarDays className="w-4 h-4" />
          </div>
          <p className="font-bold text-green-900 text-sm">Book an Appointment</p>
        </div>
        <p className="text-gray-600 text-xs mb-4 leading-normal">
          Schedule a visit with your cardiologist at a time that suits you.
        </p>
        <button
          onClick={() => setApptOpen(true)}
          className="inline-flex items-center gap-2 bg-brand-red text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-brand-secondary transition-all w-full justify-center min-h-[40px] shadow-soft"
        >
          <CalendarDays className="w-3.5 h-3.5" />
          Book Appointment
        </button>
        <AppointmentModal
          isOpen={apptOpen}
          onClose={() => setApptOpen(false)}
          doctorId={doctorId}
          chatId={message.chatId}
        />
      </div>
    </div>
  );
}

function MessageBubble({ message }) {
  const { user } = useAuth();
  const [showOriginal, setShowOriginal] = useState(false);
  const isOwn = message.senderId === user?.id;
  const isSystem = message.role === "system";

  // Appointment booking card special case
  if (isSystem && message.originalText?.startsWith("__BOOK_APPOINTMENT__")) {
    return <AppointmentCard message={message} />;
  }

  // Clinic location card special case
  if (isSystem && message.originalText?.startsWith("__CLINIC_LOCATION__")) {
    const handleCopyAddress = () => {
      const addressText = `Cardiocare Heart Clinic\nShankar Kunj, Rashtrasevika Laxmibai Kelkar Marg\nSion East, Sion\nMumbai, Maharashtra 400022`;
      navigator.clipboard.writeText(addressText);
    };

    return (
      <div className="flex justify-center my-4 w-full">
        <div className="mx-auto max-w-sm bg-blue-50/60 border-2 border-blue-200/50 rounded-3xl p-5 shadow-soft text-center w-full">
          <div className="flex items-center justify-center gap-2.5 mb-3 text-brand-red">
            <div className="w-8 h-8 rounded-xl bg-blue-100/70 flex items-center justify-center text-blue-700">
              <MapPin className="w-4 h-4" />
            </div>
            <p className="font-bold text-blue-900 text-sm">CardioCare Heart Clinic</p>
          </div>
          <div className="text-left bg-white/80 rounded-2xl p-3.5 border border-blue-100 text-xs text-gray-700 mb-4 font-mono select-all leading-relaxed shadow-inner">
            <p className="font-bold mb-1 text-gray-900">Address:</p>
            <p>Cardiocare Heart Clinic</p>
            <p>Shankar Kunj, Rashtrasevika Laxmibai Kelkar Marg</p>
            <p>Sion East, Sion</p>
            <p>Mumbai, Maharashtra 400022</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCopyAddress}
              className="flex-1 bg-white border border-slate-200 hover:border-slate-300 text-gray-700 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer"
            >
              Copy Address
            </button>
            <a
              href="https://www.google.com/maps/dir//Second+Opinion+Heart+Clinic,+Shankar+Kunj,+Rashtrasevika+Laxmibai+Kelkar+Marg,+Sion+East,+Sion,+Mumbai,+Maharashtra+400022/@19.0358486,72.8579912,17z/data=!4m17!1m7!3m6!1s0x3be7cf2d1fc83777:0xc739b92e06b4ee50!2sSecond+Opinion+Heart+Clinic!8m2!3d19.0358486!4d72.8605661!16s%2Fg%2F11hczhrqp1!4m8!1m0!1m5!1m1!1s0x3be7cf2d1fc83777:0xc739b92e06b4ee50!2m2!1d72.8605692!2d19.0358482!3e3?hl=en-in&entry=ttu"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[2] inline-flex items-center gap-2 bg-brand-red text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-brand-secondary transition-all justify-center min-h-[40px] shadow-soft"
            >
              <MapPin className="w-3.5 h-3.5" />
              View on Google Maps
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Receptionist card special case
  if (isSystem && message.originalText?.startsWith("__RECEPTIONIST_CARD__")) {
    const parts = message.originalText.split("|");
    return (
      <div className="flex justify-center my-4 w-full">
        <ReceptionistCard phone={parts[1]} email={parts[2]} />
      </div>
    );
  }

  // System message
  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <span className="bg-brand-accent/50 border border-brand-accent text-gray-700 text-[10px] uppercase font-bold tracking-wider px-4 py-1.5 rounded-full shadow-sm">
          {message.originalText}
        </span>
      </div>
    );
  }

  const hasTranslation = message.translatedText && message.translatedText !== message.originalText;
  const displayText = (!isOwn && hasTranslation && !showOriginal)
    ? message.translatedText
    : message.originalText;

  return (
    <div className={`flex items-end gap-2.5 mb-3.5 ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white shadow-soft ${
        isOwn ? "bg-brand-red" : "bg-gradient-to-br from-brand-redDark to-brand-red"
      }`}>
        {isOwn ? "You" : "Dr"}
      </div>

      {/* Bubble container */}
      <div className={`max-w-[70%] ${isOwn ? "items-end" : "items-start"} flex flex-col gap-1.5`}>
        {/* File attachment */}
        {message.fileUrl && (
          <div className={`rounded-2xl overflow-hidden border shadow-sm bg-white ${isOwn ? "border-brand-red/20" : "border-brand-accent/60"}`}>
            {message.fileType?.startsWith("image/") ? (
              <img
                src={`${API_BASE}${message.fileUrl}`}
                alt="attachment"
                className="max-w-xs max-h-48 object-cover hover:scale-[1.02] transition-transform duration-350 cursor-pointer"
                loading="lazy"
              />
            ) : message.fileType?.startsWith("audio/") ? (
              <div className="p-4.5 min-w-[220px] sm:min-w-[280px] bg-brand-accent/20 border-b border-brand-accent/20">
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-red mb-2 flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5" />
                  Voice Message
                </p>
                <audio
                  src={`${API_BASE}${message.fileUrl}`}
                  controls
                  className="w-full"
                  style={{ height: "36px" }}
                />
              </div>
            ) : (
              <a
                href={`${API_BASE}${message.fileUrl}`}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                  isOwn ? "bg-brand-red text-white hover:bg-brand-secondary" : "bg-brand-bg/15 text-gray-800 hover:bg-brand-bg/30"
                }`}
              >
                <FileDown className="w-4 h-4" />
                Download File
              </a>
            )}
          </div>
        )}

        {/* Text bubble */}
        {displayText && (
          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm font-medium ${
            isOwn
              ? "bg-brand-red text-white rounded-tr-sm"
              : "bg-white text-gray-800 border border-brand-accent/50 rounded-tl-sm"
          }`}>
            {displayText}
          </div>
        )}

        {/* Meta */}
        <div className={`flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider ${isOwn ? "flex-row-reverse" : ""}`}>
          <span>{formatTime(message.timestamp)}</span>
          {isOwn && (
            <span className={message.read ? "text-blue-500" : "text-gray-400"}>
              {message.read ? <CheckCheck className="w-3.5 h-3.5 inline" /> : <Check className="w-3.5 h-3.5 inline" />}
            </span>
          )}
          {hasTranslation && !isOwn && (
            <button
              onClick={() => setShowOriginal(!showOriginal)}
              className="text-brand-secondary hover:text-brand-red flex items-center gap-1 ml-1 transition-colors font-bold uppercase cursor-pointer"
              title={showOriginal ? "Show translation" : "Show original message"}
            >
              <span>•</span>
              <Globe className="w-3 h-3 inline" />
              {showOriginal ? "Show Translation" : "Show Original"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export default React.memo(MessageBubble);
