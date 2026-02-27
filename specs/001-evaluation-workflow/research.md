# Phase 0 Research — Evaluation Workflow

## Decision 1: Extend existing `Idea` status enum with explicit workflow states

- **Decision**: Use four explicit statuses on `Idea`: `PENDING`, `UNDER_REVIEW`, `ACCEPTED`, `REJECTED`.
- **Rationale**: Captures requested evaluation lifecycle directly in domain data and enables deterministic UI + validation logic.
- **Alternatives considered**:
  - Keep single `PENDING` and infer reviewed state from feedback existence (rejected as ambiguous).
  - Use a separate workflow-state table (rejected as unnecessary complexity for MVP latest-state requirement).

## Decision 2: Enforce transition rules in server action/domain validation

- **Decision**: Validate transitions server-side with explicit allowed moves (`PENDING -> UNDER_REVIEW`, `UNDER_REVIEW -> ACCEPTED|REJECTED`) and reject invalid transitions.
- **Rationale**: Prevents client bypass and guarantees business integrity regardless of UI behavior.
- **Alternatives considered**:
  - UI-only transition control (rejected as insecure/inconsistent).
  - Database trigger-based rules (rejected for MVP maintainability and test complexity).

## Decision 3: Store latest evaluation feedback on `Idea` as `evaluationComment`

- **Decision**: Add nullable `evaluationComment` string field to `Idea`; require non-empty comment for final decisions (`ACCEPTED`/`REJECTED`).
- **Rationale**: Matches MVP scope of showing latest admin feedback to submitter without requiring audit history.
- **Alternatives considered**:
  - Separate `IdeaEvaluation` history model (deferred for future feature).
  - Always-required comment for all statuses (rejected to reduce friction on `UNDER_REVIEW` updates).

## Decision 4: Persist evaluator identity and timestamp in existing model

- **Decision**: Add `evaluatedById` (nullable FK to `User`) and `evaluatedAt` (nullable datetime) on `Idea` to satisfy accountability requirement.
- **Rationale**: Supports FR-009 while keeping write path simple and query-friendly.
- **Alternatives considered**:
  - Infer evaluator from generic audit logs (rejected as indirect and harder to expose in feature UI).
  - Skip evaluator tracking (rejected due to explicit requirement).

## Decision 5: Keep role-based access via NextAuth session + server actions

- **Decision**: Continue using `requireAuth` and role checks in server actions; only `ADMIN` role may mutate evaluation data.
- **Rationale**: Aligns with established project pattern and centralizes security-critical checks server-side.
- **Alternatives considered**:
  - Middleware-only authorization (insufficient for action-level/row-level mutation control).
  - Client-hidden controls only (rejected as insecure).

## Decision 6: Extend existing idea pages/components instead of introducing new architecture

- **Decision**: Enhance current idea list/detail/admin pages and actions with evaluation controls/status display.
- **Rationale**: Minimizes churn and keeps final MVP cohesive with current UX and code boundaries.
- **Alternatives considered**:
  - Build a separate evaluation module/dashboard app (rejected as unnecessary for MVP and would duplicate existing list/detail logic).

## Decision 7: Testing strategy to preserve >=80% business-logic coverage

- **Decision**: Add/extend tests at three levels:
  - Contract tests: admin-only mutation, invalid transitions, feedback validation.
  - Integration tests: admin evaluation flow + submitter read-only visibility.
  - Unit tests: transition-validation helpers and repository update behavior.
- **Rationale**: Best fit for constitution quality gate and existing Vitest conventions in repository.
- **Alternatives considered**:
  - Integration-only tests (rejected for poor edge-case precision).
  - Unit-only tests (rejected for weaker end-to-end confidence).

## Resolved Clarifications

All technical context fields and key requirements are sufficiently specified for planning and task decomposition; no unresolved `NEEDS CLARIFICATION` markers remain.
