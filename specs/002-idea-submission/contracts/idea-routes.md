# Contract: Idea HTTP Routes

## Scope

Defines HTTP route behavior for attachment retrieval and page-level access assumptions.

## Route: `GET /api/ideas/attachments/[attachmentId]`

- Purpose: Securely download/view attachment belonging to an idea.
- Authentication: required.
- Authorization:
  - `ADMIN`: can access any attachment.
  - `SUBMITTER`: can access only attachments attached to own ideas.
- Path params:
  - `attachmentId: string` (required)
- Success response:
  - Status: `200`
  - Headers:
    - `Content-Type`: attachment MIME type
    - `Content-Disposition`: includes original filename
  - Body: file stream/binary content
- Error responses:
  - `401` when unauthenticated
  - `403` when authenticated but forbidden
  - `404` when attachment not found or storage file missing

## Page Access Contract

These are app-router page access expectations (enforced server-side):

- `GET /(auth)/ideas/submit`
  - Authenticated `SUBMITTER` only.
- `GET /(auth)/ideas/mine`
  - Authenticated `SUBMITTER` only.
- `GET /(auth)/ideas/all`
  - Authenticated `ADMIN` only.
- `GET /(auth)/ideas/[ideaId]`
  - Authenticated user with ownership/admin authorization.

## Security and Caching

- Attachment routes must disable public caching for user-scoped content.
- Files must never be served from a public static directory.
- Route handlers must validate session and authorization before reading filesystem path.
