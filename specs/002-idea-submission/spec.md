# Feature Specification: Idea Submission System

**Feature Branch**: `002-idea-submission`  
**Created**: 2025-07-24  
**Status**: Complete  
**Input**: User description: "I need to build the 'Idea Submission System' feature for the InnovatEPAM Portal MVP. Authenticated users with the SUBMITTER role can submit innovation ideas through a form (title, description, category, optional file attachment). Admins can view all submitted ideas. Submitters can see only their own ideas. Each idea starts in 'Pending' status."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Submit a New Idea (Priority: P1)

As a logged-in Submitter, I want to submit an innovation idea through a structured form so that my idea is captured and available for review by administrators.

The Submitter navigates to an "Submit Idea" page and fills in a form with required fields (title, description, category) and an optional file attachment. Upon successful submission, the idea is persisted with a "Pending" status, linked to the submitting user, and the Submitter receives a confirmation message.

**Why this priority**: This is the core value proposition of the feature. Without the ability to submit ideas, no other functionality is meaningful. It delivers immediate value to Submitters.

**Independent Test**: Can be fully tested by logging in as a Submitter, filling out the idea form, submitting it, and verifying the confirmation message appears. Delivers the primary value of capturing innovation ideas.

**Acceptance Scenarios**:

1. **Given** a logged-in user with the SUBMITTER role, **When** they navigate to the Submit Idea page, **Then** they see a form with fields for Title, Description, Category (dropdown), and an optional File Attachment upload.
2. **Given** the Submitter has filled in Title, Description, and selected a Category, **When** they click "Submit", **Then** the idea is saved with status "Pending", linked to their account, and a success confirmation is displayed.
3. **Given** the Submitter has filled in all required fields and attached a valid file (PDF, DOCX, PNG, JPG, JPEG — up to 5 MB), **When** they click "Submit", **Then** the idea and attachment are saved successfully.
4. **Given** the Submitter leaves the Title or Description empty, **When** they attempt to submit, **Then** validation errors are displayed indicating which fields are required.
5. **Given** the Submitter attaches a file exceeding 5 MB, **When** they attempt to submit, **Then** an error message informs them the file is too large.
6. **Given** the Submitter attaches a file with a disallowed type (e.g., .exe), **When** they attempt to submit, **Then** an error message informs them the file type is not permitted.

---

### User Story 2 - View My Submitted Ideas (Priority: P2)

As a logged-in Submitter, I want to view a list of ideas I have previously submitted so that I can track my contributions and see their current status.

The Submitter navigates to a "My Ideas" page that displays only their own submitted ideas in a list or table format, showing the title, category, status, and submission date for each idea.

**Why this priority**: Submitters need feedback on their submissions. Without this, they cannot confirm ideas were captured or track their status. This is the natural follow-up to US1.

**Independent Test**: Can be tested by having a Submitter with at least one previously submitted idea navigate to the My Ideas page and verifying their ideas are listed with correct details.

**Acceptance Scenarios**:

1. **Given** a logged-in Submitter who has submitted one or more ideas, **When** they navigate to the My Ideas page, **Then** they see a list of only their own ideas showing title, category, status, and submission date.
2. **Given** a logged-in Submitter who has not submitted any ideas, **When** they navigate to the My Ideas page, **Then** they see an empty state message encouraging them to submit their first idea.
3. **Given** a logged-in Submitter, **When** they view the My Ideas page, **Then** they do not see ideas submitted by other users.
4. **Given** multiple submitted ideas, **When** the Submitter views the My Ideas page, **Then** ideas are sorted by submission date with the most recent first.

---

### User Story 3 - View All Submitted Ideas as Admin (Priority: P3)

As a logged-in Admin, I want to view all submitted ideas from all users so that I can review and manage the innovation pipeline.

The Admin navigates to an "All Ideas" dashboard that displays every submitted idea across all users, showing the title, category, submitter name, status, and submission date.

**Why this priority**: Admins need visibility into all submissions to manage the innovation process. This depends on ideas existing in the system (US1) and builds on the list view pattern established in US2.

**Independent Test**: Can be tested by logging in as an Admin and verifying the All Ideas dashboard shows ideas from multiple Submitters with correct details.

**Acceptance Scenarios**:

1. **Given** a logged-in user with the ADMIN role, **When** they navigate to the All Ideas page, **Then** they see a list of all ideas from all users showing title, category, submitter name, status, and submission date.
2. **Given** a logged-in user with the SUBMITTER role, **When** they attempt to access the All Ideas page, **Then** they are denied access and redirected to their own ideas page.
3. **Given** no ideas have been submitted by any user, **When** an Admin views the All Ideas page, **Then** they see an empty state message indicating no ideas have been submitted yet.
4. **Given** multiple ideas exist, **When** the Admin views the All Ideas page, **Then** ideas are sorted by submission date with the most recent first.

---

### User Story 4 - View Idea Detail (Priority: P4)

As a logged-in user, I want to view the full details of an idea, including any attachment, so that I can read the complete submission.

A user clicks on an idea from a list view and is taken to a detail page showing all idea fields and a download link for the attachment (if one was uploaded). Submitters can only view their own ideas; Admins can view any idea.

**Why this priority**: This completes the read flow and enables users to access the full content of submissions, including attachments. It enhances the value of US2 and US3 but is not essential for the core capture workflow.

**Independent Test**: Can be tested by clicking on an idea from the list and verifying all fields and the attachment download link are displayed correctly.

**Acceptance Scenarios**:

1. **Given** a Submitter viewing their My Ideas list, **When** they click on an idea title, **Then** they see the full detail page with title, description, category, status, submission date, and attachment (if present).
2. **Given** an Admin viewing the All Ideas list, **When** they click on any idea title, **Then** they see the full detail page including the submitter's name.
3. **Given** an idea has an attachment, **When** a user views the idea detail, **Then** they see the attachment filename and a link to download it.
4. **Given** a Submitter, **When** they attempt to view the detail of an idea submitted by another user, **Then** they are denied access.

---

### Edge Cases

- What happens when a user's session expires while filling out the idea form? The system should preserve the form state or clearly inform the user they need to re-authenticate.
- How does the system handle concurrent submissions from the same user? Each submission should be treated as a separate idea.
- What happens when file upload fails mid-transfer (network interruption)? An appropriate error message should be shown and the idea should not be saved with a partial or missing attachment.
- What happens when the attached file is exactly 5 MB? It should be accepted (the limit is inclusive).
- What if a Submitter's account is deactivated after they submitted ideas? Their previously submitted ideas should remain visible to Admins, but the deactivated Submitter should not be able to access the system.
- What happens when special characters or unicode are used in title/description fields? The system should accept and correctly display all valid unicode text.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST provide an idea submission form accessible only to authenticated users with the SUBMITTER role.
- **FR-002**: The idea submission form MUST include required fields: Title (max 200 characters), Description (max 5000 characters), and Category (single-select from predefined list).
- **FR-003**: The idea submission form MUST include an optional File Attachment field accepting PDF, DOCX, PNG, JPG, and JPEG files up to 5 MB.
- **FR-004**: System MUST validate all idea submission fields before saving, displaying clear error messages for any validation failures.
- **FR-005**: System MUST automatically assign a "Pending" status to every newly submitted idea.
- **FR-006**: System MUST associate each submitted idea with the authenticated user who created it.
- **FR-007**: System MUST store uploaded attachments securely and associate them with the corresponding idea.
- **FR-008**: System MUST provide a "My Ideas" page for Submitters that displays only their own submitted ideas, sorted by submission date (most recent first).
- **FR-009**: System MUST provide an "All Ideas" page for Admins that displays all submitted ideas from all users, sorted by submission date (most recent first).
- **FR-010**: The "All Ideas" page MUST be accessible only to users with the ADMIN role; Submitters attempting to access it MUST be redirected.
- **FR-011**: System MUST provide an idea detail page showing all idea fields and attachment download link (if present).
- **FR-012**: Submitters MUST only be able to view the detail of their own ideas; attempts to view others' ideas MUST be denied.
- **FR-013**: Admins MUST be able to view the detail of any idea, including the submitter's name.
- **FR-014**: The predefined category list MUST include: "Process Improvement", "Product Innovation", "Cost Reduction", "Customer Experience", "Technology", and "Other".

### Non-Functional Requirements _(mandatory)_

- **NFR-001 (Code Quality)**: Implementation MUST keep code modular, DRY, and readable, with responsibilities clearly separated.
- **NFR-002 (Type Safety)**: TypeScript deliverables MUST compile in strict mode; use of `any` is prohibited and explicit interfaces/types are required at boundaries.
- **NFR-003 (Test Coverage)**: Business logic MUST include automated tests and meet a minimum of 80% coverage for business-logic modules.
- **NFR-004 (Security)**: Secrets MUST be managed through approved secure mechanisms; hardcoded secrets are prohibited in code, fixtures, and documentation.
- **NFR-005 (UX)**: User-facing flows MUST be simple, accessible, and responsive across supported screen sizes and interaction methods.
- **NFR-006 (Data Integrity)**: Idea submissions MUST be atomic — if attachment upload fails, the idea record MUST NOT be persisted in an incomplete state.

### Key Entities

- **Idea**: Represents an innovation submission. Key attributes: title, description, category, status (initially "Pending"), submission date, reference to the submitting user, and optional reference to an attachment.
- **Attachment**: Represents a file uploaded with an idea. Key attributes: original filename, stored file path, MIME type, file size. Each attachment belongs to exactly one idea.
- **User**: The existing user entity from Feature 001. Serves as the author of ideas. An idea always has exactly one author. A user can have zero or many ideas.
- **Category**: A predefined classification for ideas. The initial set is fixed: "Process Improvement", "Product Innovation", "Cost Reduction", "Customer Experience", "Technology", "Other".

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Submitters can complete idea submission (fill form and receive confirmation) in under 2 minutes for text-only submissions.
- **SC-002**: Submitters can successfully upload a file attachment up to 5 MB alongside their idea submission.
- **SC-003**: 95% of Submitters successfully submit an idea on their first attempt without encountering unrecoverable errors.
- **SC-004**: The My Ideas page loads and displays a Submitter's idea list within 3 seconds.
- **SC-005**: The All Ideas page loads and displays the full idea list within 3 seconds for Admins.
- **SC-006**: No Submitter can view or access ideas belonging to another Submitter.
- **SC-007**: All validation errors are displayed inline next to the relevant form field, with clear human-readable messages.

## Assumptions

- The existing authentication and role system (Feature 001) with SUBMITTER and ADMIN roles is fully operational and available.
- File attachments will be stored on the local filesystem for the MVP; cloud storage migration is out of scope.
- The category list is fixed for the MVP and does not require dynamic management by Admins.
- Ideas cannot be edited or deleted after submission in this MVP; those capabilities are future enhancements.
- Status management beyond the initial "Pending" assignment (e.g., Approved, Rejected) is out of scope for this feature and will be addressed in a future feature.
- Pagination for idea lists is not required for the MVP but should be considered if the volume of ideas exceeds a manageable threshold.
- Email or in-app notifications upon idea submission are not in scope for this feature.
