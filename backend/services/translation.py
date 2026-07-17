import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


async def translate_message(text: str, source_language: str, target_language: str) -> str:
    """
    Translate text from source_language to target_language using Gemini.
    Returns original text if translation fails or API key is missing.
    """
    if not GEMINI_API_KEY or source_language == target_language:
        return text

    try:
        model = genai.GenerativeModel("gemini-1.5-flash")

        if target_language == "English":
            prompt = (
                f"You are a medical translator.\n"
                f"Translate the following patient message from {source_language} to English accurately.\n"
                f"Preserve all medical terms. Return only the translated text, nothing else.\n\n"
                f"Message: {text}"
            )
        else:
            prompt = (
                f"You are a medical translator.\n"
                f"Translate the following doctor's message from English to {target_language} accurately.\n"
                f"Preserve all medical terms. Return only the translated text, nothing else.\n\n"
                f"Message: {text}"
            )

        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"⚠️  Gemini translation error: {e}")
        return text  # graceful fallback — return original


async def translate_patient_to_english(text: str, patient_language: str) -> str:
    return await translate_message(text, patient_language, "English")


async def translate_english_to_patient(text: str, patient_language: str) -> str:
    return await translate_message(text, "English", patient_language)
