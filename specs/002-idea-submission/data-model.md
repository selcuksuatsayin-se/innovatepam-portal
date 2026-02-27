# Data Model — Idea Submission System

## Overview

This feature introduces idea capture with optional single attachment and role-scoped visibility. The model extends the existing `User` entity from Feature 001.

## Entities

### User (existing)

- Purpose: Authenticated actor who submits and/or reviews ideas.
- Existing key fields: `id`, `email`, `fullName`, `role`, `isActive`, timestamps.
- Relationships:
  - One `User` has many `Idea` records.

### Idea (new)

- Purpose: Represents one submitted innovation idea.
- Fields:
  - `id`: string, unique identifier.
  - `title`: string, required, max 200 chars.
  - `description`: string, required, max 5000 chars.
  - `category`: enum/string constrained to fixed set:
    - `PROCESS_IMPROVEMENT`
    - `PRODUCT_INNOVATION`
    - `COST_REDUCTION`
    - `CUSTOMER_EXPERIENCE`
    - `TECHNOLOGY`
    - `OTHER`
  - `status`: enum, initial and current value `PENDING` (MVP).
  - `authorId`: foreign key to `User.id`, required.
  - `createdAt`: datetime.
  - `updatedAt`: datetime.
- Relationships:
  - Many ideas belong to one user (`author`).
  - One idea has zero or one `IdeaAttachment`.

### IdeaAttachment (new)

- Purpose: Metadata for one uploaded attachment file for an idea.
- Fields:
  - `id`: string, unique identifier.
  - `ideaId`: foreign key to `Idea.id`, unique (enforces one attachment per idea).
  - `originalFileName`: string, required.
  - `storedFileName`: string, required (randomized/safe filesystem name).
  - `storagePath`: string, required (non-public local path).
  - `mimeType`: string, required.
  - `sizeBytes`: integer, required, max 5 _ 1024 _ 1024.
  - `createdAt`: datetime.
- Relationships:
  - Exactly one attachment belongs to one idea.

## Validation Rules

## Idea submission payload

- `title`: required, trimmed, non-empty, max 200 chars.
- `description`: required, trimmed, non-empty, max 5000 chars.
- `category`: required, must be one of the fixed allowed values.
- `attachment`: optional, but when present must satisfy all:
  - file size <= 5MB (inclusive)
  - MIME and extension allowlist (`application/pdf`, DOCX, PNG, JPG, JPEG)
  - filename sanitized for storage

## Access validation

- Unauthenticated: denied for all submission/list/detail/attachment routes.
- `SUBMITTER`:
  - can create ideas as self
  - can list only own ideas
  - can view detail/download only own ideas
- `ADMIN`:
  - can list all ideas
  - can view any idea detail/download

## State Transitions

For MVP, status lifecycle is intentionally minimal:

- On create: `PENDING`
- No other transitions in this feature scope.

Future transitions (e.g., APPROVED/REJECTED) are explicitly out of scope.

## Persistence Notes

- Attachment binary files are stored in local filesystem (`uploads/ideas/...`).
- Prisma stores attachment metadata and path only.
- Submission write path is atomic at business level: if file persistence fails, idea metadata is not committed as a successful submission.
