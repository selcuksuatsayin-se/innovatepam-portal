<!--
Sync Impact Report
Version change: 0.0.0 → 1.0.0
Modified principles:
- N/A (initial ratification)
Added sections:
- Engineering Standards
- Delivery Workflow & Quality Gates
Removed sections:
- None
Templates requiring updates:
- ✅ .specify/templates/plan-template.md
- ✅ .specify/templates/spec-template.md
- ✅ .specify/templates/tasks-template.md
- ⚠ pending .specify/templates/commands/*.md (directory not present)
Deferred TODOs:
- None
-->

# InnovatEPAM Portal Constitution

## Core Principles

### I. Clean Code

All production code MUST be modular, DRY, and readable by default. Each module MUST
have a single clear responsibility, duplication MUST be refactored before merge, and
public interfaces MUST remain concise and documented through meaningful naming.
Rationale: maintainability and change safety depend on clear structure.

### II. TypeScript Strict Mode

TypeScript projects MUST run with strict type checking enabled. Use of `any` is
prohibited in application code, tests, and shared libraries. Data contracts MUST be
expressed via explicit interfaces or type aliases and validated at boundaries.
Rationale: strict typing prevents runtime defects and improves developer velocity.

### III. Quality: Business Logic Coverage

All business logic changes MUST include automated tests and maintain at least 80%
coverage for business-logic modules. Pull requests that reduce business-logic
coverage below 80% MUST be blocked unless an approved exception is documented.
Rationale: coverage thresholds enforce regression resistance in core behavior.

### IV. Security: No Hardcoded Secrets

Secrets (API keys, tokens, passwords, certificates, private keys) MUST NEVER be
hardcoded in source code, tests, fixtures, or documentation. Secrets MUST be sourced
from approved secret-management mechanisms and masked in logs.
Rationale: secret leakage is a critical and preventable risk.

### V. UX: Simple, Accessible, Responsive

User experiences MUST prioritize clarity and minimal interaction cost. UI changes MUST
meet accessibility expectations (semantic structure, keyboard support, sufficient
contrast, and assistive-technology compatibility) and MUST be responsive across
supported viewport sizes.
Rationale: usability and accessibility are core product quality requirements.

## Engineering Standards

- The canonical language for portal frontend and shared web logic is TypeScript.
- `strict` TypeScript configuration MUST remain enabled in active projects.
- Linting, formatting, and static analysis MUST pass before merge.
- Shared abstractions SHOULD be preferred over copy-paste implementations.
- Security scans and secret checks MUST run in CI for protected branches.

## Delivery Workflow & Quality Gates

- Every change MUST map to a spec, plan, and task set that references this
  constitution.
- Pull requests MUST pass type checking, tests, and coverage gates.
- Business-logic changes MUST include or update tests proving behavior.
- UX-facing changes MUST include accessibility and responsive validation notes.
- Releases MUST fail if secret-detection or policy checks report violations.

## Governance

This constitution overrides conflicting local practices for the InnovatEPAM Portal.
Amendments require: (1) a documented proposal, (2) reviewer approval from project
maintainers, (3) updates to dependent templates and guidance docs, and (4) a Sync
Impact Report in this file.

Versioning policy for this constitution follows semantic versioning:

- MAJOR: incompatible governance or principle removals/redefinitions.
- MINOR: new principle/section or materially expanded mandates.
- PATCH: clarifications, wording improvements, or non-semantic edits.

Compliance review expectations:

- Every plan MUST pass Constitution Check gates before implementation.
- Every pull request review MUST verify compliance with all core principles.
- Exceptions MUST be explicit, time-bound, and approved by maintainers.

**Version**: 1.0.0 | **Ratified**: 2026-02-27 | **Last Amended**: 2026-02-27
