# Render Deployment & MongoDB Atlas Guide

Follow these beginner-friendly steps to deploy your **Personal Habit Tracker** online using **MongoDB Atlas** (database) and **Render** (backend + frontend hosting).

---

## Step 1: Create a Free MongoDB Atlas Database

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and sign up for a free account.
2. Create a new **M0 Free Shared Cluster**.
3. Under **Database Access**:
   - Click **Add New Database User**.
   - Choose **Password** authentication, enter a username (e.g., `habituser`) and a strong password, and grant **Read and write to any database**.
   - Save the username and password safely (avoid special characters like `@` or `#` in the password, or URL-encode them).
4. Under **Network Access**:
   - Click **Add IP Address** -> select **Allow Access from Anywhere (`0.0.0.0/0`)** so Render's servers can connect.
5. Click **Connect** -> **Drivers** -> copy your **Connection String**:
   ```text
   mongodb+srv://habituser:<password>@cluster0.xxxxx.mongodb.net/personal-habit-tracker?retryWrites=true&w=majority
   ```
   Replace `<password>` with your database user password.

---

## Step 2: Push Your Project to GitHub

1. Create a new repository on GitHub (e.g., `personal-habit-tracker`).
2. Make sure `.gitignore` is in the root folder so `node_modules/` and `.env` files are **never** uploaded.
3. Commit and push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial Personal Habit Tracker MERN app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/personal-habit-tracker.git
   git push -u origin main
   ```

---

## Step 3: Deploy the Backend on Render (Web Service)

1. Sign in to [https://render.com](https://render.com) with your GitHub account.
2. Click **New +** -> **Web Service**.
3. Connect your `personal-habit-tracker` GitHub repository.
4. Configure the Web Service settings:
   - **Name:** `personal-habit-tracker-api`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. Scroll down to **Environment Variables** and add:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = *(your MongoDB Atlas connection string)*
   - `JWT_SECRET` = *(a long random secret string, e.g., 32+ characters)*
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `http://localhost:5173` *(we will update this right after deploying the frontend)*
6. Click **Create Web Service**.
7. Wait for the build to finish. Copy your live backend URL (for example: `https://personal-habit-tracker-api.onrender.com`).
8. Test the health endpoint in your browser:
   `https://personal-habit-tracker-api.onrender.com/api/health`
   You should see: `{"success":true,"message":"Personal Habit Tracker API is running!"}`.

---

## Step 4: Deploy the Frontend on Render (Static Site)

1. On Render, click **New +** -> **Static Site**.
2. Select the same `personal-habit-tracker` GitHub repository.
3. Configure the Static Site settings:
   - **Name:** `personal-habit-tracker-ui`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Add an **Environment Variable**:
   - `VITE_API_URL` = `https://personal-habit-tracker-api.onrender.com/api` *(replace with your actual backend URL + `/api`)*
5. Click **Create Static Site**.
6. **Important for React Router:** After the Static Site is created, go to **Redirects/Rewrites** in the Render dashboard and add:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
   *(This ensures refreshing pages like `/dashboard` or `/progress` works without a 404 error.)*
7. Copy your live frontend URL (for example: `https://personal-habit-tracker-ui.onrender.com`).

---

## Step 5: Connect CORS Between Frontend & Backend

1. Open your **Backend Web Service** (`personal-habit-tracker-api`) in Render.
2. Go to **Environment** -> edit `CLIENT_URL`:
   ```text
   https://personal-habit-tracker-ui.onrender.com
   ```
   *(Do not include a trailing slash `/`).*
3. Save changes. Render will automatically redeploy the backend with the updated CORS origin.

---

## Step 6: Test the Deployed Application

1. Open your frontend URL (`https://personal-habit-tracker-ui.onrender.com`).
2. Click **Get Started Free** and register a new user account.
3. Add 2–3 habits (e.g., *Studying*, *Drinking Water*, *Reading Books*).
4. Mark a habit as completed on the Dashboard and check the success toast and updated percentage.
5. Visit **Progress** to verify the weekly chart, monthly grid, and streak table.
6. Refresh the page and verify your session and MongoDB data persist!
   *(Note: On Render's free tier, the backend sleeps after 15 minutes of inactivity, so the very first request after waking up may take 30–50 seconds.)*
