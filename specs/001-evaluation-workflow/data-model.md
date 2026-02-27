# Data Model — Evaluation Workflow

## Overview

This feature extends the existing `Idea` entity to support admin evaluation lifecycle, feedback visibility, and evaluator accountability while preserving strict role-based mutation control.

## Entities

### Idea (existing, extended)

- **Purpose**: Represents a submitted innovation idea and its current evaluation state.
- **Existing fields used**: `id`, `title`, `description`, `category`, `authorId`, `createdAt`, `updatedAt`.
- **New/updated evaluation fields**:
  - `status`: enum `IdeaStatus` with values `PENDING`, `UNDER_REVIEW`, `ACCEPTED`, `REJECTED`.
  - `evaluationComment`: nullable string for latest admin feedback.
  - `evaluatedById`: nullable FK to `User.id` indicating evaluator.
  - `evaluatedAt`: nullable datetime indicating when latest evaluation was saved.
- **Relationships**:
  - many ideas belong to one submitter (`author`).
  - optional evaluator relation points to one admin user (`evaluatedBy`).

### User (existing)

- **Purpose**: Authenticated actor with role `SUBMITTER` or `ADMIN`.
- **Evaluation relevance**:
  - `ADMIN` can mutate evaluation fields for any idea.
  - `SUBMITTER` can read status/feedback for own ideas only.

### Evaluation Update (logical operation)

- **Purpose**: Atomic update operation over `Idea` evaluation fields.
- **Input attributes**:
  - `ideaId`
  - `nextStatus`
  - `evaluationComment` (conditionally required)
- **Output attributes**:
  - updated `status`
  - updated `evaluationComment`
  - `evaluatedById`
  - `evaluatedAt`

## Validation Rules

## Status transition rules

Allowed transitions:

- `PENDING -> UNDER_REVIEW`
- `UNDER_REVIEW -> ACCEPTED`
- `UNDER_REVIEW -> REJECTED`

Disallowed examples:

- `PENDING -> ACCEPTED`
- `PENDING -> REJECTED`
- `ACCEPTED -> *`
- `REJECTED -> *`

## Feedback validation

- For `ACCEPTED` and `REJECTED`: `evaluationComment` is required, trimmed non-empty.
- For `UNDER_REVIEW`: `evaluationComment` may be omitted.
- Feedback length must not exceed configured maximum (exact limit defined in validation contract).

## Access validation

- Unauthenticated users: cannot access evaluation mutations or protected idea views.
- `ADMIN`:
  - can list all ideas.
  - can update evaluation status/feedback.
  - can view detail of any idea.
- `SUBMITTER`:
  - can view own ideas and read current status/feedback.
  - cannot update evaluation fields.
  - cannot access ideas owned by others.

## State Transitions

Lifecycle for MVP evaluation:

1. On submission, idea starts in `PENDING`.
2. Admin sets idea to `UNDER_REVIEW`.
3. Admin sets final decision to `ACCEPTED` or `REJECTED` with feedback.
4. Final decision states are terminal in this MVP.

## Persistence Notes

- Evaluation updates are atomic: if validation or authorization fails, no evaluation fields are changed.
- `evaluatedById` and `evaluatedAt` update alongside `status` and `evaluationComment` in same write.
- Existing idea submission and attachment persistence behavior remain unchanged.
