# 🌸 GlowAI — AI-Powered Skincare Platform

A full-stack SaaS skincare application powered by OpenAI, with personalized AI chat, skin analysis, routine generation, product recommendations, and ingredient analysis.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Auth | JWT-based signup/login with MongoDB |
| 🌸 Onboarding | 4-step skin profile wizard |
| 💬 AI Chat | GPT-powered skincare expert with session history |
| 🔬 Skin Analysis | Photo upload + ingredient analyzer + skin quiz |
| 📋 Routine | Interactive morning/night tracker + AI-generated plan |
| ✨ Products | Filtered recommendations with confidence scores |
| ⚙️ Settings | Profile editor, reminders, dark/light mode |
| 🌙 Dark Mode | Full system-aware dark/light theme |
| 🎤 Voice Input | Web Speech API for hands-free chat |

---

## 🗂️ Project Structure

```
glowai/
├── package.json              # Root scripts
│
├── server/                   # Express + MongoDB backend
│   ├── index.js
│   ├── .env.example
│   ├── middleware/
│   │   ├── auth.js           # JWT protection
│   │   └── upload.js         # Multer image upload
│   ├── models/
│   │   ├── User.js           # User + skin profile schema
│   │   └── ChatSession.js    # Chat history schema
│   ├── routes/
│   │   ├── auth.js           # /api/auth/*
│   │   ├── chat.js           # /api/chat/sessions/*
│   │   ├── skin.js           # /api/skin/*
│   │   ├── products.js       # /api/products
│   │   ├── routines.js       # /api/routines/reminders
│   │   └── users.js          # /api/users/profile
│   └── utils/
│       └── ai.js             # OpenAI integration + fallbacks
│
└── client/                   # React frontend
    ├── public/index.html
    └── src/
        ├── App.js            # Router + protected routes
        ├── index.js
        ├── styles/
        │   └── globals.css   # Design system CSS variables
        ├── context/
        │   ├── AuthContext.js
        │   └── ThemeContext.js
        ├── utils/
        │   └── api.js        # Axios with interceptors
        ├── components/
        │   └── common/
        │       ├── Sidebar.js
        │       └── AppShell.js
        └── pages/
            ├── LoginPage.js      # + SignupPage export
            ├── OnboardingPage.js
            ├── DashboardPage.js
            ├── ChatPage.js
            ├── AnalysisPage.js
            ├── ProductsPage.js
            ├── RoutinePage.js
            └── SettingsPage.js
```

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or Atlas)
- **OpenAI API Key** (optional — fallback responses work without it)

---

### 1. Extract & navigate to the project

```bash
cd glowai
```

### 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/glowai
JWT_SECRET=your_strong_secret_key_here
OPENAI_API_KEY=sk-...your-openai-key...
CLIENT_URL=http://localhost:3000
```

```bash
npm run dev          # starts on :5000
```

### 3. Frontend setup

```bash
cd ../client
npm install
npm start            # opens at http://localhost:3000
```

### 4. Run both at once (from root)

```bash
cd glowai
npm install          # installs concurrently
npm run install:all  # installs server + client deps
npm run dev          # runs both
```

---

## 🔑 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login, get JWT |
| GET | `/api/auth/me` | ✅ | Get current user |

### Chat
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/chat/sessions` | ✅ | All chat sessions |
| POST | `/api/chat/sessions` | ✅ | Create session |
| GET | `/api/chat/sessions/:id` | ✅ | Get session messages |
| POST | `/api/chat/sessions/:id/message` | ✅ | Send message, get AI reply |
| DELETE | `/api/chat/sessions/:id` | ✅ | Delete session |

### Skin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| PUT | `/api/skin/profile` | ✅ | Update skin profile |
| POST | `/api/skin/analyze-image` | ✅ | Upload + analyze photo |
| POST | `/api/skin/analyze-ingredients` | ✅ | Analyze ingredient list |
| POST | `/api/skin/generate-routine` | ✅ | Generate personalized routine |

### Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/products` | ✅ | Get recommendations (filterable) |

---

## 🤖 AI Integration

GlowAI uses **OpenAI GPT-4o-mini** for:
- Conversational skincare advice (Chat)
- Skin photo analysis (GPT-4o vision)
- Ingredient safety analysis
- Personalized routine generation

**Without an API key**, the app works with thoughtful fallback responses for all features.

To add your key: put `OPENAI_API_KEY=sk-...` in `server/.env`

---

## 🎨 Design System

**Aesthetic**: Luxury organic — warm neutrals, soft rose & sage accents, elegant serif display font

| Token | Value |
|-------|-------|
| Display font | Cormorant Garamond |
| Body font | DM Sans |
| Primary accent | Rose `#c4856a` |
| Secondary | Sage `#7a9e8a` |
| Tertiary | Gold `#c9a96e` |
| Dark mode | Full CSS variable swap |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router v6, CSS Variables |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| AI | OpenAI GPT-4o-mini / GPT-4o vision |
| Auth | JWT, bcryptjs |
| Upload | Multer |
| HTTP | Axios |
| Fonts | Google Fonts |

---

## 🌍 Deployment

- **Frontend** → Vercel or Netlify (set `REACT_APP_API_URL` env var)
- **Backend** → Railway, Render, or Fly.io
- **Database** → MongoDB Atlas (free tier available)

---

## 💡 Extending GlowAI

- **Add products**: Extend the array in `server/routes/products.js`
- **Custom AI persona**: Edit the system prompt in `server/utils/ai.js`
- **Add pages**: Create in `client/src/pages/` and add routes to `App.js`
- **Stripe payments**: Add subscription gating around premium features
- **Push notifications**: Integrate with browser Notification API using saved reminder times
