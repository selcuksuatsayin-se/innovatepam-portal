# Implementation Plan: User Authentication and Role Management

**Branch**: `001-user-auth-role-management` | **Date**: 2026-02-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-user-auth-role-management/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Deliver MVP user authentication and role management for InnovatEPAM Portal with
registration, secure password storage, JWT-based login sessions, role distinction
(`Submitter` default, `Admin` supported), and logout. Use Next.js App Router +
Tailwind CSS for UI, Next.js Server Actions for backend logic, SQLite + Prisma ORM
for persistence, and NextAuth.js (Auth.js) Credentials provider for auth/session.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20.x, Next.js 15.x  
**Primary Dependencies**: Next.js (App Router), React 19, Tailwind CSS, NextAuth.js (Auth.js), Prisma ORM, bcryptjs, zod  
**Storage**: SQLite via Prisma ORM  
**Testing**: Vitest + Testing Library + coverage thresholds (Jest acceptable fallback if repo standard mandates it)  
**Target Platform**: Web (modern browsers) with local Node.js runtime  
**Project Type**: Full-stack web application (single Next.js app)  
**Performance Goals**: p95 registration/login action latency ≤2s under MVP load  
**Constraints**: Strict TypeScript (no `any`), 80%+ business-logic test coverage, no hardcoded secrets, simple accessible responsive UX  
**Scale/Scope**: MVP internal rollout; auth foundation for initial portal users and admin operations

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

**Pre-Design Gate Review (PASS)**

- **Clean Code Gate**: PASS — architecture splits UI, validation, auth services,
  server actions, and persistence to keep responsibilities focused.
- **TypeScript Strict Gate**: PASS — strict mode remains enabled and interfaces are
  defined for request payloads, auth responses, and JWT/session claims.
- **Quality Gate**: PASS — explicit unit/integration tests target business logic
  with enforced 80%+ coverage threshold.
- **Security Gate**: PASS — password hashing and environment-managed secrets are
  required; no secret literals in source or tests.
- **UX Gate**: PASS — auth screens are minimal, keyboard-friendly, semantic, and
  responsive with Tailwind.

## Project Structure

### Documentation (this feature)

```text
specs/001-user-auth-role-management/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
app/
├── (auth)/
│   ├── login/page.tsx
│   └── register/page.tsx
├── actions/
│   └── auth.ts
├── api/
│   └── auth/[...nextauth]/route.ts
└── layout.tsx

components/
├── auth/
│   ├── login-form.tsx
│   └── register-form.tsx
└── ui/

lib/
├── auth/
│   ├── auth.config.ts
│   ├── auth.ts
│   ├── password.ts
│   └── session.ts
├── db/
│   └── prisma.ts
└── validation/
    └── auth.ts

prisma/
├── schema.prisma
└── migrations/

tests/
├── unit/
│   ├── auth-service.test.ts
│   └── password.test.ts
├── integration/
│   └── auth-flow.test.ts
└── contract/
    └── auth-contract.test.ts
```

**Structure Decision**: Use a single Next.js App Router project where server
actions and Auth.js handle backend concerns, minimizing operational overhead while
maintaining clean separation across UI, auth domain logic, validation, and data.

## Post-Design Constitution Check

- **Clean Code Gate**: PASS — module boundaries and naming conventions keep
  responsibilities isolated.
- **TypeScript Strict Gate**: PASS — typed DTOs, Prisma models, and auth claim
  types cover input/output contracts without `any`.
- **Quality Gate**: PASS — coverage command enforces ≥80% on business-logic paths
  (`lib/auth`, `app/actions/auth.ts`).
- **Security Gate**: PASS — Auth.js secret and database URL sourced from `.env`;
  bcrypt hashing used before persistence.
- **UX Gate**: PASS — login/register/logout flows include accessible form labels,
  focus-visible states, error text, and responsive layouts.

## Complexity Tracking

No constitution violations identified.
