# 🚀 Quick Start Commands

## 1️⃣ START THE ENTIRE SYSTEM (First Time)

### Terminal 1: Backend
```bash
cd hostel-mess-management/backend
npm install
npm start
```

### Terminal 2: MongoDB
```bash
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"
```

### Terminal 3: Frontend
```bash
cd hostel-mess-management/frontend
npm install
npm start
```

---

## 2️⃣ SUBSEQUENT TIMES (Just Run)

### Terminal 1: Backend
```bash
cd hostel-mess-management/backend
npm start
```

### Terminal 2: Frontend
```bash
cd hostel-mess-management/frontend
npm start
```

MongoDB runs as a service (auto-starts).

---

## 3️⃣ USER ACCOUNTS & PASSWORD SETUP

Public registration is disabled. Log in as a **Warden** and go to **Manage Users** (`/warden/users`) to view existing accounts or create new ones (email is required; password is optional and can be set by the user via email OTP).

To set or reset a password via email OTP, click **Forgot password? / Set password via OTP** on the login page (`/forgot-password`). If SMTP is configured (e.g. Mailtrap in `backend/.env.development`), the 6-digit OTP is emailed; otherwise it is logged in the backend console during development.

---

## 4️⃣ URLS

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

---

## 5️⃣ COMMON ISSUES & QUICK FIXES

### Port Already in Use?
```bash
# Kill Node processes
taskkill /F /IM node.exe

# Or use different port (update .env)
PORT=5001
```

### MongoDB Not Connecting?
```bash
# Check MongoDB is installed
mongosh --version

# Start it manually
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"
```

### CORS Error?
- ✅ Backend running on :5000
- ✅ Frontend .env has `REACT_APP_API_URL=http://localhost:5000/api`
- ✅ Clear browser cache & reload

---

## 6️⃣ USEFUL COMMANDS

```bash
# Backend - run in dev mode with nodemon
npm run dev

# Frontend - run on different port
PORT=3001 npm start

# Check MongoDB
mongosh

# Verify all is running
curl http://localhost:5000/api/health
```

---

## 7️⃣ PROJECT FILES TO KNOW

**Backend Core Files:**
- `server.js` - Main entry point
- `config/database.js` - MongoDB connection
- `config/jwt.js` - Token management
- `models/` - Database schemas
- `controllers/` - Business logic layer
- `routes/` - API endpoints

**Frontend Core Files:**
- `src/App.jsx` - Main app with routing
- `src/services/api.js` - API client
- `src/services/auth.service.js` - Auth logic
- `src/hooks/` - Custom React hooks
- `src/pages/` - Full page components

---

## 8️⃣ NEXT FEATURE TO IMPLEMENT

### MessCut Management Page
1. Create `frontend/src/features/messcuts/MessCutForm.jsx`
2. Create `frontend/src/features/messcuts/MessCutList.jsx`
3. Create API functions in same folder
4. Add routes for `/student/messcut` and `/secretary/messcuts`
5. Test with backend API

We're ready whenever you are!
