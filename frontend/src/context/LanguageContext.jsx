import React, { createContext, useContext, useState } from "react";
import { getTranslations } from "./translations";

// Language configuration with ISO 639-1 codes
const LANGUAGE_CONFIG = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिंदी" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
];

// Map ISO codes to translation keys
const CODE_TO_TRANSLATION_KEY = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi",
};

const LanguageContext = createContext(null);

const STORAGE_KEY = "cardio_language";

export function LanguageProvider({ children }) {
  const [languageCode, setLanguageCodeState] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || "en";
  });

  const setLanguage = (code) => {
    if (LANGUAGE_CONFIG.some(l => l.code === code)) {
      setLanguageCodeState(code);
      localStorage.setItem(STORAGE_KEY, code);
    }
  };

  // Sync language from user profile when the user logs in
  const syncFromUser = (userData) => {
    if (userData?.preferredLanguage) {
      // Convert full language name to ISO code if needed
      const langConfig = LANGUAGE_CONFIG.find(l => 
        l.name === userData.preferredLanguage || l.code === userData.preferredLanguage
      );
      if (langConfig) {
        setLanguage(langConfig.code);
      } else {
        setLanguage(userData.preferredLanguage);
      }
    }
  };

  // Get active translations — recomputed every time language changes
  const translationKey = CODE_TO_TRANSLATION_KEY[languageCode] || "English";
  const t = getTranslations(translationKey);

  return (
    <LanguageContext.Provider value={{ 
      language: languageCode, 
      languageName: translationKey,
      setLanguage, 
      syncFromUser, 
      t,
      languages: LANGUAGE_CONFIG
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}