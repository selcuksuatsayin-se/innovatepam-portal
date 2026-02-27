# Tasks: Idea Submission System

**Status**: ✅ 100% complete (43/43 tasks checked)

**Input**: Design documents from `/specs/002-idea-submission/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Include tests for business logic changes to maintain at least 80% business-logic coverage.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare workspace scaffolding and local storage for idea attachments.

- [x] T001 Create idea feature folders and placeholder exports in `components/ideas/.gitkeep` and `lib/ideas/.gitkeep`
- [x] T002 Create local upload root marker in `uploads/ideas/.gitkeep`
- [x] T003 [P] Ignore local upload artifacts in `.gitignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core schema, shared domain logic, and secure primitives required before user stories.

**⚠️ CRITICAL**: No user story work starts before this phase completes.

- [x] T004 Add `IdeaStatus`/`IdeaCategory` enums and `Idea`/`IdeaAttachment` relations in `prisma/schema.prisma`
- [x] T005 Create Prisma migration for idea schema in `prisma/migrations/*_idea_submission/migration.sql`
- [x] T006 Regenerate Prisma client for new models in `node_modules/.prisma/client/index.d.ts`
- [x] T007 Implement shared idea constants and category metadata in `lib/ideas/constants.ts`
- [x] T008 [P] Implement role/ownership guard helpers in `lib/ideas/guards.ts`
- [x] T009 [P] Implement filesystem storage helpers for attachment save/read/delete in `lib/ideas/storage.ts`
- [x] T010 Implement Prisma repository queries for submit/list/detail access patterns in `lib/ideas/repository.ts`
- [x] T011 Implement Zod schemas for idea payload and attachment validation in `lib/validation/ideas.ts`

**Checkpoint**: Foundation ready — user story implementation can proceed.

---

## Phase 3: User Story 1 - Submit a New Idea (Priority: P1) 🎯 MVP

**Goal**: Allow authenticated submitters to submit ideas with optional single attachment.

**Independent Test**: Login as SUBMITTER, submit valid form (with and without file), verify `PENDING` idea created and success feedback shown.

### Tests for User Story 1

- [x] T012 [P] [US1] Add submit action contract tests in `tests/contract/idea-submit.contract.test.ts`
- [x] T013 [P] [US1] Add submit flow integration tests in `tests/integration/submit-idea-flow.test.tsx`
- [x] T014 [P] [US1] Add validation and file constraint unit tests in `tests/unit/idea-validation.test.ts`

### Implementation for User Story 1

- [x] T015 [US1] Implement `submitIdea` server action with atomic write logic in `app/actions/ideas.ts`
- [x] T016 [US1] Create submit form UI with field and file validation states in `components/ideas/idea-form.tsx`
- [x] T017 [US1] Add submit page and SUBMITTER guard in `app/(auth)/ideas/submit/page.tsx`
- [x] T018 [US1] Wire form-to-action state handling and success messaging in `components/ideas/idea-form.tsx`
- [x] T019 [US1] Add post-submit navigation/refresh behavior in `app/(auth)/ideas/submit/page.tsx`
- [x] T020 [US1] Add unauthorized/expired-session handling branch for submission in `app/actions/ideas.ts`

**Checkpoint**: US1 is independently functional (MVP slice).

---

## Phase 4: User Story 2 - View My Submitted Ideas (Priority: P2)

**Goal**: Allow submitters to view only their own idea list sorted newest-first.

**Independent Test**: Login as SUBMITTER with seeded ideas, open My Ideas page, verify only own records and correct ordering/empty state.

### Tests for User Story 2

- [x] T021 [P] [US2] Add contract tests for submitter-only list action in `tests/contract/idea-access.contract.test.ts`
- [x] T022 [P] [US2] Add integration tests for My Ideas list and empty state in `tests/integration/idea-list-access-flow.test.tsx`

### Implementation for User Story 2

- [x] T023 [US2] Implement `listMyIdeas` server action with submitter scope in `app/actions/ideas.ts`
- [x] T024 [US2] Create reusable idea list component for submitter view in `components/ideas/idea-list.tsx`
- [x] T025 [US2] Add My Ideas page with SUBMITTER access guard in `app/(auth)/ideas/mine/page.tsx`
- [x] T026 [US2] Implement empty-state and sort-order rendering logic in `components/ideas/idea-list.tsx`

**Checkpoint**: US2 is independently functional.

---

## Phase 5: User Story 3 - View All Submitted Ideas as Admin (Priority: P3)

**Goal**: Allow admins to view all ideas across users while blocking submitter access.

**Independent Test**: Login as ADMIN and verify full list; login as SUBMITTER and verify redirect/denial from All Ideas page.

### Tests for User Story 3

- [x] T027 [P] [US3] Add contract tests for admin-only list behavior and submitter denial in `tests/contract/idea-access.contract.test.ts`
- [x] T028 [P] [US3] Add integration tests for admin All Ideas page access rules in `tests/integration/idea-list-access-flow.test.tsx`

### Implementation for User Story 3

- [x] T029 [US3] Implement `listAllIdeas` server action with ADMIN authorization in `app/actions/ideas.ts`
- [x] T030 [US3] Extend list component to render submitter identity columns in `components/ideas/idea-list.tsx`
- [x] T031 [US3] Add All Ideas page with ADMIN-only guard in `app/(auth)/ideas/all/page.tsx`
- [x] T032 [US3] Implement submitter redirect fallback for forbidden All Ideas access in `app/(auth)/ideas/all/page.tsx`

**Checkpoint**: US3 is independently functional.

---

## Phase 6: User Story 4 - View Idea Detail with Attachment (Priority: P4)

**Goal**: Provide secure idea detail and attachment download with ownership/admin checks.

**Independent Test**: Open idea detail from list as owner/admin; verify attachment download works and cross-user access is denied.

### Tests for User Story 4

- [x] T033 [P] [US4] Add contract tests for detail retrieval and ownership enforcement in `tests/contract/idea-access.contract.test.ts`
- [x] T034 [P] [US4] Add integration tests for detail page and attachment link behavior in `tests/integration/idea-list-access-flow.test.tsx`

### Implementation for User Story 4

- [x] T035 [US4] Implement `getIdeaDetail` action with ownership/admin authorization in `app/actions/ideas.ts`
- [x] T036 [US4] Add secure attachment download route with auth and ownership checks in `app/api/ideas/attachments/[attachmentId]/route.ts`
- [x] T037 [US4] Create idea detail presentational component with attachment link in `components/ideas/idea-detail.tsx`
- [x] T038 [US4] Add idea detail page route and role-aware fetch handling in `app/(auth)/ideas/[ideaId]/page.tsx`

**Checkpoint**: US4 is independently functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final quality, security, accessibility, and validation across all stories.

- [x] T039 [P] Add storage helper unit tests for file-path safety and IO errors in `tests/unit/idea-storage.test.ts`
- [x] T040 [P] Add repository unit tests for role-scoped filtering and sort order in `tests/unit/idea-repository.test.ts`
- [x] T041 Verify no hardcoded secrets and secure path handling in `app/actions/ideas.ts` and `app/api/ideas/attachments/[attachmentId]/route.ts`
- [x] T042 Validate accessibility and responsive behavior of idea form/list/detail UI in `components/ideas/idea-form.tsx`, `components/ideas/idea-list.tsx`, and `components/ideas/idea-detail.tsx`
- [x] T043 Run quickstart verification workflow and record outcomes in `specs/002-idea-submission/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1; blocks all story work.
- **Phases 3–6 (User Stories)**: Depend on Phase 2 completion.
- **Phase 7 (Polish)**: Depends on all desired stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts immediately after Foundational phase; MVP baseline.
- **US2 (P2)**: Starts after Foundational phase; uses shared list/repository primitives.
- **US3 (P3)**: Starts after Foundational phase; shares list component and access contracts.
- **US4 (P4)**: Starts after Foundational phase; references list pages for navigation but remains independently testable by direct route.

### Within Each User Story

- Write tests first and confirm they fail before implementation.
- Implement action/repository logic before page wiring.
- Finalize UI states (success/empty/error/access denied) before story sign-off.

---

## Parallel Opportunities

- Setup: `T003` can run alongside `T001–T002`.
- Foundational: `T008` and `T009` can run in parallel after schema/migration tasks begin.
- US1: `T012`, `T013`, and `T014` can run in parallel.
- US2: `T021` and `T022` can run in parallel.
- US3: `T027` and `T028` can run in parallel.
- US4: `T033` and `T034` can run in parallel.
- Polish: `T039` and `T040` can run in parallel.

### Parallel Example: User Story 1

```bash
Task: T012 [US1] tests/contract/idea-submit.contract.test.ts
Task: T013 [US1] tests/integration/submit-idea-flow.test.tsx
Task: T014 [US1] tests/unit/idea-validation.test.ts
```

### Parallel Example: User Story 2

```bash
Task: T021 [US2] tests/contract/idea-access.contract.test.ts
Task: T022 [US2] tests/integration/idea-list-access-flow.test.tsx
```

### Parallel Example: User Story 3

```bash
Task: T027 [US3] tests/contract/idea-access.contract.test.ts
Task: T028 [US3] tests/integration/idea-list-access-flow.test.tsx
```

### Parallel Example: User Story 4

```bash
Task: T033 [US4] tests/contract/idea-access.contract.test.ts
Task: T034 [US4] tests/integration/idea-list-access-flow.test.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 Setup.
2. Complete Phase 2 Foundational.
3. Complete Phase 3 US1.
4. Validate US1 independently before broader rollout.

### Incremental Delivery

1. Deliver US1 (submit flow).
2. Deliver US2 (submitter list visibility).
3. Deliver US3 (admin all-ideas access).
4. Deliver US4 (detail + attachment download).
5. Finish with Polish and full regression.

### Parallel Team Strategy

1. Team aligns on Setup + Foundational tasks.
2. After Phase 2:
   - Developer A: US1 submit flow.
   - Developer B: US2 submitter dashboard.
   - Developer C: US3 admin dashboard.
   - Developer D: US4 detail + attachment route.
3. Merge and validate against coverage and security gates.

---

## Notes

- `[P]` tasks are safe to run in parallel (different files or isolated scopes).
- `[US#]` labels ensure traceability from task to story.
- Each story has explicit independent test criteria and associated tests.
- Task descriptions are implementation-ready with concrete file paths.
