# 🏥 Cardiocare-heart-clinic — Full-Stack Cardiology Second Opinion Platform

Expert cardiac second opinions from verified cardiologists. A complete full-stack platform with real-time chat, AI-powered translation across 3 Indian languages, file sharing, WhatsApp notifications, and auto-escalation.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 + Tailwind CSS 3 |
| Backend | Python FastAPI + Uvicorn |
| Database | MongoDB (Motor async) + GridFS |
| Auth | JWT (patient / doctor tokens) + Google OAuth 2.0 |
| Notifications | WhatsApp Cloud API (Meta Business Platform) |
| AI | Google Gemini 1.5 Flash |
| Real-time | WebSockets |
| Scheduling | APScheduler |

---

## 📁 Project Structure

```
cardiology-app/
├── frontend/          ← React + Vite + Tailwind
│   └── src/
│       ├── pages/     ← Home, Login/Signup, Chat, Dashboard
│       ├── components/← Navbar, DoctorCard, ChatWindow, etc.
│       ├── context/   ← AuthContext (JWT + Google OAuth)
│       └── api/       ← axiosClient.js
│
├── backend/           ← Python FastAPI
│   ├── main.py
│   ├── routers/       ← auth, doctors, chat, files, notifications
│   ├── models/        ← Pydantic schemas
│   ├── services/      ← translation, escalation, websocket, whatsapp
│   ├── db/            ← Motor MongoDB client
│   └── .env.example
│
└── README.md
```

---

## ⚡ Getting Started

### 1. Backend

```bash
cd backend

# Copy env template and fill in your credentials
cp .env.example .env

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

API docs at: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend

# Install dependencies (already done if you ran npm install)
npm install

# Start dev server
npm run dev
```

App at: http://localhost:5173

---

## 🔑 Environment Variables (backend/.env)

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/cardiology
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
RECEPTIONIST_PHONE=+91XXXXXXXXXX
RECEPTIONIST_EMAIL=reception@hospital.com
FRONTEND_URL=http://localhost:5173

# Google OAuth 2.0
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret

# WhatsApp Cloud API (Meta Business Platform)
WHATSAPP_PERMANENT_TOKEN=your_system_user_permanent_token
WHATSAPP_PHONE_NUMBER_ID=your_whatsapp_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_waba_id
```

> **Note:** `WHATSAPP_PERMANENT_TOKEN` should be generated via a Meta Business **System User** (Full access on both the app and WhatsApp Business Account), set to **Never expire**. Temporary tokens expire in 24h and will break notifications in production.

---

## ✨ Features

- **Homepage** — Animated hero, live doctor cards, stats
- **Patient Flow** — Signup (3 languages), Login (email/password + Google OAuth popup), Dashboard, Chat
- **Doctor Flow** — Signup with photo, Login, Availability toggle, Dashboard
- **Chat** — WhatsApp-style, real-time WebSocket, read receipts
- **AI Translation** — Gemini auto-translates patient↔doctor messages
- **WhatsApp Notifications** — Consultation updates and alerts sent via WhatsApp Cloud API (Meta Business Platform)
- **File Sharing** — PDF, DOCX, JPG, PNG, WEBP (max 10 MB via GridFS)
- **Auto-Escalation** — 24h cron job reassigns unanswered chats
- **Receptionist Fallback** — System card with call/email link
- **Mobile Responsive** — Full-screen chat on mobile, hamburger nav

---

## 🔐 Security

- Passwords: bcrypt hashed
- Auth: JWT with 24h expiry + Google OAuth 2.0 (no password stored for OAuth users)
- Notifications: WhatsApp permanent access token (System User), stored server-side only, never exposed to frontend
- Files: whitelist validation + 10 MB limit
- CORS: restricted to frontend URL
- Secrets: `.env` only, never committed
