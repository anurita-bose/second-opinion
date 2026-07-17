import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../api/axiosClient";
import MessageBubble from "./MessageBubble";
import FileUpload from "./FileUpload";
import VoiceRecorder from "./VoiceRecorder";
import AppointmentModal from "./AppointmentModal";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, MapPin, Globe, Mic, Send, RefreshCw, AlertCircle, MessageSquare, CalendarDays } from "lucide-react";

const WS_BASE = import.meta.env.VITE_WS_URL || "ws://localhost:8000";
const CLINIC_MAPS_URL = "https://www.google.com/maps/dir//Second+Opinion+Heart+Clinic,+Shankar+Kunj,+Rashtrasevika+Laxmibai+Kelkar+Marg,+Sion+East,+Sion,+Mumbai,+Maharashtra+400022/@19.0358486,72.8579912,17z/data=!4m17!1m7!3m6!1s0x3be7cf2d1fc83777:0xc739b92e06b4ee50!2sSecond+Opinion+Heart+Clinic!8m2!3d19.0358486!4d72.8605661!16s%2Fg%2F11hczhrqp1!4m8!1m0!1m5!1m1!1s0x3be7cf2d1fc83777:0xc739b92e06b4ee50!2m2!1d72.8605692!2d19.0358482!3e3?hl=en-in&entry=ttu";

export default function ChatWindow() {
  const { chatId } = useParams();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [sendError, setSendError] = useState("");
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showApptModal, setShowApptModal] = useState(false);
  const [chatDoctorId, setChatDoctorId] = useState("");
  const [chatDoctorName, setChatDoctorName] = useState("");

  const bottomRef = useRef(null);
  const wsRef = useRef(null);
  const inputRef = useRef(null);

  const scrollBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }, []);

  // Load history
  useEffect(() => {
    if (!chatId) return;
    api.get(`/chat/${chatId}/messages`).then((res) => {
      setMessages(res.data);
      scrollBottom();
    }).catch(() => {});
    // Fetch chat info to get doctorId for appointment booking
    if (user?.role === "patient") {
      api.get("/chat/my-chats").then((res) => {
        const found = res.data?.find((c) => c.id === chatId);
        if (found) {
          setChatDoctorId(found.doctorId || "");
          setChatDoctorName(found.otherParty?.name || "");
        }
      }).catch(() => {});
    }
  }, [chatId, scrollBottom, user]);

  // WebSocket connection
  useEffect(() => {
    if (!chatId) return;
    const ws = new WebSocket(`${WS_BASE}/chat/ws/${chatId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("[WS] Connected to", `${WS_BASE}/chat/ws/${chatId}`);
      setConnected(true);
    };
    ws.onclose = (e) => {
      console.log("[WS] Disconnected:", e.code, e.reason);
      setConnected(false);
    };
    ws.onerror = (e) => {
      console.error("[WS] Error:", e);
      setConnected(false);
    };
    ws.onmessage = (e) => {
      try {
        const payload = JSON.parse(e.data);
        console.log("[WS] Received:", payload);
        if (payload.type === "message") {
          setMessages((prev) => {
            const realMsg = payload.data;
            const optimisticIndex = prev.findIndex((m) => m._optimistic && m.chatId === realMsg.chatId && m.originalText === realMsg.originalText);
            if (optimisticIndex >= 0) {
              const next = [...prev];
              // Retain the optimistic key (id) to prevent React unmounting the message element
              realMsg.id = prev[optimisticIndex].id;
              next[optimisticIndex] = realMsg;
              return next;
            }
            const exists = prev.find((m) => m.id === realMsg.id);
            if (exists) {
              return prev;
            }
            return [...prev, realMsg];
          });
          scrollBottom();
        }
      } catch (err) {
        console.error("[WS] Parse error:", err, e.data);
      }
    };

    return () => { ws.close(); };
  }, [chatId, scrollBottom]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 128) + "px";
  }, [text]);

  const sendMessage = useCallback(async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    setSendError("");

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimisticMsg = {
      id: tempId,
      chatId,
      senderId: user?.id,
      role: user?.role,
      originalText: content,
      translatedText: null,
      fileUrl: null,
      fileType: null,
      timestamp: new Date().toISOString(),
      read: false,
      _optimistic: true,
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    scrollBottom();

    try {
      await api.post("/chat/message", { chatId, content });
      setText("");
      inputRef.current?.focus();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setSendError(t.failedToSend || "Failed to send. Please try again.");
    } finally {
      setSending(false);
    }
  }, [chatId, text, sending, user, scrollBottom, t]);

  const handleFile = useCallback(async (file) => {
    const form = new FormData();
    form.append("chatId", chatId);
    form.append("file", file);
    try {
      await api.post("/chat/upload", form);
    } catch {
      setSendError(t.fileUploadFailed || "File upload failed. Please try again.");
    }
  }, [chatId, t]);

  const handleVoiceSend = useCallback(async (audioBlob) => {
    setShowVoiceRecorder(false);
    const form = new FormData();
    form.append("chatId", chatId);
    let ext = "webm";
    if (audioBlob.type.includes("mp4")) ext = "mp4";
    else if (audioBlob.type.includes("ogg")) ext = "ogg";
    else if (audioBlob.type.includes("wav")) ext = "wav";
    else if (audioBlob.type.includes("aac")) ext = "aac";
    else if (audioBlob.type.includes("mpeg")) ext = "mp3";
    form.append("file", audioBlob, `voice-message.${ext}`);
    try {
      await api.post("/chat/upload", form);
    } catch {
      setSendError(t.fileUploadFailed || "Voice message upload failed. Please try again.");
    }
  }, [chatId, t]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  return (
    <div className="flex flex-col h-[100dvh] bg-brand-bg relative font-sans selection:bg-brand-red/10 selection:text-brand-red">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 px-4 py-3 bg-white/90 backdrop-blur-md border-b border-brand-accent/50 shadow-sm flex-shrink-0 z-30"
      >
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl hover:bg-brand-surface transition-all active:scale-95 text-gray-600 hover:text-gray-900"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-red to-brand-redDark flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0 shadow-soft">
          {user?.role === "patient" ? "Dr" : "Pt"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900 text-sm truncate">
            {user?.role === "patient" ? (t.yourCardiologist || "Your Cardiologist") : (t.patient || "Patient")}
          </p>
          <p className={`text-xs flex items-center gap-1.5 font-semibold ${connected ? "text-green-600" : "text-gray-400"}`}>
            <span className={`w-2 h-2 rounded-full inline-block flex-shrink-0 ${connected ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
            {connected ? (t.online || "Online") : (t.connecting || "Connecting...")}
          </p>
        </div>

        {/* Clinic Location Button */}
        {user?.role === "patient" && (
          <button
            onClick={async () => {
              window.open(CLINIC_MAPS_URL, "_blank");
              const locationMsg = `CardioCare Heart Clinic\n\nAddress:\nCardiocare Heart Clinic\nShankar Kunj, Rashtrasevika Laxmibai Kelkar Marg\nSion East, Sion\nMumbai, Maharashtra 400022\n\nGoogle Maps:\n${CLINIC_MAPS_URL}`;
              
              const tempIdText = `temp-loc-text-${Date.now()}`;
              const tempIdCard = `temp-loc-card-${Date.now()}`;
              
              const optimisticText = {
                id: tempIdText,
                chatId,
                senderId: user?.id,
                role: user?.role,
                originalText: locationMsg,
                translatedText: null,
                fileUrl: null,
                fileType: null,
                timestamp: new Date().toISOString(),
                read: false,
                _optimistic: true
              };

              const optimisticCard = {
                id: tempIdCard,
                chatId,
                senderId: "system",
                role: "system",
                originalText: `__CLINIC_LOCATION__|${CLINIC_MAPS_URL}`,
                translatedText: null,
                fileUrl: null,
                fileType: null,
                timestamp: new Date().toISOString(),
                read: false,
                _optimistic: true
              };

              setMessages((prev) => [...prev, optimisticText, optimisticCard]);
              scrollBottom();

              try {
                await api.post("/chat/message", { chatId, content: locationMsg });
              } catch (err) {
                console.error("Failed to auto-send clinic location message:", err);
                setMessages((prev) => prev.filter((m) => m.id !== tempIdText && m.id !== tempIdCard));
              }
            }}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-red bg-red-50 border border-red-200/50 px-3.5 py-2 rounded-full hover:bg-red-100/70 transition-all shadow-sm min-h-[32px] flex-shrink-0 cursor-pointer"
            aria-label="Get clinic directions on Google Maps"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.clinicLocation || "Clinic"}</span>
          </button>
        )}

        {/* Book Appointment Button — patient only */}
        {user?.role === "patient" && (
          <button
            onClick={() => setShowApptModal(true)}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-700 bg-green-50 border border-green-200/50 px-3.5 py-2 rounded-full hover:bg-green-100/70 transition-all shadow-sm min-h-[32px] flex-shrink-0"
            aria-label="Book an appointment"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Book Appointment</span>
          </button>
        )}
        <div className="text-[10px] font-bold uppercase bg-brand-bg/50 px-2.5 py-1.5 rounded-xl text-gray-500 border border-brand-accent/65 flex-shrink-0 tracking-wider">
          #{chatId?.slice(-6)}
        </div>
      </motion.div>

      {/* Appointment Modal */}
      <AppointmentModal
        isOpen={showApptModal}
        onClose={() => setShowApptModal(false)}
        doctorId={chatDoctorId}
        chatId={chatId}
        doctorName={chatDoctorName}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3.5 overscroll-contain bg-section-cream">
        <AnimatePresence mode="popLayout" initial={false}>
          {messages.length === 0 ? (
            <motion.div 
              key="empty-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full text-center text-gray-400 space-y-4 py-16"
            >
              <div className="w-16 h-16 rounded-3xl bg-white border border-brand-accent/60 flex items-center justify-center shadow-soft">
                <MessageSquare className="w-7 h-7 text-brand-accent" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-gray-700">{t.startConversation || "Start the conversation"}</p>
                <p className="text-xs max-w-xs text-gray-400">{t.sendFirstMessage || "Send your first message to get expert cardiology advice."}</p>
              </div>
            </motion.div>
          ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                <MessageBubble message={msg} />
              </motion.div>
            ))
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Send Error Banner */}
      <AnimatePresence>
        {sendError && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-4 py-2.5 bg-red-50 border-t border-red-200/50 flex items-center justify-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-xs font-semibold text-red-700">{sendError}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Recorder Panel */}
      <AnimatePresence>
        {showVoiceRecorder && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 py-3 bg-brand-surface/80 border-t border-brand-accent/50 z-20"
          >
            <VoiceRecorder
              onSend={handleVoiceSend}
              onCancel={() => setShowVoiceRecorder(false)}
              disabled={sending}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Bar */}
      {!showVoiceRecorder && (
        <div className="px-4 py-3.5 bg-white border-t border-brand-accent/50 shadow-md flex-shrink-0 z-10">
          <div className="flex items-end gap-2.5 max-w-4xl mx-auto">
            <FileUpload onFileSelect={handleFile} onError={setSendError} disabled={sending} />

            {/* Voice note button */}
            <motion.button
              type="button"
              onClick={() => setShowVoiceRecorder(true)}
              disabled={sending}
              whileTap={{ scale: 0.92 }}
              className="p-2.5 rounded-xl text-gray-500 hover:text-brand-red hover:bg-brand-bg/20 transition-colors disabled:opacity-40 flex-shrink-0"
              title={t.voiceNote || "Send a voice message"}
              aria-label={t.voiceNote || "Record voice message"}
            >
              <Mic className="w-5 h-5" />
            </motion.button>

            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={text}
                onChange={(e) => { setText(e.target.value); setSendError(""); }}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder={t.typeMessage || "Type a message… (Enter to send)"}
                disabled={sending}
                className="w-full resize-none bg-brand-bg/15 border-2 border-brand-accent/65 rounded-2xl py-2.5 px-4 text-sm
                  focus:outline-none focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-brand-red/5
                  transition-all duration-200 placeholder:text-gray-400 text-gray-800 pr-4 overflow-y-auto"
                style={{ minHeight: "44px", maxHeight: "128px" }}
              />
            </div>
            
            <motion.button
              onClick={sendMessage}
              disabled={!text.trim() || sending}
              whileHover={{ scale: text.trim() && !sending ? 1.02 : 1 }}
              whileTap={{ scale: text.trim() && !sending ? 0.98 : 1 }}
              className="btn-primary py-2.5 px-4.5 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 rounded-2xl min-w-[48px] min-h-[44px]"
              aria-label="Send message"
            >
              {sending ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </motion.button>
          </div>
          
          <p className="text-[10px] font-bold uppercase tracking-wider text-center text-gray-400 mt-2 flex items-center justify-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-gray-400" />
            {t.translationNotice || "Messages are translated automatically"} <span className="font-extrabold text-brand-red ml-1">{language}</span>
          </p>
        </div>
      )}
    </div>
  );
}
