# Personal Habit Tracker

**Tagline:** *Build Better Habits, One Day at a Time.*

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) productivity web application designed for daily habit tracking, streak monitoring, and visual progress analytics. Built cleanly and modularly for real-life use and college React Lab Exhibition demonstrations.

---

## Project Folder Structure

```text
Personal Habit Tracker/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection setup using Mongoose
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Get/Update Profile
│   │   ├── habitController.js     # Habit CRUD + daily completion toggle
│   │   └── progressController.js  # Weekly/monthly analytics & streak stats
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT token verification (protects private routes)
│   │   └── errorMiddleware.js     # 404 & centralized error handling
│   ├── models/
│   │   ├── User.js                # User schema with bcrypt password hashing
│   │   ├── Habit.js               # Habit schema (linked to userId)
│   │   └── HabitCompletion.js     # Date-based completion log (unique per habit + date)
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/*
│   │   ├── habitRoutes.js         # /api/habits/*
│   │   └── progressRoutes.js      # /api/progress
│   ├── tests/
│   │   ├── dateAndStreak.test.js  # Unit tests for date & streak calculations
│   │   └── serverHealth.test.js   # Express route & auth protection tests
│   ├── utils/
│   │   └── dateAndStreak.js       # Calendar date & streak calculation helpers
│   ├── .env.example               # Template for backend environment variables
│   ├── package.json
│   └── server.js                  # Express app entrypoint & CORS setup
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HabitCard.jsx      # Habit display card with streaks & check button
│   │   │   ├── HabitFormModal.jsx # Add/Edit habit modal form
│   │   │   ├── Navbar.jsx         # Responsive navigation bar + Dark Mode toggle
│   │   │   ├── ProgressChart.jsx  # Completion Ring, Weekly Bar Chart, 30-day Grid
│   │   │   ├── ProtectedRoute.jsx # Redirects unauthenticated users to /login
│   │   │   ├── ReminderBanner.jsx # Daily visual reminder for pending habits
│   │   │   ├── StatCard.jsx       # KPI summary card
│   │   │   └── Toast.jsx          # Success/error notification popup
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # Manages JWT token & logged-in user state
│   │   │   └── ThemeContext.jsx   # Manages Light / Dark theme preference
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx    # Project overview & Get Started CTA
│   │   │   ├── RegisterPage.jsx   # User sign-up form
│   │   │   ├── LoginPage.jsx      # User sign-in form
│   │   │   ├── DashboardPage.jsx  # Today's overview, checklist & mini charts
│   │   │   ├── MyHabitsPage.jsx   # All habits with search, filter, CRUD
│   │   │   ├── ProgressPage.jsx   # Weekly/monthly analytics & streak leaderboard
│   │   │   └── ProfilePage.jsx    # User info, profile update & logout
│   │   ├── services/
│   │   │   └── api.js             # Axios HTTP client with JWT request interceptor
│   │   ├── App.jsx                # React Router page routes
│   │   ├── index.css              # Design system, responsive grids & dark mode CSS
│   │   └── main.jsx               # React entry point
│   ├── .env.example               # Template for frontend environment variables
│   ├── index.html
│   ├── package.json
│   └── vite.config.js             # Vite config with /api proxy for local dev
└── docs/
    ├── RENDER_DEPLOYMENT_GUIDE.md # Step-by-step MongoDB Atlas & Render guide
    └── EXHIBITION_PREPARATION.md  # Project report content & viva Q&A
```

---

## Local Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Open `backend/.env` and set your `MONGO_URI` (from MongoDB Atlas or local MongoDB) and a strong `JWT_SECRET`, then run:
```bash
npm run dev
```
The backend API will run at `http://localhost:5000`.

### 2. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The React frontend will run at `http://localhost:5173`.

---

## Documentation
- **Deployment Guide:** [RENDER_DEPLOYMENT_GUIDE.md](docs/RENDER_DEPLOYMENT_GUIDE.md)
- **College Exhibition & Viva Guide:** [EXHIBITION_PREPARATION.md](docs/EXHIBITION_PREPARATION.md)
