# Eventure — Production Specification & Project Blueprint

> **Event Booking System with Two-Factor OTP Verification & Dual Role Management (User & Admin)**  
> **Status:** Planning & Initial Blueprint  
> **Target Platform:** Web (Desktop & Mobile Responsive)  
> **Architecture:** Full-stack Client/Server (Vite + React + Tailwind CSS & Express.js + MongoDB)

---

## 1. Project Introduction & Objectives

### 1.1 Overview
**Eventure** is a secure, modern event discovery and ticket reservation platform. It bridges event attendees and organizers/administrators by providing real-time event browsing, transactional ticket booking backed by dynamic seat availability calculations, and an administrative control suite for reviewing, approving, and analyzing booking requests.

### 1.2 Core Objectives
- **Security & Integrity First:** Enforce two-factor verification (2FA via 6-digit Email OTP) at critical junctures (account activation and booking confirmation).
- **Strict Role-Based Access Control (RBAC):** Distinct privileges for regular Attendees (`user`) and Event Organizers/Administrators (`admin`).
- **Real-Time Seat & Inventory Integrity:** Atomically decrement seats upon confirmation, lock seats during booking flow, and restore capacity on cancellation/rejection.
- **Auditable Lifecycle:** Clear status workflows for bookings (`pending`, `confirmed`, `rejected`, `cancelled`) and payments (`unpaid`, `paid`, `refunded`).
- **Responsive & Accessible UI:** Modern, low-cognitive-load design adhering to WCAG 2.2 AA standards, built with Tailwind CSS and React.

---

## 2. Technical Stack & System Architecture

```
+-------------------------------------------------------------+
|                     Client (React + Vite)                   |
|  Tailwind CSS · React Router DOM · React Context API · Axios |
+-------------------------------------------------------------+
                              |
                     HTTPS / JSON REST API
                              |
+-------------------------------------------------------------+
|                Backend (Express.js / Node.js)                |
|  MVC Pattern · JWT Auth & RBAC · Express Validator · Bcrypt  |
+-------------------------------------------------------------+
               |                              |
               v                              v
+-------------------------------+   +-------------------------+
|     Database (MongoDB/Atlas)  |   |   Nodemailer Email Svc   |
|   Mongoose ODM · Transactions |   |    (Gmail SMTP Relay)   |
+-------------------------------+   +-------------------------+
```

### 2.1 Backend
- **Runtime & Framework:** Node.js (v18+) with Express.js.
- **Design Pattern:** MVC (Model, View/DTO, Controller) with separate Service/Repository layers for clean business logic isolation.
- **Database:** MongoDB via Mongoose ODM (cloud-hosted MongoDB Atlas or local daemon).
- **Authentication & Security:**
  - Password hashing with `bcryptjs` (salt rounds: 12).
  - Stateless JSON Web Tokens (`jsonwebtoken`) with expiration, stored securely.
  - Middleware for Route Protection (`authMiddleware`) and Admin Verification (`adminMiddleware`).
  - Rate limiting with `express-rate-limit` on sensitive auth and OTP endpoints.
  - CORS, `helmet` header hardening, and strict input validation via `express-validator`.
- **Mailing Service:** `nodemailer` with Gmail SMTP relay for transactional emails (Account Activation OTP, Booking Verification OTP, Status Notices).

### 2.2 Frontend
- **Framework & Bundler:** React 18+ powered by Vite for instant HMR and optimized production bundles.
- **Styling & Design System:** Tailwind CSS v3/v4 with consistent 8px spacing scale, CSS variables for theme tokens, and mobile-first responsive design.
- **Routing:** `react-router-dom` (v6+) with protected route wrappers (`RequireAuth`, `RequireAdmin`).
- **State Management:** React Context API + Custom Hooks (`AuthContext`, `ToastContext`, `BookingContext`).
- **HTTP Client:** `axios` with global request/response interceptors to attach bearer tokens and intercept `401 Unauthorized` states gracefully.
- **Icons & UI Utilities:** `lucide-react` for clean SVG iconography, `clsx` and `tailwind-merge` for robust class handling.

### 2.3 Development Orchestration
- Root `package.json` utilizing `concurrently` to run both Express backend (`npm run server`) and React client (`npm run client`) via a single command (`npm run dev`).

---

## 3. Database Schema Design (Mongoose Models)

### 3.1 User Schema (`models/User.js`)
```javascript
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
  isVerified: { type: Boolean, default: false },
  phone: { type: String, trim: true },
  avatarUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### 3.2 Event Schema (`models/Event.js`)
```javascript
{
  title: { type: String, required: true, trim: true, index: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Technology', 'Music', 'Business', 'Sports', 'Workshop', 'Arts', 'Other'],
    index: true 
  },
  date: { type: Date, required: true, index: true },
  time: { type: String, required: true }, // e.g. "18:30"
  location: {
    venue: { type: String, required: true },
    city: { type: String, required: true, index: true },
    address: { type: String, required: true },
    coordinates: { lat: Number, lng: Number }
  },
  price: { type: Number, required: true, min: 0 },
  totalSeats: { type: Number, required: true, min: 1 },
  availableSeats: { type: Number, required: true, min: 0 },
  imageUrl: { type: String, required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['draft', 'active', 'cancelled', 'completed'], 
    default: 'active',
    index: true 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### 3.3 Booking Schema (`models/Booking.js`)
```javascript
{
  bookingRef: { type: String, required: true, unique: true, uppercase: true }, // e.g. "EVT-8F92A1"
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  ticketCount: { type: Number, required: true, min: 1, max: 10 },
  totalAmount: { type: Number, required: true, min: 0 },
  bookingStatus: { 
    type: String, 
    enum: ['pending', 'confirmed', 'rejected', 'cancelled'], 
    default: 'pending',
    index: true 
  },
  paymentStatus: { 
    type: String, 
    enum: ['unpaid', 'paid', 'refunded'], 
    default: 'unpaid',
    index: true 
  },
  isOtpVerified: { type: Boolean, default: false },
  adminRemarks: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### 3.4 OTP Verification Schema (`models/OTP.js`)
```javascript
{
  email: { type: String, required: true, lowercase: true, index: true },
  otpHash: { type: String, required: true }, // Hashed using bcrypt or crypto
  purpose: { 
    type: String, 
    enum: ['signup_verification', 'booking_confirmation', 'password_reset'], 
    required: true 
  },
  relatedId: { type: mongoose.Schema.Types.ObjectId, default: null }, // e.g., temporary booking ID
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },       // reservation payload if held prior to verification
  expiresAt: { type: Date, required: true, index: { expires: '10m' } } // Auto-cleared by MongoDB TTL
}
```

---

## 4. API Endpoints Specification

### 4.1 Authentication (`/api/auth`)
| Method | Endpoint | Access | Purpose | Request Body | Response Payload |
|---|---|---|---|---|---|
| `POST` | `/register` | Public | Register new account & dispatch OTP | `{ name, email, password }` | `{ success: true, message: "OTP sent to email" }` |
| `POST` | `/verify-signup-otp` | Public | Verify 6-digit OTP & activate user | `{ email, otp }` | `{ token, user: { id, name, email, role } }` |
| `POST` | `/login` | Public | Authenticate user & return JWT | `{ email, password }` | `{ token, user: { id, name, email, role } }` |
| `POST` | `/resend-otp` | Public | Resend OTP code with rate limit | `{ email, purpose }` | `{ success: true, message: "New OTP dispatched" }` |
| `GET` | `/me` | Protected | Fetch current authenticated profile | Header: `Bearer <token>` | `{ user }` |

### 4.2 Events (`/api/events`)
| Method | Endpoint | Access | Purpose | Query / Body |
|---|---|---|---|---|
| `GET` | `/` | Public | List active events with filters & search | `?search=&category=&city=&minPrice=&maxPrice=&page=1&limit=10` |
| `GET` | `/:id` | Public | Get single event details with organizer info | None |
| `POST` | `/` | Admin | Create a new event | `{ title, description, category, date, time, location, price, totalSeats, imageUrl }` |
| `PUT` | `/:id` | Admin | Update event details | Partial/full event payload |
| `DELETE`| `/:id` | Admin | Soft delete or cancel an event | None |

### 4.3 Bookings (`/api/bookings`)
| Method | Endpoint | Access | Purpose | Body / Action |
|---|---|---|---|---|
| `POST` | `/initiate` | User | Submit booking request & send booking OTP | `{ eventId, ticketCount }` |
| `POST` | `/verify-booking` | User | Verify OTP & transition booking to `pending` | `{ bookingRef / tempToken, otp }` |
| `GET` | `/my-bookings` | User | View logged-in user's bookings | Supports pagination & status filter |
| `PATCH`| `/:id/cancel` | User | Cancel user's own booking (releases seats) | `{ reason }` |
| `GET` | `/admin/all` | Admin | View all bookings across system | Query: `?status=&eventId=&page=` |
| `PATCH`| `/admin/:id/status`| Admin | Confirm or reject a booking | `{ status: 'confirmed' \| 'rejected', remarks }` |
| `PATCH`| `/admin/:id/payment`| Admin| Update payment state | `{ paymentStatus: 'paid' \| 'unpaid' \| 'refunded' }` |

### 4.4 Analytics (`/api/analytics`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/admin/overview` | Admin | Total revenue, seat occupancy rate, pending booking count, upcoming events count |
| `GET` | `/admin/revenue-chart`| Admin | Monthly/weekly aggregation of sales and tickets |

---

## 5. End-to-End Operational Workflows

### 5.1 Registration & Activation (2FA Signup)
1. User submits form (`name`, `email`, `password`) via `/register`.
2. Backend validates input, hashes password with `bcrypt`, creates inactive User record (`isVerified: false`).
3. 6-digit numeric OTP is generated, hashed, and stored in `OTP` collection with 10-minute TTL.
4. Nodemailer delivers a styled email containing the OTP code.
5. User enters OTP on frontend modal/page; backend verifies code, sets `isVerified: true`, generates JWT, and logs the user in.

```
[User Form] -> [POST /register] -> [Hash Pwd & Save Inactive]
                                          |
                                   [Generate 6-digit OTP]
                                          |
                                   [Send Gmail SMTP]
                                          v
[User Enters OTP] -> [POST /verify-signup-otp] -> [Activate & Issue JWT]
```

### 5.2 Event Booking & 2FA Confirmation
1. Attendee selects event, picks number of tickets (`ticketCount`).
2. Client checks `ticketCount <= availableSeats`.
3. User triggers `/api/bookings/initiate`.
4. Backend checks seat availability atomically, creates a temporary pending reservation, and dispatches a Booking Confirmation OTP to user's registered email.
5. User provides the OTP code -> `/api/bookings/verify-booking`.
6. Upon OTP verification, booking status is marked `pending` (awaiting admin confirmation or paid confirmation), and seats are temporarily reserved.
7. Admin receives notification/sees request on Admin Dashboard.

### 5.3 Admin Approval & Inventory Lifecycle
1. Admin reviews booking queue (`/admin/bookings`).
2. **On Approval (`confirmed`):**
   - Available seats in `Event` are definitively deducted (`availableSeats -= ticketCount`).
   - Booking status updated to `confirmed`.
   - Confirmation email with booking reference number and event voucher sent to user.
3. **On Rejection (`rejected`):**
   - Booking marked `rejected`.
   - Seats restored/unlocked in `Event`.
   - Rejection notice email sent with reason.
4. **On User Cancellation:**
   - Permitted only if event date is in the future.
   - Status updated to `cancelled`; seats restored to `availableSeats`.

---

## 6. Frontend Structure & UI Experience

### 6.1 Design Tokens & Guidelines
- **Color Palette:**
  - Primary / Brand: Indigo / Violet tones (`#4F46E5`, `#6366F1`)
  - Accent / Highlights: Amber / Orange (`#F59E0B`)
  - Neutrals: Slate / Zinc (`#0F172A`, `#1E293B`, `#F8FAFC`)
  - Semantic: Emerald (Confirmed/Success), Rose (Cancelled/Rejected), Amber (Pending)
- **Typography:** Inter / sans-serif with fluid headline sizing using `clamp()`.
- **Spacing:** Strict 8px grid (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`).
- **Feedback:** Floating toast notifications, skeleton loaders for event cards, and zero layout shift (`aspect-ratio` on all event banners).

### 6.2 Key Pages & Views
1. **Navbar & Footer:** Global branding, responsive mobile drawer, role-aware navigation (Attendee vs Admin tabs), User Avatar with dropdown.
2. **Home Page (`/`):** Hero search banner, category chips (Music, Tech, etc.), featured events grid, filters (Date, Price slider, Location).
3. **Event Details (`/events/:id`):** Full-bleed banner, rich description, venue map preview, seat counter widget, sticky "Book Ticket" card.
4. **Authentication (`/login`, `/register`, `/verify-otp`):** Clean forms with instant validation, password reveal toggles, OTP input boxes with countdown timer and resend trigger.
5. **Attendee Dashboard (`/dashboard`):** Active tickets, booking history, status tags (`pending`, `confirmed`, `cancelled`), cancellation trigger modal, PDF/Voucher print view.
6. **Admin Dashboard (`/admin`):**
   - Metric cards: Total Revenue, Total Bookings, Active Events, Pending Approvals.
   - Event Management Suite: Data table with Create/Edit modals, image upload/URL picker, seat manager.
   - Booking Request Management: Filterable table with one-click "Approve", "Reject", and "Mark Paid" actions.
   - Analytics view: Simple visual breakdown of popular categories and sales trajectory.
7. **Payment & Confirmation Screens:** Clean status pages (`/payment/success`, `/payment/failed`) for clear feedback.

---

## 7. Directory & Workspace Structure

```
Eventure/
├── PROJECT.md                     # Comprehensive Master Specification (This document)
├── README.md                      # Quickstart and setup instructions
├── package.json                   # Root package orchestrating client & server
├── .gitignore
│
├── server/                        # Express Backend
│   ├── package.json
│   ├── .env.example
│   ├── server.js                  # Entry point (port listener & DB connection)
│   ├── config/
│   │   ├── db.js                  # Mongoose connection logic
│   │   └── mailer.js              # Nodemailer transporter configuration
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Booking.js
│   │   └── OTP.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── bookingController.js
│   │   └── analyticsController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── analyticsRoutes.js
│   ├── middlewares/
│   │   ├── authMiddleware.js      # JWT verification & req.user injection
│   │   ├── adminMiddleware.js     # Admin role verification
│   │   └── errorMiddleware.js     # Centralized error handler
│   └── utils/
│       ├── generateOtp.js
│       ├── emailTemplates.js      # HTML templates for OTP and booking status
│       └── tokenUtils.js
│
└── client/                        # React Frontend (Vite)
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css              # Design tokens & Tailwind directives
        ├── api/
        │   ├── axiosClient.js     # Interceptor attaching JWT
        │   ├── authApi.js
        │   ├── eventApi.js
        │   ├── bookingApi.js
        │   └── analyticsApi.js
        ├── context/
        │   ├── AuthContext.jsx    # User session, login, logout, role check
        │   └── ToastContext.jsx   # Global alert toasts
        ├── components/
        │   ├── common/            # Button, Input, Modal, Loader, Badge, Card
        │   ├── layout/            # Navbar, Footer, Sidebar, AdminLayout
        │   └── events/            # EventCard, EventFilters, BookingModal, OtpModal
        └── pages/
            ├── Home.jsx
            ├── EventDetails.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── VerifyOtp.jsx
            ├── UserDashboard.jsx
            ├── AdminDashboard.jsx
            ├── AdminEvents.jsx
            ├── AdminBookings.jsx
            └── NotFound.jsx
```

---

## 8. Environment Variables Specification

### 8.1 Backend (`server/.env.example`)
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/eventure?retryWrites=true&w=majority

# JWT Authentication
JWT_SECRET=super_secret_jwt_key_change_in_production_min32chars
JWT_EXPIRES_IN=7d

# Gmail SMTP Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_character_app_password
SMTP_FROM_NAME="Eventure Notifications"
SMTP_FROM_EMAIL=your_email@gmail.com
```

### 8.2 Frontend (`client/.env.example`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 9. Phased Step-by-Step Implementation Plan

- [ ] **Phase 1: Project Scaffolding & Core Architecture**
  - Initialize root `package.json` with `concurrently`.
  - Scaffold Express backend with modular folder structure, Mongoose setup, and security middleware.
  - Scaffold Vite React client with Tailwind CSS, Lucide icons, and Axios client.

- [ ] **Phase 2: Authentication, Security & 2FA OTP System**
  - Implement Mongoose models (`User`, `OTP`).
  - Configure Nodemailer with Gmail SMTP and styled HTML OTP templates.
  - Build Auth controller (`register`, `verify-otp`, `login`, `me`).
  - Build Frontend Auth screens (`Login`, `Register`, `VerifyOtp`) and `AuthContext`.

- [ ] **Phase 3: Event Management Engine**
  - Implement `Event` model with validation and search indexes.
  - Develop CRUD endpoints for Events with Admin-only mutation guards.
  - Create Home page with category pills, price range, search bar, and responsive grid.
  - Build interactive `EventDetails` view with dynamic seat counters.

- [ ] **Phase 4: Transactional Booking Engine & 2FA Ticket Confirmation**
  - Implement `Booking` model with unique alphanumeric reference codes.
  - Implement two-step booking: `/initiate` (dispatches OTP) and `/verify-booking` (confirms intent).
  - Build modal flow on client for booking ticket counter, total price computation, and OTP input.
  - Handle atomic seat availability checks to prevent overbooking.

- [ ] **Phase 5: User & Admin Dashboards**
  - Implement Attendee Dashboard (`/dashboard`) showing tickets with live status badges and cancellation actions.
  - Implement Admin Dashboard (`/admin`) with KPI cards (Revenue, Bookings, Events), Event management datatable, and Booking review controls (Approve/Reject/Paid).
  - Automated status notification emails sent when Admin approves or rejects a booking.

- [ ] **Phase 6: Verification, QA & Polishing**
  - End-to-end testing of complete user lifecycle (Registration -> OTP -> Booking -> OTP -> Admin Review -> Email Notice).
  - Verify responsive layout on mobile (320px–425px), tablet (768px), and desktop (1024px+).
  - Verify WCAG color contrast, form validation error hints, and robust loading skeletons.

