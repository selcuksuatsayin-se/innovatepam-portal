# Implementation Plan: Idea Submission System

**Branch**: `002-idea-submission` | **Date**: 2026-02-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-idea-submission/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Implement idea submission and role-scoped idea viewing for the InnovatEPAM Portal MVP using Next.js App Router pages with Server Actions for mutations and Prisma ORM (SQLite) for persistence. Add a new `Idea` model linked to existing `User` records (Feature 001), support one optional local filesystem attachment per idea, and enforce role-based access (SUBMITTER vs ADMIN) through existing NextAuth session handling and server-side guards. Validate business logic with Vitest contract/integration/unit tests while preserving the 80% business-logic coverage rule.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript (strict), React 19, Next.js 15 App Router  
**Primary Dependencies**: Next.js Server Actions, NextAuth.js v5, Prisma ORM, Zod, Tailwind CSS  
**Storage**: SQLite via Prisma for metadata + local filesystem `uploads/ideas` for attachment binaries  
**Testing**: Vitest + Testing Library + coverage (`@vitest/coverage-v8`)  
**Target Platform**: Web application (server-rendered pages + server actions) on Node.js runtime
**Project Type**: Monolithic Next.js web application  
**Performance Goals**: Idea list/detail pages render within 3s (aligned to SC-004/SC-005), submission round-trip under 2 minutes user completion target (SC-001)  
**Constraints**: One attachment max per idea, max 5MB, allowlist MIME/extensions, strict role isolation, no hardcoded secrets, maintain ≥80% business-logic coverage  
**Scale/Scope**: MVP scope for authenticated portal users; single-tenant portal, fixed category taxonomy (6 values), no pagination/edit/delete in this feature

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- **Clean Code Gate**: Design keeps modules single-purpose with clear boundaries;
  duplication hotspots are identified with a refactor plan.
- **TypeScript Strict Gate**: Technical approach preserves `strict` mode and avoids
  `any`; required interfaces/types are identified for all external boundaries.
- **Quality Gate**: Test strategy covers changed business logic and demonstrates how
  at least 80% business-logic coverage is maintained.
- **Security Gate**: Secrets strategy uses approved configuration/secret stores;
  no hardcoded secrets in code, fixtures, or docs.
- **UX Gate**: User flows remain simple, responsive, and accessible with explicit
  validation criteria (keyboard access, semantics, and contrast).

**Gate Status (Pre-Phase 0)**: PASS

- **Clean Code Gate**: Planned separation into validation, server actions, data access helpers, and UI components keeps responsibilities focused.
- **TypeScript Strict Gate**: New models/schemas/contracts will use explicit types; no `any` introduced.
- **Quality Gate**: Plan includes contract + integration + unit tests for idea submission, role filtering, and attachment validations.
- **Security Gate**: Attachment handling uses server-side validation and controlled storage path; no secrets added.
- **UX Gate**: Form/list/detail flows remain minimal and role-appropriate with clear validation and empty states.

## Project Structure

### Documentation (this feature)

```text
specs/002-idea-submission/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── idea-actions.md
│   └── idea-routes.md
└── tasks.md
```

### Source Code (repository root)

<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
app/
├── actions/
│   └── ideas.ts
├── (auth)/
│   └── ideas/
│       ├── submit/page.tsx
│       ├── mine/page.tsx
│       ├── all/page.tsx
│       └── [ideaId]/page.tsx
└── api/
  └── ideas/
    └── attachments/[attachmentId]/route.ts

components/
└── ideas/
  ├── idea-form.tsx
  ├── idea-list.tsx
  └── idea-detail.tsx

lib/
├── ideas/
│   ├── constants.ts
│   ├── repository.ts
│   ├── storage.ts
│   └── guards.ts
└── validation/
  └── ideas.ts

prisma/
├── schema.prisma
└── migrations/

tests/
├── contract/
│   ├── idea-submit.contract.test.ts
│   └── idea-access.contract.test.ts
├── integration/
│   ├── submit-idea-flow.test.tsx
│   └── idea-list-access-flow.test.tsx
└── unit/
  ├── idea-validation.test.ts
  ├── idea-storage.test.ts
  └── idea-repository.test.ts
```

**Structure Decision**: Use the existing single Next.js application structure. Add idea-specific modules under `app/actions`, `app/(auth)/ideas`, `components/ideas`, `lib/ideas`, and `lib/validation` to keep Feature 002 isolated and consistent with Feature 001 conventions.

## Phase 0: Research Plan

Research tasks were derived from technology choices and integration points:

1. Best practices for implementing file uploads with Next.js App Router + Server Actions and safe local filesystem persistence.
2. Patterns for Prisma modeling of `Idea` linked to existing `User` and optional 1:1 `Attachment` metadata.
3. NextAuth session + role-guard patterns to enforce submitter-only and admin-only list/detail access.
4. Vitest strategies for validating server actions, attachment constraints, and role-based authorization while sustaining ≥80% coverage.

Output artifact: `research.md`.

## Phase 1: Design & Contracts Plan

1. Define entity model and rules in `data-model.md`:

- `Idea`, `IdeaAttachment`, and enum fields (`status`, `category`) linked to `User`.
- Validation constraints for title/description/category/file size/type.
- State transition rules (`Pending` only for MVP).

2. Define interface contracts in `contracts/`:

- Server action contracts for submit and query flows.
- Route contract for secure attachment download endpoint.

3. Provide `quickstart.md` implementation walkthrough:

- Prisma schema migration and local uploads directory setup.
- Required env/config notes and run/test commands.
- Role-based QA scenarios (Submitter vs Admin).

4. Update AI agent context using Speckit script.

## Post-Design Constitution Check

_To be revalidated after Phase 1 artifact generation._

- **Clean Code Gate**: PASS — Contracts and data model split by concern; no mixed UI/data responsibilities in design artifacts.
- **TypeScript Strict Gate**: PASS — Contracts explicitly typed at action/route boundaries.
- **Quality Gate**: PASS — Quickstart and contracts include required automated test coverage strategy and target modules.
- **Security Gate**: PASS — File download contract enforces auth and owner/admin checks; no secret material introduced.
- **UX Gate**: PASS — Defined minimal form/list/detail journeys with validation/empty/access-denied states.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                  | Why Needed         | Simpler Alternative Rejected Because |
| -------------------------- | ------------------ | ------------------------------------ |
| [e.g., 4th project]        | [current need]     | [why 3 projects insufficient]        |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient]  |
