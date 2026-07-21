# Employee Leave Management System

A full-stack leave management app built with **Node.js/Express/MongoDB** on the backend and **Next.js (App Router) + TypeScript + Tailwind CSS** on the frontend.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

---

### Backend Setup

```bash
cd backend
cp .env.example .env        # fill in your MONGODB_URI and JWT_SECRET
npm install
npm run seed                 # creates test users
npm run dev                  # starts on http://localhost:5000
```

#### Test credentials (after seed)
| Role     | Email                   | Password     |
|----------|-------------------------|--------------|
| Manager  | manager@company.com     | manager123   |
| Employee | priya@company.com       | employee123  |
| Employee | arjun@company.com       | employee123  |
| Employee | sneha@company.com       | employee123  |

---

### Frontend Setup

```bash
cd frontend
npm install
# .env.local is pre-configured to point to http://localhost:5000/api
npm run dev                  # starts on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) — it auto-redirects to the login page.

---

## Project Structure

```
backend/
├── server.js               # entry point
├── src/
│   ├── app.js              # Express app, middleware wiring
│   ├── config/
│   │   ├── db.js           # Mongoose connection
│   │   └── seed.js         # seed script
│   ├── models/
│   │   ├── User.js
│   │   └── Leave.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── leaveController.js
│   │   ├── dashboardController.js
│   │   └── userController.js
│   ├── routes/
│   ├── middleware/
│   │   ├── auth.js         # JWT protect + restrictTo
│   │   ├── errorHandler.js # centralised error handler
│   │   └── validate.js     # express-validator runner
│   └── utils/
│       ├── response.js     # success/error response helpers
│       └── leaveHelper.js  # countDays, datesOverlap

frontend/
├── app/
│   ├── login/page.tsx
│   ├── dashboard/
│   │   ├── employee/page.tsx
│   │   └── manager/page.tsx
├── components/
│   ├── ui/                 # Navbar, FilterBar, Pagination, StatusBadge, …
│   ├── leave/              # LeaveTable, ApplyLeaveModal
│   └── dashboard/          # AnalyticsWidget, StatsCard
├── contexts/AuthContext.tsx
├── lib/api.ts              # Axios instance with JWT interceptor
└── types/index.ts
```

---

## API Reference

Import `backend/postman_collection.json` into Postman. All endpoints expect `Content-Type: application/json`.

### Auth
| Method | Endpoint         | Auth     | Description           |
|--------|-----------------|----------|-----------------------|
| POST   | /auth/register  | None     | Register new user     |
| POST   | /auth/login     | None     | Login, returns JWT    |
| GET    | /auth/me        | Any      | Get current user      |

### Leaves
| Method | Endpoint                | Auth       | Description                   |
|--------|------------------------|------------|-------------------------------|
| GET    | /leaves                | Any        | List with filters + pagination |
| POST   | /leaves                | Employee   | Apply for leave               |
| GET    | /leaves/:id            | Any        | Get single leave              |
| PATCH  | /leaves/:id/review     | Manager    | Approve or reject             |
| PATCH  | /leaves/:id/cancel     | Employee   | Cancel own request            |

**Leave list query params:** `page`, `limit`, `status`, `employeeId` (manager only), `startDate`, `endDate`

### Dashboard
| Method | Endpoint    | Auth | Description        |
|--------|-------------|------|--------------------|
| GET    | /dashboard  | Any  | Aggregated stats   |

### Users
| Method | Endpoint    | Auth    | Description             |
|--------|-------------|---------|-------------------------|
| GET    | /users      | Manager | List all employees      |
| GET    | /users/:id  | Manager | Get employee by ID      |

---

## Architecture & Business Logic Notes

1. **Balance deduction on approval only** — the `leaveBalance` field on a User is only decremented when a manager approves a request. Pending requests do not touch the balance, so two overlapping pending requests from different employees are fine; the overlap check prevents one employee from double-booking their own time.

2. **Overlap detection** — before creating a leave, we query for any existing `pending` or `approved` request for that employee whose `startDate <= newEnd AND endDate >= newStart`. This covers all edge cases (full overlap, partial overlap, same day).

3. **Balance restore on cancel** — cancelling an approved leave increments `leaveBalance` by `numberOfDays`. Cancelling a pending request has no balance effect since the balance was never deducted.

4. **Optimistic UI** — the manager approve/reject action and employee cancel action update the UI immediately and roll back on API error, keeping the interface snappy without sacrificing correctness.

5. **Centralised error handling** — all errors flow through a single Express error handler that normalises Mongoose validation errors, duplicate-key errors, and cast errors into a consistent `{ success, message }` shape. The frontend reads `err.response.data.message` for toast notifications.
