# Traveloop

Traveloop is a production-ready full-stack travel planning starter built with React, Vite, Tailwind CSS, Node.js, Express, PostgreSQL, Prisma ORM, and JWT authentication.

## Tech Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT

## Project Structure

```text
traveloop/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Installation Commands

Run these from the repository root:

```bash
npm install
```

Backend dependencies are installed through workspaces, but if you want the explicit command:

```bash
npm install --workspace backend
```

Frontend dependencies:

```bash
npm install --workspace frontend
```

## Environment Variable Setup

Create environment files from the examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

On Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

### Backend `.env`

```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/traveloop?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
```

### Frontend `.env`

```env
VITE_API_URL="http://localhost:5000/api"
```

## PostgreSQL Setup

1. Create a PostgreSQL database named `traveloop`.
2. Update `backend/.env` with your actual credentials.

Example:

```sql
CREATE DATABASE traveloop;
```

## Prisma Initialization

Prisma is already scaffolded in `backend/prisma/schema.prisma`.

Generate the Prisma client:

```bash
npm run prisma:generate
```

Run your first migration:

```bash
npm run prisma:migrate
```

Equivalent backend-only commands:

```bash
npm run prisma:generate --workspace backend
npm run prisma:migrate --workspace backend
```

## Running the App

Start frontend and backend together:

```bash
npm run dev
```

Or separately:

```bash
npm run dev --workspace backend
npm run dev --workspace frontend
```

Backend: `http://localhost:5000`

Frontend: `http://localhost:5173`

## API Overview

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Trips

- `GET /api/trips`
- `POST /api/trips`
- `GET /api/trips/:tripId`

## Recommended Scalable Architecture

### Backend

- `routes/`: HTTP routing only
- `controllers/`: request/response orchestration
- `services/`: business logic and database coordination
- `middlewares/`: auth, validation, error handling
- `config/`: environment and app configuration
- `lib/`: Prisma and shared runtime utilities
- `utils/`: token helpers, response helpers, async wrappers

This keeps the codebase ready for future additions like bookings, budgets, collaborators, notifications, or AI itinerary generation.

### Frontend

- `pages/`: route-level screens
- `components/`: reusable UI
- `layouts/`: shared app shell
- `context/`: auth and global session state
- `services/`: API clients and request utilities
- `utils/`: formatters and helpers

As the app grows, you can move to feature-based folders:

```text
src/features/auth/
src/features/trips/
src/features/itineraries/
src/features/discover/
```

## Production Notes

- Move JWT secrets into a secure secret manager in production.
- Add refresh tokens and token rotation for long-lived sessions.
- Add input validation with Zod or Joi across all write routes.
- Add rate limiting and request logging.
- Add test suites for services and API contracts.
- Use Docker Compose for local Postgres if you want a fully portable setup.
