# PayVerve Business (web)

The web version of our Flutter mobile app, built with Next.js, TypeScript and
Tailwind.

The business dashboard: owners sign up, verify their email, set a transaction
PIN, verify their identity, create their business, and manage API keys and
webhooks. Built with Next.js 16 (App Router) and TypeScript.

## Run it

```bash
cp .env.example .env.local   # then set PAYVERVE_API_URL to the Flask API
npm install
npm run dev                  # http://localhost:3000
```

## How it talks to the API

The browser never holds a PayVerve token. `src/app/api/**` route handlers call
the Flask API server to server (`src/lib/server/backend.ts`) and keep the
access and refresh tokens in httpOnly, SameSite=Lax cookies. A 401 from Flask
triggers one refresh and one retry. Each handler forwards only the fields it
names, and state-changing requests from another origin are refused.

Because of this, Flask needs no CORS change for the web app.

| Page | Flask endpoints |
|---|---|
| `/signup` | `POST /users` |
| `/verify-email` | `POST /users/verify`, `POST /users/resend-email` |
| `/login` | `POST /user-login`, `POST /user-refresh-token` |
| `/dashboard/setup` | `GET /merchants/me/onboarding`, `POST /users/{id}/create-transaction-pin`, `PUT /kycs/{id}`, `POST /merchants` |
| `/dashboard/payments` | `GET /merchants/me/charges` |
| `/dashboard/settings` | `GET /merchants/me`, `POST /merchants/me/secret-key`, `POST /merchants/me/webhook-secret`, `PUT /merchants/me/webhook` |

## Brand

Colours, type and shadows are Tailwind theme tokens in `src/app/globals.css`.
The logo in `src/components/ui/logo.tsx` is drawn to match the app's mark;
swap in the official SVG there.
