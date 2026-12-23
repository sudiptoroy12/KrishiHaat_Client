# KrishiHaat — Client

Next.js (App Router) + **TypeScript** + Tailwind CSS frontend for the
KrishiHaat Farm-to-Home Harvest Pre-Order Platform.

## Quick start

```bash
npm install
cp .env.example .env.local    # adjust if your API runs elsewhere
npm run dev                   # → http://localhost:3000
```

The Express API must be running (default `http://localhost:5000`).

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Structure

```
src/
├── app/            # App Router routes (public pages, dashboard, payment results)
├── components/     # Reusable components (ui/ primitives, providers, layout/)
├── lib/            # api.ts (fetch wrapper), utils.ts helpers
└── types/          # Shared TypeScript types for the 5 collections
```

## AI Assistant

`/ai` is the **Harvest Assistant** chat page. It calls **our** backend
(`POST /api/ai/assistant`) through `lib/api.ts` — the browser never talks to
Google and no API key exists in this package. Signed-out visitors get a
sign-in prompt; answers come from the server's live batch/crop data. See
`server/README.md` → "AI feature" for the API contract and rate limit.

## Environment

Only `NEXT_PUBLIC_*` variables live in `.env.local` (gitignored). **No secrets
in the client** — Gemini, SSLCommerz and JWT keys stay on the Express server.
