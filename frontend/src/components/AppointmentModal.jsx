import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, ChevronLeft, ChevronRight, Check, Loader } from "lucide-react";
import api from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";

const getSlotsForDate = (dateStr) => {
  if (!dateStr) return [];
  const [year, month, day] = dateStr.split("-").map(Number);
  const dayOfWeek = new Date(year, month - 1, day).getDay(); // Sunday = 0, Monday = 1, ..., Saturday = 6

  if (dayOfWeek === 0) {
    return [];
  }
  if (dayOfWeek === 6) {
    // Saturday: 2:00 PM – 3:00 PM
    return [
      "02:00 PM",
      "02:15 PM",
      "02:30 PM",
      "02:45 PM",
      "03:00 PM"
    ];
  }
  // Monday to Friday: 4:00 PM – 8:30 PM
  const slots = [];
  for (let hour = 16; hour <= 20; hour++) {
    for (let minute of [0, 15, 30, 45]) {
      if (hour === 20 && minute > 30) {
        continue;
      }
      const hr_12 = hour > 12 ? hour - 12 : hour;
      const ampm = hour >= 12 ? "PM" : "AM";
      const slotStr = `${String(hr_12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${ampm}`;
      slots.push(slotStr);
    }
  }
  return slots;
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseTimeStr(timeStr) {
  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);
  if (modifier === "PM" && hours < 12) {
    hours += 12;
  }
  if (modifier === "AM" && hours === 12) {
    hours = 0;
  }
  return { hours, minutes };
}

function isSlotPassed(dateStr, slotStr) {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  if (dateStr < todayStr) return true;
  if (dateStr > todayStr) return false;

  const currentHours = today.getHours();
  const currentMinutes = today.getMinutes();

  const { hours: slotHours, minutes: slotMinutes } = parseTimeStr(slotStr);

  if (slotHours < currentHours) return true;
  if (slotHours === currentHours && slotMinutes <= currentMinutes) return true;

  return false;
}

function MiniCalendar({ selectedDate, onSelectDate }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [viewDate, setViewDate] = useState(() => {
    const d = selectedDate ? new Date(selectedDate) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const numDays = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const toDateStr = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return (
    <div className="w-full">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="p-1.5 rounded-xl border border-brand-accent/60 hover:bg-brand-surface transition-all active:scale-95 text-gray-600"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="font-bold text-gray-900 text-sm">
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          onClick={nextMonth}
          className="p-1.5 rounded-xl border border-brand-accent/60 hover:bg-brand-surface transition-all active:scale-95 text-gray-600"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">
        {DAY_NAMES.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {Array.from({ length: numDays }, (_, i) => i + 1).map((day) => {
          const dateStr = toDateStr(day);
          const date = new Date(year, month, day);
          const isPast = date < today;
          const isSelected = dateStr === selectedDate;
          const isToday = date.getTime() === today.getTime();

          return (
            <button
              key={day}
              disabled={isPast}
              onClick={() => onSelectDate(dateStr)}
              className={`aspect-square rounded-xl text-xs font-bold transition-all flex items-center justify-center min-h-[34px]
                ${isPast ? "text-gray-300 cursor-not-allowed" : ""}
                ${isSelected
                  ? "bg-brand-red text-white shadow-soft"
                  : isToday && !isPast
                  ? "border-2 border-brand-red text-brand-red hover:bg-red-50"
                  : !isPast
                  ? "hover:bg-brand-surface text-gray-700 border border-transparent hover:border-brand-accent/40"
                  : ""
                }
              `}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AppointmentModal({ isOpen, onClose, doctorId, chatId, doctorName }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(1); // 1 = date, 2 = time, 3 = reason, 4 = done
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedTime("");
      setReason("");
      setError("");

      const today = new Date();
      let checkDate = new Date();
      let hasSlots = false;
      let dateStr = "";

      for (let i = 0; i < 7; i++) {
        const year = checkDate.getFullYear();
        const month = String(checkDate.getMonth() + 1).padStart(2, "0");
        const day = String(checkDate.getDate()).padStart(2, "0");
        const tempStr = `${year}-${month}-${day}`;

        const tempSlots = getSlotsForDate(tempStr);
        const availableSlots = tempSlots.filter(slot => !isSlotPassed(tempStr, slot));
        if (availableSlots.length > 0) {
          dateStr = tempStr;
          hasSlots = true;
          break;
        }
        checkDate.setDate(checkDate.getDate() + 1);
      }

      if (hasSlots) {
        setSelectedDate(dateStr);
      } else {
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        setSelectedDate(`${year}-${month}-${day}`);
      }
    }
  }, [isOpen]);

  const handleBook = useCallback(async () => {
    if (!selectedDate || !selectedTime) return;
    setLoading(true);
    setError("");
    try {
      await api.post("/appointments/book", {
        doctorId,
        date: selectedDate,
        timeSlot: selectedTime,
        reason: reason.trim(),
        chatId: chatId || null,
      });
      setStep(4);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
        "Failed to book appointment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedTime, reason, doctorId, chatId]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="appt-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            key="appt-modal-panel"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-brand-accent/40"
          >
            {/* Header */}
            <div className="bg-maroon-gradient px-6 py-5 text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-0.5">
                  Schedule Appointment
                </p>
                <h2 className="text-lg font-extrabold font-display leading-tight">
                  {doctorName ? `Dr. ${doctorName}` : "Book Appointment"}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step indicator */}
            {step < 4 && (
              <div className="flex items-center gap-2 px-6 pt-5 pb-1">
                {[1, 2, 3].map((s) => (
                  <React.Fragment key={s}>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                        ${step >= s ? "bg-brand-red text-white" : "bg-brand-bg/40 text-gray-400 border border-brand-accent/50"}`}
                    >
                      {step > s ? <Check className="w-3.5 h-3.5" /> : s}
                    </div>
                    {s < 3 && (
                      <div className={`flex-1 h-0.5 rounded-full transition-all ${step > s ? "bg-brand-red" : "bg-brand-accent/30"}`} />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            <div className="px-6 py-5">
              <AnimatePresence mode="wait">
                {/* Step 1 — Pick Date */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-4 h-4 text-brand-red" />
                      <p className="font-bold text-gray-800 text-sm">Select a Date</p>
                    </div>
                    <MiniCalendar
                      selectedDate={selectedDate}
                      onSelectDate={(d) => { setSelectedDate(d); setSelectedTime(""); }}
                    />
                    <button
                      disabled={!selectedDate || new Date(selectedDate + "T00:00:00").getDay() === 0}
                      onClick={() => setStep(2)}
                      className="mt-5 w-full btn-primary py-3 rounded-2xl text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Continue
                    </button>
                    {selectedDate && new Date(selectedDate + "T00:00:00").getDay() === 0 && (
                      <p className="mt-3 text-xs text-red-600 font-bold text-center">
                        {t.appointmentsNotAvailableOnSundays || "Appointments are not available on Sundays."}
                      </p>
                    )}
                  </motion.div>
                )}
 
                {/* Step 2 — Pick Time */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-brand-red" />
                      <p className="font-bold text-gray-800 text-sm">Select a Time Slot</p>
                    </div>
                    <p className="text-xs text-gray-400 mb-4 ml-6">
                      {selectedDate}
                    </p>
                    {selectedDate && new Date(selectedDate + "T00:00:00").getDay() === 0 ? (
                      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs font-semibold text-center">
                        {t.appointmentsNotAvailableOnSundays || "Appointments are not available on Sundays."}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                        {getSlotsForDate(selectedDate).map((slot) => {
                          const passed = isSlotPassed(selectedDate, slot);
                          return (
                            <button
                              key={slot}
                              disabled={passed}
                              onClick={() => setSelectedTime(slot)}
                              className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all
                                ${passed
                                  ? "opacity-30 cursor-not-allowed bg-gray-100 text-gray-400 border-transparent"
                                  : selectedTime === slot
                                  ? "bg-brand-red text-white border-brand-red shadow-soft"
                                  : "bg-brand-bg/20 text-gray-700 border-brand-accent/50 hover:bg-brand-surface hover:border-brand-accent"
                                }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() => setStep(1)}
                        className="flex-1 border-2 border-brand-accent/60 text-gray-700 hover:bg-brand-surface py-3 rounded-2xl text-sm font-bold transition-all"
                      >
                        Back
                      </button>
                      <button
                        disabled={!selectedTime}
                        onClick={() => setStep(3)}
                        className="flex-1 btn-primary py-3 rounded-2xl text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Continue
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3 — Reason + Confirm */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="font-bold text-gray-800 text-sm mb-1">Confirm Appointment</p>
                    <div className="bg-brand-bg/20 border border-brand-accent/40 rounded-2xl p-4 mb-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-semibold">Date</span>
                        <span className="font-bold text-gray-900">{selectedDate}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-semibold">Time</span>
                        <span className="font-bold text-gray-900">{selectedTime}</span>
                      </div>
                      {doctorName && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 font-semibold">Doctor</span>
                          <span className="font-bold text-gray-900">Dr. {doctorName}</span>
                        </div>
                      )}
                    </div>

                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                      Reason / Note (optional)
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Briefly describe your concern or symptoms..."
                      rows={3}
                      className="w-full resize-none border-2 border-brand-accent/60 rounded-2xl p-3 text-sm text-gray-800
                        focus:outline-none focus:border-brand-red focus:ring-4 focus:ring-brand-red/5
                        bg-white placeholder:text-gray-400 transition-all"
                    />

                    {error && (
                      <p className="mt-2 text-xs text-red-600 font-semibold">{error}</p>
                    )}

                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() => setStep(2)}
                        className="flex-1 border-2 border-brand-accent/60 text-gray-700 hover:bg-brand-surface py-3 rounded-2xl text-sm font-bold transition-all"
                      >
                        Back
                      </button>
                      <button
                        onClick={handleBook}
                        disabled={loading}
                        className="flex-1 btn-primary py-3 rounded-2xl text-sm font-bold disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <><Loader className="w-4 h-4 animate-spin" /> Booking...</>
                        ) : (
                          "Confirm Booking"
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Step 4 — Success */}
                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="text-center py-4"
                  >
                    <div className="w-16 h-16 bg-green-50 border-2 border-green-200 rounded-3xl flex items-center justify-center mx-auto mb-4">
                      <Check className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-lg font-extrabold font-display text-gray-900 mb-1">
                      Appointment Requested
                    </h3>
                    <p className="text-gray-500 text-sm mb-1">
                      {selectedDate} at {selectedTime}
                    </p>
                    <p className="text-gray-400 text-xs max-w-xs mx-auto mt-2">
                      Your appointment request has been sent. The doctor will confirm shortly.
                    </p>
                    <button
                      onClick={onClose}
                      className="mt-6 w-full btn-primary py-3 rounded-2xl text-sm font-bold"
                    >
                      Done
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
