# Quickstart: User Authentication and Role Management

## Prerequisites

- Node.js 20+
- npm (or pnpm/yarn)
- Local environment file with required secrets

## 1) Install dependencies

- `npm install`
- Required packages in implementation:
  - runtime: `next`, `react`, `react-dom`, `next-auth`, `@prisma/client`, `bcryptjs`, `zod`
  - dev: `prisma`, `vitest` (or `jest`), `@testing-library/react`, coverage provider

## 2) Configure environment

Create `.env` (or `.env.local`) with:

- `DATABASE_URL="file:./dev.db"`
- `AUTH_SECRET="<secure-random-secret>"`
- `AUTH_TRUST_HOST=true` (when required locally)

Security note: never commit real secret values.

## 3) Initialize database

- `npx prisma migrate dev --name init_auth`
- `npx prisma generate`

## 4) Run the app

- `npm run dev`
- Open the app and navigate to:
  - `/register` for account creation
  - `/login` for authentication

## 5) Validate MVP flows

- Register a new user with full name, email, password.
- Confirm user persists with default role `SUBMITTER` and hashed password.
- Log in with valid credentials and verify authenticated session exists.
- Log out and verify protected actions require re-authentication.

## 6) Run tests and coverage

- `npm run test`
- `npm run test:coverage`
- Ensure business-logic coverage remains at or above 80%.

## 7) Accessibility/responsiveness checks

- Verify keyboard-only form usage for login/register.
- Verify labels, errors, and focus states are visible.
- Verify layouts on mobile and desktop breakpoints.
