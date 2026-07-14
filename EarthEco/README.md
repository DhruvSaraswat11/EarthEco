# ReCircuit — E-Waste Recycling Platform

A Next.js 14 (App Router) conversion of the ReCircuit e-waste recycling web app.

## Tech Stack

- **Next.js 16** — App Router, React Server Components, and API routes (the backend)
- **TypeScript** — full type safety
- **Tailwind CSS** — utility classes + CSS variables for the design system
- **React Context API** — global auth state and toast notifications
- **MongoDB + Mongoose** — persistence for users, submissions, and drop-off sites
- **Scalekit** — real, passwordless signup/login (email OTP) — no passwords are ever stored
- **JWT (httpOnly cookie)** — our own app session, issued after Scalekit verifies the user's email
- **Leaflet + React-Leaflet** — real interactive map (free OpenStreetMap/CARTO tiles, no API key needed)

## Project Structure

```
recircuit/
├── app/
│   ├── api/                     # ← the backend
│   │   ├── auth/{logout,me}/route.ts
│   │   ├── auth/passwordless/{send,verify,resend}/route.ts  # Scalekit OTP flow
│   │   ├── submissions/route.ts # create/list e-waste submissions
│   │   ├── sites/route.ts       # recycling drop-off sites (for the map)
│   │   ├── dashboard/route.ts   # aggregated stats/leaderboard/history
│   │   └── seed/route.ts        # one-time demo data seeder
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/Navbar.tsx
│   ├── sections/
│   │   ├── HomePage.tsx
│   │   ├── DashboardPage.tsx    # now fetches real data from /api/dashboard
│   │   ├── RecyclePage.tsx
│   │   ├── LocatorPage.tsx      # real map + geolocation + live sites
│   │   ├── LocatorMap.tsx       # Leaflet map, client-only
│   │   └── SubmitPage.tsx       # posts to /api/submissions
│   └── ui/{Button,Toast}.tsx
├── lib/
│   ├── AppContext.tsx           # now backed by real API calls
│   ├── mongodb.ts                # cached Mongoose connection
│   ├── auth.ts                   # our own session JWT sign/verify + cookie helpers
│   ├── scalekit.ts               # Scalekit client (passwordless email OTP)
│   ├── serialize.ts              # shapes a User doc for the client
│   └── geo.ts                    # haversine distance helper
├── models/
│   ├── User.ts
│   ├── Submission.ts
│   └── Site.ts
├── .env.local.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.local.example .env.local
# then edit .env.local: MONGODB_URI, JWT_SECRET, and the SCALEKIT_* values (see below)

# 3. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### MongoDB setup

You need a MongoDB connection string in `.env.local`:

- **Local Mongo**: install/run MongoDB, then use `mongodb://localhost:27017/recircuit`
- **MongoDB Atlas (free, no local install)**: create a free cluster at
  [mongodb.com/atlas](https://www.mongodb.com/atlas), grab the connection string,
  and use that as `MONGODB_URI`.

### Scalekit setup (real auth)

Signup/login is real: a user types their email, Scalekit emails them a 6-digit
code, and entering it correctly logs them in — no passwords anywhere.

1. Create a free account at [scalekit.com](https://www.scalekit.com) and open your dashboard.
2. Go to **Developers → API Credentials** and copy your **Environment URL**,
   **Client ID**, and **Client Secret** into `.env.local` as `SCALEKIT_ENVIRONMENT_URL`,
   `SCALEKIT_CLIENT_ID`, and `SCALEKIT_CLIENT_SECRET`.
3. Go to **Authentication → Passwordless** and enable **Email OTP** (or **Both**
   if you also want magic links later). This is what makes `sendPasswordlessEmail`
   actually deliver a code to the user's inbox.
4. Restart `npm run dev` after editing `.env.local`.

How it works end to end:

- `POST /api/auth/passwordless/send` — takes `{ email, name?, mode }`, checks
  Mongo so a "login" requires an existing account and a "signup" requires a
  new one, then calls Scalekit's `sendPasswordlessEmail` and returns an
  `authRequestId`.
- `POST /api/auth/passwordless/verify` — takes `{ email, code, authRequestId }`,
  calls Scalekit's `verifyPasswordlessEmail`, and on success finds-or-creates
  the Mongo `User` and sets our own httpOnly session cookie (same as before).
- `POST /api/auth/passwordless/resend` — issues a fresh code for the same
  `authRequestId` if the first one expired or got lost.
- `/api/auth/me` and `/api/auth/logout` are unchanged — they only ever look at
  our own session cookie, so the rest of the app didn't need to change.

### Seed demo data (do this once)

The locator map and leaderboard need some starting data. With the dev server
running, visit or curl this once:

```
http://localhost:3000/api/seed
```

This adds 4 recycling sites (for the map) and 4 demo users (for the
leaderboard). It's safe to hit more than once — it won't duplicate data.

Then create a real account from the Login page (email + the code Scalekit
sends you) and try submitting a device or scheduling a drop-off — your stats,
activity feed, and history will update for real. The 4 demo/leaderboard
accounts seeded above are for display data only and can't be logged into.

## Design System

All tokens are defined as CSS custom properties in `globals.css`:

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-dark` | `#1B1F1C` | Nav, hero, dark panels |
| `--bg-paper` | `#F2EFE6` | Page background |
| `--card` | `#E8E2D0` | Card surfaces |
| `--trace-green` | `#7CB342` | Primary accent |
| `--copper` | `#C9622A` | Hazard / CTA accent |
| `--moss` | `#3A4A3F` | Secondary dark green |

Fonts: **Space Grotesk** (display), **Inter** (body), **JetBrains Mono** (labels/code)

## Key Patterns

- **Client-side routing** — single-page navigation via `useState<PageId>` in `page.tsx`, no full page reloads
- **Context-first state** — `AppContext` provides `loggedIn`, `user`, `sendCode`, `verifyCode`, `resendCode`, `logout`, `refreshUser`, `showToast` to the whole tree, backed by real API calls
- **Inline styles + CSS vars** — design tokens applied via CSS variables; Tailwind used for utilities only
- **Minimal backend** — Next.js API routes + Mongoose, no separate server. Identity/credential verification is Scalekit's job (passwordless email OTP); once verified, our own JWT in an httpOnly cookie carries the app session. A `Submission` covers both self-submitted pickups (Submit page) and drop-off bookings (Locator page), distinguished by a `type` field
- **Real map, no API key** — the Locator page uses Leaflet with free CARTO dark tiles and the browser's Geolocation API to sort sites by real distance (haversine)

## Notes on scope

This is intentionally a *minimum* backend — enough for the app to work end to
end with real data, not a production-hardened system. Scalekit already
enforces its own rate limits on sending/verifying codes, but you'd still want
to add before shipping this for real: input validation with a schema library,
pagination on submissions/history, indexes tuned for your query patterns, and
(optionally) wiring up Scalekit's social login / enterprise SSO connections if
you need "Continue with Google" to actually work.
