# Implementation Plan: Evaluation Workflow

**Branch**: `001-evaluation-workflow` | **Date**: 2026-02-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-evaluation-workflow/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Implement the final MVP evaluation workflow for ideas in InnovatEPAM Portal using existing Next.js App Router architecture with Server Actions, NextAuth role checks, and Prisma ORM (SQLite). Extend the current `Idea` domain to support admin-driven status transitions (`PENDING` → `UNDER_REVIEW` → `ACCEPTED`/`REJECTED`) and persisted evaluation feedback, while preserving strict submitter read-only access and maintaining constitution-mandated quality/security/UX and >=80% business-logic coverage.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Next.js 15 App Router  
**Primary Dependencies**: Next.js Server Actions, NextAuth.js v5, Prisma ORM, Zod, Tailwind CSS  
**Storage**: SQLite via Prisma (existing), no new storage backend  
**Testing**: Vitest + Testing Library + `@vitest/coverage-v8`  
**Target Platform**: Web application (Node.js runtime, server-rendered + server actions)
**Project Type**: Monolithic Next.js web app  
**Performance Goals**: Admin and submitter idea lists/details render within 3 seconds; status update action completes in <1 second under normal local MVP load  
**Constraints**: Strict RBAC (admin-only mutation), no hardcoded secrets, TS strict no-`any`, preserve existing idea submission flows, maintain >=80% business-logic coverage  
**Scale/Scope**: MVP single-tenant internal portal, current authenticated users and ideas from existing features, latest-evaluation-only model

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### Pre-Phase 0 Gate Review

- **Clean Code Gate**: PASS — design isolates concerns into Prisma schema/repository, action-level orchestration, and presentation components.
- **TypeScript Strict Gate**: PASS — all interfaces for actions and evaluation state transitions are explicitly typed; no `any` required.
- **Quality Gate**: PASS — plan includes contract/integration/unit test additions focused on transition rules, RBAC enforcement, and feedback rendering with >=80% business-logic coverage.
- **Security Gate**: PASS — no new secret surfaces; all updates remain server-side and role-validated via NextAuth session.
- **UX Gate**: PASS — status/feedback flows remain simple with accessible form controls, clear validation, and responsive layouts.

## Project Structure

### Documentation (this feature)

```text
specs/001-evaluation-workflow/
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
├── actions/
│   └── ideas.ts
├── (auth)/ideas/
│   ├── all/page.tsx
│   ├── mine/page.tsx
│   └── [ideaId]/page.tsx

components/
└── ideas/
  ├── idea-list.tsx
  ├── idea-detail.tsx
  └── (optional) evaluation-form.tsx

lib/
├── ideas/
│   ├── repository.ts
│   ├── guards.ts
│   └── constants.ts
└── validation/
  └── ideas.ts

prisma/
└── schema.prisma

tests/
├── contract/
├── integration/
└── unit/
```

**Structure Decision**: Reuse existing idea feature modules from Feature 002 and extend them for evaluation workflow, avoiding new top-level architecture.

## Phase 0: Research Output

Research decisions are documented in `research.md` and cover:

1. Status transition policy modeling (`PENDING`, `UNDER_REVIEW`, `ACCEPTED`, `REJECTED`) and invalid-transition prevention.
2. Feedback requirements strategy (mandatory for final decision states).
3. RBAC enforcement patterns for NextAuth + Server Actions.
4. Prisma migration approach for extending existing `Idea` model safely.
5. Vitest coverage strategy for transition logic and role permissions.

## Phase 1: Design & Contracts Output

Phase 1 artifacts to be produced in this plan cycle:

- `data-model.md`: updated entity definitions, validation rules, and status transition map.
- `contracts/evaluation-actions.md`: server action contracts for admin evaluation and read flows.
- `contracts/evaluation-views.md`: route/page access and response behavior contracts.
- `quickstart.md`: implementation and verification walkthrough, including migration + tests + coverage.

## Post-Design Constitution Check

- **Clean Code Gate**: PASS — model, action contracts, and UI contracts are split and traceable by responsibility.
- **TypeScript Strict Gate**: PASS — typed status enum and action payload/result contracts defined at boundaries.
- **Quality Gate**: PASS — test plan explicitly covers status transitions, admin-only mutation, submitter read-only behavior, and coverage threshold.
- **Security Gate**: PASS — design enforces server-side authorization checks before every evaluation mutation.
- **UX Gate**: PASS — includes clear status feedback display, validation messaging, and responsive/accessibility expectations.

## Complexity Tracking

No constitution violations identified; no exceptions required.
