import React, { useState, useEffect, useRef, useCallback } from "react";

// SVG Icons
const MicIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
  </svg>
);
const StopIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);
const PlayIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);
const PauseIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
  </svg>
);
const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);
const SendIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);
const XIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

function formatDuration(seconds) {
  const s = Math.floor(seconds);
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function VoiceRecorder({ onSend, onCancel, disabled }) {
  const [state, setState] = useState("idle"); // idle | recording | preview
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [permError, setPermError] = useState("");
  const [bars, setBars] = useState(Array(20).fill(4));

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);

  // Waveform animation
  const startWaveform = useCallback((analyser) => {
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const animate = () => {
      analyser.getByteFrequencyData(dataArray);
      const step = Math.floor(dataArray.length / 20);
      const newBars = Array.from({ length: 20 }, (_, i) => {
        const val = dataArray[i * step] || 0;
        return Math.max(4, Math.round((val / 255) * 40));
      });
      setBars(newBars);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
  }, []);

  const stopWaveform = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    setBars(Array(20).fill(4));
  }, []);

  const startRecording = async () => {
    setPermError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Set up analyser for waveform — resume AudioContext if suspended
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      startWaveform(analyser);

      // Pick the best supported MIME type
      const mimeTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/ogg",
        "audio/mp4",
        "audio/wav",
      ];
      let options = {};
      for (const mime of mimeTypes) {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mime)) {
          options = { mimeType: mime };
          break;
        }
      }

      const mr = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const mimeType = mr.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setState("preview");
        stopWaveform();
        // Close AudioContext to free resources
        audioCtxRef.current?.close().catch(() => {});
        // Stop all stream tracks
        streamRef.current?.getTracks().forEach((t) => t.stop());
      };

      // Request data every 250ms for smoother waveform
      mr.start(250);
      setState("recording");
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch (err) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setPermError("Microphone access denied. Please allow mic permission in your browser settings.");
      } else if (err.name === "NotFoundError") {
        setPermError("No microphone found. Please connect a microphone and try again.");
      } else {
        setPermError("Could not access microphone: " + (err.message || "Please try again."));
      }
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDelete = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    setCurrentTime(0);
    setAudioDuration(0);
    setIsPlaying(false);
    setState("idle");
    setPermError("");
  };

  const handleSend = () => {
    if (audioBlob) onSend(audioBlob);
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !audioDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audioDuration;
    setCurrentTime(ratio * audioDuration);
  };

  // Progress as 0–1
  const progress = audioDuration > 0 ? Math.min(1, currentTime / audioDuration) : 0;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      cancelAnimationFrame(animFrameRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {permError && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {permError}
        </div>
      )}

      {state === "idle" && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 font-medium">Tap to record a voice message</span>
          <button
            onClick={startRecording}
            disabled={disabled}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-red to-brand-redDark text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-md hover:shadow-glow transition-all duration-300 active:scale-95 disabled:opacity-50"
            aria-label="Start recording"
          >
            <MicIcon />
            Record
          </button>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg transition-colors"
            aria-label="Cancel voice recorder"
          >
            <XIcon />
          </button>
        </div>
      )}

      {state === "recording" && (
        <div className="flex items-center gap-3">
          {/* Live waveform bars */}
          <div className="flex items-end gap-0.5 h-10" aria-hidden="true">
            {bars.map((h, i) => (
              <div
                key={i}
                className="w-1 bg-brand-red rounded-full transition-all duration-75"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
          <span className="text-sm font-mono text-brand-red font-semibold tabular-nums min-w-[40px]">
            {formatDuration(duration)}
          </span>
          <button
            onClick={stopRecording}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-md active:scale-95 transition-all duration-200"
            aria-label="Stop recording"
          >
            <StopIcon />
            Stop
          </button>
        </div>
      )}

      {state === "preview" && (
        <div className="flex items-center gap-3">
          {/* Hidden audio element — tracks playback state */}
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => { setIsPlaying(false); setCurrentTime(0); }}
            onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
            onLoadedMetadata={(e) => {
              const dur = e.target.duration;
              // Some browsers report Infinity for blob URLs until seeked
              if (dur && isFinite(dur)) {
                setAudioDuration(dur);
              } else {
                setAudioDuration(duration); // fall back to recorded duration
              }
            }}
            preload="metadata"
            className="hidden"
          />

          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-brand-red text-white flex items-center justify-center hover:bg-brand-redDark transition-colors flex-shrink-0"
            aria-label={isPlaying ? "Pause voice message" : "Play voice message"}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          {/* Seekable progress bar */}
          <div
            className="flex-1 h-2 bg-brand-surface rounded-full overflow-hidden cursor-pointer relative"
            onClick={handleSeek}
            role="slider"
            aria-label="Seek audio"
            aria-valuenow={Math.round(currentTime)}
            aria-valuemin={0}
            aria-valuemax={Math.round(audioDuration || duration)}
          >
            <div
              className="h-full bg-brand-red rounded-full transition-all duration-100"
              style={{ width: `${progress * 100}%` }}
            />
          </div>

          {/* Time display */}
          <span className="text-xs font-mono text-gray-500 tabular-nums min-w-[40px]">
            {formatDuration(isPlaying || currentTime > 0 ? currentTime : audioDuration || duration)}
          </span>

          {/* Delete */}
          <button
            onClick={handleDelete}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg"
            aria-label="Delete recording"
          >
            <TrashIcon />
          </button>

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={disabled}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-red to-brand-redDark text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-md hover:shadow-glow transition-all duration-300 active:scale-95 disabled:opacity-50"
            aria-label="Send voice message"
          >
            <SendIcon />
            Send
          </button>
        </div>
      )}
    </div>
  );
}
export default React.memo(VoiceRecorder);
