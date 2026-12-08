# MediSlot Clinic Appointment Booking System

A full-stack clinic appointment booking platform built with **React (Vite)**, **Node.js + Express.js**, and **MongoDB with Mongoose** for **ITUE301: Advanced Web Development Frameworks (Set B)**.

## Project Structure

```text
awdf/
├── backend/
│   ├── config/db.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── MediSlot_Project_Documentation.docx
└── README.md
```

## MongoDB Setup & Seeding

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or use your MongoDB Atlas URI).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
3. Seed initial doctors (4 doctors, 1 unavailable) and sample accounts:
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   **Seeded Accounts:**
   - Patient: `patient@medislot.com` / `patient123`
   - Doctor: `doctor@medislot.com` / `doctor123`

## Running the Backend

```bash
cd backend
npm start
# or: node server.js
```
The Express API runs on `http://localhost:5000`.

## Running the Frontend

1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The React app runs on `http://localhost:5173`.

---

## Task 2: Lazy Loading Bundle-Size Measurement

| Build Stage | Main JS Bundle (`index-*.js`) | Separate `DoctorPanel` Chunk |
| --- | --- | --- |
| Before `React.lazy` | `176.66 kB` (gzip: `56.88 kB`) | None (bundled in main JS) |
| After `React.lazy` + `Suspense` | `177.10 kB` (gzip: `57.23 kB`) | `DoctorPanel-Cb_-WXV0.js` (`0.85 kB`, gzip: `0.48 kB`) |

`DoctorPanel` is split into its own chunk and only downloads over the network when a user navigates to `/doctor`.

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model because it exposes resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) together with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia links.

---

## Task 5: Cache Response-Time Measurement (`GET /api/v1/doctors`)

Measured from the Express `requestLogger` middleware across 3 cache misses (after invalidation) and 3 cache hits:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 21 ms | 2 ms |
| 2 | 5 ms | 1 ms |
| 3 | 4 ms | 1 ms |
| **Average** | **10.00 ms** | **1.33 ms** |

**Interpretation:** Serving the doctor list from `node-cache` in memory avoids the MongoDB round-trip and query overhead, reducing average server response time from 10.00 ms to 1.33 ms (~7.5x faster).

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

If MediSlot runs 3 Express instances behind a load balancer, three issues arise because in-memory state violates stateless service design:
1. **`node-cache`:** Each instance has its own isolated RAM cache, so `PATCH /api/v1/doctors/:id` on Instance A only invalidates Instance A's cache while Instances B and C serve stale availability; replace `node-cache` with a shared external **Redis** cache.
2. **In-process `EventEmitter`:** Events run only inside the handling instance's memory and are lost if that instance restarts or crashes; replace it with a durable external **message broker/queue** (e.g., BullMQ with Redis or RabbitMQ) processed by background workers.
3. **Slot-clash race condition:** Two concurrent `POST /appointments` requests on different instances can both pass `findOne` before either writes; enforce a **MongoDB partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status: { $ne: 'cancelled' }` so the database atomically rejects the second insert with `11000` (409).
