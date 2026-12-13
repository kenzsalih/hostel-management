# Backend API Documentation

## Server & Health Check
- Base URL: `http://localhost:5000/api`
- Health Check: `GET /api/health`
- Database: MongoDB (`MONGO_URI`)

---

## API Endpoints

### Authentication (`/api/auth`)
- `POST   /api/auth/login` - Login user (returns JWT + user)
- `GET    /api/auth/me` - Get current user (protected)
- `GET    /api/auth/users` - List users without passwords, optional `?role=` filter (`warden`)
- `POST   /api/auth/users` - Create user (`warden`; `email` required, `password` optional — sends setup OTP if omitted)
- `POST   /api/auth/forgot-password` - Request 6-digit password reset/setup OTP via email
- `POST   /api/auth/reset-password` - Verify email OTP and set a new password
- `POST   /api/auth/register` - Public registration (disabled, returns `403`)

### Mess Cuts (`/api/mess-cut`)
- `POST   /api/mess-cut/apply` - Apply for mess cut (`student`)
- `GET    /api/mess-cut/my` - Get logged-in student's mess cuts (`student`)
- `GET    /api/mess-cut/pending` - Get pending mess cut requests (`mess_secretary`)
- `PATCH  /api/mess-cut/:id/approve` - Approve request (`mess_secretary`)
- `PATCH  /api/mess-cut/:id/reject` - Reject request (`mess_secretary`)

### Expenses (`/api/expenses`)
- `POST   /api/expenses` - Add expense (`mess_secretary`)
- `GET    /api/expenses/monthly?month=YYYY-MM` - Get monthly expenses & category breakdown (`mess_secretary`, `warden`)
- `GET    /api/expenses/all` - Get all expenses (`warden`)

### Billing (`/api/billing`)
- `POST   /api/billing/generate` - Generate monthly bills (`warden`)
- `GET    /api/billing/my` - Get logged-in student's bills (`student`)
- `PATCH  /api/billing/pay` - Mark bill as paid (`student`)

### Announcements (`/api/announcements`)
- `POST   /api/announcements` - Create announcement (`mess_secretary`, `cook`, `warden`)
- `GET    /api/announcements` - Get announcements (`student`, `mess_secretary`, `cook`, `warden`)

### Cook (`/api/cook`)
- `GET    /api/cook/meal-count` - Get today's meal count (`cook`)

---

## Authentication Header
All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## Environment Configuration

See [backend/.env.example](backend/.env.example):
```env
MONGO_URI=mongodb://localhost:27017/hostel-mess
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
PORT=5000
NODE_ENV=development

# Optional SMTP (logs OTP to backend console in development if omitted)
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
SMTP_FROM="Wisdom Homes Hostel Mess <noreply@wisdomhomes.local>"
```
