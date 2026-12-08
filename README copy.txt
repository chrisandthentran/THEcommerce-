# THEcommerce

A full-stack e-commerce platform with JWT auth, Stripe (test mode) checkout,
a content-based recommendation engine, Redis caching, and Docker.

## Tech stack

- Frontend: React (Vite) + React Router
- Backend: Node.js + Express
- Database: MongoDB (Atlas)
- Payments: Stripe (test mode)
- Cache: Redis
- Containerization: Docker

## Getting started

1. Install everything from the repo root:
   ```bash
   npm install
   ```
2. Create env files from the examples and fill them in:
   ```bash
   cp client/.env.example client/.env
   cp server/.env.example server/.env
   ```
3. Start both apps at once:
   ```bash
   npm run dev
   ```
   - Client: http://localhost:5173
   - Server: http://localhost:5000 (health check at `/api/health`)

## Environment variables

### `server/.env`
- `NODE_ENV` — `development` locally, `production` when deployed
- `PORT` — API port (default `5000`)
- `MONGODB_URI` — MongoDB Atlas connection string
- `CLIENT_URL` — allowed origin for CORS (default `http://localhost:5173`)
- `JWT_SECRET` — long random string used to sign auth tokens
- `JWT_EXPIRES_IN` — token lifetime, e.g. `7d`

### `client/.env`
- `VITE_API_URL` — base URL of the backend API (default `http://localhost:5000/api`)

In dev the Vite server also proxies `/api/*` to `http://localhost:5000`, so relative
API calls work without any extra config.
