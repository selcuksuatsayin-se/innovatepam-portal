# Quickstart — Idea Submission System

## Prerequisites

- Existing Feature 001 authentication is working.
- `DATABASE_URL` points to local SQLite DB.
- Node dependencies installed.

## 1) Update Prisma schema and migrate

1. Add `Idea` and `IdeaAttachment` models and any required enums to `prisma/schema.prisma`.
2. Generate/apply migration using Prisma migrate workflow.
3. Run Prisma client generation.

## 2) Prepare local uploads storage

1. Create local directory for idea attachments (e.g., `uploads/ideas`).
2. Ensure directory is ignored from git and not publicly exposed via static serving.
3. Implement safe path/filename generation utilities.

## 3) Implement domain + validation layer

1. Add category/status constants and typed contracts.
2. Add Zod validation for submission payload.
3. Add file validation helper (size, type, extension allowlist).
4. Add repository/service helpers for role-filtered list/detail queries.

## 4) Implement Server Actions + route handlers

1. Add action for idea submission with atomic behavior for attachment + metadata write.
2. Add actions for:
   - submitter-only list (`mine`)
   - admin-only list (`all`)
   - detail fetch with ownership/admin check
3. Add secure attachment download route (`/api/ideas/attachments/[attachmentId]`).

## 5) Implement pages/components (App Router + Tailwind)

1. Submit Idea page + form component with inline validation feedback.
2. My Ideas page for submitter.
3. All Ideas page for admin.
4. Idea detail page with optional attachment link.

## 6) Access-control verification

Validate with two users:

- Submitter:
  - can submit idea
  - can see only own list/detail
  - cannot access admin all-ideas page
- Admin:
  - can see all ideas and details

## 7) Testing and quality gates

Add and run tests with Vitest:

- Contract tests: action input/output and auth behavior
- Integration tests: submit/list/detail flows by role
- Unit tests: validation/storage/repository logic

Coverage target:

- Keep business-logic coverage at or above 80% per constitution.

## 8) Suggested verification commands

- Run tests and coverage report.
- Run production build.
- Run lint/type-check commands used in repository workflow.

## 9) Verification outcomes (2026-02-27)

- `npm run test:coverage` ✅ passed
  - Test files: 17 passed
  - Tests: 82 passed
  - Coverage: Statements 87.24%, Branches 83.15%, Functions 91.42%, Lines 87.24%
- `npm run build` ✅ passed (Next.js production build completed)
- Security verification ✅
  - No hardcoded secret-like literals detected in `app/actions/ideas.ts` and `app/api/ideas/attachments/[attachmentId]/route.ts`
  - Attachment route path safety enforced via `isSafeStoragePath` and validated by contract test (`404` on unsafe path)
- Accessibility/responsiveness verification ✅
  - Component tests validate labeled form controls, semantic list/link/heading usage, and responsive container classes (`w-full` + `max-w-*`) for form/list/detail views

Note: `npm run lint` currently triggers first-time interactive ESLint bootstrap in this repository. It was not used as a deterministic CI-style verification step in this run.
