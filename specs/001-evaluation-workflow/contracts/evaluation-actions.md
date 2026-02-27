# Contract: Evaluation Server Actions

## Scope

Defines server action interfaces for admin evaluation updates and role-scoped read behavior for Evaluation Workflow.

## Action: `evaluateIdea`

- **Purpose**: Update idea evaluation status and optional/required feedback by Admin.
- **Authorization**:
  - Requires authenticated user.
  - Requires `ADMIN` role.
- **Input contract**:
  - `ideaId: string` (required)
  - `nextStatus: "UNDER_REVIEW" | "ACCEPTED" | "REJECTED"` (required)
  - `evaluationComment?: string` (required when `nextStatus` is `ACCEPTED` or `REJECTED`)
- **Validation contract**:
  - Enforce allowed transitions from current `status`.
  - Enforce feedback requirements and max length.
- **Output contract (success)**:
  - `{ success: true, ideaId: string, status: IdeaStatus, evaluationComment: string | null, evaluatedAt: Date }`
- **Output contract (failure)**:
  - `{ success: false, formError?: string, fieldErrors?: Record<string, string> }`
- **Side effects**:
  - Updates `Idea.status`, `Idea.evaluationComment`, `Idea.evaluatedById`, `Idea.evaluatedAt` atomically.

## Action: `listAllIdeas`

- **Purpose**: Return full idea list for Admin dashboard including evaluation fields.
- **Authorization**: authenticated `ADMIN` only.
- **Output contract**:
  - `{ success: true, ideas: Array<{ id, title, category, status, evaluationComment, evaluatedAt, author }> }`

## Action: `listMyIdeas`

- **Purpose**: Return submitter-scoped idea list including read-only evaluation fields.
- **Authorization**: authenticated `SUBMITTER` only.
- **Output contract**:
  - `{ success: true, ideas: Array<{ id, title, category, status, evaluationComment, evaluatedAt }> }`

## Action: `getIdeaDetail`

- **Purpose**: Return idea detail with evaluation fields based on role/ownership access.
- **Authorization**:
  - `ADMIN`: any idea.
  - `SUBMITTER`: own idea only.
- **Output contract**:
  - `{ success: true, idea: { id, title, description, status, evaluationComment, evaluatedAt, evaluatedBy?, author, attachment? } }`

## Error and Security Guarantees

- Authorization failures return non-sensitive denial messages.
- Invalid status transitions never partially update idea.
- Submitter attempts to mutate evaluation state are always denied server-side.
