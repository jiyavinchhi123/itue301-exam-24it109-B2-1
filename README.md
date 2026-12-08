# SwiftParcel — Courier Booking & Tracking System

## 1. Project Overview
SwiftParcel is a full-stack courier booking and tracking application built for the ITUE301 practical examination. Customers can register, log in, estimate parcel charges, book shipments from operational hubs, track or cancel their parcels, while delivery agents can manage hub availability and progress parcel delivery statuses.

## 2. Technologies Used
- **Frontend:** React 19, Vite, React Router DOM, React Context API, CSS
- **Backend:** Node.js, Express, MongoDB, Mongoose, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`, `node-cache`, Node.js `EventEmitter`

## 3. Folder Structure
```text
.
├── README.md
├── frontend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── components/ (NavBar.jsx, ParcelCard.jsx, ProtectedRoute.jsx)
│       ├── context/    (AuthContext.jsx)
│       ├── pages/      (LoginPage.jsx, BookParcelPage.jsx, MyParcelsPage.jsx, AgentPanel.jsx)
│       ├── services/   (api.js)
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── backend/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/      (db.js)
    ├── controllers/ (authController.js, hubController.js, parcelController.js)
    ├── events/      (parcelEvents.js)
    ├── listeners/   (notificationListener.js)
    ├── middleware/  (requestLogger.js, authGuard.js, authorize.js, validateParcel.js, errorHandler.js)
    ├── models/      (Customer.js, Hub.js, Parcel.js)
    ├── routes/      (authRoutes.js, hubRoutes.js, parcelRoutes.js)
    └── utils/       (AppError.js, asyncHandler.js, cache.js, seedHubs.js)
```

## 4. Installation Instructions
```powershell
# Frontend dependencies
cd frontend
npm install

# Backend dependencies
cd ../backend
npm install
```

## 5. MongoDB Configuration
1. Start a local MongoDB instance on `127.0.0.1:27017` (or configure a MongoDB Atlas connection string).
2. Seed the initial operational/non-operational hubs (`Ahmedabad Hub`, `Surat Hub`, `Vadodara Hub`):
   ```powershell
   cd backend
   npm run seed
   ```

## 6. Environment Variables
- **`frontend/.env.example`**
  ```env
  VITE_API_URL=http://localhost:5000
  ```
- **`backend/.env.example`**
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
  JWT_SECRET=replace_with_secure_secret
  ```

## 7. How to Run Frontend
```powershell
cd frontend
copy .env.example .env
npm run dev
```

## 8. How to Run Backend
```powershell
cd backend
copy .env.example .env
npm run seed
npm start
```

## 9. API Endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public |
| `POST` | `/api/v1/auth/login` | Public |
| `GET` | `/api/v1/hubs` | Public (cached 60s) |
| `PATCH` | `/api/v1/hubs/:id` | Agent |
| `POST` | `/api/v1/parcels` | Customer |
| `GET` | `/api/v1/parcels/my` | Customer |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Authenticated owner only |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent |

## 10. Richardson Maturity Model
This API operates at **Richardson Maturity Model Level 2** because it organizes endpoints around resource-based URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not implement hypermedia controls (HATEOAS) in response payloads, so it does not claim Level 3.

## 11. Bundle Size Comparison Table (Task 2 — Lazy Loading `AgentPanel`)

| Build | Main JS bundle size |
| --- | --- |
| Before lazy loading | `273.08 kB` (`gzip: 86.15 kB`) — `dist/assets/index-BUNhEyKv.js` |
| After lazy loading | `274.05 kB` (`gzip: 86.65 kB`) — `dist/assets/index-kMsN1deM.js` (separate chunk: `dist/assets/AgentPanel-BgxnKx_n.js`, `1.10 kB` / `gzip: 0.50 kB`) |

## 12. Cache Timing Table (`GET /api/v1/hubs`)
Run 6 requests in Postman against `http://localhost:5000/api/v1/hubs` (3 cold/invalidated `MISS` requests and 3 warm `HIT` requests) and replace the placeholders below with the measured Postman response times:

| Request | Cache status | Response time |
| --- | --- | --- |
| 1 | `MISS` | `<measure in Postman (ms)>` |
| 2 | `MISS` | `<measure in Postman (ms)>` |
| 3 | `MISS` | `<measure in Postman (ms)>` |
| 4 | `HIT` | `<measure in Postman (ms)>` |
| 5 | `HIT` | `<measure in Postman (ms)>` |
| 6 | `HIT` | `<measure in Postman (ms)>` |

- **Average MISS response time:** `(Request 1 + Request 2 + Request 3) / 3 = <pending measurement> ms`
- **Average HIT response time:** `(Request 4 + Request 5 + Request 6) / 3 = <pending measurement> ms`
- **Interpretation:** `<Record one sentence comparing the measured HIT average against the database-backed MISS average once captured in Postman.>`

## 13. Event-Driven Notification Explanation
When `POST /api/v1/parcels` saves a new parcel, the controller emits a `parcel-booked` event (`{ trackingId, destinationCity, email }`) on the shared `ParcelEvents` `EventEmitter` singleton (`backend/events/parcelEvents.js`). A single listener registered at server startup (`backend/listeners/notificationListener.js`) handles the 2-second simulated SMS notification asynchronously inside a `try/catch` block so notification delays or errors never block or crash the HTTP request-response cycle.

## 14. Evidence of Non-Blocking Notification
Start the backend and send `POST /api/v1/parcels` in Postman to capture the terminal log sequence:
1. `[NOTIFY] start - <trackingId> - <timestamp>` is logged when the event is emitted.
2. `[POST] [/api/v1/parcels] [201] [<fast response time> ms]` is logged by `requestLogger` immediately when HTTP `201` finishes—without waiting 2 seconds.
3. `[NOTIFY] done - <trackingId> - <timestamp>` appears ~2000 ms later after the asynchronous SMS delay resolves.

## 15. Scaling Analysis (3 Instances Behind a Load Balancer)
With three SwiftParcel backend instances behind a load balancer, `node-cache` stores data in each process's local RAM, so cache entries diverge across instances and invalidating `hubs:all` on one instance leaves stale data on the other two. Similarly, an in-process `EventEmitter` is scoped to a single Node.js process—events emitted on one instance are invisible to listeners on other instances, and pending in-memory work is lost on restart. Replacing `node-cache` with a shared distributed cache like Redis and replacing `EventEmitter` with a distributed message broker or job queue (such as RabbitMQ, Kafka, or BullMQ backed by Redis) moves shared state and background jobs out of process memory. This enforces stateless service design so any backend instance can handle any request identically without relying on local instance memory.
