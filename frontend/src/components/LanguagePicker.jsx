import React from "react";

// Only English, Hindi, and Marathi supported (Section 6)
const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "mr", name: "Marathi" },
];

export default function LanguagePicker({ value, onChange, multiple = false, label = "Preferred Language", id = "language" }) {
  if (multiple) {
    const selected = Array.isArray(value) ? value : [];
    const toggle = (code) => {
      const updated = selected.includes(code)
        ? selected.filter((l) => l !== code)
        : [...selected, code];
      onChange(updated);
    };

    return (
      <div>
        <label className="label">{label}</label>
        <div className="flex flex-wrap gap-2 p-3 bg-white border border-brand-accent rounded-xl">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => toggle(lang.code)}
              className={`text-xs px-4 py-2 rounded-full border font-semibold transition-all duration-150 ${
                selected.includes(lang.code)
                  ? "bg-brand-red text-white border-brand-red shadow-sm"
                  : "bg-white text-gray-600 border-brand-accent hover:border-brand-red hover:text-brand-red"
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
        {selected.length === 0 && (
          <p className="text-xs text-gray-400 mt-1">Select at least one language</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>{lang.name}</option>
        ))}
      </select>
    </div>
  );
}