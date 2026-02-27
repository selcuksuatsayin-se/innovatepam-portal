# Contract: Auth Routes (App Router)

## Route: `/api/auth/[...nextauth]`

- Method(s): Auth.js-managed
- Purpose: Handles sign-in, sign-out, callbacks, session retrieval for credentials auth.
- Security:
  - Uses `AUTH_SECRET` from environment.
  - Returns JWT-backed session according to Auth.js config.

## Route: `/register`

- Method(s): GET (render form), POST-equivalent via Server Action
- Purpose: Render and submit user registration flow.
- UX requirements:
  - Labeled fields: Full Name, Email, Password
  - Accessible error messaging
  - Responsive form layout

## Route: `/login`

- Method(s): GET (render form), POST-equivalent via Auth.js credentials sign-in
- Purpose: Render and submit login flow.
- UX requirements:
  - Labeled fields: Email, Password
  - Generic authentication failure message
  - Responsive form layout

## Logout Interaction

- Trigger: Authenticated user invokes logout action (button/menu)
- Expected result:
  - Session terminated
  - User redirected to non-protected route (e.g., login/home)
