# Contract: Authentication Server Actions

## Scope

Defines contracts for auth-related server actions and Auth.js session claims used by the MVP feature.

## Action: `registerUser(input)`

- Purpose: Create a new user account.
- Input:
  - `email: string`
  - `password: string`
  - `fullName: string`
- Preconditions:
  - Email format valid.
  - Email not already registered (case-insensitive check).
  - Password meets policy.
- Behavior:
  - Hashes password before persistence.
  - Persists user with role `SUBMITTER` by default.
- Output (success):
  - `status: "success"`
  - `user: { id: string, email: string, fullName: string, role: "SUBMITTER" | "ADMIN" }`
- Output (error):
  - `status: "error"`
  - `code: "VALIDATION_ERROR" | "EMAIL_ALREADY_EXISTS" | "INTERNAL_ERROR"`
  - `message: string` (generic, non-sensitive)

## Auth.js Credentials Flow: `authorize(credentials)`

- Purpose: Validate login credentials and return identity for JWT/session.
- Input:
  - `credentials.email: string`
  - `credentials.password: string`
- Preconditions:
  - User exists and is active.
  - Password hash verification succeeds.
- Output (success):
  - `{ id: string, email: string, name: string, role: "SUBMITTER" | "ADMIN" }`
- Output (failure):
  - `null` (no sensitive reason leakage)

## Action: `logoutUser()`

- Purpose: End current authenticated session.
- Input: none
- Behavior: Invokes Auth.js sign-out behavior for current context.
- Output:
  - `status: "success"`

## JWT/Session Claims Contract

- Required claims:
  - `sub: string`
  - `email: string`
  - `role: "SUBMITTER" | "ADMIN"`
  - `iat: number`
  - `exp: number`

## Error Contract Rules

- Authentication errors must not disclose whether email or password was incorrect.
- Validation errors should identify invalid fields without exposing secrets.
- Internal errors return a generic user-safe message and are logged securely.
