# Phase 0 Research — Idea Submission System

## Decision 1: Use Next.js Server Actions for idea submission and role-filtered fetch orchestration

- Decision: Implement create/list/detail orchestration through Server Actions in `app/actions/ideas.ts`, with server-side guards using existing session utilities.
- Rationale: Existing feature architecture already uses Server Actions for auth flows; this keeps mutation logic on the server, reduces client API surface, and centralizes authorization checks.
- Alternatives considered:
  - Route Handlers for all mutations: viable but duplicates patterns already established in Feature 001.
  - Client-side direct DB adapters: rejected due to security and architectural mismatch.

## Decision 2: Model `Idea` as `User`-owned with optional one-to-one `IdeaAttachment`

- Decision: Extend Prisma schema with `Idea` and `IdeaAttachment` models, where each `Idea` belongs to one `User` and has zero or one attachment metadata record.
- Rationale: Supports single-file MVP requirement while preserving normalized metadata and clear ownership constraints for access control.
- Alternatives considered:
  - Store attachment metadata directly on `Idea`: simpler but less extensible and less explicit for future file features.
  - Many-to-many attachments: unnecessary complexity for single-file MVP.

## Decision 3: Store attachment binary files in local filesystem under controlled uploads directory

- Decision: Persist files under a dedicated local path (e.g., `uploads/ideas/<ideaId>/`) and store only metadata/path in Prisma.
- Rationale: Matches MVP assumptions, avoids external storage complexity, and keeps DB size controlled.
- Alternatives considered:
  - SQLite BLOB storage: rejected due to growth/performance and backup complexity.
  - Cloud object storage (S3/GCS/Azure): deferred beyond MVP assumptions.

## Decision 4: Enforce role-based access through server-side authorization checks per action/route

- Decision: Reuse existing NextAuth session integration (`auth()` / `requireAuth` patterns) and enforce rules server-side:
  - SUBMITTER: submit ideas, list own ideas, read own idea detail.
  - ADMIN: list all ideas, read any idea detail.
- Rationale: Server-side checks are authoritative and prevent client bypass; aligns with current auth implementation.
- Alternatives considered:
  - Middleware-only route guards: insufficient alone for row-level ownership checks.
  - Client-only hiding of unauthorized data: rejected as insecure.

## Decision 5: Implement dedicated attachment download route with ownership/admin validation

- Decision: Add route handler for attachment retrieval that validates session and idea ownership/admin role before file read/stream.
- Rationale: Filesystem access must be strictly controlled and separate from static public assets; route-level checks prevent direct URL abuse.
- Alternatives considered:
  - Store files under `public/`: rejected because it bypasses authorization.
  - Signed URLs: unnecessary complexity for local MVP deployment.

## Decision 6: Validate idea payload and attachment constraints with Zod + explicit MIME/size rules

- Decision: Use Zod schemas in `lib/validation/ideas.ts` and separate file validation helper for extension/MIME/size checks (max 5MB).
- Rationale: Consistent with existing validation approach and improves maintainability/testability of business rules.
- Alternatives considered:
  - Inline ad hoc validation inside actions: rejected due to duplication and weaker test isolation.
  - Browser-only validation: rejected because server-side validation is required for trust.

## Decision 7: Maintain quality gate with Vitest contract, integration, and unit tests

- Decision: Add tests across three levels:
  - Contract tests for action input/output + auth/access behavior.
  - Integration tests for submit/list/detail UI workflows by role.
  - Unit tests for validation, storage helper behavior, and repository access filters.
- Rationale: Mirrors proven test strategy from Feature 001 and supports constitution requirement of ≥80% business-logic coverage.
- Alternatives considered:
  - Integration-only coverage: insufficient granularity for validation and storage edge cases.
  - Unit-only approach: insufficient user-flow confidence.

## Decision 8: Keep categories as fixed constants in application domain layer

- Decision: Represent category values as explicit typed constants/enums shared between validation and UI rendering.
- Rationale: Fixed MVP taxonomy is required by spec and benefits from centralized type-safe source of truth.
- Alternatives considered:
  - Database-managed categories: out of scope for MVP and adds admin management complexity.
  - Free-text category input: rejected due to reporting inconsistency.
