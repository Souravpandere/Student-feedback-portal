# 🎓 Student Feedback Portal

A full-stack MERN application for collecting and managing student feedback on
sessions/workshops, with a student-facing submission form and an admin-style
management view.

## Tech Stack
- **Frontend:** React (Vite), plain CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose

## Features

**Student Side**
- Enter Name, Department, Roll Number
- Give a 1–5 star rating
- Write feedback text
- Submit feedback (with client + server-side validation)

**Admin Side**
- View all feedback (newest first)
- Delete feedback
- Search by student name
- Filter by department
- Average rating card + total response count
- Export visible feedback to CSV
- Pagination (5 per page)
- Toast notifications for success/error
- Dark mode toggle
- Fully responsive layout (mobile-friendly)

---

## Project Structure

```
student-feedback-portal/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FeedbackForm.jsx
│   │   │   ├── FeedbackList.jsx
│   │   │   └── Navbar.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── models/
│   │   └── Feedback.js
│   ├── routes/
│   │   └── feedback.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+ installed
- MongoDB running locally (`mongod`) **or** a free MongoDB Atlas cluster

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env if needed (MONGO_URI, PORT)
npm run dev
```

The backend will start at `http://localhost:5000`. You should see:

```
✅ MongoDB connected
🚀 Server running on http://localhost:5000
```

### 2. Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start at `http://localhost:5173` (Vite dev server). API
requests to `/api/*` are automatically proxied to the backend on port 5000
(see `vite.config.js`), so no CORS configuration is needed during development.

Open `http://localhost:5173` in your browser 🎉

---

## API Endpoints

| Method | Endpoint                        | Description                                  |
|--------|----------------------------------|-----------------------------------------------|
| GET    | `/api/feedback`                 | Get all feedback (query: `search`, `department`) |
| GET    | `/api/feedback/stats/average`   | Get average rating + count (query: `department`) |
| GET    | `/api/feedback/meta/departments`| Get distinct list of departments used         |
| POST   | `/api/feedback`                 | Submit new feedback                           |
| DELETE | `/api/feedback/:id`             | Delete feedback by ID                         |

### Example: Add Feedback

```
POST /api/feedback
Content-Type: application/json

{
  "name": "Sourav",
  "rollNo": "22CS001",
  "department": "CSE",
  "rating": 5,
  "feedback": "Excellent workshop!"
}
```

---

## Database Schema (`Feedback`)

```js
{
  name: String,       // required
  rollNo: String,     // required
  department: String, // required
  rating: Number,     // required, 1–5
  feedback: String,   // required
  createdAt: Date,    // auto (timestamps)
  updatedAt: Date      // auto (timestamps)
}
```

---

## Notes & Tips

- If you don't have MongoDB installed locally, create a free cluster at
  [MongoDB Atlas](https://www.mongodb.com/atlas) and paste the connection
  string into `backend/.env` as `MONGO_URI`.
- For production, build the frontend with `npm run build` inside `frontend/`
  and serve the generated `dist/` folder (e.g., via Express `express.static`
  or a static host like Netlify/Vercel), pointing API calls to your deployed
  backend URL.
- The star rating, search, and department filter all update the list and the
  average-rating card live, without a page reload.
