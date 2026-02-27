# PROJECT SUMMARY

## 1. Overview

InnovatEPAM Portal MVP was built as a role-based internal innovation platform where submitters can register/login and submit ideas, while admins can review and evaluate those ideas through a structured status workflow.

The delivered MVP includes:

- secure authentication and session handling
- role-based access control (ADMIN vs SUBMITTER)
- idea submission with optional file attachments
- idea list/detail views scoped by user role
- admin evaluation flow with status transitions and feedback visibility for submitters

## 2. Phases Completed

### Phase A: User Auth

- Implemented registration, login, logout, and session validation flows.
- Added role-aware access patterns and protected routes.
- Established NextAuth-based identity model with strict TypeScript typing and test coverage.

### Phase B: Idea Submission

- Implemented submitter-only idea creation flow.
- Added optional attachment upload with file validation and secure storage handling.
- Delivered list/detail pages with ownership-based access restrictions and attachment retrieval safeguards.

### Phase C: Evaluation Workflow

- Extended idea status lifecycle: `PENDING -> UNDER_REVIEW -> ACCEPTED/REJECTED`.
- Added admin-only evaluation action with transition guards and validation.
- Added feedback requirements for final decisions and persisted evaluator metadata.
- Exposed read-only status/feedback visibility for submitters.
- Verified role checks via a dedicated script: `npm run test:role-check`.

## 3. Technical Decisions

- **Next.js App Router + Server Actions**: Used for a clear full-stack architecture with server-enforced business rules.
- **Prisma + SQLite**: Chosen for rapid local MVP development, deterministic schema evolution, and simple migration workflows.
- **NextAuth (Auth.js)**: Used for authentication/session management and role-aware authorization boundaries.
- **Tailwind CSS**: Used for fast, consistent, responsive UI composition without custom design-system overhead.

## 4. Challenges & Solutions

- **Deterministic ESLint setup**
  - Challenge: interactive or inconsistent lint behavior during automation.
  - Solution: standardized flat ESLint config + strict CLI lint command (`eslint . --max-warnings=0`) for reproducible runs.

- **Managing local file uploads securely**
  - Challenge: attachment handling risks (invalid types, oversized files, path traversal, unsafe reads).
  - Solution: server-side validation for extension/MIME/size, safe storage-path checks, and explicit negative tests for unsafe access cases.

- **Role-based guards across UI and server layers**
  - Challenge: ensuring submitters cannot mutate evaluation state through direct calls.
  - Solution: layered guard strategy (route redirects, server action role checks, repository constraints, and contract/integration tests for forbidden paths).

## 5. Reflection

The biggest learning was the shift from ad-hoc “vibe coding” to Spec-Driven Development with SpecKit.

SpecKit changed execution quality in three ways:

- **Clarity before coding**: requirements, contracts, and data model removed ambiguity early.
- **Safer implementation flow**: phase-based tasks and dependency checkpoints reduced rework.
- **Better validation discipline**: explicit quality gates (lint, build, coverage, role checks) made completion objective instead of subjective.

This process produced a more predictable delivery path, stronger confidence in behavior correctness, and better maintainability for future iterations.
