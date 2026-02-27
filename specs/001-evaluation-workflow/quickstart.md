# Quickstart — Evaluation Workflow

## Prerequisites

- Feature 002 (idea submission/list/detail) is implemented and stable.
- Authentication and role model (`ADMIN`, `SUBMITTER`) are active.
- `DATABASE_URL` points to local SQLite DB.
- Node dependencies installed.

## 1) Update schema and migrate

1. Extend `IdeaStatus` enum in `prisma/schema.prisma` to:
   - `PENDING`
   - `UNDER_REVIEW`
   - `ACCEPTED`
   - `REJECTED`
2. Extend `Idea` model with:
   - `evaluationComment String?`
   - `evaluatedById String?`
   - `evaluatedAt DateTime?`
   - relation from `evaluatedById` to `User.id` (nullable)
3. Create/apply Prisma migration and regenerate client.

## 2) Add domain validation and transition policy

1. Add transition validation helper to enforce:
   - `PENDING -> UNDER_REVIEW`
   - `UNDER_REVIEW -> ACCEPTED|REJECTED`
2. Add feedback validation:
   - required for `ACCEPTED`/`REJECTED`
   - optional for `UNDER_REVIEW`
3. Keep validation server-side as source of truth.

## 3) Implement server actions and repository updates

1. Add admin-only `evaluateIdea` action.
2. Update list/detail read actions to include evaluation fields.
3. Persist `status`, `evaluationComment`, `evaluatedById`, and `evaluatedAt` atomically.
4. Return deterministic field/form errors for invalid input and forbidden access.

## 4) Update role-based UI behavior

1. Admin dashboard (`/ideas/all`): show evaluation controls and feedback input.
2. Submitter views (`/ideas/mine`, `/ideas/[ideaId]`): show status/feedback read-only.
3. Ensure submitter UI has no status mutation controls.

## 5) Testing strategy (Vitest)

Add/extend tests:

- **Contract tests**: admin-only evaluation mutation, invalid transitions, feedback requirements.
- **Integration tests**: admin evaluation flow and submitter read-only visibility.
- **Unit tests**: transition validation helper and repository update behavior.

Coverage gate:

- Maintain >=80% business-logic coverage as required by constitution.

## 6) Verification commands

- `npm run test:coverage`
- `npm run test:role-check`
- `npm run build`
- `npm run lint`

## 7) Manual role checks

- As `ADMIN`: evaluate idea through each allowed transition and verify saved feedback.
- As `SUBMITTER`: confirm status/feedback visibility on own ideas; confirm mutation attempts are denied.
- As unauthenticated user: confirm protected routes/actions are inaccessible.

## 8) Execution results (2026-02-27)

- Prisma migration executed with `prisma-migrate-dev` using name `evaluation_workflow`.
  - Created migration: `prisma/migrations/20260227015432_evaluation_workflow/migration.sql`
  - Prisma Client regenerated successfully.
- `npm run test:coverage` ✅ passed
  - 25 test files, 104 tests passed.
  - Global coverage: Statements 89.34%, Branches 81.67%, Functions 92.3%, Lines 89.34%.
- `npm run lint` ✅ passed with `eslint . --max-warnings=0`.
- `npm run build` ✅ passed (Next.js production build successful).
- Role-check verification suite ✅ passed
  - Command: `npm run test:role-check`
  - Result: 8 files passed, 19 tests passed (admin transition flow and submitter read-only access verified).
