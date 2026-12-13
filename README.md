# SchemeSaathi – Module 1: Citizen Registration & Profile Management

**SchemeSaathi** is a Smart Government Scheme Finder & Beneficiary Assistance Platform.  
This repository contains **Module 1 (Citizen Registration & Profile Management)** built with a React frontend, Node.js/Express backend, and MongoDB Atlas integration.

---

## Project Structure

```text
SchemeSaathi/
├── backend/
│   ├── config/          # Environment & MongoDB connection
│   ├── controllers/     # Auth & Profile request handlers
│   ├── middleware/      # JWT auth guard, rate limiter, error & validation middleware
│   ├── models/          # Mongoose User schema
│   ├── routes/          # /api/auth and /api/profile routes
│   ├── tests/           # Jest & Supertest automated tests
│   ├── utils/           # Age calculator, completion tracker, token/cookie helpers
│   ├── validators/      # Express Validator rules
│   ├── app.js           # Express application setup
│   ├── server.js        # Server entrypoint
│   └── .env.example
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/  # Reusable UI components & dedicated CSS files
    │   ├── context/     # AuthContext & ToastContext
    │   ├── hooks/       # useAuth & useToast
    │   ├── pages/       # Home, Register, Login, Dashboard, ProfileForm, ProfileView, AccountSettings
    │   ├── services/    # Axios API client & service modules
    │   ├── styles/      # Global styles & CSS variables
    │   ├── tests/       # React Testing Library test suites
    │   ├── utils/       # Constants & client validation helpers
    │   ├── App.js
    │   └── index.js
    └── .env.example
```

---

## MongoDB Atlas & Environment Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user (with read/write permissions) and allow your IP address under **Network Access** (or `0.0.0.0/0` for development testing).
3. Copy your MongoDB connection string (`mongodb+srv://...`).
4. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/schemesaathi?retryWrites=true&w=majority&appName=SchemeSaathi
   JWT_SECRET=your_long_random_secret_at_least_32_characters
   JWT_EXPIRES_IN=1d
   JWT_REMEMBER_EXPIRES_IN=7d
   FRONTEND_URL=http://localhost:3000
   ```
5. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

---

## Installation & Running

### Backend
```bash
cd backend
npm install
npm run dev     # or: npm start
```

### Frontend
```bash
cd frontend
npm install
npm start
```

---

## Running Automated Tests

### Backend Tests (Jest + Supertest)
```bash
cd backend
npm test
```

### Frontend Tests (React Testing Library)
```bash
cd frontend
npm test
```
