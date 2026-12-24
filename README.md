# Campus Event Registration System (`fsd3-mt2`)

Full Stack Development – MT2 Practical Examination project built with **React.js (Vite)**, **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**.

> **Before submitting:** Update your **Full Name** and **Roll Number** in `frontend/.env` (`VITE_STUDENT_NAME`, `VITE_STUDENT_ROLL_NUMBER`) or directly in `frontend/src/config/student.js` so your name and roll number appear in the footer on all pages.

---

## Features

### 1. Event Management
- Add new campus events (`title`, `description`, `category`, `venue`, `eventDate`, `maxParticipants`).
- Supported categories: `Workshop`, `Seminar`, `Hackathon`, `Competition`.
- View all events with live registration seat counts and capacity bars.
- Search events by title and filter by category (backed by `GET /api/events?search=&category=`).
- Delete events with confirmation modal (automatically removes associated registrations).

### 2. Student Registration
- Register students (`studentName`, `rollNumber`, `email`, `department`, `eventId`).
- Live event preview showing schedule, venue, and remaining seats.
- Enforces mandatory fields, valid email format, event existence, seat capacity, and **prevents duplicate registration** of the same roll number for the same event (both controller validation and MongoDB compound unique index `{ rollNumber: 1, eventId: 1 }`).
- View all registered students with their selected event details in a searchable, filterable responsive table.

### 3. Dashboard
- Displays total events, total registrations, total seat capacity, category breakdown, upcoming events, recent registrations, and live backend/MongoDB health status.

---

## Project Structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   │   ├── _redirects
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EventForm.jsx
│   │   │   ├── EventList.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── RegistrationForm.jsx
│   │   ├── config/
│   │   │   └── student.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Events.jsx
│   │   │   └── Registrations.jsx
│   │   ├── services/
│   │   │   ├── event.service.js
│   │   │   └── registration.service.js
│   │   ├── utils/
│   │   │   ├── formValidation.js
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── event.controller.js
│   │   └── registration.controller.js
│   ├── models/
│   │   ├── Event.js
│   │   └── Registration.js
│   ├── routes/
│   │   ├── event.routes.js
│   │   └── registration.routes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── .gitignore
├── render.yaml
└── README.md
```

---

## Database Schema (`CampusEventDB`)

Both Mongoose schemas enable `{ timestamps: true }` for `createdAt` and `updatedAt`.

### `events` collection
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `title` | String | Required, trimmed, max 120 chars |
| `description` | String | Required, trimmed, max 1000 chars |
| `category` | String | Required, enum: `Workshop`, `Seminar`, `Hackathon`, `Competition` |
| `venue` | String | Required, trimmed, max 200 chars |
| `eventDate` | Date | Required |
| `maxParticipants` | Number | Required, integer >= 1 |

### `registrations` collection
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `studentName` | String | Required, trimmed |
| `rollNumber` | String | Required, trimmed, uppercase |
| `email` | String | Required, trimmed, lowercase, valid email |
| `department` | String | Required, trimmed |
| `eventId` | ObjectId | Required, references `Event` |

Compound unique index: `{ rollNumber: 1, eventId: 1 }`.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and MongoDB connection status |
| `POST` | `/api/events` | Add a new campus event |
| `GET` | `/api/events` | Get all events (supports optional `?search=` / `?title=` and `?category=`) |
| `DELETE` | `/api/events/:id` | Delete an event and its linked registrations |
| `POST` | `/api/registrations` | Register a student for an existing event |
| `GET` | `/api/registrations` | Get all registrations populated with event details (optional `?eventId=`) |

---

## Local Setup & Execution

### Prerequisites
- Node.js 20+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017/CampusEventDB`) or a MongoDB Atlas connection string

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI if using Atlas
npm install
npm run dev   # or npm start
```
The API server runs at `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Edit VITE_STUDENT_NAME and VITE_STUDENT_ROLL_NUMBER
npm install
npm run dev
```
The React app runs at `http://localhost:5173`.

---

## GitHub Submission Checklist

> Never commit `node_modules/`, `.env`, database credentials, or secrets. `.gitignore` files are already configured in the root, `backend/`, and `frontend/`.

```bash
git status            # Confirm no .env or node_modules are staged
git remote add origin https://github.com/<your-username>/fsd3-mt2.git
git branch -M main
git push -u origin main
```

---

## Deployment on Render

1. **MongoDB Atlas**: Create a free M0 cluster, create a database user, allow network access (`0.0.0.0/0` for Render), and copy the connection string.
2. **Backend (Web Service)**:
   - Connect your `fsd3-mt2` GitHub repo.
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables:
     - `MONGODB_URI`: your Atlas connection string
     - `MONGODB_DB_NAME`: `CampusEventDB`
     - `CLIENT_URL`: your Render frontend URL (once created)
3. **Frontend (Static Site)**:
   - Connect the same `fsd3-mt2` GitHub repo.
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Environment Variables:
     - `VITE_API_BASE_URL`: `https://<your-backend-service>.onrender.com/api`
     - `VITE_STUDENT_NAME`: your full name
     - `VITE_STUDENT_ROLL_NUMBER`: your roll number
   - Rewrite rule: `/*` → `/index.html` (also provided via `frontend/public/_redirects` and `render.yaml`).
