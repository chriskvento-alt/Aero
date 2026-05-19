# AeroTrace Development Guide

## Overview

AeroTrace is a B2B marketplace for hard-to-source aircraft parts. It's a Next.js 16 app (React 19, TypeScript 6) that uses localStorage for data persistence by default. Supabase integration is optional (the app gracefully falls back if env vars are absent).

## Cursor Cloud specific instructions

### Running the application

- `npm run dev` starts the Next.js dev server on port 3000.
- The app works fully without any environment variables or external services (Supabase, Stripe, Resend are all mocked/optional).
- All data is persisted in browser localStorage using mock data from `src/lib/mock-data.ts`.

### QA commands

| Command | Purpose |
|---------|---------|
| `npm run lint` | ESLint checks |
| `npm run typecheck` | TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Next.js production build |
| `npm run qa` | Runs typecheck + build together |

### Key architecture notes

- Single-page app using a catch-all route (`src/app/[[...slug]]/page.tsx`) with client-side routing in `src/components/aerotrace-app.tsx`.
- No test framework is configured (no Jest, Vitest, or Playwright).
- The `main` branch is empty; all application code lives on `cursor/aerotrace-mvp-6d2a`.
- Pre-configured test accounts exist in the app: buyer (sarah@airaviation.com), seller (mike@aerosupply.com), and admin (admin@aerotrace.io) — no passwords needed, just click to sign in.

### Gotchas

- TypeScript version is 6.x and Next.js is 16.x — ensure Node.js 22+ is available.
- The eslint config uses flat config format (`eslint.config.mjs`), not legacy `.eslintrc`.
- `npm run build` will typecheck as part of its process, so build failures may be type errors.
