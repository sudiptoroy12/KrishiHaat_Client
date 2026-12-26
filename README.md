# KrishiHaat — Client

Next.js (App Router) + **TypeScript** + Tailwind CSS frontend for the
KrishiHaat Farm-to-Home Harvest Pre-Order Platform — pre-order a farmer's
harvest before it is cut, skip the middlemen, and pay a fair farm-gate price.

- **Live site:** https://krishihaat.vercel.app
- **Backend API:** https://krishi-haat-server-henna.vercel.app (see
  [`../server/README.md`](../server/README.md))
- **Repository:** https://github.com/sudiptoroy12/KrishiHaat_Client

## Key features

- **Public marketplace** — home page featuring the newest open batch with
  live stock, a harvest listing (`/batches`) with search, category and
  district filters, sorting and pagination, and a batch detail page with the
  pre-order panel (price/kg, minimum order, delivery charge, live stock).
- **Authentication** — email/password sign-up and sign-in plus optional
  Google sign-in (Better Auth), role selection at registration (buyer, or
  operator with farm name), the 64-district dropdown, and a JWT session for
  API calls.
- **Buyer dashboard** — account overview, full order history with status
  filters (`/dashboard/user/orders`), and payment history.
- **Operator dashboard** — create, edit, delete and transition harvest
  batches, view each batch's buyer list and summary, and revenue stats.
  Unverified operators are held at a "pending verification" screen until an
  admin approves them.
- **Admin dashboard** — platform statistics, operator verification, crop
  management, batch oversight, and all transactions with refunds.
- **Stripe Checkout** — placing an order redirects to Stripe Checkout (test
  mode) and returns to `/payment/success`, `/payment/fail` or
  `/payment/cancel`; payment status is always read from the server, never
  trusted from the client.
- **Harvest Assistant** — the `/ai` chat page calls our own backend, which
  answers from live open-batch data; no API key exists in this package.
- **Profile** — update name, photo, phone, district, address (and farm name
  for operators); saved changes appear in the navbar immediately, without a
  reload.
- **Polish** — Espresso + Pistachio theme with light/dark mode,
  framer-motion animations that respect `prefers-reduced-motion`, responsive
  desktop/mobile layouts, and Sonner toasts throughout.

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, route groups, React Server Components) |
| UI library | React 19 + TypeScript 5 |
| Styling | Tailwind CSS 4 — shared theme tokens in `globals.css`, no hardcoded colors |
| Auth client | Better Auth (`better-auth/client`) |
| Motion | framer-motion |
| Icons | lucide-react |
| Theme | next-themes (light/dark, system) |
| Notifications | sonner |
| Checks | ESLint (`eslint-config-next`), `tsc --noEmit`, contrast gate |

## Installation and local setup

Prerequisites: **Node.js 20+**, npm, and the KrishiHaat API running locally
(see [`../server/README.md`](../server/README.md) — default
`http://localhost:5000`).

```bash
git clone https://github.com/sudiptoroy12/KrishiHaat_Client.git
cd KrishiHaat_Client
npm install
cp .env.example .env.local    # adjust if your API runs elsewhere
npm run dev                   # → http://localhost:3000
```

## Environment variables

Only `NEXT_PUBLIC_*` values live in `.env.local` (gitignored); they are
inlined into the browser bundle. **No secrets in the client** — Gemini,
Stripe and JWT keys stay on the Express server.

| Variable | Default (`.env.example`) | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Express API base URL |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | `http://localhost:3000/api/auth` | Better Auth base URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | *(empty)* | Google sign-in client ID (optional; leave empty to hide Google sign-in) |

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run verify:contrast` | Theme contrast gate (must pass after UI changes) |

## Checks

Run in this order after any UI change:

```bash
npx tsc --noEmit        # typecheck (there is no npm script for it)
npm run lint
npm run verify:contrast
```

## Structure

```
src/
├── app/
│   ├── (public)/        # route group: home, batches, auth, /ai, payment results
│   └── dashboard/       # role-based dashboards: user/, operator/, admin/, profile
├── components/
│   ├── ui/              # primitives: Button, Badge, FormField, Skeleton, EmptyState…
│   ├── layout/          # navbar, footer, logo
│   ├── auth/            # auth provider, session handling, forms
│   └── dashboard/       # shell, protected-fetch hooks, dashboard widgets
├── lib/                 # api.ts (fetch wrapper), auth.ts (session storage), helpers
└── types/               # shared TypeScript types for the 5 collections
scripts/                 # verify-contrast.mjs (contrast gate)
```

## AI Assistant

`/ai` is the **Harvest Assistant** chat page. It calls **our** backend
(`POST /api/ai/assistant`) through `lib/api.ts` — the browser never talks to
Google and no API key exists in this package. Signed-out visitors get a
sign-in prompt; answers come from the server's live batch/crop data. See
`server/README.md` → "AI feature" for the API contract and rate limit.

## Frontend deployment

The site is deployed on **Vercel**: https://krishihaat.vercel.app

- **Zero configuration** — there is no `vercel.json`; Vercel auto-detects
  Next.js (build command `npm run build`, default output).
- Set the `NEXT_PUBLIC_*` variables above in Project Settings. They are
  **inlined at build time**, so redeploy after changing any of them.
- `NEXT_PUBLIC_API_URL` must point at the deployed API (for the live demo:
  `https://krishi-haat-server-henna.vercel.app/api`), and that server's
  `CLIENT_URL` must include this site's origin (CORS allowlist) — otherwise
  browser requests are rejected with CORS errors.
- Google sign-in additionally requires the deployed origin to be authorized
  in the Google Cloud OAuth client.
