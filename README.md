# Scalable REST API with Authentication & Role-Based Access

> Scalable REST API with JWT Authentication, Role-Based Access Control (user/admin), full Task CRUD, Swagger docs, and a React frontend UI.

---

## Tech Stack

| Layer      | Technology |
|------------|-----------|
| Backend    | Node.js 18 · Express 4 |
| Database   | MongoDB 7 · Mongoose 8 |
| Auth       | JWT (jsonwebtoken) · bcryptjs |
| Validation | express-validator |
| Docs       | Swagger (swagger-jsdoc + swagger-ui-express) |
| Security   | helmet · express-mongo-sanitize · express-rate-limit |
| Frontend   | React 18 · Vite 5 · React Router 6 |

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally **or** a MongoDB Atlas connection string

---

### 1 · Clone & configure

```bash
git clone <your-repo-url>
cd primetrade-assignment
```

---

### 2 · Backend setup

```bash
cd backend
npm install

# Create env file
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
```

**.env (minimum)**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/primetrade_db
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

**Seed the database** (creates an admin + regular user + sample tasks):
```bash
npm run seed
```

**Start the backend:**
```bash
npm run dev      # development (nodemon)
npm start        # production
```

Server → http://localhost:5000  
Swagger docs → http://localhost:5000/api-docs  
Health check → http://localhost:5000/health

---

### 3 · Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

Frontend → http://localhost:5173

---

## Demo Credentials (after seeding)

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@primetrade.ai | Admin@123 |
| User  | shankar@example.com | User@123  |

---

## API Reference (`/api/v1`)

### Auth endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | ✗ | Register new user |
| POST | `/auth/login`    | ✗ | Login, returns JWT |
| GET  | `/auth/me`       | ✓ | Current user info |

### Task endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/tasks`      | ✓ | List tasks (paginated, filterable) |
| POST   | `/tasks`      | ✓ | Create task |
| GET    | `/tasks/:id`  | ✓ | Get single task |
| PATCH  | `/tasks/:id`  | ✓ | Update task |
| DELETE | `/tasks/:id`  | ✓ | Delete task |

### Admin endpoints (admin role required)
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/admin/stats`             | Dashboard aggregates |
| GET    | `/admin/users`             | List all users |
| PATCH  | `/admin/users/:id/role`    | Change user role |
| PATCH  | `/admin/users/:id/status`  | Activate / deactivate user |
| DELETE | `/admin/users/:id`         | Delete user + their tasks |

Full interactive docs → **http://localhost:5000/api-docs**

---

## Project Structure

```
primetrade-assignment/
├── backend/
│   ├── server.js
│   ├── .env.example
│   └── src/
│       ├── app.js                 ← Express app
│       ├── config/
│       │   ├── db.js              ← MongoDB connection
│       │   └── swagger.js         ← OpenAPI spec setup
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── task.controller.js
│       │   └── admin.controller.js
│       ├── middleware/
│       │   ├── auth.js            ← protect + authorize
│       │   ├── errorHandler.js    ← global error handler
│       │   └── rateLimiter.js
│       ├── models/
│       │   ├── User.js
│       │   └── Task.js
│       ├── routes/v1/
│       │   ├── auth.routes.js
│       │   ├── task.routes.js
│       │   └── admin.routes.js
│       ├── validators/
│       │   ├── auth.validator.js
│       │   └── task.validator.js
│       └── utils/
│           └── seed.js
└── frontend/
    ├── index.html
    └── src/
        ├── App.jsx                ← Routes + guards
        ├── index.css              ← Design tokens + globals
        ├── contexts/AuthContext.jsx
        ├── services/api.js        ← Axios wrapper
        ├── hooks/useToast.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── TaskModal.jsx
        │   └── Toast.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── Tasks.jsx
            └── Admin.jsx
```

---

## Security Highlights

- **Passwords** hashed with bcryptjs (salt rounds: 12) — never stored in plain text.
- **JWT** signed with HS256; tokens expire in 7 days by default.
- **Role guard** middleware (`authorize('admin')`) prevents privilege escalation.
- **express-mongo-sanitize** strips `$` and `.` from request bodies to block NoSQL injection.
- **helmet** sets security-relevant HTTP headers (CSP, HSTS, X-Frame-Options, etc.).
- **Rate limiter** — 100 req / 15 min per IP on all `/api` routes.
- **express-validator** sanitises and validates every request field before it reaches the controller.
- Passwords are marked `select: false` on the Mongoose schema — never returned in queries.
- Admin cannot demote/deactivate/delete themselves.

---

## Scalability Note

See [`SCALABILITY.md`](./SCALABILITY.md) for a detailed write-up.

**TL;DR**

- **Horizontal scaling** — the stateless JWT design lets you run multiple Node.js instances behind a load balancer (e.g. Nginx, AWS ALB) with zero shared session state.
- **Caching** — a Redis layer (e.g. ioredis) can cache `GET /tasks` responses per user and invalidate on write, reducing DB pressure significantly.
- **Database** — MongoDB's horizontal sharding (by `user` field) supports massive write throughput; add read replicas for read-heavy workloads.
- **Microservices** — the modular route/controller/model structure makes it straightforward to extract Auth and Tasks into separate services (with a shared JWT secret or API gateway).
- **Message queues** — heavy async operations (email notifications, audit logs) should be offloaded to a queue (Bull + Redis or AWS SQS).
- **Docker** — a `Dockerfile` + `docker-compose.yml` is provided for containerised deployment.
