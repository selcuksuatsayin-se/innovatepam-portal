# Tasks: Evaluation Workflow

**Input**: Design documents from `/specs/001-evaluation-workflow/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Include tests for business logic changes to maintain at least 80% business-logic coverage.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`)
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare feature scaffolding and deterministic tooling for evaluation workflow work.

- [x] T001 Create feature contracts and checklist folders in `specs/001-evaluation-workflow/contracts/` and `specs/001-evaluation-workflow/checklists/`
- [x] T002 [P] Add evaluation test file placeholders in `tests/contract/`, `tests/integration/`, and `tests/unit/`
- [x] T003 [P] Confirm deterministic lint/test scripts in `package.json` for quickstart validation commands

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core schema, transition policy, and shared data-access primitives required before user stories.

**⚠️ CRITICAL**: No user story work starts before this phase completes.

- [x] T004 Extend `IdeaStatus` enum and add evaluation fields (`evaluationComment`, `evaluatedById`, `evaluatedAt`) plus evaluator relation in `prisma/schema.prisma`
- [x] T005 Create Prisma migration for evaluation workflow schema updates in `prisma/migrations/*_evaluation_workflow/migration.sql`
- [x] T006 Regenerate Prisma client artifacts for updated Idea model in `node_modules/.prisma/client/index.d.ts`
- [x] T007 Add evaluation constants and transition maps in `lib/ideas/constants.ts`
- [x] T008 [P] Implement transition guard helpers for allowed status moves in `lib/ideas/guards.ts`
- [x] T009 [P] Add evaluation comment/status Zod validation schema in `lib/validation/ideas.ts`
- [x] T010 Implement repository methods to read and atomically update evaluation fields in `lib/ideas/repository.ts`
- [x] T011 Update action result types to include evaluation fields in `app/actions/ideas.ts`

**Checkpoint**: Foundation ready — user story implementation can proceed.

---

## Phase 3: User Story 1 - Admin Evaluates Ideas (Priority: P1) 🎯 MVP

**Goal**: Allow admins to view all ideas and perform valid status transitions with feedback.

**Independent Test**: Login as ADMIN, open All Ideas dashboard, change idea status using allowed transitions, submit feedback for final decisions, verify status/comment/evaluator metadata persist.

### Tests for User Story 1

- [x] T012 [P] [US1] Add contract tests for admin-only `evaluateIdea` action and transition validation in `tests/contract/idea-evaluation.contract.test.ts`
- [x] T013 [P] [US1] Add integration tests for admin dashboard evaluation flow in `tests/integration/admin-evaluation-flow.test.tsx`
- [x] T014 [P] [US1] Add unit tests for transition-policy and comment requirements in `tests/unit/idea-evaluation-validation.test.ts`

### Implementation for User Story 1

- [x] T015 [US1] Implement `evaluateIdea` server action with admin-only authorization in `app/actions/ideas.ts`
- [x] T016 [US1] Add repository write method to atomically update `status`, `evaluationComment`, `evaluatedById`, and `evaluatedAt` in `lib/ideas/repository.ts`
- [x] T017 [US1] Create admin evaluation form component for status/comment mutation in `components/ideas/evaluation-form.tsx`
- [x] T018 [US1] Wire evaluation controls into admin dashboard view in `app/(auth)/ideas/all/page.tsx`
- [x] T019 [US1] Extend admin list rows with current status and feedback preview in `components/ideas/idea-list.tsx`
- [x] T020 [US1] Add deterministic error messages for invalid transitions and validation failures in `app/actions/ideas.ts`

**Checkpoint**: US1 is independently functional (MVP slice).

---

## Phase 4: User Story 2 - Submitter Tracks Evaluation Outcome (Priority: P2)

**Goal**: Allow submitters to read status and admin feedback for their own ideas in list and detail views.

**Independent Test**: Login as SUBMITTER with evaluated ideas, open My Ideas and detail pages, verify status and feedback are visible read-only.

### Tests for User Story 2

- [x] T021 [P] [US2] Add contract tests for submitter read models including evaluation fields in `tests/contract/idea-read-evaluation.contract.test.ts`
- [x] T022 [P] [US2] Add integration tests for submitter evaluation visibility in list/detail screens in `tests/integration/submitter-evaluation-visibility-flow.test.tsx`

### Implementation for User Story 2

- [x] T023 [US2] Update submitter list action payload to return evaluation fields in `app/actions/ideas.ts`
- [x] T024 [US2] Update idea detail action payload to include evaluation status/comment metadata in `app/actions/ideas.ts`
- [x] T025 [US2] Render read-only evaluation fields on submitter list rows in `components/ideas/idea-list.tsx`
- [x] T026 [US2] Render evaluation status/comment section on idea detail page in `components/ideas/idea-detail.tsx`
- [x] T027 [US2] Ensure submitter pages show clear empty-state text when no feedback exists in `app/(auth)/ideas/mine/page.tsx` and `app/(auth)/ideas/[ideaId]/page.tsx`

**Checkpoint**: US2 is independently functional.

---

## Phase 5: User Story 3 - Enforce Evaluation Permissions (Priority: P3)

**Goal**: Enforce strict role-based access so only admins can evaluate while submitters remain read-only.

**Independent Test**: Attempt evaluation mutation as SUBMITTER and unauthenticated user, verify denial; verify submitter still reads own status/feedback.

### Tests for User Story 3

- [x] T028 [P] [US3] Add contract tests for forbidden evaluation mutations by submitter and anonymous contexts in `tests/contract/idea-evaluation-access.contract.test.ts`
- [x] T029 [P] [US3] Add integration tests for hidden/disabled mutation controls for submitters in `tests/integration/evaluation-access-control-flow.test.tsx`
- [x] T030 [P] [US3] Add unit tests for role/ownership guard branches in `tests/unit/idea-evaluation-guards.test.ts`

### Implementation for User Story 3

- [x] T031 [US3] Enforce admin-only mutation guard path in `app/actions/ideas.ts`
- [x] T032 [US3] Harden repository/action call chain to prevent non-admin evaluator identity assignment in `lib/ideas/repository.ts` and `app/actions/ideas.ts`
- [x] T033 [US3] Ensure submitter UI never renders evaluation mutation form in `components/ideas/idea-list.tsx` and `components/ideas/idea-detail.tsx`
- [x] T034 [US3] Preserve route-level redirects for unauthorized role access in `app/(auth)/ideas/all/page.tsx` and `app/(auth)/ideas/mine/page.tsx`

**Checkpoint**: US3 is independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, security, accessibility, and verification across all stories.

- [x] T035 [P] Add repository unit tests for evaluator metadata persistence and rollback safety in `tests/unit/idea-repository.test.ts`
- [x] T036 [P] Add integration accessibility checks for evaluation controls and feedback sections in `tests/integration/idea-accessibility-flow.test.tsx`
- [x] T037 Verify no hardcoded secrets and secure server-only evaluation mutation in `app/actions/ideas.ts`, `lib/ideas/repository.ts`, and `components/ideas/evaluation-form.tsx`
- [x] T038 Validate responsive behavior of admin and submitter evaluation views in `components/ideas/idea-list.tsx`, `components/ideas/idea-detail.tsx`, and `app/(auth)/ideas/all/page.tsx`
- [x] T039 Run full quality gate commands and record outputs in `specs/001-evaluation-workflow/quickstart.md`
- [x] T040 Mark feature completion and checklist outcomes in `specs/001-evaluation-workflow/checklists/requirements.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1; blocks all story work.
- **Phases 3–5 (User Stories)**: Depend on Phase 2 completion.
- **Phase 6 (Polish)**: Depends on all required stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after foundational phase; delivers MVP evaluation mutation flow.
- **US2 (P2)**: Starts after foundational phase; depends on evaluation fields being persisted by US1 for meaningful visibility.
- **US3 (P3)**: Starts after foundational phase; hardens and verifies authorization around US1/US2 behavior.

### Within Each User Story

- Write tests first and confirm they fail before implementation.
- Implement action/repository logic before UI wiring.
- Finalize validation and role-denial states before story sign-off.

---

## Parallel Opportunities

- Setup: `T002` and `T003` can run in parallel.
- Foundational: `T008` and `T009` can run in parallel after schema tasks start.
- US1: `T012`, `T013`, and `T014` can run in parallel.
- US2: `T021` and `T022` can run in parallel.
- US3: `T028`, `T029`, and `T030` can run in parallel.
- Polish: `T035` and `T036` can run in parallel.

### Parallel Example: User Story 1

```bash
Task: T012 [US1] tests/contract/idea-evaluation.contract.test.ts
Task: T013 [US1] tests/integration/admin-evaluation-flow.test.tsx
Task: T014 [US1] tests/unit/idea-evaluation-validation.test.ts
```

### Parallel Example: User Story 2

```bash
Task: T021 [US2] tests/contract/idea-read-evaluation.contract.test.ts
Task: T022 [US2] tests/integration/submitter-evaluation-visibility-flow.test.tsx
```

### Parallel Example: User Story 3

```bash
Task: T028 [US3] tests/contract/idea-evaluation-access.contract.test.ts
Task: T029 [US3] tests/integration/evaluation-access-control-flow.test.tsx
Task: T030 [US3] tests/unit/idea-evaluation-guards.test.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 Setup.
2. Complete Phase 2 Foundational.
3. Complete Phase 3 US1.
4. Validate US1 independently before broader rollout.

### Incremental Delivery

1. Deliver US1 (admin evaluation mutation flow).
2. Deliver US2 (submitter read-only status/feedback visibility).
3. Deliver US3 (strict access enforcement hardening).
4. Finish with polish and full regression.

### Parallel Team Strategy

1. Team aligns on Setup + Foundational tasks.
2. After Phase 2:
   - Developer A: US1 action/repository updates.
   - Developer B: US1/US2 UI updates.
   - Developer C: US3 access-control tests and guard hardening.
3. Merge and validate against coverage/security/UX gates.

---

## Notes

- `[P]` tasks are safe to run in parallel (different files or isolated scopes).
- `[US#]` labels map each task to user story requirements.
- Every task includes an explicit file path and can be executed by an LLM without extra context.
- Coverage goal (>=80% business logic) is enforced through required test tasks and Phase 6 validation.
