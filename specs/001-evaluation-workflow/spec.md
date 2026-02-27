# Feature Specification: Evaluation Workflow

**Feature Branch**: `001-evaluation-workflow`  
**Created**: 2026-02-27  
**Status**: Complete (100%)  
**Input**: User description: "I need to build the final MVP feature: the Evaluation Workflow for the InnovatEPAM Portal. Core requirements: 1. Admins can view a dashboard of all submitted ideas. 2. Admins can change the status of an idea (Pending -> Under Review -> Accepted/Rejected). 3. Admins can add an evaluation comment/feedback when changing the status. 4. Submitters can see the status of their own ideas and read the admin's feedback, but they cannot change the status. 5. Ensure strict role-based access control (only Admins can evaluate and change statuses)."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Admin Evaluates Ideas (Priority: P1)

As a logged-in Admin, I want to review submitted ideas and update their evaluation status with feedback so that the innovation pipeline can move forward.

**Why this priority**: This is the core business workflow for decision-making. Without admin evaluation capability, submitted ideas cannot progress beyond initial intake.

**Independent Test**: Can be fully tested by logging in as Admin, opening the ideas dashboard, selecting an idea, changing its status, adding feedback, and verifying the updated status and comment are saved.

**Acceptance Scenarios**:

1. **Given** a logged-in Admin and at least one submitted idea, **When** the Admin opens the evaluation dashboard, **Then** all submitted ideas are visible with their current statuses.
2. **Given** an idea with status "Pending", **When** the Admin changes status to "Under Review" and submits, **Then** the new status is saved and visible immediately.
3. **Given** an idea under evaluation, **When** the Admin changes status to "Accepted" or "Rejected" and provides feedback, **Then** both status and feedback are saved together as one update.
4. **Given** an Admin attempts to submit an invalid status transition (for example skipping from "Pending" directly to final decision), **When** they confirm the change, **Then** the system rejects the update and shows a clear validation message.

---

### User Story 2 - Submitter Tracks Evaluation Outcome (Priority: P2)

As a logged-in Submitter, I want to see the latest status and admin feedback for my own ideas so that I understand evaluation progress and outcomes.

**Why this priority**: Submitter transparency is the primary value after evaluation begins. It closes the loop between submission and decision.

**Independent Test**: Can be tested by logging in as Submitter, opening "My Ideas," and confirming each idea shows its current status and any admin feedback.

**Acceptance Scenarios**:

1. **Given** a Submitter with ideas in different states, **When** they view their own ideas, **Then** each idea displays its current evaluation status.
2. **Given** an idea has admin feedback, **When** the Submitter opens that idea detail, **Then** the feedback is readable in a dedicated evaluation section.
3. **Given** an idea has not yet been reviewed, **When** the Submitter views it, **Then** status is shown as "Pending" and no misleading feedback text is displayed.

---

### User Story 3 - Enforce Evaluation Permissions (Priority: P3)

As a platform owner, I want strict role-based controls on evaluation actions so that only Admins can make decisions and update statuses.

**Why this priority**: Governance and trust depend on preventing unauthorized users from changing outcomes.

**Independent Test**: Can be tested by attempting evaluation actions with a Submitter account and confirming all update operations are blocked while read-only access remains available.

**Acceptance Scenarios**:

1. **Given** a logged-in Submitter, **When** they try to access any status-update action directly, **Then** the system denies the request.
2. **Given** a logged-in Submitter, **When** they view their own ideas, **Then** they can read status and feedback but cannot edit either field.
3. **Given** an unauthenticated user, **When** they attempt to access evaluation pages or actions, **Then** access is denied.

---

### Edge Cases

- What happens when two Admins update the same idea near-simultaneously? The system should prevent silent overwrite and show the latest saved state before a second decision is confirmed.
- How does the system handle missing feedback when setting a final decision (Accepted/Rejected)? The update should be blocked if final-decision feedback is required by policy.
- What happens if a Submitter tries to view another Submitter's idea detail by direct URL? Access must be denied.
- What happens when feedback exceeds the allowed length? The system should reject the update with a clear message and preserve the previous saved state.
- How does the system handle session expiry while an Admin is editing status? The update request should fail safely and require re-authentication.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST provide an Admin evaluation dashboard listing all submitted ideas and their current evaluation statuses.
- **FR-002**: System MUST allow Admins to update idea status only through the allowed sequence: `Pending` → `Under Review` → `Accepted` or `Rejected`.
- **FR-003**: System MUST require an evaluation feedback comment when an Admin sets an idea to `Accepted` or `Rejected`.
- **FR-004**: System MUST save status updates and feedback as a single atomic evaluation update.
- **FR-005**: System MUST display the latest status and evaluation feedback to the idea's Submitter in their own idea views.
- **FR-006**: Submitters MUST NOT be able to change status or feedback through UI or direct action calls.
- **FR-007**: System MUST restrict evaluation update operations to authenticated users with Admin role only.
- **FR-008**: System MUST ensure Submitters can view only their own ideas and related feedback.
- **FR-009**: System MUST record when each evaluation update occurred and which Admin performed it.
- **FR-010**: System MUST preserve a clear empty-state representation when no evaluation feedback exists yet.
- **FR-011**: System MUST return user-friendly validation errors for invalid status transitions and invalid feedback input.
- **FR-012**: System MUST keep previously saved evaluation data unchanged when an update attempt fails.

### Non-Functional Requirements _(mandatory)_

- **NFR-001 (Code Quality)**: Implementation MUST keep code modular, DRY, and
  readable, with responsibilities clearly separated.
- **NFR-002 (Type Safety)**: TypeScript deliverables MUST compile in strict mode;
  use of `any` is prohibited and explicit interfaces/types are required at boundaries.
- **NFR-003 (Test Coverage)**: Business logic MUST include automated tests and meet
  a minimum of 80% coverage for business-logic modules.
- **NFR-004 (Security)**: Secrets MUST be managed through approved secure mechanisms;
  hardcoded secrets are prohibited in code, fixtures, and documentation.
- **NFR-005 (UX)**: User-facing flows MUST be simple, accessible, and responsive
  across supported screen sizes and interaction methods.

### Key Entities _(include if feature involves data)_

- **Idea Evaluation**: Represents the current decision state of an idea, including status (`Pending`, `Under Review`, `Accepted`, `Rejected`), evaluator identity, feedback comment, and evaluation timestamp.
- **Idea**: Existing submission entity that now includes evaluation-related fields visible in both admin and submitter views.
- **Feedback Comment**: Admin-authored explanatory note attached to an evaluation update, intended for submitter visibility.
- **Role Permission Context**: Access rules defining who can read evaluation details and who can perform updates.

## Assumptions

- The existing role model already distinguishes Admin and Submitter users.
- Idea submission and idea listing features are already available and stable.
- Evaluation is single-stage in MVP and stores only the latest status and latest feedback, not a full multi-step audit timeline.
- Final decision feedback is mandatory, while interim "Under Review" feedback is optional.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Admins can complete a status update with feedback in under 60 seconds for at least 90% of attempts.
- **SC-002**: 100% of final decisions (`Accepted`/`Rejected`) are stored with visible feedback.
- **SC-003**: 100% of unauthorized status-change attempts by non-admin users are blocked.
- **SC-004**: Submitters can view the latest status of their own ideas within 3 seconds in normal portal usage.
- **SC-005**: At least 95% of evaluation updates succeed on first attempt when valid inputs are provided.
