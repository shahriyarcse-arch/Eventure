# Eventure — Full-Stack MERN Event Discovery & Booking Platform

[![Node.js Version](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-18%2B-blue.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6%2B-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3%2B-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Eventure** is an enterprise-grade full-stack event discovery, ticket reservation, and management platform built on the MERN stack (MongoDB, Express, React, Node.js) with Vite, Tailwind CSS, Lucide icons, and 2-Factor OTP verification.

---

## 🌟 Key Features

### 🎟️ Attendee Experience
- **Cinematic Discovery:** High-impact, responsive dark-themed hero banner with real-time debounced keyword search.
- **Dynamic Category & City Filters:** Instant multi-facet filtering (Technology, Music, Business, Workshop, Sports, Arts).
- **Seat Availability Meter:** Visual progress bars displaying remaining capacity, occupancy percentage, and low-capacity indicators.
- **2-Factor OTP Ticket Reservation:** Guaranteed race-condition-free reservations backed by atomic MongoDB seat locking (`$gte` & `$inc`) and 6-digit email confirmation codes.
- **Multi-Ticket Booking:** Reserve 1 to 10 tickets per transaction with unique reference codes (`EVT-XXXXXX`).
- **Personal Dashboard:** Live tracking of all booking requests, payment status, and instant self-service ticket cancellation with atomic seat refunds.

### 🛡️ Admin & Organizer Oversight
- **Executive Analytics:** High-performance MongoDB Aggregation pipeline reporting Total Revenue, Paid Clients, Seat Utilization Rate, and monthly revenue trends.
- **Event Lifecycle Management:** Full CRUD management (Create, Read, Update, Delete) with custom dates, venues, categories, ticket pricing, and seat counts.
- **Booking Workflow Control:** Approve, reject, or mark payments as `paid`, `unpaid`, or `refunded` with automated attendee email updates.
- **Role-Based Access Control (RBAC):** Server-side route guards enforcing administrative permissions.

---

## 🏗️ Architecture & Tech Stack

```
Eventure/
├── Backend/                 # Express.js REST API + MongoDB Mongoose
│   ├── config/              # Mailer and Nodemailer dev stub
│   ├── controllers/         # Business logic (Auth, Events, Bookings, Analytics)
│   ├── database/            # MongoDB Atlas connection
│   ├── middleware/          # JWT Auth, Admin RBAC, Error Handler, ID Validator
│   ├── models/              # User, Event, Booking, OTP schemas
│   ├── routes/              # Express API Route definitions
│   ├── utils/               # OTP generator, JWT utils, HTML email templates
│   ├── seed.js              # Database seed script
│   └── test-e2e.js          # Automated 23-test End-to-End test suite
└── Frontend/                # React 18 + Vite SPA
    ├── src/
    │   ├── components/      # Common UI primitives, Event cards, Layouts
    │   ├── context/         # AuthContext & ToastContext
    │   ├── pages/           # Home, EventDetails, Dashboards, Auth, Payment pages
    │   └── services/        # Centralized Axios API client and domain services
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v18.0.0 or higher
- **MongoDB** cluster URI (Atlas or Local MongoDB)

### 2. Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT Secret
npm run seed     # Populate 6 demo events and test accounts
npm run dev      # Start backend on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd ../Frontend
npm install
cp .env.example .env
npm run dev      # Start Vite dev server on http://localhost:5173
```

---

## 🔑 Pre-Configured Demo Credentials

After running `npm run seed`:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@eventure.com` | `Admin@123` | Full Event & Booking Administration |
| **Attendee** | `demo@eventure.com` | `User@123` | Ticket Booking & Personal Dashboard |

---

## 🧪 Automated Testing

Eventure includes an automated 23-point End-to-End integration test suite testing all endpoints, atomic seat updates, and security layers:

```bash
cd Backend
npm test
```

---

## 📄 License
This project is open-source and licensed under the [MIT License](LICENSE).
