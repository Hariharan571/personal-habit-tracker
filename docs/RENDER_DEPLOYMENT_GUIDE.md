# Render Deployment & MongoDB Atlas Guide (Single All-in-One Service)

Follow these steps to deploy both the **React Frontend** and **Express Backend** together as **one single Render Web Service** connected to **MongoDB Atlas**.

---

## Step 1: MongoDB Atlas Setup (Already Completed)

- Cluster0 active with Network Access set to `0.0.0.0/0`.
- Database user created with **Read and write to any database** permissions.
- Connection string format:
  ```text
  mongodb+srv://hariharansaravanan006_db_user:<db_password>@cluster0.k0bwt5o.mongodb.net/personal-habit-tracker?retryWrites=true&w=majority
  ```

---

## Step 2: Push Latest Changes to GitHub

```powershell
git add .
git commit -m "Configure single-service Render deployment"
git push
```

---

## Step 3: Deploy Everything in One Render Web Service

1. Sign in to [https://render.com](https://render.com) with your GitHub account.
2. Click **New +** -> **Web Service** -> select **`personal-habit-tracker`**.
3. Configure these settings:
   - **Name:** `personal-habit-tracker`
   - **Branch:** `main`
   - **Root Directory:** *(leave completely blank)*
   - **Runtime:** `Node`
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = `mongodb+srv://hariharansaravanan006_db_user:<db_password>@cluster0.k0bwt5o.mongodb.net/personal-habit-tracker?retryWrites=true&w=majority` *(replace `<db_password>` with your actual password)*
   - `JWT_SECRET` = *(a long random secret key, e.g. 32+ characters)*
   - `JWT_EXPIRES_IN` = `7d`
5. Click **Deploy Web Service**.

---

## Step 4: Test Your Live App

1. Once Render shows **Live**, click your single app URL at the top (for example: `https://personal-habit-tracker.onrender.com`).
2. Test `/api/health` (`https://your-app.onrender.com/api/health`) — it returns `{"success":true,"message":"Personal Habit Tracker API is running!"}`.
3. Open your main URL (`https://your-app.onrender.com`), register an account, add habits, mark completions, and check the **Progress** page!
   *(Note: On Render's free tier, the service sleeps after 15 minutes of inactivity, so the first visit after sleeping takes 30–50 seconds to wake up.)*
