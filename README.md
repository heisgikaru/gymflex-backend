# GymFlex — Location-Based Gym Discovery & Flexible Day-Pass Booking System

**Student:** Mark Waweru Gikaru  
**Course:** APT 4900A — Final-Term Project  
**Supervisor:** Prof. Stanley Githinji  
**SDG Alignment:** SDG 3 (Good Health and Well-Being) & SDG 9 (Industry, Innovation and Infrastructure)

## Overview
GymFlex is a full-stack MERN web application that connects gym seekers with local fitness hosts. Clients can browse nearby gyms on an interactive map, view live spot availability, and pay for flexible day passes via M-Pesa or card, while gym hosts can list facilities and approve incoming paid bookings in real time.

## Tech Stack
- **Frontend:** React (Vite), React Router, Leaflet.js (`react-leaflet`), Axios, `@paystack/inline-js`
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), bcryptjs
- **Database:** MongoDB Atlas with Mongoose ODM (`User`, `Gym`, `Booking`)
- **Payments:** Paystack API (Test Mode — KES mobile money/M-Pesa and card)

## Project Structure
- `GYMFLEX BACKEND/` — Express REST API, Mongoose models (`User.js`, `Gym.js`, `Booking.js`), auth middleware, and routes (`authRoutes.js`, `gymRoutes.js`, `bookingRoutes.js`, `paymentRoutes.js`)
- `frontend/` — React + Vite client (`Dashboard.jsx`, `MyBookings.jsx`, `AddGym.jsx`, `Login.jsx`, `Register.jsx`, `checkoutModal.jsx`, `HostApprovalPrompt.jsx`)

## How to Run Locally

### Backend
1. Open the backend directory and install dependencies:
   ```bash
   cd "GYMFLEX BACKEND"
   npm install
   ```
2. Create a `.env` file in the backend root (never commit this file):
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PAYSTACK_SECRET_KEY=your_paystack_test_secret_key
   ```
3. Start the server:
   ```bash
   node server.js
   ```
   The API runs on `http://localhost:5000`.

### Frontend
1. Open the frontend directory and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file in `frontend/`:
   ```env
   VITE_PAYSTACK_PUBLIC_KEY=your_paystack_test_public_key
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The app runs on `http://127.0.0.1:3000`.

## Database & Dynamic Data / Statistics Endpoints
GymFlex uses **MongoDB** so all displayed gym counts, available capacities, and booking statuses are retrieved dynamically rather than hard-coded:

- **`GET /api/gyms`** — Queries `Gym.find()` from the `gyms` collection to return all listed facilities, total count, pricing, coordinates, and live `capacityLimit` spot availability.
- **`POST /api/payments/verify`** — Verifies the Paystack transaction reference via `https://api.paystack.co/transaction/verify/:reference` and creates a `PAID` booking document queued as `PENDING_HOST_APPROVAL`.
- **`GET /api/payments/host/pending`** — Queries `Booking.find({ gym: { $in: gymIds }, paymentStatus: 'PAID', hostApprovalStatus: 'PENDING_HOST_APPROVAL' })` to power the live incoming prompt count and list on the Host Dashboard. - **`PATCH /api/payments/host/respond/:passId`** — Updates `hostApprovalStatus` to `APPROVED` (or `DECLINED`) and atomically decrements the gym's available spots using `Gym.findByIdAndUpdate(id, { $inc: { capacityLimit: -1 } })`.
- **`GET /api/payments/my-bookings`** — Returns the logged-in client's bookings populated with gym details and live approval status badges.