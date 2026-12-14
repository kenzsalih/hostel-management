# Hostel Mess Management System (Wisdom Homes)

> **Demo / Test Project Notice:** This website is built for **testing and demonstration purposes only** with sample data — it is not intended for real-world or commercial deployment. Anyone visiting the repo can log in using the test accounts below.

## LIVE DEMO & TEST CREDENTIALS

- **Live Website:** https://hostel-management-iota-virid.vercel.app
- **Backend API:** https://hostel-management-sf4z.onrender.com/api/health *(hosted on Render's free tier — the first request after inactivity may take ~30–50 seconds to wake up)*

| Role | Name | Username | Password | Email | Roll No. |
| --- | --- | --- | --- | --- | --- |
| `warden` | Warden | `warden` | `Warden@123` | `warden@example.com` | - |
| `mess_secretary` | MessS | `messs` | `Messs@123` | `messs@example.com` | - |
| `cook` | Cook | `cook` | `Cook@123` | `cook@example.com` | - |
| `student` | Kenz Salih | `kenz_salih` | `Kenz@123` | `kenz@example.com` | `2024001` |
| `student` | Rahul Nair | `rahul` | `Student@123` | `rahul@example.com` | `2024002` |
| `student` | Ananya Menon | `ananya` | `Student@123` | `ananya@example.com` | `2024003` |
| `student` | Arjun Verma | `arjun` | `Student@123` | `arjun@example.com` | `2024004` |
| `student` | Fathima Beevi | `fathima` | `Student@123` | `fathima@example.com` | `2024005` |

---

## HOW TO START THE SYSTEM

### Backend (Node.js + MongoDB)
```bash
cd backend
npm start
# Server will run on: http://localhost:5000
```

### Frontend (React)
```bash
cd frontend
npm start
# App will open on: http://localhost:3000
```

### MongoDB (if not auto-starting)
```bash
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"
```

---

## PROJECT STRUCTURE

```
hostel-mess-management/
├── backend/                    # Node.js/Express API
│   ├── config/                # Configuration (db, jwt, env)
│   ├── middleware/            # Auth, roleAuth, error handling
│   ├── models/                # MongoDB schemas (User, MessCut, etc.)
│   ├── controllers/           # Business logic
│   ├── routes/                # API endpoints
│   ├── utils/                 # Helpers (validators, bill calculator)
│   ├── server.js              # Entry point
│   ├── package.json           # Dependencies
│   ├── .env                   # Environment variables
│   └── .env.example           # Template
│
├── frontend/                  # React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── features/          # Feature-specific logic
│   │   ├── services/          # API client & auth
│   │   ├── hooks/             # Custom React hooks
│   │   ├── styles/            # CSS files
│   │   ├── App.jsx            # Main app component
│   │   └── index.jsx          # React entry point
│   ├── public/                # Static files
│   ├── package.json           # Dependencies
│   ├── .env                   # Environment variables
│   └── .env.example           # Template
│
├── BACKEND_API.md             # API documentation
└── SETUP_STATUS.md            # Setup guide
```

---

## API ENDPOINTS

### Authentication (`/api/auth`)
```
POST   /api/auth/login            - Login user
GET    /api/auth/me               - Get current user (protected)
GET    /api/auth/users            - List users without passwords, optional ?role= (warden)
POST   /api/auth/users            - Create user with required email & optional password/OTP (warden)
POST   /api/auth/forgot-password  - Send 6-digit password OTP to email
POST   /api/auth/reset-password   - Verify OTP and set new password
POST   /api/auth/register         - Disabled (returns 403; accounts are created by warden)
```

### Mess Cuts (`/api/mess-cut`)
```
POST   /api/mess-cut/apply        - Apply for mess cut (student)
GET    /api/mess-cut/my           - Get student's mess cuts (student)
GET    /api/mess-cut/pending      - Get pending requests (mess_secretary)
PATCH  /api/mess-cut/:id/approve  - Approve request (mess_secretary)
PATCH  /api/mess-cut/:id/reject   - Reject request (mess_secretary)
```

### Expenses (`/api/expenses`)
```
POST   /api/expenses              - Add expense (mess_secretary)
GET    /api/expenses/monthly      - Get monthly summary (?month=YYYY-MM) (mess_secretary, warden)
GET    /api/expenses/all          - Get all expenses (warden)
```

### Billing (`/api/billing`)
```
POST   /api/billing/generate      - Generate monthly bills (warden)
GET    /api/billing/my            - Get student's bills (student)
PATCH  /api/billing/pay           - Mark bill as paid (student)
```

### Announcements (`/api/announcements`)
```
POST   /api/announcements         - Create announcement (mess_secretary, cook, warden)
GET    /api/announcements         - Get all announcements (all authenticated roles)
```

### Cook (`/api/cook`)
```
GET    /api/cook/meal-count       - Get today's meal count (cook)
```

---

## USER ROLES & DASHBOARDS

### 1. Student
- Apply for mess cuts
- View cut status
- View and pay bills
- View announcements
- View expenses breakdown

### 2. Mess Secretary
- Approve/reject mess cut requests
- Add grocery purchases
- Track total expenses
- Post announcements
- Generate expense reports

### 3. Cook
- View meal count (active mess cuts)
- Access grocery inventory
- Plan meals
- View announcements

### 4. Warden
- Monitor all expenses
- Generate monthly bills for students
- View existing users (filterable by role, without passwords) and create new user accounts (with required email and optional password / email OTP setup)
- View and post announcements

---

## Authentication & Security

**JWT Token-Based:**
- Tokens stored in localStorage
- Auto-attach to all API requests
- Auto-logout on token expiry
- Role-based route protection

**Password Security:**
- Bcrypt hashing (10 rounds)
- Min 6 characters
- Required uppercase, lowercase, number

---

## DATABASE MODELS

### User
- name, username, password (hashed)
- role, email
- rollNumber (for students)
- timestamps

### MessCut
- username (student)
- fromDate, toDate
- status (pending/approved/rejected)
- approvedBy, approvedOn
- rejectionReason

### Grocery
- itemName, quantity, unit
- price (per unit), purchaseLocation
- date, enteredBy
- category

### Announcement
- title, message
- postedBy, role
- priority, expiryDate

### Bill
- studentUsername
- month, totalExpense, totalStudents
- amountDue (calculated)
- status (generated/pending/paid)
- paidOn, generatedBy

---

## TECHNOLOGY STACK DETAILS

**Backend:**
- Express.js 4.18.2
- MongoDB 8.2.6
- Mongoose 7.0.0
- bcryptjs 2.4.3 (password hashing)
- jsonwebtoken 9.0.0 (JWT)
- dotenv 16.0.3 (env management)
- cors 2.8.5 (cross-origin)

**Frontend:**
- React 18.2.0
- React Router DOM 6.8.0
- Axios 1.3.0 (API client)

---

## IMPLEMENTED FEATURES

- ✅ Role-based authentication & JWT protection (`student`, `mess_secretary`, `cook`, `warden`)
- ✅ Warden user management (list users by role + create users with email & optional OTP setup)
- ✅ Forgot password / set password via 6-digit email OTP (`nodemailer` + SMTP / Mailtrap)
- ✅ Mess cut application & approval workflow
- ✅ Monthly expense tracking & category breakdown
- ✅ Automated monthly bill generation & student payment
- ✅ Cook daily meal count calculation
- ✅ Role-wide announcements

---

## ENVIRONMENT VARIABLES

### Backend (`backend/.env.development` / `backend/.env`)
```env
MONGO_URI=mongodb://127.0.0.1:27017/hostel-mess
JWT_SECRET=change_this_dev_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
PORT=5000
NODE_ENV=development

# Optional SMTP (for email OTPs; logs OTP to console in dev if omitted)
# SMTP_HOST=sandbox.smtp.mailtrap.io
# SMTP_PORT=2525
# SMTP_SECURE=false
# SMTP_USER=...
# SMTP_PASS=...
# SMTP_FROM="Wisdom Homes Hostel Mess <noreply@wisdomhomes.local>"
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## TESTING THE SYSTEM

### 1. Create Test User (via register page)
```
Name: John Student
Username: johndoe
Password: Pass123456
Role: student
```

### 2. Login
```
Username: johndoe
Password: Pass123456
```

### 3. Navigate Dashboards
- View role-specific dashboard
- All navigation working with protected routes

---

## CURRENT LIMITATIONS & NEXT

All basic CRUD operations are implemented. Features that need detailed implementation pages/forms:

- Mess Cut form + list view
- Grocery add form + inventory view
- Announcement creation & list
- Bill generation & payment interface
- Reports/Analytics views

These will have working API integration but simplified UI components for now.

---

## TROUBLESHOOTING

### Backend won't connect to MongoDB
```bash
mongod  # Start MongoDB service manually
# Or check if MongoDB service is running
```

### Frontend can't connect to backend (CORS error)
- Ensure backend is running on :5000
- Check `.env` file has correct API_URL
- Verify CORS is enabled in server.js

### EADDRINUSE error (port already in use)
```bash
# Kill process on port 5000 (backend)
taskkill /F /IM node.exe

# Or use different port - update .env
```

---

## ARCHITECTURE HIGHLIGHTS

✅ **Separation of Concerns:**
- Controllers (business logic)
- Models (data schema)
- Routes (endpoints)
- Middleware (auth, errors)

✅ **Security:**
- JWT authentication
- Role-based access control
- Password hashing
- Protected API routes

✅ **Scalability:**
- Component-based frontend
- Modular backend routes
- Database indexing ready
- Error handling throughout

✅ **Developer Experience:**
- Clear folder structure
- Reusable components & hooks
- Axios interceptors
- Environment configuration

---

##  GETTING STARTED WITH NEW FEATURES

**To add a new feature:**

1. **Backend:**
   - Create model in `models/`
   - Create controller in `controllers/`
   - Create routes in `routes/`
   - Add routes to `routes/index.js`

2. **Frontend:**
   - Create feature folder in `features/`
   - Create API file (e.g., `feature.api.js`)
   - Create components for form & list view
   - Import in relevant page component
   - Use `useFetch()` for data loading

---

## Conclusion

The full-stack application is ready for feature implementation. All infrastructure, database models, and API endpoints are in place.

**Start by implementing:**
1. Mess Cut management (form + approval)
2. Grocery tracking (add + view inventory)
3. Bill generation system

Each feature will have working API integration and role-based access control.
