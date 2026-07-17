import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../api/axiosClient";
import Navbar from "../components/Navbar";
import AppointmentModal from "../components/AppointmentModal";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clipboard, Phone, MessageSquare, FileText, Home, Bell, ChevronRight, RefreshCw, Check, AlertCircle, CalendarDays, Clock, X, Newspaper, Plus, Pencil, Trash2, Star, Eye, EyeOff, Upload, Search, Filter, BookOpen } from "lucide-react";

// ── Doctor Calendar Component ──────────────────────────────────────────────────
function DoctorCalendar({ t }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [recurringSchedule, setRecurringSchedule] = useState(() => {
    const saved = localStorage.getItem("doctor_recurring_schedule");
    return saved ? JSON.parse(saved) : {
      Monday: { active: true, start: "09:00", end: "17:00" },
      Tuesday: { active: true, start: "09:00", end: "17:00" },
      Wednesday: { active: true, start: "09:00", end: "17:00" },
      Thursday: { active: true, start: "09:00", end: "17:00" },
      Friday: { active: true, start: "09:00", end: "17:00" },
      Saturday: { active: false, start: "10:00", end: "14:00" },
      Sunday: { active: false, start: "10:00", end: "14:00" },
    };
  });

  const [slotOverrides, setSlotOverrides] = useState(() => {
    const saved = localStorage.getItem("doctor_slot_overrides");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedDayInfo, setSelectedDayInfo] = useState(null);

  const saveRecurring = (updated) => {
    setRecurringSchedule(updated);
    localStorage.setItem("doctor_recurring_schedule", JSON.stringify(updated));
  };

  const saveOverrides = (updated) => {
    setSlotOverrides(updated);
    localStorage.setItem("doctor_slot_overrides", JSON.stringify(updated));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthNames = [
    t.january || "January", t.february || "February", t.march || "March", t.april || "April",
    t.may || "May", t.june || "June", t.july || "July", t.august || "August",
    t.september || "September", t.october || "October", t.november || "November", t.december || "December"
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const numDays = new Date(year, month + 1, 0).getDate();

  const daysArray = Array.from({ length: numDays }, (_, i) => i + 1);
  const paddingArray = Array.from({ length: firstDayIndex }, (_, i) => null);

  const handleDayClick = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setSelectedDayInfo(dateStr);
  };

  const setStatusForSelectedDate = (status) => {
    if (!selectedDayInfo) return;
    const updated = { ...slotOverrides, [selectedDayInfo]: status };
    saveOverrides(updated);
  };

  const toggleDayActive = (dayName) => {
    const updated = {
      ...recurringSchedule,
      [dayName]: { ...recurringSchedule[dayName], active: !recurringSchedule[dayName].active }
    };
    saveRecurring(updated);
  };

  const handleTimeChange = (dayName, field, val) => {
    const updated = {
      ...recurringSchedule,
      [dayName]: { ...recurringSchedule[dayName], [field]: val }
    };
    saveRecurring(updated);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Calendar Grid card */}
        <div className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-6 md:col-span-2 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 text-lg font-display">
              {monthNames[month]} {year}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                className="p-2 rounded-xl border border-brand-accent/80 hover:bg-brand-surface transition-all active:scale-95"
              >
                &larr;
              </button>
              <button
                onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                className="p-2 rounded-xl border border-brand-accent/80 hover:bg-brand-surface transition-all active:scale-95"
              >
                &rarr;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] uppercase tracking-wider text-gray-400 mb-3 border-b border-brand-accent/40 pb-2">
            <div>{t.sun || "Sun"}</div>
            <div>{t.mon || "Mon"}</div>
            <div>{t.tue || "Tue"}</div>
            <div>{t.wed || "Wed"}</div>
            <div>{t.thu || "Thu"}</div>
            <div>{t.fri || "Fri"}</div>
            <div>{t.sat || "Sat"}</div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {paddingArray.map((_, i) => <div key={`pad-${i}`} className="aspect-square" />)}
            {daysArray.map((day) => {
              const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const dayOfWeek = new Date(year, month, day).toLocaleDateString("en-US", { weekday: "long" });
              const isRecurringActive = recurringSchedule[dayOfWeek]?.active;
              const override = slotOverrides[dateStr];
              
              let status = override || (isRecurringActive ? "Available" : "Unavailable");
              
              let bgClass = "bg-brand-bg/25 text-gray-800 border border-brand-accent/40";
              let statusDot = null;

              if (status === "Available") {
                bgClass = "bg-green-50/60 text-green-800 border border-green-200/50 hover:bg-green-50";
                statusDot = <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1" />;
              } else if (status === "Busy") {
                bgClass = "bg-amber-50/60 text-amber-800 border border-amber-200/50 hover:bg-amber-50";
                statusDot = <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1" />;
              } else if (status === "On Leave") {
                bgClass = "bg-red-50/60 text-red-800 border border-red-200/50 hover:bg-red-50";
                statusDot = <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1" />;
              }

              return (
                <motion.button
                  key={day}
                  onClick={() => handleDayClick(day)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`aspect-square p-1.5 rounded-2xl flex flex-col items-center justify-between text-sm font-bold transition-colors ${bgClass} min-h-[44px]`}
                >
                  <span>{day}</span>
                  {statusDot}
                </motion.button>
              );
            })}
          </div>

          <div className="flex gap-6 mt-6 text-xs font-bold justify-center border-t border-brand-accent/40 pt-4">
            <span className="flex items-center gap-2 text-gray-600"><span className="w-3.5 h-3.5 rounded-lg bg-green-50 border border-green-200" />{t.available || "Available"}</span>
            <span className="flex items-center gap-2 text-gray-600"><span className="w-3.5 h-3.5 rounded-lg bg-amber-50 border border-amber-200" />{t.busy || "Busy"}</span>
            <span className="flex items-center gap-2 text-gray-600"><span className="w-3.5 h-3.5 rounded-lg bg-red-50 border border-red-200" />{t.onLeave || "On Leave"}</span>
          </div>
        </div>

        {/* Selected date config card */}
        <div className="space-y-6">
          <div className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-6 shadow-card">
            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">{t.daySettings || "Day Status Settings"}</h4>
            <AnimatePresence mode="wait">
              {selectedDayInfo ? (
                <motion.div 
                  key="active-day-settings"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-gray-600 font-semibold">
                    {t.selectedDate || "Selected Date"}: <strong className="text-brand-red font-display">{selectedDayInfo}</strong>
                  </p>
                  <div className="flex flex-col gap-2">
                    {["Available", "Busy", "On Leave"].map((status) => {
                      const isCurrent = (slotOverrides[selectedDayInfo] || "Available") === status;
                      return (
                        <motion.button
                          key={status}
                          onClick={() => setStatusForSelectedDate(status)}
                          whileTap={{ scale: 0.98 }}
                          className={`w-full text-left px-4 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                            isCurrent
                              ? "bg-brand-red text-white border-brand-red shadow-soft"
                              : "bg-brand-bg/15 text-gray-700 border-brand-accent/60 hover:bg-white hover:shadow-soft"
                          }`}
                        >
                          {status === "Available" && (t.setAvailable || "Set as Available")}
                          {status === "Busy" && (t.setBusy || "Set as Busy")}
                          {status === "On Leave" && (t.setOnLeave || "Set as On Leave")}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <p className="text-sm text-gray-400 italic">
                  {t.selectDayToConfigure || "Select a day in the calendar to override its availability status."}
                </p>
              )}
            </AnimatePresence>
          </div>

          {/* Weekly recurring hours card */}
          <div className="bg-white/80 backdrop-blur-lg border border-brand-accent/60 rounded-3xl p-6 shadow-card">
            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">{t.weeklyRecurringAvailability || "Weekly Schedule"}</h4>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {Object.keys(recurringSchedule).map((day) => {
                const info = recurringSchedule[day];
                return (
                  <div key={day} className="flex items-center justify-between text-xs border-b border-brand-accent/30 pb-3 last:border-0 last:pb-0">
                    <label className="flex items-center gap-2 font-bold text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={info.active}
                        onChange={() => toggleDayActive(day)}
                        className="rounded border-brand-accent text-brand-red focus:ring-brand-red w-3.5 h-3.5"
                      />
                      <span className="w-16">{t[day] || day}</span>
                    </label>
                    {info.active ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="time"
                          value={info.start}
                          onChange={(e) => handleTimeChange(day, "start", e.target.value)}
                          className="border-2 border-brand-accent/60 rounded-xl p-1 px-2 text-gray-700 bg-white/80 focus:outline-none focus:border-brand-red text-xs"
                        />
                        <span className="text-gray-400 font-bold">-</span>
                        <input
                          type="time"
                          value={info.end}
                          onChange={(e) => handleTimeChange(day, "end", e.target.value)}
                          className="border-2 border-brand-accent/60 rounded-xl p-1 px-2 text-gray-700 bg-white/80 focus:outline-none focus:border-brand-red text-xs"
                        />
                      </div>
                    ) : (
                      <span className="text-gray-400 italic font-medium">{t.unavailableShort || "Off duty"}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </motion.div>
  );
}

// ── Highlights CMS Component ──────────────────────────────────────────────────
const HL_CATEGORIES = ["Heart Failure", "Coronary Artery Disease", "Heart Valve", "Arrhythmia", "Congenital", "Hypertension", "Other"];
const EMPTY_FORM = { title: "", summary: "", content: "", featuredImage: "", additionalImages: [], category: "Heart Failure", status: "draft", isFeatured: false };

function HighlightsCMS({
  highlights, loading, search, setSearch, categoryFilter, setCategoryFilter,
  statusFilter, setStatusFilter, sort, setSort, form, setForm,
  saving, setSaving, deleting, setDeleting, imageUploading, setImageUploading, reload
}) {
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

  const handleSave = async () => {
    if (!form?.title?.trim() || !form?.content?.trim()) return;
    setSaving(true);
    try {
      if (form.id) {
        await api.put(`/highlights/${form.id}`, form);
      } else {
        await api.post("/highlights", form);
      }
      setForm(null);
      reload();
    } catch (e) {
      console.error("Failed to save highlight:", e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this highlight case permanently?")) return;
    setDeleting((prev) => ({ ...prev, [id]: true }));
    try {
      await api.delete(`/highlights/${id}`);
      reload();
    } catch (e) {
      console.error("Failed to delete highlight:", e);
    } finally {
      setDeleting((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleToggleStatus = async (hl) => {
    const newStatus = hl.status === "published" ? "draft" : "published";
    try {
      await api.put(`/highlights/${hl.id}`, { status: newStatus });
      reload();
    } catch (e) {
      console.error("Failed to toggle status:", e);
    }
  };

  const handleToggleFeatured = async (hl) => {
    try {
      await api.put(`/highlights/${hl.id}`, { isFeatured: !hl.isFeatured });
      reload();
    } catch (e) {
      console.error("Failed to toggle featured:", e);
    }
  };

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/highlights/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (field === "featuredImage") {
        setForm((prev) => ({ ...prev, featuredImage: res.data.imageUrl }));
      } else {
        setForm((prev) => ({
          ...prev,
          additionalImages: [...(prev.additionalImages || []), res.data.imageUrl],
        }));
      }
    } catch (e) {
      console.error("Image upload failed:", e);
    } finally {
      setImageUploading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try { return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
    catch { return dateStr; }
  };

  if (form !== null) {
    return (
      <motion.div key="hl-form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setForm(null)} className="w-9 h-9 flex items-center justify-center rounded-2xl border border-brand-accent/60 bg-white text-gray-500 hover:text-gray-900 transition-all cursor-pointer">
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-xl font-extrabold text-gray-900 font-display">{form.id ? "Edit Highlight Case" : "New Highlight Case"}</h2>
          </div>
          <button onClick={handleSave} disabled={saving} className="bg-brand-red text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-soft hover:bg-brand-secondary transition-all flex items-center gap-2 min-h-[44px] cursor-pointer disabled:opacity-60">
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {saving ? "Saving…" : "Save Case"}
          </button>
        </div>

        <div className="bg-white border border-brand-accent/50 rounded-3xl p-6 shadow-card space-y-5">
          <div>
            <label className="label">Title *</label>
            <input className="input-field" value={form.title || ""} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g., Rare presentation of HOCM in a 45-year-old..." />
          </div>
          <div>
            <label className="label">Summary (shown as excerpt)</label>
            <textarea className="input-field" rows={2} value={form.summary || ""} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} placeholder="Brief 1–2 sentence patient-friendly summary…" />
          </div>
          <div>
            <label className="label">Full Article Content *</label>
            <textarea className="input-field font-sans text-sm" rows={10} value={form.content || ""} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} placeholder="Write the full case details here. Separate paragraphs with a blank line." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={form.category || "Heart Failure"} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                {HL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Publish Status</label>
              <select className="input-field" value={form.status || "draft"} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-amber-50/60 border border-amber-100 rounded-2xl px-4 py-3">
            <input type="checkbox" id="hl-featured" checked={!!form.isFeatured} onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))} className="w-4 h-4 accent-brand-red cursor-pointer" />
            <label htmlFor="hl-featured" className="text-sm font-bold text-amber-900 cursor-pointer flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" /> Mark as Featured (only one can be featured at a time)
            </label>
          </div>

          <div>
            <label className="label">Featured Image</label>
            <div className="flex items-center gap-4 flex-wrap">
              {form.featuredImage && (
                <div className="w-32 h-20 rounded-2xl overflow-hidden border border-slate-100 flex-shrink-0 shadow-sm">
                  <img src={form.featuredImage.startsWith("http") ? form.featuredImage : `${API_BASE}${form.featuredImage}`} alt="Featured" className="w-full h-full object-cover" />
                </div>
              )}
              <label className="flex items-center gap-2 text-xs font-bold text-brand-red border-2 border-brand-red/30 border-dashed px-4 py-3 rounded-2xl cursor-pointer hover:bg-brand-red/5 transition-all">
                <Upload className="w-4 h-4" /> {imageUploading ? "Uploading…" : "Upload Image"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, "featuredImage")} disabled={imageUploading} />
              </label>
              <div className="flex-1 min-w-0">
                <input className="input-field text-xs" value={form.featuredImage || ""} onChange={(e) => setForm((p) => ({ ...p, featuredImage: e.target.value }))} placeholder="Or paste an image URL…" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div key="hl-list" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-red/10 border border-brand-red/15 flex items-center justify-center text-brand-red shadow-sm">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 font-display">Weekly Highlight Cases</h2>
            <p className="text-xs text-gray-500 font-medium">{highlights.length} case{highlights.length !== 1 ? "s" : ""} total</p>
          </div>
        </div>
        <button onClick={() => setForm(EMPTY_FORM)} className="bg-brand-red text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-soft hover:bg-brand-secondary transition-all flex items-center gap-2 min-h-[44px] cursor-pointer">
          <Plus className="w-4 h-4" /> New Highlight Case
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 items-center bg-white border border-brand-accent/50 rounded-2xl p-3 shadow-soft">
        <div className="flex-1 min-w-[180px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-brand-accent/50 rounded-xl bg-brand-bg/50 focus:outline-none focus:border-brand-red transition-colors" placeholder="Search title or summary…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="border border-brand-accent/50 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 bg-white focus:outline-none focus:border-brand-red cursor-pointer" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {HL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="border border-brand-accent/50 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 bg-white focus:outline-none focus:border-brand-red cursor-pointer" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <select className="border border-brand-accent/50 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 bg-white focus:outline-none focus:border-brand-red cursor-pointer" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
        <button onClick={reload} className="flex items-center gap-1.5 text-xs font-bold text-gray-600 border border-brand-accent/50 bg-white px-3 py-2 rounded-xl hover:text-brand-red transition-colors cursor-pointer min-h-[36px]">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map((i) => (
            <div key={i} className="bg-white border border-brand-accent/50 rounded-3xl p-5 flex gap-4 items-center skeleton">
              <div className="w-20 h-14 rounded-2xl bg-brand-accent/30 flex-shrink-0" />
              <div className="flex-1 space-y-2.5"><div className="h-4 bg-brand-accent/35 rounded-lg w-1/3" /><div className="h-3 bg-brand-accent/30 rounded-lg w-2/3" /></div>
            </div>
          ))}
        </div>
      ) : highlights.length === 0 ? (
        <div className="bg-white/85 border border-brand-accent/60 rounded-3xl p-12 text-center shadow-card">
          <div className="w-16 h-16 bg-brand-red/5 text-brand-red border border-brand-red/10 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-soft">
            <BookOpen className="w-7 h-7" />
          </div>
          <p className="font-bold text-gray-900 text-lg mb-1">No highlight cases yet</p>
          <p className="text-gray-400 text-sm mb-6">Create your first weekly highlight case to share with patients.</p>
          <button onClick={() => setForm(EMPTY_FORM)} className="bg-brand-red text-white py-2.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider shadow-soft hover:bg-brand-secondary transition-all inline-flex items-center gap-1.5 min-h-[44px] cursor-pointer">
            <Plus className="w-4 h-4" /> Create First Case
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {highlights.map((hl) => (
            <div key={hl.id} className="bg-white border border-brand-accent/55 rounded-3xl p-5 flex items-center gap-4 shadow-card hover:shadow-card-hover transition-all">
              {/* Thumbnail */}
              <div className="w-20 h-14 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100 shadow-sm">
                {hl.featuredImage ? (
                  <img src={hl.featuredImage.startsWith("http") ? hl.featuredImage : `${API_BASE}${hl.featuredImage}`} alt={hl.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300"><BookOpen className="w-6 h-6" /></div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-red bg-brand-red/8 border border-brand-red/15 px-2 py-0.5 rounded-lg">{hl.category}</span>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border ${hl.status === "published" ? "text-green-700 bg-green-50 border-green-100" : "text-amber-700 bg-amber-50 border-amber-100"}`}>{hl.status}</span>
                  {hl.isFeatured && <span className="text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-lg flex items-center gap-1"><Star className="w-2.5 h-2.5" />Featured</span>}
                </div>
                <p className="font-bold text-gray-900 text-sm leading-snug truncate">{hl.title}</p>
                <p className="text-xs text-gray-400 font-medium mt-0.5">{hl.readingTime || 1} min read · Published {formatDate(hl.publishDate || hl.createdAt)}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button title={hl.isFeatured ? "Unfeature" : "Set as Featured"} onClick={() => handleToggleFeatured(hl)} className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${hl.isFeatured ? "bg-amber-50 border-amber-200 text-amber-500" : "bg-white border-slate-200 text-slate-400 hover:text-amber-400"}`}>
                  <Star className="w-4 h-4" fill={hl.isFeatured ? "currentColor" : "none"} />
                </button>
                <button title={hl.status === "published" ? "Unpublish" : "Publish"} onClick={() => handleToggleStatus(hl)} className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${hl.status === "published" ? "bg-green-50 border-green-200 text-green-600 hover:bg-green-100" : "bg-white border-slate-200 text-slate-400 hover:text-green-500"}`}>
                  {hl.status === "published" ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button title="Edit" onClick={() => setForm(hl)} className="w-8 h-8 rounded-xl flex items-center justify-center border border-slate-200 bg-white text-slate-400 hover:text-brand-red hover:border-brand-red/30 transition-all cursor-pointer">
                  <Pencil className="w-4 h-4" />
                </button>
                <button title="Delete" onClick={() => handleDelete(hl.id)} disabled={deleting[hl.id]} className="w-8 h-8 rounded-xl flex items-center justify-center border border-slate-200 bg-white text-slate-400 hover:text-red-500 hover:border-red-200 transition-all cursor-pointer disabled:opacity-60">
                  {deleting[hl.id] ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState(true);
  const [updatingAvail, setUpdatingAvail] = useState(false);
  const [activeView, setActiveView] = useState("consultations"); // consultations | calendar | appointments
  const [appointments, setAppointments] = useState([]);
  const [apptLoading, setApptLoading] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [primaryDoctorId, setPrimaryDoctorId] = useState("");
  const [primaryDoctorName, setPrimaryDoctorName] = useState("");
  const [updatingAppt, setUpdatingAppt] = useState({});

  // Highlights CMS state
  const [highlights, setHighlights] = useState([]);
  const [hlLoading, setHlLoading] = useState(false);
  const [hlSearch, setHlSearch] = useState("");
  const [hlCategoryFilter, setHlCategoryFilter] = useState("");
  const [hlStatusFilter, setHlStatusFilter] = useState("");
  const [hlSort, setHlSort] = useState("newest");
  const [hlForm, setHlForm] = useState(null); // null = closed, {} = new, {...existing} = editing
  const [hlSaving, setHlSaving] = useState(false);
  const [hlDeleting, setHlDeleting] = useState({});
  const [hlImageUploading, setHlImageUploading] = useState(false);

  const loadChats = React.useCallback(async () => {
    try {
      const res = await api.get("/chat/my-chats");
      setChats(res.data);
      if (user?.role === "doctor") {
        const docRes = await api.get(`/doctors/${user.id}`);
        setAvailability(docRes.data.availabilityStatus);
      }
      // Pre-fill primary doctor for quick booking (patient side)
      if (user?.role === "patient" && res.data?.length > 0) {
        const firstChat = res.data[0];
        setPrimaryDoctorId(firstChat.doctorId || "");
        setPrimaryDoctorName(firstChat.otherParty?.name || "");
      }
    } catch {
      setChats([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadAppointments = React.useCallback(async () => {
    setApptLoading(true);
    try {
      const res = await api.get("/appointments/my");
      setAppointments(res.data || []);
    } catch {
      setAppointments([]);
    } finally {
      setApptLoading(false);
    }
  }, []);

  const loadHighlights = React.useCallback(async () => {
    setHlLoading(true);
    try {
      const params = {};
      if (hlSearch) params.search = hlSearch;
      if (hlCategoryFilter) params.category = hlCategoryFilter;
      if (hlStatusFilter) params.status = hlStatusFilter;
      if (hlSort) params.sort = hlSort;
      const res = await api.get("/highlights", { params });
      setHighlights(res.data || []);
    } catch {
      setHighlights([]);
    } finally {
      setHlLoading(false);
    }
  }, [hlSearch, hlCategoryFilter, hlStatusFilter, hlSort]);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    loadChats();
    loadAppointments();
  }, [user, navigate, loadChats, loadAppointments]);

  useEffect(() => {
    if (user?.role === "doctor" && activeView === "highlights") {
      loadHighlights();
    }
  }, [user, activeView, loadHighlights]);

  const toggleAvailability = async () => {
    if (user?.role !== "doctor") return;
    setUpdatingAvail(true);
    try {
      const newVal = !availability;
      await api.put(`/doctors/${user.id}/availability`, { availabilityStatus: newVal });
      setAvailability(newVal);
    } catch {
      // Revert on next load
    } finally {
      setUpdatingAvail(false);
    }
  };

  const startNewConsultation = async () => {
    try {
      const res = await api.get("/doctors");
      if (res.data && res.data.length > 0) {
        const doctors = res.data;
        const drAjay = doctors.find(
          (d) => d.fullName?.toLowerCase().includes("ajay") ||
                 d.name?.toLowerCase().includes("ajay")
        ) || doctors[0];
        const chatRes = await api.post("/chat/start", { doctorId: drAjay.id });
        navigate(`/chat/${chatRes.data.chatId}`);
      }
    } catch {
      // Silently fail
    }
  };

  const updateApptStatus = async (apptId, status) => {
    if (updatingAppt[apptId]) return;
    setUpdatingAppt((prev) => ({ ...prev, [apptId]: true }));
    try {
      await api.put(`/appointments/${apptId}/status`, { status });
      await loadAppointments();
    } catch {
      // silently fail
    } finally {
      setUpdatingAppt((prev) => ({ ...prev, [apptId]: false }));
    }
  };

  if (!user) return null;

  const isDoctor = user.role === "doctor";

  // Quick stat cards
  const doctorStats = [
    { label: t.todayAppointments || "Today's Appointments", value: "0", icon: <Calendar className="w-5 h-5" />, color: "text-brand-red", bg: "bg-red-50/60 border border-red-100" },
    { label: t.pendingReports || "Pending Reports", value: "0", icon: <Clipboard className="w-5 h-5" />, color: "text-amber-600", bg: "bg-amber-50/60 border border-amber-100" },
    { label: t.activeChats || "Consultations", value: chats.length.toString(), icon: <MessageSquare className="w-5 h-5" />, color: "text-teal-600", bg: "bg-teal-50/60 border border-teal-100" },
    { label: t.audioSessions || "Audio Sessions", value: "0", icon: <Phone className="w-5 h-5" />, color: "text-violet-600", bg: "bg-violet-50/60 border border-violet-100" },
  ];

  const patientStats = [
    { label: t.upcomingAppointments || "Upcoming Appointments", value: appointments.filter(a => a.status !== "cancelled" && a.status !== "declined").length.toString(), icon: <Calendar className="w-5 h-5" />, color: "text-brand-red", bg: "bg-red-50/60 border border-red-100" },
    { label: t.pendingRequests || "Pending Requests", value: "0", icon: <Clipboard className="w-5 h-5" />, color: "text-amber-600", bg: "bg-amber-50/60 border border-amber-100" },
    { label: t.activeChats || "Consultations", value: chats.length.toString(), icon: <MessageSquare className="w-5 h-5" />, color: "text-teal-600", bg: "bg-teal-50/60 border border-teal-100" },
    { label: t.completedReports || "Completed Reports", value: "0", icon: <FileText className="w-5 h-5" />, color: "text-green-600", bg: "bg-green-50/60 border border-green-100" },
  ];

  const stats = isDoctor ? doctorStats : patientStats;

  return (
    <div className="min-h-screen bg-brand-bg font-sans selection:bg-brand-red/10 selection:text-brand-red pb-12">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Welcome Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl bg-maroon-gradient p-8 text-white mb-8 shadow-premium"
        >
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <div className="relative flex items-center justify-between flex-wrap gap-6">
            <div>
              <p className="text-brand-accent/70 text-xs uppercase font-bold tracking-widest mb-1.5">
                {isDoctor ? (t.doctorDashboard || "Doctor Dashboard") : (t.patientDashboard || "Patient Dashboard")}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight">
                {t.welcomeBackMsg || "Welcome back,"} {isDoctor ? "Dr. " : ""}{user.name}
              </h1>
              <p className="text-white/80 mt-2 text-sm font-medium">
                {isDoctor
                  ? `${t.youHave || "You have"} ${chats.length} ${t.activePatientChats || "active patient consultation"}${chats.length !== 1 ? "s" : ""}.`
                  : `${t.youHave || "You have"} ${chats.length} ${t.activeChats || "active consultation"}${chats.length !== 1 ? "s" : ""}.`}
              </p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {isDoctor && (
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur rounded-2xl px-4 py-2 border border-white/10">
                  <div className="flex items-center gap-2 text-xs uppercase font-bold tracking-wider">
                    <span className={`w-2 h-2 rounded-full ${availability ? "bg-green-400" : "bg-slate-400"}`} />
                    {availability ? (t.available || "Available") : (t.unavailable || "Unavailable")}
                  </div>
                  <button
                    onClick={toggleAvailability}
                    disabled={updatingAvail}
                    className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${availability ? "bg-green-400" : "bg-white/20"}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${availability ? "translate-x-5" : ""}`} />
                  </button>
                </div>
              )}
              <Link to="/" className="bg-white/15 hover:bg-white/25 backdrop-blur px-4.5 py-2.5 rounded-2xl text-xs uppercase font-bold tracking-wider transition-all flex items-center gap-2 min-h-[44px]">
                <Home className="w-4 h-4" />
                {t.backToHome || "Back to Home"}
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Tab Selection */}
        {isDoctor ? (
          <div className="flex gap-6 border-b border-brand-accent/50 mb-8 relative">
            {[
              { key: "consultations", label: t.consultations || "Consultations" },
              { key: "appointments", label: "Appointments" },
              { key: "calendar", label: t.calendarAndAvailability || "Calendar & Availability" },
              { key: "highlights", label: "Weekly Highlights" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveView(key)}
                className={`pb-3.5 font-bold text-xs uppercase tracking-wider transition-all relative ${
                  activeView === key ? "text-brand-red" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {label}
                {activeView === key && (
                  <motion.div
                    layoutId="active-dashboard-tab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red rounded-full"
                  />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex gap-6 border-b border-brand-accent/50 mb-8 relative">
            {[
              { key: "consultations", label: t.consultations || "Consultations" },
              { key: "appointments", label: "Appointments" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveView(key)}
                className={`pb-3.5 font-bold text-xs uppercase tracking-wider transition-all relative ${
                  activeView === key ? "text-brand-red" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {label}
                {activeView === key && (
                  <motion.div
                    layoutId="active-dashboard-tab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red rounded-full"
                  />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Render Tabbed Content */}
        <AnimatePresence mode="wait">
          {activeView === "calendar" && isDoctor ? (
            <DoctorCalendar t={t} key="calendar-view" />
          ) : activeView === "highlights" && isDoctor ? (
            <HighlightsCMS
              key="highlights-view"
              highlights={highlights}
              loading={hlLoading}
              search={hlSearch}
              setSearch={setHlSearch}
              categoryFilter={hlCategoryFilter}
              setCategoryFilter={setHlCategoryFilter}
              statusFilter={hlStatusFilter}
              setStatusFilter={setHlStatusFilter}
              sort={hlSort}
              setSort={setHlSort}
              form={hlForm}
              setForm={setHlForm}
              saving={hlSaving}
              setSaving={setHlSaving}
              deleting={hlDeleting}
              setDeleting={setHlDeleting}
              imageUploading={hlImageUploading}
              setImageUploading={setHlImageUploading}
              reload={loadHighlights}
            />
          ) : activeView === "appointments" ? (
            /* ── Appointments Tab ─────────────────────────────────── */
            <motion.div
              key="appointments-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 font-display">Appointments</h2>
                {!isDoctor && (
                  <motion.button
                    onClick={() => setShowBookModal(true)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="border-2 border-brand-red text-brand-red hover:bg-brand-red hover:text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition-all flex items-center gap-1.5 shadow-sm min-h-[36px]"
                  >
                    <CalendarDays className="w-4 h-4" />
                    Book Appointment
                  </motion.button>
                )}
              </div>

              {apptLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-white/80 border border-brand-accent/50 rounded-3xl p-5 flex gap-4 items-center skeleton">
                      <div className="w-12 h-12 rounded-2xl bg-brand-accent/30 flex-shrink-0" />
                      <div className="flex-1 space-y-2.5">
                        <div className="h-4 bg-brand-accent/35 rounded-lg w-1/3" />
                        <div className="h-3 bg-brand-accent/35 rounded-lg w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : appointments.length === 0 ? (
                <div className="bg-white/85 backdrop-blur border border-brand-accent/60 rounded-3xl p-12 text-center shadow-card">
                  <div className="w-16 h-16 bg-brand-red/5 text-brand-red border border-brand-red/10 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-soft">
                    <CalendarDays className="w-7 h-7" />
                  </div>
                  <p className="text-gray-900 font-bold text-lg mb-1">No appointments yet</p>
                  <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
                    {isDoctor
                      ? "Patient appointment requests will appear here."
                      : "Book an appointment with your cardiologist."}
                  </p>
                  {!isDoctor && (
                    <button
                      onClick={() => setShowBookModal(true)}
                      className="bg-brand-red text-white py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider shadow-soft hover:bg-brand-secondary transition-all inline-flex items-center gap-1.5 min-h-[44px]"
                    >
                      <CalendarDays className="w-4 h-4" />
                      Book Appointment
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {appointments.map((appt) => {
                    const statusColors = {
                      pending:   "bg-amber-50 text-amber-700 border-amber-200",
                      confirmed: "bg-green-50 text-green-700 border-green-200",
                      declined:  "bg-red-50 text-red-700 border-red-200",
                      cancelled: "bg-gray-50 text-gray-500 border-gray-200",
                    };
                    return (
                      <motion.div
                        key={appt.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/80 border border-brand-accent/55 rounded-3xl p-5 shadow-card"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                            <CalendarDays className="w-6 h-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-gray-900 text-sm">
                                {appt.otherParty?.name || "—"}
                              </p>
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusColors[appt.status] || statusColors.pending}`}>
                                {appt.status}
                              </span>
                            </div>
                            {appt.otherParty?.specialization && (
                              <p className="text-xs text-brand-red font-bold mt-0.5 uppercase tracking-wider">{appt.otherParty.specialization}</p>
                            )}
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 font-semibold">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {appt.date}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {appt.timeSlot}
                              </span>
                            </div>
                            {appt.reason && (
                              <p className="text-xs text-gray-400 mt-1 italic">{appt.reason}</p>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        {isDoctor && appt.status === "pending" && (
                          <div className="flex gap-2 mt-4 pt-3 border-t border-brand-accent/30">
                            <button
                              disabled={updatingAppt[appt.id]}
                              onClick={() => updateApptStatus(appt.id, "confirmed")}
                              className="flex-1 flex items-center justify-center gap-1.5 bg-green-600 text-white text-xs font-bold uppercase tracking-wider py-2.5 rounded-xl hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Confirm
                            </button>
                            <button
                              disabled={updatingAppt[appt.id]}
                              onClick={() => updateApptStatus(appt.id, "declined")}
                              className="flex-1 flex items-center justify-center gap-1.5 border-2 border-red-200 text-red-600 text-xs font-bold uppercase tracking-wider py-2.5 rounded-xl hover:bg-red-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <X className="w-3.5 h-3.5" />
                              Decline
                            </button>
                          </div>
                        )}
                        {!isDoctor && (appt.status === "pending" || appt.status === "confirmed") && (
                          <div className="mt-4 pt-3 border-t border-brand-accent/30">
                            <button
                              disabled={updatingAppt[appt.id]}
                              onClick={() => updateApptStatus(appt.id, "cancelled")}
                              className="w-full flex items-center justify-center gap-1.5 border-2 border-gray-200 text-gray-500 text-xs font-bold uppercase tracking-wider py-2.5 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <X className="w-3.5 h-3.5" />
                              Cancel Appointment
                            </button>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Booking Modal */}
              <AppointmentModal
                isOpen={showBookModal}
                onClose={() => { setShowBookModal(false); loadAppointments(); }}
                doctorId={primaryDoctorId}
                doctorName={primaryDoctorName}
              />
            </motion.div>
          ) : (
            <motion.div
              key="consultations-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((s, idx) => (
                  <motion.div 
                    key={s.label}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-brand-accent/50 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className={`w-10 h-10 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center mb-4`}>
                      {s.icon}
                    </div>
                    <p className={`text-3xl font-extrabold font-display tracking-tight ${s.color}`}>{s.value}</p>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">{s.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {!isDoctor ? (
                  <Link to="/second-opinion"
                    className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-brand-accent/50 flex items-center gap-4 hover:shadow-card-hover hover:-translate-y-0.5 group transition-all duration-350">
                    <div className="w-12 h-12 bg-red-50/60 rounded-2xl border border-red-100 flex items-center justify-center group-hover:bg-brand-red group-hover:text-white transition-all text-brand-red">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{t.requestSecondOpinion || "Request Second Opinion"}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{t.uploadReportsGetReview || "Upload reports, get expert review"}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 ml-auto group-hover:text-brand-red transition-all group-hover:translate-x-0.5" />
                  </Link>
                ) : (
                  <button
                    onClick={() => setActiveView("calendar")}
                    className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-brand-accent/50 flex items-center gap-4 hover:shadow-card-hover hover:-translate-y-0.5 group transition-all duration-350 text-left w-full">
                    <div className="w-12 h-12 bg-green-50/60 rounded-2xl border border-green-100 flex items-center justify-center group-hover:bg-brand-red group-hover:text-white transition-all text-green-600">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{t.calendarAndSlots || "Calendar & Slots"}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{t.configureAvailabilityDescription || "Configure weekly slots, leaves & overrides"}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 ml-auto group-hover:text-brand-red transition-all group-hover:translate-x-0.5" />
                  </button>
                )}

                {/* Book Appointment — patient only */}
                {!isDoctor && (
                  <button
                    onClick={() => { setActiveView("appointments"); setShowBookModal(true); }}
                    className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-brand-accent/50 flex items-center gap-4 hover:shadow-card-hover hover:-translate-y-0.5 group transition-all duration-350 text-left w-full"
                  >
                    <div className="w-12 h-12 bg-green-50/60 rounded-2xl border border-green-100 flex items-center justify-center group-hover:bg-brand-red group-hover:text-white transition-all text-green-600">
                      <CalendarDays className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">Book Appointment</p>
                      <p className="text-xs text-gray-500 mt-0.5">Schedule a visit with your cardiologist</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 ml-auto group-hover:text-brand-red transition-all group-hover:translate-x-0.5" />
                  </button>
                )}

                <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-brand-accent/50 flex items-center gap-4 hover:shadow-card-hover hover:-translate-y-0.5 group transition-all duration-350 cursor-pointer">
                  <div className="w-12 h-12 bg-violet-50/60 rounded-2xl border border-violet-100 flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-all text-violet-600">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{t.notifications || "Notifications"}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{t.noNewNotifications || "No new notifications"}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>


              {/* Consultations / Chats */}
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 font-display">
                    {isDoctor ? (t.patientConsultations || "Patient Consultations") : (t.myConsultations || "My Consultations")}
                  </h2>
                  {!isDoctor && (
                    <motion.button
                      onClick={startNewConsultation}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="border-2 border-brand-red text-brand-red hover:bg-brand-red hover:text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition-all flex items-center gap-1.5 shadow-sm min-h-[36px]"
                    >
                      {t.startNewConsultation || "+ New Consultation"}
                    </motion.button>
                  )}
                </div>

                {loading ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="bg-white/80 border border-brand-accent/50 rounded-3xl p-5 flex gap-4 items-center skeleton">
                        <div className="w-12 h-12 rounded-2xl bg-brand-accent/30 flex-shrink-0" />
                        <div className="flex-1 space-y-2.5">
                          <div className="h-4 bg-brand-accent/35 rounded-lg w-1/4" />
                          <div className="h-3 bg-brand-accent/35 rounded-lg w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : chats.length === 0 ? (
                  <div className="bg-white/85 backdrop-blur border border-brand-accent/60 rounded-3xl p-12 text-center shadow-card">
                    <div className="w-16 h-16 bg-brand-red/5 text-brand-red border border-brand-red/10 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-soft">
                      <MessageSquare className="w-7 h-7" />
                    </div>
                    <p className="text-gray-900 font-bold text-lg mb-1">{t.noConsultationsYet || "No consultations yet"}</p>
                    <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
                      {isDoctor
                        ? (t.patientsWillAppear || "Patient consultations will appear here once you are booked.")
                        : (t.browseCardiologists || "Browse our cardiologists and start your first consultation.")}
                    </p>
                    {!isDoctor && (
                      <Link to="/doctors" className="bg-brand-red text-white py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider shadow-soft hover:bg-brand-secondary transition-all inline-flex items-center gap-1.5 min-h-[44px]">
                        {t.findDoctor || "Find a Doctor"}
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {chats.map((chat) => (
                      <Link
                        key={chat.id}
                        to={`/chat/${chat.id}`}
                        className="bg-white/80 border border-brand-accent/55 rounded-3xl p-5 flex items-center gap-4 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 group shadow-card"
                      >
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0 shadow-soft ${
                          isDoctor
                            ? "bg-gradient-to-br from-teal-500 to-teal-700"
                            : "bg-maroon-gradient"
                        }`}>
                          {isDoctor ? "Pt" : "Dr"}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-950 truncate text-base leading-tight">
                            {chat.otherParty?.name || "—"}
                          </p>
                          {chat.otherParty?.specialization && (
                            <p className="text-xs text-brand-red font-bold mt-1 uppercase tracking-wider">{t[chat.otherParty.specialization] || chat.otherParty.specialization}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1 font-medium">
                            {t.lastMessage || "Last message:"} {chat.lastMessageAt ? new Date(chat.lastMessageAt).toLocaleDateString() : "—"}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-[10px] font-bold uppercase bg-brand-bg/50 text-gray-500 px-2.5 py-1 rounded-xl border border-brand-accent/70 tracking-wider">
                            #{chat.id?.slice(-6)}
                          </span>
                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand-red transition-all group-hover:translate-x-0.5" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
