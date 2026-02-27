# Contract: Idea Server Actions

## Scope

Defines server action interfaces for Feature 002 business operations.

## Action: `submitIdea`

- Purpose: Create a new idea for authenticated submitter with optional single attachment.
- Authorization:
  - Requires authenticated user.
  - Requires `SUBMITTER` role.
  - Requires active account.
- Input contract:
  - `title: string` (required, max 200)
  - `description: string` (required, max 5000)
  - `category: IdeaCategory` (required, enum value)
  - `attachment?: File` (optional, <=5MB, allowed types only)
- Output contract (success):
  - `{ success: true, ideaId: string, status: "PENDING" }`
- Output contract (validation/auth failure):
  - `{ success: false, fieldErrors?: Record<string, string>, formError?: string }`
- Side effects:
  - Stores attachment (if present) in local uploads dir.
  - Persists `Idea` and optional `IdeaAttachment` metadata.

## Action: `listMyIdeas`

- Purpose: Return ideas authored by current submitter.
- Authorization:
  - Requires authenticated `SUBMITTER`.
- Input contract:
  - none
- Output contract:
  - `{ success: true, ideas: Array<{ id, title, category, status, createdAt }> }`

## Action: `listAllIdeas`

- Purpose: Return all ideas for admin review.
- Authorization:
  - Requires authenticated `ADMIN`.
- Input contract:
  - none
- Output contract:
  - `{ success: true, ideas: Array<{ id, title, category, status, createdAt, author: { id, fullName, email } }> }`

## Action: `getIdeaDetail`

- Purpose: Return full idea detail with conditional access.
- Authorization:
  - Requires authenticated user.
  - `ADMIN` can access any idea.
  - `SUBMITTER` can access only own idea.
- Input contract:
  - `ideaId: string`
- Output contract (success):
  - `{ success: true, idea: { id, title, description, category, status, createdAt, author, attachment? } }`
- Output contract (not found or forbidden):
  - `{ success: false, formError: string }`

## Errors and Guarantees

- Validation errors are deterministic and field-specific where possible.
- Authorization failures do not leak other users’ idea existence details.
- Returned list ordering: newest first by `createdAt`.
