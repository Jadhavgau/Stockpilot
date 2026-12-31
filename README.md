# StockPilot

## Setup
Needs Node.js 20.19+ and MongoDB running as a **replica set** (sales use transactions). MongoDB Atlas works as is.
Local MongoDB: `mongod --dbpath ./data --replSet rs0`, then once: `mongosh --eval "rs.initiate()"`

    cd backend && npm install && cp .env.example .env   # edit .env
    npm run dev                                          # http://localhost:5000
    cd ../frontend && npm install && cp .env.example .env
    npm run dev                                          # http://localhost:5173

Tests (API must be running; creates throwaway users): `cd backend && npm test`

## Environment
Backend: `MONGO_URI`, `JWT_SECRET`, `PORT`, `NODE_ENV`. Frontend: `VITE_API_URL` (default `/api`, proxied to port 5000).

## API (prefix /api; all but register, login, logout and session need the login cookie)
| Method | Path | Body or query |
|---|---|---|
| POST | /auth/register | name, email, password (8+) |
| POST | /auth/login | email, password |
| POST | /auth/logout | |
| GET | /auth/session | returns {user} or {user:null} |
| GET, PUT | /auth/me | name |
| GET | /categories | |
| GET | /products | search, category, sort, page, limit |
| POST | /products | name, sku, category, purchasePrice, sellingPrice, quantity, minStock, description |
| PUT, DELETE | /products/:id | PUT ignores quantity; use movements |
| GET, POST | /movements | productId, type (in/out), quantity, note |
| GET, POST | /sales | customer, items:[{productId, quantity}] |
| GET | /sales/:id | |
| GET | /dashboard | totals, charts data, low stock |

Errors are `{message}` with status 400, 401, 404, 409 or 500.

## Deploying
Serve `frontend/dist` and `/api` from the same site over HTTPS with `NODE_ENV=production`. The cookie is SameSite=Strict.
