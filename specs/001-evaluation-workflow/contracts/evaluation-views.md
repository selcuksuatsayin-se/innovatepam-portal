# Contract: Evaluation Views and Access

## Scope

Defines route/page access expectations and evaluation UI behavior for Admin and Submitter views.

## Admin Evaluation Dashboard

### Route: `GET /(auth)/ideas/all`

- **Purpose**: Central admin list for evaluating all ideas.
- **Access**: authenticated `ADMIN` only.
- **Behavior**:
  - Shows current status for each idea.
  - Provides status-update controls and feedback input for valid transitions.
  - Shows validation messages for transition/feedback errors.

## Idea Detail View

### Route: `GET /(auth)/ideas/[ideaId]`

- **Access**:
  - `ADMIN`: any idea detail.
  - `SUBMITTER`: own idea detail only.
- **Behavior**:
  - Always displays latest evaluation status.
  - Displays latest evaluation feedback if available.
  - Shows evaluator identity/timestamp only when permitted by role policy.

## Submitter Dashboard

### Route: `GET /(auth)/ideas/mine`

- **Access**: authenticated `SUBMITTER` only.
- **Behavior**:
  - Shows only submitter-owned ideas.
  - Displays status and evaluation feedback in read-only mode.
  - Does not render evaluation mutation controls.

## Mutation Access Contract

### Route/Action: Evaluation mutation endpoint(s)/server action(s)

- **Access**: authenticated `ADMIN` only.
- **Denied cases**:
  - unauthenticated requests → unauthorized.
  - submitter role requests → forbidden.

## UX and Accessibility Expectations

- Status and feedback controls include semantic labels and keyboard-operable interaction.
- Validation errors are field-specific and human-readable.
- Layout remains responsive across supported viewport sizes.
