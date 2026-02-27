# Data Model: User Authentication and Role Management

## Entity: User

- Purpose: Stores account identity, credentials, and role assignment.

### Fields

- `id` (string, cuid/uuid, primary key)
- `email` (string, required, unique, normalized lowercase)
- `fullName` (string, required, length 2..100)
- `passwordHash` (string, required, never exposed in responses)
- `role` (enum `SUBMITTER | ADMIN`, required, default `SUBMITTER`)
- `isActive` (boolean, required, default `true`)
- `createdAt` (datetime, required)
- `updatedAt` (datetime, required)

### Validation Rules

- `email` must be syntactically valid and compared case-insensitively for uniqueness.
- `fullName` must be non-empty after trim and within max length.
- plaintext `password` is accepted only as transient input and must meet minimum strength policy before hashing.
- `passwordHash` must exist only after successful hashing and is never returned by server actions.

### Relationships

- One `User` maps to zero or more active JWT sessions over time (session state is token-based, not DB-session required for MVP).

## Value Object: AuthCredentials

- Purpose: Input payload for login.
- Fields:
  - `email` (string)
  - `password` (string)

## Value Object: RegistrationInput

- Purpose: Input payload for account creation.
- Fields:
  - `email` (string)
  - `password` (string)
  - `fullName` (string)

## Value Object: AuthSessionClaims

- Purpose: Claims embedded in JWT/session context.
- Fields:
  - `sub` (user id)
  - `email`
  - `role` (`SUBMITTER | ADMIN`)
  - `iat`, `exp`

## State Transitions

- `Unregistered` -> `RegisteredSubmitter`
  - Trigger: Successful registration.
  - Conditions: Unique email + valid registration payload.
- `RegisteredSubmitter` -> `Authenticated`
  - Trigger: Successful login.
  - Conditions: Credentials verified and user active.
- `Authenticated` -> `LoggedOut`
  - Trigger: Logout action.
  - Conditions: Session cleared from client/auth context.
- `RegisteredAdmin` -> `Authenticated`
  - Trigger: Successful admin login.
  - Conditions: Valid credentials and active account.

## Security Constraints

- Never store plaintext password.
- Never include `passwordHash` in API/server-action outputs.
- Never hardcode secrets in schema, code, tests, or docs.
