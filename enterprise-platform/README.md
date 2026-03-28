# Enterprise Platform

A small Next.js app focused on backend integration practice.

This project includes:
- JWT-based authentication (register, login, logout, refresh, me)
- Protected API routes
- Product and order endpoints
- Reporting and activity endpoints
- Dashboard UI with backend data

## Tech Stack
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Zod validation

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Useful Scripts

```bash
npm run lint
npm run build
npm run verify:submission
```

## Main API Routes
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `GET /api/products`
- `POST /api/products`
- `GET /api/products/[id]`
- `PUT /api/products/[id]`
- `DELETE /api/products/[id]`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/inventory`
- `GET /api/reports`
- `GET /api/activity`

## Submission Notes
- Required screenshots should be placed in `screenshots/` using the exact required filenames.
- API test evidence is in `screenshots/api-test-results.md`.
- Use `npm run verify:submission` before final upload.
