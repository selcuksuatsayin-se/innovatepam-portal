# Phase 0 Research: User Authentication and Role Management

## Decision 1: Use Auth.js Credentials provider with JWT session strategy

- Decision: Configure NextAuth.js (Auth.js) with `Credentials` provider and `session: { strategy: "jwt" }`.
- Rationale: Matches requirement for email/password login and JWT-based session management while integrating natively with Next.js App Router.
- Alternatives considered:
  - Database sessions in Auth.js: rejected because requirement explicitly prefers JWT sessions.
  - Third-party OAuth-only providers: rejected because MVP requires local email/password registration.

## Decision 2: Implement registration and logout via Next.js Server Actions

- Decision: Build registration and logout operations as Server Actions in `app/actions/auth.ts`.
- Rationale: Keeps backend logic close to App Router forms, reduces API boilerplate, and supports fast local MVP delivery.
- Alternatives considered:
  - REST route handlers for registration/logout: rejected as unnecessary ceremony for MVP internal workflows.
  - External backend service: rejected due to additional deployment and local setup complexity.

## Decision 3: Persist users with Prisma + SQLite for local development

- Decision: Use Prisma ORM with SQLite datasource and migrations.
- Rationale: Fast local setup, deterministic schema evolution, and strong TypeScript model generation.
- Alternatives considered:
  - PostgreSQL: deferred to post-MVP environment hardening.
  - Raw SQL without ORM: rejected due to lower maintainability and type safety.

## Decision 4: Use bcrypt hashing for password security

- Decision: Hash passwords using bcrypt (via `bcryptjs`) before persistence.
- Rationale: Widely adopted, battle-tested one-way hashing suitable for credentials in a Node runtime.
- Alternatives considered:
  - Plain SHA hashing: rejected (insufficient password-specific resistance).
  - Argon2: strong option, but bcrypt chosen for broader runtime simplicity and lower setup friction for MVP.

## Decision 5: Enforce role model with enum and default `Submitter`

- Decision: Model role as enum with values `SUBMITTER` and `ADMIN`, defaulting to `SUBMITTER` at user creation.
- Rationale: Directly satisfies scope with minimal complexity and clear authorization expansion path.
- Alternatives considered:
  - Free-form string roles: rejected due to inconsistency and validation risk.
  - Separate permissions matrix in MVP: rejected as over-scoped for two-role requirement.

## Decision 6: Testing framework and coverage enforcement

- Decision: Use Vitest with coverage thresholds configured for business-logic modules at ≥80%.
- Rationale: Fast feedback in TS/Next.js workflows and straightforward CI integration.
- Alternatives considered:
  - Jest: acceptable alternative; deferred unless repository standardization requires it.
  - End-to-end-only strategy: rejected because constitution requires business-logic coverage.

## Decision 7: Validation and error handling strategy

- Decision: Validate auth payloads with `zod` schemas and return generic authentication error responses.
- Rationale: Prevents malformed input propagation, improves readability, and aligns with security requirement to avoid sensitive leakage.
- Alternatives considered:
  - Ad hoc validation per component: rejected due to duplication and inconsistent behavior.
  - Detailed auth failure messages: rejected due to account-enumeration/security concerns.

## Decision 8: Accessibility and responsive UX baseline

- Decision: Build simple auth forms with semantic labels, keyboard navigability, visible focus states, and mobile-first Tailwind layouts.
- Rationale: Direct alignment with constitution UX principle while keeping MVP UI minimal.
- Alternatives considered:
  - Custom animation-heavy auth flows: rejected as out of scope for MVP and adds accessibility risk.
