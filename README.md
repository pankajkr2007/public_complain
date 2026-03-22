# 🛡️ Multilingual AI Complaint Portal — Gemini Edition

> **100% Free · No paid APIs · Google Gemini 1.5 Flash**

Powered by Google Gemini (free tier). File police complaints in English, हिंदी, or తెలుగు.

---

## ⚡ Quick Start (3 steps)

### 1 — Get your FREE Gemini API key
Visit [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) → Create API Key (completely free, no credit card)

### 2 — Start the backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env → set GEMINI_API_KEY=your_key_here
npm run dev
# Server starts at http://localhost:5000
```

### 3 — Open the app
- **Quickest**: Open `index.html` directly in Chrome
- **React build**: `cd frontend && npm install && npm run dev`

---

## 🏗️ Project Structure

```
ai-complaint-portal/
├── index.html                  ← Standalone demo (open directly in Chrome)
├── backend/
│   ├── server.js               Express app
│   ├── .env.example            → Copy to .env, add GEMINI_API_KEY
│   ├── routes/
│   │   ├── chat.js             POST /api/chat (Gemini-powered)
│   │   └── complaints.js       CRUD endpoints
│   ├── services/
│   │   └── aiService.js        ← Google Gemini integration
│   ├── models/complaint.js     In-memory store + seed data
│   └── middleware/validate.js  Input sanitization
└── frontend/
    └── src/
        ├── pages/ChatPage.jsx  ← No API key modal, backend-only
        └── lib/api.js          ← All calls go through backend
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check server + Gemini status |
| POST | `/api/chat` | AI conversation (Gemini) |
| POST | `/api/complaints` | File complaint (Gemini classifies) |
| GET | `/api/complaints` | List all complaints |
| PATCH | `/api/complaints/:id/status` | Update status |
| POST | `/api/complaints/:id/fir` | Generate FIR draft (Gemini) |

### Test it:
```bash
curl http://localhost:5000/api/health

curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"My phone was stolen today","language":"en"}'
```

---

## 🌐 Deployment

### Backend → Render (free)
1. Push to GitHub
2. New Web Service on [render.com](https://render.com)
3. Root directory: `backend`
4. Build: `npm install` · Start: `node server.js`
5. Add env var: `GEMINI_API_KEY=your_key`

### Frontend → Vercel (free)
```bash
cd frontend && npx vercel --prod
# Set VITE_API_URL=https://your-backend.onrender.com/api
```

### For standalone `index.html`:
Change line 3 in the script:
```js
const API_BASE = 'https://your-backend.onrender.com/api';
```

---

## 🔒 Security

- ✅ Gemini API key stored **only in backend `.env`** — never in frontend
- ✅ CORS configured to allow only your frontend URL
- ✅ Rate limiting: 100 requests / 15 minutes
- ✅ Input sanitization on all endpoints

---

## 🚨 Emergency Numbers

| Service | Number |
|---------|--------|
| Police | **100** |
| National Emergency | **112** |
| Women's Helpline | **1091** |
| Cyber Crime | **1930** |
