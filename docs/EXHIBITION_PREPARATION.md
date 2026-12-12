# College React Lab Exhibition — Project Documentation & Viva Guide

**Project Name:** Personal Habit Tracker  
**Tagline:** *Build Better Habits, One Day at a Time.*

---

## 1. Project Abstract

The **Personal Habit Tracker** is a full-stack web application built using the **MERN stack** (MongoDB, Express.js, React.js, Node.js) that helps individuals build positive routines, maintain daily consistency, and monitor long-term personal growth. Users can register securely, create daily or weekly habits organized by category, mark habits complete each day without duplicate records, view visual reminders for pending tasks, and track automatic streak calculations alongside weekly and monthly analytics charts.

---

## 2. Problem Statement

Many students and working individuals struggle to stay consistent with daily goals such as studying, reading, exercising, drinking enough water, or practicing coding. Traditional methods like paper checklists, sticky notes, or generic to-do apps do not preserve historical completion patterns, calculate consecutive streaks, or show weekly and monthly progress trends in one clean dashboard.

---

## 3. Project Objectives

- Provide a simple, responsive web dashboard where users can manage personal habits.
- Secure user data with password hashing (`bcryptjs`) and token-based authentication (`JWT`).
- Track daily habit completions accurately by calendar date while preventing duplicate logs.
- Automatically calculate each habit's **current streak** and **longest streak**.
- Present actionable progress analytics using weekly bar charts, completion rings, and 30-day consistency grids.

---

## 4. Proposed System

The proposed system is a centralized client-server web application:
- **Frontend (React.js + React Router + Axios):** Provides an interactive, responsive user interface with Light and Dark modes, protected routes, live filtering, and data visualizations.
- **Backend (Node.js + Express.js):** Exposes structured REST APIs for authentication, habit CRUD operations, daily completion toggling, and progress analytics.
- **Database (MongoDB + Mongoose):** Stores user accounts, habit definitions, and unique per-date completion records with strict user ownership checks.

---

## 5. Existing System vs. Proposed System

| Aspect | Existing System (Paper / Basic Notes) | Proposed System (Personal Habit Tracker) |
| :--- | :--- | :--- |
| **Accessibility** | Limited to physical notebook or single device | Accessible anytime from desktop, tablet, or mobile browser |
| **Streak Tracking** | Must be counted manually | Automatically computes current and longest streaks |
| **Analytics** | No visual charts or completion rates | Daily ring, 7-day bar chart, and 30-day activity heatmap |
| **Data Safety** | Easily lost or unorganized | Stored safely in MongoDB with authenticated access |
| **Reminders** | Static list with no progress feedback | Dynamic visual reminders for pending daily habits |

---

## 6. Technologies Used and Their Purposes

- **React.js:** Builds reusable UI components and manages dynamic screen updates without full page reloads.
- **React Router:** Enables smooth multi-page navigation (`/`, `/login`, `/register`, `/dashboard`, `/habits`, `/progress`, `/profile`).
- **HTML5 & CSS3:** Structures semantic web pages and styles a responsive productivity layout with dark mode support.
- **Axios:** Sends HTTP requests (GET, POST, PUT, DELETE) from React to the Express backend and attaches JWT tokens automatically.
- **Node.js:** Executes JavaScript on the server side.
- **Express.js:** Minimalist web framework used to define REST API routes, middleware, and error handling.
- **MongoDB & Mongoose:** NoSQL document database and schema modeling library used to store Users, Habits, and HabitCompletions.
- **JWT (JSON Web Tokens):** Verifies logged-in users on protected API endpoints.
- **bcryptjs:** Securely hashes user passwords before saving them to MongoDB.
- **Render & MongoDB Atlas:** Cloud platforms used to host the live application and database.

---

## 7. Main Features

1. **User Authentication:** Registration, login, profile updates, logout, and route protection.
2. **Habit Management:** Create, edit, delete, search, and filter habits by category and frequency (Daily or Weekly).
3. **Daily Habit Tracking:** Dedicated Dashboard list for habits scheduled today with one-click completion toggling.
4. **Automatic Streaks:** Tracks active consecutive scheduled days (`currentStreak`) and best-ever streak (`longestStreak`).
5. **Progress & Charts:** Completion ring, 7-day bar chart, 30-day consistency grid, and category summary.
6. **Visual Reminders & Toasts:** Highlights remaining habits for today and celebrates when all daily habits are finished.
7. **Dark Mode:** One-click theme switcher saved in `localStorage`.

---

## 8. Database Explanation

The MongoDB database uses three Mongoose models:

1. **`User`:** Stores `name`, `email` (unique), hashed `password`, and `createdAt`.
2. **`Habit`:** Stores `userId` (references `User`), `title`, `description`, `category`, `frequency` (`daily` or `weekly`), `scheduledDays` (array of weekday numbers `0-6`), and `createdAt`.
3. **`HabitCompletion`:** Stores `habitId` (references `Habit`), `userId`, `completionDate` (`YYYY-MM-DD` string), `completed` (boolean), and `createdAt`.
   - **Key Design Detail:** A compound unique index `{ habitId: 1, completionDate: 1 }` ensures a habit can never have duplicate completion records for the same date.

---

## 9. System Architecture Explanation

```text
[ React Frontend (Browser) ]
        |  (HTTP / JSON + JWT Bearer Token via Axios)
        v
[ Express.js REST API (Node.js) ]
        |  --> Auth Middleware (verifies JWT)
        |  --> Controllers (Auth, Habits, Progress)
        v
[ MongoDB Atlas (Mongoose ODM) ]
        |  --> Users, Habits, HabitCompletions
```

---

## 10. Future Enhancements

- Email or browser push notifications for custom reminder times.
- Habit templates and community challenges.
- Export progress reports to CSV or PDF.
- Weekly goal targets (e.g., "Read 4 times per week" regardless of specific weekdays).

---

## 11. Conclusion

The **Personal Habit Tracker** demonstrates how the MERN stack can be used to build a practical, secure, and visually engaging real-world web application. It combines clean React UI architecture with a well-structured Express REST API and MongoDB data modeling to help users stay consistent and build better habits every day.

---

## Beginner Viva & Faculty Q&A Cheat Sheet

### What is React?
React is a JavaScript library developed by Meta for building fast, interactive user interfaces using reusable building blocks called **components** (such as `Navbar`, `HabitCard`, and `StatCard`).

### What is Node.js?
Node.js is a runtime environment that allows JavaScript to run outside the browser on a server, letting us build backend APIs using the same language as the frontend.

### What is Express.js?
Express.js is a lightweight backend framework for Node.js that simplifies creating REST API routes (like `/api/habits`), reading JSON requests, and adding authentication middleware.

### What is MongoDB?
MongoDB is a NoSQL database that stores data as flexible JSON-like documents (inside collections like `users`, `habits`, and `habitcompletions`) instead of rigid SQL tables.

### What is the MERN stack?
MERN stands for **MongoDB** (Database), **Express.js** (Backend framework), **React.js** (Frontend library), and **Node.js** (Server runtime). Together they let you build a complete full-stack web app using JavaScript end to end.

### How does the frontend communicate with the backend?
The React frontend uses **Axios** (`frontend/src/services/api.js`) to send HTTP requests (`GET`, `POST`, `PUT`, `DELETE`) with JSON data to the Express backend endpoints (`/api/auth`, `/api/habits`, `/api/progress`). The backend processes the request, talks to MongoDB, and sends back a JSON response.

### How does user authentication work?
1. When a user registers, `bcryptjs` scrambles (hashes) their password before saving it to MongoDB—so plain-text passwords are never stored.
2. When they log in, the backend compares the password hash and creates a signed **JWT (JSON Web Token)** containing the user's ID.
3. React stores that token in `localStorage` and sends it in the `Authorization: Bearer <token>` header on future requests.
4. The `protect` middleware (`authMiddleware.js`) verifies the token before allowing access to private data.

### How is habit completion stored?
Instead of storing a giant array inside each habit, each daily check-in is saved in the `HabitCompletion` collection with `habitId`, `userId`, `completionDate` (formatted as `YYYY-MM-DD`), and `completed: true/false`. Using `findOneAndUpdate` with `upsert: true` and a unique database index on `(habitId, completionDate)` prevents duplicate entries for the same habit on the same day.
