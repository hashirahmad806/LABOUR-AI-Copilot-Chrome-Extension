# LABOUR AI Copilot — Implementation Plan

This roadmap follows the version 1.0 specification. The owner has approved a plain mock-first project foundation; LABOUR editor integration, company rules, persistent backend services, and live providers remain behind their stated access and decision gates. AI provider adapters return deterministic mock fixtures until live provider use and data transfer are separately authorized.

## Phase 0 — LABOUR editor reconnaissance (critical gate)

**Prerequisites:** Company authorization and test account/environment.

- Inspect dashboard structure, task selection, player technology, accessible metadata, segment controls, timestamp inputs, description fields, multiple-action control, save/read-back behavior, and submission behavior.
- Record verified selectors, supported UI interactions, state transitions, and stop conditions in `docs/editor-integration.md`.
- Confirm authorized video access and determine whether/how analysis input may be prepared.

**Exit evidence:** Verified editor integration document and owner/company confirmation of the permitted access path. No speculative adapter implementation.

## Phase 1 — Shared contracts, configurable rules, and deterministic segmentation

- Establish the approved monorepo/package layout and shared TypeScript types.
- Define Zod schemas for rule profiles, video/analysis records, observations, boundaries, segments, and validation errors.
- Implement immutable rule versions and an initial LABOUR default profile only from company-provided rules.
- Build a standalone TypeScript rules/segmentation engine: timestamp bounds, overlap/gap evaluation, continuity, idle policies, multiple actions, duration constraints, confidence/uncertainty, and final proposal generation.
- Preserve continuity when duration rules conflict; emit review conditions rather than arbitrary cuts.
- Create representative unit fixtures and document rule semantics.

**Exit evidence:** deterministic engine and validated rule profiles demonstrate expected behavior against owner-approved examples.

## Phase 2 — Gemini analysis adapter (mock first)

- Define a provider-neutral analysis interface and versioned prompt/input/output contracts.
- Build fixture-backed mock responses and schema validation before any live provider integration.
- Implement authorized input preparation, configurable baseline sampling, dense transition/uncertainty windows, targeted re-analysis, and analysis cache keys.
- If and when company authorization and owner approval are obtained, implement the Gemini Flash backend client, bounded retries, failure handling, and actual usage tracking. Do not put credentials in the extension.

**Exit evidence:** mock pipeline yields validated observations/proposals; live adapter remains disabled until its access and spend gates are approved.

## Phase 3 — Jev decision adapter (mock first)

- Define the structured decision contract for KEEP/CORRECT/REVIEW, mismatch flags, reasons, confidence, and employee explanation.
- Build fixtures and verify decisions against Gemini observations and rule context; preserve justified original descriptions and reject unsupported details.
- Confirm Jev identity, interface, authentication, data handling, and approval before implementing its live client.
- Benchmark decision categories against human-reviewed examples.

**Exit evidence:** mock decision pipeline is schema-validated and benchmark method/acceptance thresholds are approved. Live provider use is separately authorized.

## Phase 4 — Backend, persistence, and asynchronous processing

- Implement Hono API, authentication/authorization contract, request validation, and endpoint contracts for rules, sessions, analysis, decisions, and usage.
- Configure PostgreSQL/Drizzle migrations for users, rules/versions, sessions, video metadata, analyses, observations, segments, decisions, changes, approvals, jobs, usage, and audit logs.
- Add Redis/BullMQ processing with bounded retries, idempotency keys, interrupted-job recovery, and explicit state transitions.
- Implement cache reuse only for matching video hash, rule version, analysis version, and sampling configuration.
- Add privacy-safe logging, usage/cost records, access controls, and retention hooks; finalize operational data policies before pilot.

**Exit evidence:** API, persistence, mock analysis/decision jobs, recovery, and audit flow work under approved local/development configuration.

## Phase 5 — Chrome extension foundation

- Build WXT Manifest V3 extension with TypeScript, React/Tailwind side panel, background service worker, typed messaging, task/session state, and backend client.
- Persist recoverable state without assuming a continuously running service worker.
- Add dashboard/editor adapters based solely on Phase 0 verified behavior; detect task changes and relevant DOM changes.
- Display task, video, progress, proposals, rule version, and connection/errors.

**Exit evidence:** extension identifies an authorized test task/editor and recovers session state across worker/browser interruption without changing task content unexpectedly.

## Phase 6 — Supervised editor preparation and verification

- Implement editor reads and controlled creation/update of segments, descriptions, and multiple-action flags through verified editor UI.
- Apply proposed instructions only in a reversible review workflow; save and read back state.
- Compare expected versus observed editor state; stop on mismatch, selector change, task identity change, or uncertain state.
- Never blindly repeat non-idempotent editor operations.

**Exit evidence:** authorized test annotations are reflected and verified in the existing editor; no submission occurs automatically.

## Phase 7 — Human review, approval, and submission gates

- Build per-segment comparison and review UI for original/proposed description, timestamps, decision, evidence, confidence/warnings, multiple actions, and active rule version.
- Support employee corrections and require all segments reviewed and all REVIEW cases resolved.
- Require full-set inspection and explicit task approval, then a separate confirmation for submission through the existing editor.
- Verify successful completion and record approval/submission audit events before navigating onward.

**Exit evidence:** end-to-end human-supervised workflow enforces every gate and handles failed/uncertain submission safely.

## Phase 8 — Evaluation, pilot, and production readiness

- Run representative authorized videos and compare proposals with human-reviewed annotations.
- Measure boundary error, description correctness, hand-identification accuracy, false corrections, employee review time, failure recovery, and actual cost/video.
- Test schema and rules, backend jobs/database, extension communication, dashboard/editor changes, approval, submission, and session recovery.
- Agree numerical acceptance thresholds, budget, support, security, retention, monitoring, deployment, and rollout plan with owners.
- Pilot with a small explicitly authorized employee group; expand only after pilot review.

**Exit evidence:** owner-approved evaluation thresholds met, operational/security policies approved, and pilot approval recorded. Production deployment is a separate decision.

## Cross-phase invariants and gates

- The LABOUR editor remains the source of truth. Do not assume undocumented APIs/selectors; the Phase 0 findings gate browser interaction.
- Rule version is pinned per analysis/session. A change to active rules cannot silently mutate completed/in-flight work; owner must choose finish on snapshot or explicitly restart.
- All external/provider outputs are validated. AI supplies evidence and structured judgments; deterministic rules enforce timestamps and company policy.
- Every task requires employee review and approval; submission requires separate explicit employee confirmation and verified completion.
- Use mock AI responses until both company data-transfer authorization and owner approval for live provider use/spend are in place.
- Do not install dependencies, start containers, or introduce application features before approval of the planning deliverables.

## Decisions required before dependent phases

Resolve the open owner decisions in `PROJECT_UNDERSTANDING.md`, especially test access, video/provider authorization, Jev contract, canonical rules, quality thresholds, identity/auth, hosting, data retention, and budget. A phase may proceed only on work that does not depend on unresolved decisions.
