# SwiftParcel — Courier Booking & Tracking System

**Student:** Ayush Vyas  
**Roll Number:** D25IT130  
**Subject:** ITUE301 — Advanced Web Development Frameworks (Set A)  
**University:** Charotar University of Science and Technology (CHARUSAT)  
**GitHub Repository:** https://github.com/d25it130-Ayush/itue301-exam-d25it130-c2-A.git

---

## Project Description

SwiftParcel is a full-stack courier booking and shipment tracking application. Customers can register, sign in with JWT authentication, calculate live parcel shipping estimates, book parcels from operational dispatch hubs, filter their shipments client-side, and cancel booked parcels. Delivery agents can update parcel transit statuses sequentially and manage operational hub details with automatic cache invalidation.

---

## Technology Stack

- **Frontend:** React 18, Vite 5, React Router DOM 6, Fetch API
- **Backend:** Node.js, Express.js 4, bcryptjs, jsonwebtoken, node-cache, cors, dotenv
- **Database:** MongoDB 8.3 & Mongoose 8

---

## Folder Structure

```text
AWDF-Exam/
  frontend/
    src/
      components/
        NavBar.jsx
        ParcelCard.jsx
        ProtectedRoute.jsx
      context/
        AuthContext.jsx
      pages/
        LoginPage.jsx
        BookParcelPage.jsx
        MyParcelsPage.jsx
        AgentPanel.jsx
      services/
        api.js
      App.jsx
      index.css
      main.jsx
    .env.example
    index.html
    package.json
    vite.config.js
  backend/
    config/
      db.js
    controllers/
      authController.js
      hubController.js
      parcelController.js
    events/
      parcelEvents.js
    listeners/
      notificationListener.js
    middleware/
      authGuard.js
      authorize.js
      errorHandler.js
      requestLogger.js
      validateParcel.js
    models/
      Customer.js
      Hub.js
      Parcel.js
    routes/
      authRoutes.js
      hubRoutes.js
      parcelRoutes.js
    scripts/
      createAgent.js
      seedHubs.js
    utils/
      hubCache.js
    .env.example
    package.json
    server.js
  screenshots/
  README.md
  D25IT130_SetA_Report.pdf
```

---

## Setup & Execution

### 1. MongoDB Setup

Ensure MongoDB Community Server is running locally on `127.0.0.1:27017` (database: `swiftparcel`).

### 2. Environment Variables

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

- `backend/.env`:
  - `PORT=5000`
  - `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`
  - `JWT_SECRET=<your_jwt_secret>`
- `frontend/.env`:
  - `VITE_API_BASE_URL=http://localhost:5000/api/v1`

### 3. Backend Installation & Seeding

```powershell
cd backend
npm install
node scripts/seedHubs.js
node scripts/createAgent.js
node server.js
```

- `seedHubs.js` seeds 4 hubs (3 operational hubs in Ahmedabad, Anand, and Vadodara, plus 1 non-operational hub: `Surat Maintenance Hub`).
- `createAgent.js` creates the default agent account (`agent@swiftparcel.in` / `Agent@1234`, `role: 'agent'`). Custom arguments can also be passed: `node scripts/createAgent.js "<Name>" "<Email>" "<Password>" "<Phone>"`.

### 4. Frontend Installation & Execution

```powershell
cd frontend
npm install
npm run dev
```

For a production build:

```powershell
cd frontend
npm run build
```

---

## API Endpoints & Authentication

All protected routes require `Authorization: Bearer <token>`. Passwords are hashed using `bcryptjs` (10 salt rounds), and JWTs contain `{ id, role }` with a 1-hour expiry (`expiresIn: '1h'`). Registration always forces `role: 'customer'`.

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT |
| `GET` | `/api/v1/hubs` | Public | Fetch all hubs (`node-cache`, 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Update hub details and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Book parcel, compute charge server-side, emit event |
| `GET` | `/api/v1/parcels/my` | Customer | Fetch authenticated customer parcels sorted newest-first |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel (returns 403 for non-owners) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status (`booked -> in-transit -> out-for-delivery -> delivered`) |

### Richardson Maturity Model

SwiftParcel implements **Richardson Maturity Model Level 2** because it exposes resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON payloads without HATEOAS hypermedia control links.

---

## Performance Measurements

### Lazy Loading Bundle Size (`AgentPanel`)

| Build State | Main JS Bundle | Main JS (Gzip) | Lazy Chunk (`AgentPanel`) |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` | `178.33 kB` (`index-1scXZH02.js`) | `57.51 kB` | None (bundled into main chunk) |
| After `React.lazy` | `177.58 kB` (`index-C58jrcjD.js`) | `57.58 kB` | `2.07 kB` (`AgentPanel-D3aNHT56.js`, `1.01 kB` gzip) |

Verified via Chrome DevTools Protocol under Slow 3G emulation (`400 ms` latency, `cellular3g`): visiting `/` loaded only `index-C58jrcjD.js` and `index-DJaNRtWi.css`, and navigating to `/agent` requested `AgentPanel-D3aNHT56.js` on demand (`pending` -> `200`).

### Hub Caching (`GET /api/v1/hubs`, Key: `hubs:all`, TTL: 60s)

| Request Type | Run 1 | Run 2 | Run 3 | Average |
| :--- | :--- | :--- | :--- | :--- |
| `X-Cache: MISS` (MongoDB) | `2.67 ms` | `2.22 ms` | `1.58 ms` | **`2.16 ms`** |
| `X-Cache: HIT` (`node-cache`) | `0.66 ms` | `0.47 ms` | `0.86 ms` | **`0.66 ms`** |

Serving `GET /api/v1/hubs` from in-memory `node-cache` eliminates MongoDB query round-trips and reduces average response latency from `2.16 ms` to `0.66 ms` (~69.4% faster).

---

## Event-Driven Notification Evidence

Actual server stdout recorded during parcel booking (`POST /api/v1/parcels`):

```text
[NOTIFY] start | 2026-12-08T08:30:52.966Z | Sending SMS notification for SP17967186529585929 (Mumbai) to ayush.d25it130@swiftparcel.in
[REQ] POST /api/v1/parcels 201 - 9.51ms
[NOTIFY] done  | 2026-12-08T08:30:54.972Z | Notification delivered for SP17967186529585929
```

The HTTP `201` response completed in `9.51 ms`, while the simulated 2-second SMS notification finished asynchronously at `08:30:54.972Z` without blocking the client response.

---

## Scaling Analysis

Running `node-cache` across three backend instances causes cache inconsistency because each Node.js process maintains an isolated in-memory store, so invalidating `hubs:all` on instance 1 leaves stale hub data on instances 2 and 3 for up to 60 seconds. Similarly, an in-process `EventEmitter` only invokes listeners registered inside the emitting Node.js process and cannot distribute parcel events or retries across instances. Replacing `node-cache` with a shared external cache such as **Redis** and replacing `EventEmitter` with a distributed message broker such as **RabbitMQ**, **Apache Kafka**, or **BullMQ/Redis Streams** keeps application instances completely stateless so any request can be load-balanced horizontally.

---

## Screenshots & Evidence

- [MyParcelsPage Live Browser Screenshot](screenshots/01_my_parcels.png) — Displays customer parcels across all five status badges (`booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), `EXPRESS` badge, client-side status filters, and `Cancel` button on `booked` parcels.
- [BookParcelPage Live Browser Screenshot](screenshots/book_parcel_201_ui.png) — Shows live estimated charge calculation and returned `trackingId` (`SP17967187741424986`).
- [AgentPanel Live Browser Screenshot](screenshots/agent_panel_ui.png) — Shows the lazy-loaded agent operations view at `/agent`.

*Note on unavailable local GUI tools / session restrictions:* Postman and MongoDB Compass were not installed on the test workstation, and Windows interactive desktop window capture (`CopyFromScreen` / `PrintWindow` for terminal and DevTools GUI drawers) was unavailable in the background execution session. All API endpoints, `409`/`400` database errors, `X-Cache: MISS/HIT` headers, Vite chunk build output, Chrome CDP Slow 3G chunk loading, async `[NOTIFY]` logs, and MongoDB `Parcel` documents were genuinely executed and verified via live server/CDP runs.
