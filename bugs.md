# 🐛 CardioCare — Bug Report & Fixes

All bugs found across the full-stack codebase. Fixes applied simultaneously.

---

## 🔴 Critical Bugs

### BUG-001 — WebSocket URL targets wrong host in production
**File:** `frontend/src/components/ChatWindow.jsx` · Line 41  
**Severity:** Critical  
**Problem:** WebSocket connects to `window.location.host` (port 5173) but the backend WS endpoint is on port 8000. The Vite proxy handles HTTP but NOT WebSocket via `window.location.host` reliably — it should use the env var `VITE_WS_URL` for flexibility.  
**Fix:** Use `import.meta.env.VITE_WS_URL` with a sensible default, and construct the WS URL properly.

---

### BUG-002 — Router ordering conflict: `/my-chats` is shadowed by `/{chat_id}/messages`
**File:** `backend/routers/chat.py` · Lines 108, 170  
**Severity:** Critical  
**Problem:** FastAPI registers routes in order. `GET /chat/{chat_id}/messages` is a parameterised route registered **before** `GET /chat/my-chats`. When the frontend calls `/chat/my-chats`, FastAPI matches `chat_id = "my-chats"` and tries `ObjectId("my-chats")` → crashes with a 500 `bson.errors.InvalidId`.  
**Fix:** Move `/my-chats` above all parameterised routes, or prefix it as `/chat/me/chats`.

---

### BUG-003 — APScheduler job uses deprecated `get_event_loop()`
**File:** `backend/main.py` · Line 24  
**Severity:** Critical (Python 3.10+ raises DeprecationWarning, Python 3.12+ raises RuntimeError)  
**Problem:** `__import__("asyncio").get_event_loop().create_task(...)` is deprecated in Python 3.10+ and broken in 3.12+. APScheduler with `AsyncIOScheduler` must use `asyncio.ensure_future` or schedule an `async` job directly.  
**Fix:** Use `AsyncIOScheduler` with a proper async job function.

---

### BUG-004 — `get_db()` returns `None` before `connect_db()` is awaited
**File:** `backend/db/mongodb.py` · Line 29  
**Severity:** Critical  
**Problem:** The module-level `db = None`. If any route is called before the lifespan startup completes, `get_db()` returns `None` and all `.find_one()` calls crash.  
**Fix:** Add a guard that raises a 503 if `db` is `None`.

---

## 🟠 High Severity Bugs

### BUG-005 — Hardcoded receptionist contact in `Home.jsx` footer
**File:** `frontend/src/pages/Home.jsx` · Lines 188–189  
**Severity:** High  
**Problem:** `+91 XXXXXXXXXX` and `reception@hospital.com` are hardcoded in the footer. These must come from environment variables exposed to the frontend.  
**Fix:** Use `import.meta.env.VITE_RECEPTIONIST_PHONE` and `VITE_RECEPTIONIST_EMAIL`.

---

### BUG-006 — Dashboard `availability` state not synced from server
**File:** `frontend/src/pages/Dashboard.jsx` · Line 12  
**Severity:** High  
**Problem:** `availability` is initialised to `true` regardless of the actual doctor's `availabilityStatus` in the database. A doctor marked unavailable will see the toggle show "Available" until they toggle it.  
**Fix:** Fetch the doctor's profile on mount and seed `availability` from `doctor.availabilityStatus`.

---

### BUG-007 — `_serialize_message` mutates the original dict, double-pop crashes
**File:** `backend/routers/chat.py` · Line 24–26  
**Severity:** High  
**Problem:** `msg.pop("_id")` mutates the dict in-place. If the same dict is used twice (e.g. in a list comprehension error path), the second call raises `KeyError`. Also `send_message` manually sets `msg_doc["id"]` AND calls `msg_doc.pop("_id", None)` — but `msg_doc` was never given `"_id"` as a key by Python before `insert_one` returns, so `"id"` is set but Motor has already added `"_id"` to the dict. The `pop` is needed but fragile.  
**Fix:** Use a safe serialiser that copies instead of mutating.

---

### BUG-008 — `ObjectId(current_doctor_id)` crashes when `current_doctor_id` is `None` or invalid
**File:** `backend/services/escalation.py` · Line 56  
**Severity:** High  
**Problem:** `ObjectId(None)` raises `TypeError`. This happens when a chat has no `doctorId` field set.  
**Fix:** Guard with `ObjectId.is_valid(current_doctor_id)` before constructing the ObjectId.

---

### BUG-009 — `UploadFile, File` imported in `auth.py` but never used
**File:** `backend/routers/auth.py` · Line 1  
**Severity:** Medium (import noise, can cause confusion)  
**Fix:** Remove unused imports.

---

## 🟡 Medium Severity Bugs

### BUG-010 — Missing `VITE_` prefix — no `.env` file for frontend
**File:** `frontend/` (missing `.env` and `.env.example`)  
**Severity:** Medium  
**Problem:** All environment-driven config (API base URL, receptionist contact, WS URL) is hardcoded or absent. Vite requires `VITE_` prefix for env vars.  
**Fix:** Create `frontend/.env` and `frontend/.env.example`.

---

### BUG-011 — `axiosClient.js` base URL hardcoded to `/` (relative)
**File:** `frontend/src/api/axiosClient.js` · Line 4  
**Severity:** Medium  
**Problem:** Relative base URL only works when the Vite proxy is active. In production the URL needs to point to the real backend.  
**Fix:** Use `import.meta.env.VITE_API_URL` with a fallback of `/`.

---

### BUG-012 — `unused import` of `doctor` state in `ChatWindow`
**File:** `frontend/src/components/ChatWindow.jsx` · Line 17  
**Severity:** Low  
**Problem:** `const [doctor, setDoctor] = useState(null)` is declared but never written or read.  
**Fix:** Remove unused state.

---

### BUG-013 — `unused import` of `useParams` in `Chat.jsx`
**File:** `frontend/src/pages/Chat.jsx` · Line 1  
**Severity:** Low  
**Problem:** `useParams` is imported but `Chat.jsx` just wraps `<ChatWindow />`. `useParams` is already used inside `ChatWindow`.  
**Fix:** Remove unused import.

---

### BUG-014 — Footer `<Link to="/#about">` and `<Link to="/#contact">` don't scroll correctly
**File:** `frontend/src/components/Navbar.jsx` · Lines 55–56  
**Severity:** Medium  
**Problem:** React Router's `<Link>` navigates to `/#about` as a route, losing the hash-scroll on page changes. If already on `/`, it navigates away and back.  
**Fix:** Use `<a href="#about">` for same-page anchor links.

---

### BUG-015 — `mongodb.py` DB name selection broken for local URIs without a db in path
**File:** `backend/db/mongodb.py` · Line 17  
**Severity:** Medium  
**Problem:** `client.get_default_database()` throws `ConfigurationError` if the MongoDB URI doesn't include a database name (e.g. `mongodb://localhost:27017`). The fallback `client["cardiology"]` only triggers for non-Atlas URIs, but Atlas URIs without a db name will also crash.  
**Fix:** Always extract from URI path or default to `"cardiology"`.

---

## Summary Table

| ID | Severity | File | Fixed |
|----|----------|------|-------|
| BUG-001 | 🔴 Critical | `ChatWindow.jsx` | ✅ |
| BUG-002 | 🔴 Critical | `routers/chat.py` | ✅ |
| BUG-003 | 🔴 Critical | `backend/main.py` | ✅ |
| BUG-004 | 🔴 Critical | `db/mongodb.py` | ✅ |
| BUG-005 | 🟠 High | `Home.jsx` | ✅ |
| BUG-006 | 🟠 High | `Dashboard.jsx` | ✅ |
| BUG-007 | 🟠 High | `routers/chat.py` | ✅ |
| BUG-008 | 🟠 High | `services/escalation.py` | ✅ |
| BUG-009 | 🟡 Medium | `routers/auth.py` | ✅ |
| BUG-010 | 🟡 Medium | `frontend/.env` | ✅ |
| BUG-011 | 🟡 Medium | `axiosClient.js` | ✅ |
| BUG-012 | 🟡 Medium | `ChatWindow.jsx` | ✅ |
| BUG-013 | 🟡 Medium | `Chat.jsx` | ✅ |
| BUG-014 | 🟡 Medium | `Navbar.jsx` | ✅ |
| BUG-015 | 🟡 Medium | `db/mongodb.py` | ✅ |
