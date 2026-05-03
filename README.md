# Task Management (Full Stack)

React + Vite frontend, Express + MongoDB backend, JWT authentication, optional real-time updates via Socket.IO. Passwords are hashed with **bcryptjs** (bcrypt-compatible, no native compile step).

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [MongoDB](https://www.mongodb.com/) running locally, or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) connection string

## Project structure

```
Task Management/
├── backend/
│   ├── config/       # Database connection
│   ├── controllers/  # Request handlers
│   ├── middleware/   # Auth JWT, errors
│   ├── models/       # Mongoose schemas
│   ├── routes/       # Express routers
│   ├── utils/        # Socket emit helper
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── ...
└── README.md
```

## Step-by-step: run locally

### 1. MongoDB

Start MongoDB locally (example):

```bash
# If installed as a service, it may already be running.
# Or use Docker:
docker run -d -p 27017:27017 --name mongo mongo:7
```

### 2. Backend

```bash
cd backend
npm install
```

Copy environment file and edit values:

```bash
copy .env.example .env
# On macOS/Linux: cp .env.example .env
```

Set at least `MONGODB_URI` and `JWT_SECRET` in `backend/.env`.

Start the API:

```bash
npm run dev
```

The server listens on `http://localhost:5000` by default.

### 3. Frontend

Open a **second** terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in the browser.

- Register a new user, then use the dashboard to create tasks.
- The Vite dev server proxies `/api` and `/socket.io` to the backend.

### 4. Production build (frontend)

```bash
cd frontend
npm run build
npm run preview
```

For a production deployment, set `VITE_API_URL` and `VITE_SOCKET_URL` to your API origin (see `frontend/.env.example`). Configure the API `CLIENT_ORIGIN` to your frontend URL for CORS.

## Environment variables

### Backend (`backend/.env`)

| Variable        | Description                                      |
|----------------|---------------------------------------------------|
| `MONGODB_URI`  | MongoDB connection string                         |
| `JWT_SECRET`   | Secret for signing JWTs (use a long random value) |
| `JWT_EXPIRES_IN` | Optional, default `7d`                        |
| `PORT`         | Optional, default `5000`                          |
| `CLIENT_ORIGIN`| Frontend URL for CORS / Socket.IO, default `http://localhost:5173` |

### Frontend (`frontend/.env` — optional)

| Variable           | Description                                      |
|--------------------|--------------------------------------------------|
| `VITE_API_URL`     | API origin when not using Vite proxy             |
| `VITE_SOCKET_URL`  | Same as API origin for Socket.IO in production   |

## API overview

Base URL (local): `http://localhost:5000`

| Method | Path                 | Auth   | Description        |
|--------|----------------------|--------|--------------------|
| POST   | `/api/auth/register` | No     | Register + JWT     |
| POST   | `/api/auth/login`    | No     | Login + JWT        |
| GET    | `/api/auth/me`       | Bearer | Current user       |
| GET    | `/api/tasks`         | Bearer | List tasks (`?status=`, `?search=`) |
| POST   | `/api/tasks`         | Bearer | Create task        |
| PUT    | `/api/tasks/:id`     | Bearer | Update task        |
| DELETE | `/api/tasks/:id`     | Bearer | Delete task        |

### Task JSON body (create / update)

- `title` (string, required on create)
- `description` (string, optional)
- `status` (`pending` | `completed`)
- `dueDate` (ISO date string, required on create)

## API testing examples

Replace `YOUR_TOKEN` with the `token` value from register or login responses.

### cURL — register

```bash
curl -s -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"password\":\"secret12\"}"
```

(Use `\` instead of `^` line continuation on macOS/Linux.)

### cURL — login

```bash
curl -s -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"ada@example.com\",\"password\":\"secret12\"}"
```

### cURL — create task

```bash
curl -s -X POST http://localhost:5000/api/tasks ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_TOKEN" ^
  -d "{\"title\":\"Ship v1\",\"description\":\"Docs and deploy\",\"status\":\"pending\",\"dueDate\":\"2026-06-01T12:00:00.000Z\"}"
```

### cURL — list tasks (filter + search)

```bash
curl -s "http://localhost:5000/api/tasks?status=pending&search=ship" ^
  -H "Authorization: Bearer YOUR_TOKEN"
```

### cURL — update task

```bash
curl -s -X PUT http://localhost:5000/api/tasks/TASK_ID ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_TOKEN" ^
  -d "{\"status\":\"completed\"}"
```

### cURL — delete task

```bash
curl -s -X DELETE http://localhost:5000/api/tasks/TASK_ID ^
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Postman

1. Create a collection and set a variable `baseUrl` = `http://localhost:5000`.
2. **Register** or **Login**; copy `token` from the response.
3. In collection or folder **Authorization**, choose **Bearer Token** and paste the token.
4. Add requests for `GET/POST /api/tasks` and `PUT/DELETE /api/tasks/:id` with JSON bodies as above.

## Real-time (Socket.IO)

After login, the SPA connects with `auth: { token }`. Events emitted to the user’s room:

- `task:created` — full task object
- `task:updated` — full task object
- `task:deleted` — `{ id: string }`

## License

MIT
