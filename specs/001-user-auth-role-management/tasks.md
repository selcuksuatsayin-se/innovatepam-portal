# Tasks: User Authentication and Role Management

**Status**: ✅ 100% complete (all tasks finished and validated on 2026-02-27)

**Input**: Design documents from `/specs/001-user-auth-role-management/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include test tasks for business-logic changes to enforce the 80% coverage constitutional requirement.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and baseline tooling for the selected stack

- [x] T001 Initialize Next.js App Router TypeScript project settings in package.json
- [x] T002 Configure strict TypeScript compiler options in tsconfig.json
- [x] T003 Configure Tailwind CSS base setup in tailwind.config.ts
- [x] T004 [P] Define required environment variables template in .env.example
- [x] T005 [P] Add auth/database/testing dependencies in package.json

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T006 Define User and Role schema models in prisma/schema.prisma
- [x] T007 Create initial Prisma migration for auth schema in prisma/migrations/001_init_auth/migration.sql
- [x] T008 Implement Prisma client singleton in lib/db/prisma.ts
- [x] T009 Create registration/login validation schemas in lib/validation/auth.ts
- [x] T010 Implement password hashing and verification helpers in lib/auth/password.ts
- [x] T011 Configure Auth.js credentials provider baseline in lib/auth/auth.config.ts
- [x] T012 Implement JWT/session role claim callbacks in lib/auth/session.ts
- [x] T013 Wire NextAuth route handler in app/api/auth/[...nextauth]/route.ts
- [x] T014 [P] Configure Vitest and coverage thresholds in vitest.config.ts
- [x] T015 [P] Add test scripts for run and coverage in package.json
- [x] T016 [P] Add shared test setup utilities in tests/setup.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Register New Account (Priority: P1) 🎯 MVP

**Goal**: Allow visitors to register with full name, email, and password, persisting hashed password and default Submitter role

**Independent Test**: Submit valid and invalid registration inputs and verify user creation rules, duplicate-email handling, default role, and hashed password persistence

### Tests for User Story 1

- [x] T017 [P] [US1] Add registration contract test for registerUser action in tests/contract/auth-register.contract.test.ts
- [x] T018 [P] [US1] Add registration integration test for register page flow in tests/integration/register-flow.test.tsx
- [x] T019 [P] [US1] Add password utility unit tests in tests/unit/password.test.ts

### Implementation for User Story 1

- [x] T020 [US1] Implement registerUser server action in app/actions/auth.ts
- [x] T021 [US1] Enforce default Submitter role and normalized email persistence in app/actions/auth.ts
- [x] T022 [US1] Create register form component with accessible fields in components/auth/register-form.tsx
- [x] T023 [US1] Implement register route page wiring server action in app/(auth)/register/page.tsx
- [x] T024 [US1] Add user-friendly registration validation and duplicate-email errors in components/auth/register-form.tsx

**Checkpoint**: User Story 1 is fully functional and independently testable

---

## Phase 4: User Story 2 - Login with Role-Aware Session (Priority: P2)

**Goal**: Authenticate registered users with credentials and issue JWT-backed session containing role claims

**Independent Test**: Log in with valid and invalid credentials, verify JWT session creation, and verify role claims for Submitter/Admin users

### Tests for User Story 2

- [x] T025 [P] [US2] Add credentials authorize contract test in tests/contract/auth-login.contract.test.ts
- [x] T026 [P] [US2] Add login integration test for successful and failed sign-in in tests/integration/login-flow.test.tsx
- [x] T027 [P] [US2] Add auth login business-logic unit tests in tests/unit/auth-service.test.ts

### Implementation for User Story 2

- [x] T028 [US2] Implement credential verification with bcrypt compare in lib/auth/auth.config.ts
- [x] T029 [US2] Return role-aware user payload from authorize callback in lib/auth/auth.config.ts
- [x] T030 [US2] Ensure role claims are present in JWT and session mapping in lib/auth/session.ts
- [x] T031 [US2] Create login form component with generic auth failure messaging in components/auth/login-form.tsx
- [x] T032 [US2] Implement login route page and Auth.js sign-in wiring in app/(auth)/login/page.tsx

**Checkpoint**: User Stories 1 and 2 both work independently

---

## Phase 5: User Story 3 - Logout and Session Clear (Priority: P3)

**Goal**: Allow authenticated users to end their active session and require re-authentication for protected actions

**Independent Test**: Log in, trigger logout, and verify session-cleared state blocks protected operations until login is repeated

### Tests for User Story 3

- [x] T033 [P] [US3] Add logout action contract test in tests/contract/auth-logout.contract.test.ts
- [x] T034 [P] [US3] Add logout integration test for session clear and redirect in tests/integration/logout-flow.test.tsx

### Implementation for User Story 3

- [x] T035 [US3] Implement logoutUser server action in app/actions/auth.ts
- [x] T036 [US3] Create logout trigger component for authenticated users in components/auth/logout-button.tsx
- [x] T037 [US3] Wire logout flow and post-logout redirect behavior in app/(auth)/login/page.tsx
- [x] T038 [US3] Enforce session-required guard utility for protected interactions in lib/auth/auth.ts

**Checkpoint**: All user stories are independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements and validations that affect multiple user stories

- [x] T039 [P] Document auth setup and execution steps in specs/001-user-auth-role-management/quickstart.md
- [x] T040 [P] Validate 80% coverage gate and record command outputs in specs/001-user-auth-role-management/quickstart.md
- [x] T041 [P] Verify no hardcoded secrets in config examples in .env.example
- [x] T042 [P] Validate keyboard accessibility and responsive behavior in components/auth/login-form.tsx
- [x] T043 Run full quickstart validation pass and update notes in specs/001-user-auth-role-management/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - starts immediately
- **Foundational (Phase 2)**: Depends on Setup completion - blocks all user stories
- **User Stories (Phases 3-5)**: Depend on Foundational completion
- **Polish (Phase 6)**: Depends on desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2; no dependency on other stories
- **US2 (P2)**: Starts after Phase 2; depends on foundational auth schema/services, not on US3
- **US3 (P3)**: Starts after Phase 2; functionally builds on active authenticated flow from US2

### Within Each User Story

- Tests are created before implementation
- Data/logic wiring before UI integration
- Story-specific validations before story checkpoint

### Parallel Opportunities

- Setup: T004 and T005 can run in parallel
- Foundational: T014, T015, and T016 can run in parallel
- US1: T017, T018, and T019 can run in parallel
- US2: T025, T026, and T027 can run in parallel
- US3: T033 and T034 can run in parallel
- Polish: T039, T040, T041, and T042 can run in parallel

---

## Parallel Example: User Story 1

```bash
Task: "T017 [US1] Add registration contract test in tests/contract/auth-register.contract.test.ts"
Task: "T018 [US1] Add registration integration test in tests/integration/register-flow.test.tsx"
Task: "T019 [US1] Add password utility unit tests in tests/unit/password.test.ts"
```

## Parallel Example: User Story 2

```bash
Task: "T025 [US2] Add credentials authorize contract test in tests/contract/auth-login.contract.test.ts"
Task: "T026 [US2] Add login integration test in tests/integration/login-flow.test.tsx"
Task: "T027 [US2] Add auth login business-logic unit tests in tests/unit/auth-service.test.ts"
```

## Parallel Example: User Story 3

```bash
Task: "T033 [US3] Add logout action contract test in tests/contract/auth-logout.contract.test.ts"
Task: "T034 [US3] Add logout integration test in tests/integration/logout-flow.test.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Complete Phase 3 (US1)
3. Validate registration, role defaulting, and password hashing
4. Demo/deploy MVP registration capability

### Incremental Delivery

1. Deliver US1 (registration)
2. Add US2 (login + JWT role session)
3. Add US3 (logout + session clear)
4. Finish with cross-cutting polish and coverage/security/accessibility validation

### Parallel Team Strategy

1. Team aligns on Setup + Foundational
2. After Phase 2 completion:
   - Dev A: US1
   - Dev B: US2
   - Dev C: US3 (after US2 auth flow baseline available)
3. Consolidate with Phase 6 polish tasks

---

## Notes

- All tasks follow required checklist format: `- [ ] T### [P?] [US?] Description with file path`
- [US] labels are applied only to user-story phases
- [P] markers are used only where parallel execution is possible
- Coverage, security, and accessibility tasks enforce constitutional principles
