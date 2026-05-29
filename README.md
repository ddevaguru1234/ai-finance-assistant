# ⚡ GeoNixa AI — Virtual Personal Finance Assistant

A **complete full-stack AI-powered Personal Finance management platform** built with React, Node.js, MongoDB, and Gemini AI. Featuring real-time budget tracking, AI spending analysis, NLP chatbot, PDF/Excel exports, mock bank sync, and a premium glassmorphism dark/light UI.

---

## 🚀 Live Feature Set

| Module | Features |
|---|---|
| 🔐 Auth | JWT login, signup, simulated OTP/MFA, password reset |
| 📊 Dashboard | Live balance, income/expense stat cards, Recharts graphs, AI health score |
| 💳 Transactions | Add/edit/delete, AI auto-categorize, search, filter, pagination |
| 🎯 Budget Planner | Category limits, live spent meters, overspend alerts, AI recommendations |
| 💰 Savings Goals | Goal tracking, deposit logs, what-if projections with line charts |
| 🤖 AI Chatbot | NLP Q&A, inline pie/bar charts in bubbles, Gemini or local fallback |
| 📈 Reports | Health score gauge, category audit, PDF & Excel streaming exports |
| 🏦 Bank Sync | Mock Plaid connector, linked accounts, one-click transaction sync |
| ⚙️ Settings | Dark/light theme, currency, notifications, password change |

---

## 🛠️ Tech Stack

**Frontend:** React 18 + Vite, Tailwind CSS, Framer Motion, Recharts, React Router v6, Axios, Lucide Icons

**Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, pdfkit, exceljs, @google/generative-ai

---

## ⚡ Quick Start (Development)

### Prerequisites
- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **MongoDB** running locally OR a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

---

### 1. Clone / Open the Project

```bash
cd "c:/Users/devag/Documents/Studies/SELF PREPARATION/IS/GeoNixa/Project"
```

### 2. Start the Backend

```bash
cd backend
# (Already installed) Or run: npm install
npm run dev
```

The backend starts at **http://localhost:5000**. You'll see:
```
MongoDB Connected: localhost
Server is running in development mode on port 5000
```

> 💡 **No MongoDB?** Install [MongoDB Community](https://www.mongodb.com/try/download/community) locally, or update `MONGO_URI` in `backend/.env` to point to MongoDB Atlas.

### 3. Start the Frontend

```bash
cd ../frontend
# (Already installed) Or run: npm install
npm run dev
```

The frontend starts at **http://localhost:3000**

---

## 🔑 Environment Variables

### backend/.env
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/finance_assistant
JWT_SECRET=super_secret_key_change_me_in_production
JWT_EXPIRE=7d
GEMINI_API_KEY=your_gemini_api_key_here   # Optional — smart fallback built-in
```

### frontend/.env
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🤖 AI Configuration

The app works **100% without an API key** using the built-in local NLP analytics engine.

To upgrade to full Gemini AI responses:
1. Get a free API key at [aistudio.google.com](https://aistudio.google.com)
2. Add it to `backend/.env` as `GEMINI_API_KEY=AIza...`
3. Restart the backend — the system auto-detects and switches to Gemini

---

## 🧪 Developer Sandbox Quick Guide

### 1. Register & Login
- Go to `http://localhost:3000`
- Click **Join Sandbox** → Fill registration form
- You'll land on the **OTP screen** — a cyan banner displays your 6-digit code
- Click the banner to **auto-fill** the code and verify instantly

### 2. Populate with Bank Data
- Navigate to **Bank Integrator** in the sidebar
- Click **Synchronize Vault** — this auto-injects 9 realistic transactions
- Navigate to **Dashboard** — it's now fully populated with charts!

### 3. Set Budgets
- Go to **AI Budget Planner** → **Allocate Cap**
- Set a Food budget of ₹3,000 and Shopping budget of ₹5,000
- View live overspending warning meters

### 4. Try the AI Chatbot
- Navigate to **AI Chatbot**
- Click any quick-chip query or type: *"How much did I spend this month?"*
- An interactive pie chart renders directly in the chat bubble!

### 5. Export Reports
- Navigate to **Reports & Export**
- Click **PDF Audit Report** or **Excel Spreadsheet** to download

---

## 🐳 Docker Deployment

```bash
# Copy and fill environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with your MONGO_URI and JWT_SECRET

# Build and start all services
docker-compose up --build
```

Services:
- Frontend → http://localhost:3000
- Backend → http://localhost:5000

---

## 📁 Project Structure

```
Project/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Auth, Transactions, Budget, Savings, Chat, Reports, Bank
│   ├── middleware/               # JWT guard, error handler
│   ├── models/                   # User, Transaction, Budget, SavingsGoal, ChatHistory
│   ├── routes/                   # Express route definitions
│   ├── server.js                 # Express entry point
│   └── .env                     # Environment config
│
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Sidebar, StatCard, SpendingChart, BudgetProgress, InsightCard
│   │   ├── context/              # AuthContext, ThemeContext, NotificationContext
│   │   ├── pages/                # All 12 page components
│   │   ├── services/api.js       # Axios client with JWT injection
│   │   └── App.jsx               # Router + providers
│   ├── tailwind.config.js        # Custom colors, shadows, animations
│   └── vite.config.js            # Dev proxy to backend
│
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/verify-otp` | Verify simulated OTP |
| POST | `/api/auth/forgot-password` | Request recovery OTP |
| GET | `/api/transactions` | List transactions (filters + pagination) |
| POST | `/api/transactions` | Add transaction (AI auto-categorize) |
| PUT | `/api/transactions/:id` | Edit transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/budgets` | Get budgets with live spent amounts |
| POST | `/api/budgets` | Set/update a category budget |
| GET | `/api/budgets/recommendations` | AI budget recommendations |
| GET | `/api/savings` | List savings goals |
| POST | `/api/savings/simulate` | Run what-if savings simulation |
| GET | `/api/chat` | Get chat history |
| POST | `/api/chat` | Send message to AI advisor |
| GET | `/api/reports/health-score` | Financial health score |
| GET | `/api/reports/export/pdf` | Stream PDF report |
| GET | `/api/reports/export/excel` | Stream Excel report |
| GET | `/api/bank/accounts` | List linked accounts |
| POST | `/api/bank/sync` | Sync mock transactions |

---

## 📄 License

MIT License — Built for the GeoNixa AI Internship Project, 2026.
