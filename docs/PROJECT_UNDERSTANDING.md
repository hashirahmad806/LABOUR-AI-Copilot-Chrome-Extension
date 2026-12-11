# LABOUR AI Copilot — Project Understanding

**Source reviewed:** `docs/Labour AI.pdf`, *Final Technical Specification & Implementation Plan*, version 1.0 (status in PDF: ready for implementation planning).

## Purpose and outcome

LABOUR AI Copilot is a rules-driven assistant that reduces repetitive video annotation work inside the company's existing LABOUR dashboard and video editor. It analyzes authorized videos, proposes action boundaries and descriptions, evaluates existing annotations, and prepares edits in the existing editor. Employees inspect the full annotation set, resolve uncertain cases, explicitly approve the task, and separately confirm submission. The existing editor remains authoritative and employees remain accountable for the final result.

The system must not invent visual details, needlessly change correct annotations, split continuous actions without a rule-based reason, or apply uncertain boundaries without more analysis or human review. AI models do not manipulate the browser.

## Main modules and interactions

1. **Chrome extension (Manifest V3):** React side panel, background service worker, LABOUR content script, task/session state, browser interaction controller, and adapters for the dashboard and editor. It detects task/editor state, presents progress and proposals, prepares changes through verified editor controls, reads changes back, and provides review/approval controls. Important state must survive service-worker suspension and browser restarts.
2. **LABOUR dashboard/editor adapters:** A narrow integration boundary between automation and the real UI. The dashboard adapter detects tasks and reads accessible metadata. The editor adapter reads current segments and state, creates/updates segments, sets multiple-action flags, saves, and verifies expected changes. Its selectors and behavior must come from reconnaissance of an authorized real/test editor, not assumptions.
3. **Backend API and orchestration:** Authenticates extension requests, manages sessions, loads the applicable immutable rules snapshot, creates and coordinates analysis/decision jobs, validates results, stores history, records usage, and returns editor-ready instructions. The specified API framework is Node.js + Hono.
4. **Rules manager and deterministic rules/segmentation engine:** Authorized employees/administrators configure segmentation, annotation, and exception rules without code changes. Versioned, validated rule profiles govern deterministic timestamp validation, continuity, gaps/overlaps, idle periods, multiple actions, duration limits, and uncertainty. Jev is not used for basic timestamp arithmetic or rule enforcement.
5. **Gemini visual-analysis service:** Receives authorized video input through an approved mechanism; uses economical configurable sampling (proposed baseline 1 FPS, with denser transition/uncertainty windows); returns schema-validated structured observations, evidence timestamps, boundaries, descriptions, and confidence. Invalid/incomplete responses are rejected or retried under a bounded recovery policy. Targeted re-analysis is preferred when only an interval is uncertain.
6. **Jev decision service:** Receives structured observations and annotation/rule context, not browser access and not primary visual evidence. It returns a structured KEEP/CORRECT/REVIEW decision, mismatch flags, reason, confidence, and employee-facing explanation. Its output is checked against the evidence and rules.
7. **Persistence, queue, and audit:** PostgreSQL stores users, rule profiles/versions, sessions, video metadata/hash, analyses, observations, segments, decisions, proposed/original changes, approvals, processing jobs, usage, and audit events. Redis + BullMQ coordinate asynchronous jobs with retries, idempotency, and interrupted-job recovery. Cache reuse is allowed only when video content, rule version, analysis version, and sampling configuration match. Optional object storage is mentioned for analysis cache; its need and provider are undecided.

### End-to-end flow

`Employee opens LABOUR task → extension identifies task/video/editor → backend creates session and pins rule version → Gemini returns visual observations → deterministic engine applies configured rules and validates proposed boundaries → Jev evaluates annotation decisions from the observations → backend stores traceable results → extension presents proposals and warnings → employee reviews/corrects every segment → extension applies approved edits through editor UI and verifies read-back → employee approves task and separately confirms submission in the editor → system verifies completion and records audit events.`

Any unexpected task identity, invalid result, selector change, save mismatch, uncertain editor state, unresolved REVIEW case, or failed verification must stop progression and leave the task recoverable/reviewable. A click alone is not proof of a successful save or submission.

## Requirements

### Mandatory in the specified product

- Preserve the existing LABOUR dashboard/editor as the source of truth; integrate through inspected, supported UI behavior.
- No automatic task submission. Require complete human review, explicit task approval, and separate final submission confirmation for every task.
- No AI-driven browser manipulation. Keep AI credentials on the backend and use company-authorized video access.
- Do not send video/frames to external AI providers without company permission; avoid video URLs in logs; do not retain original videos unless necessary and authorized.
- Configurable/versioned rules, immutable per-analysis rule snapshot, structured schema validation, evidence traceability, audit history, and cost/usage records.
- Deterministic segmentation and timestamp checks; preserve action continuity; honor gap/overlap and idle policies; flag conflicts between duration constraints and continuity for review.
- Preserve correct descriptions absent justified evidence for correction. Surface uncertainty and require more analysis or employee review.
- Persist state and recover from worker/browser interruption. Use bounded retries and idempotency; do not repeat non-idempotent editor actions blindly.
- Verify editor read-back after edits and verify completion after employee submission before advancing to another task.

### Target stack explicitly named in the PDF

- Browser: Chrome Extension, Manifest V3; WXT + TypeScript; React + Tailwind CSS.
- Backend: Node.js + Hono.
- Persistence/validation/jobs: PostgreSQL + Drizzle ORM; Redis + BullMQ; TypeScript + Zod.
- Video processing: FFmpeg for authorized analysis preparation and testing.
- AI providers named: Gemini Flash for visual understanding and Jev for structured decisions. Provider availability, exact API contracts, authorization, and live use are not established by the PDF.
- Monorepo is recommended, with `apps/extension`, `apps/api`, `apps/worker`, shared/schema/rules/segmentation/AI/editor-contract packages, and infrastructure/docs. This is the proposed layout, not an existing repository structure.
- Optional object storage is mentioned for cache data; no vendor is specified.

### Proposed/optional or conditional in the PDF

- 1 FPS as an initial general-activity sampling baseline is a proposed strategy, not a universal sufficiency guarantee. The PDF explicitly says fast movements may require more evidence and rate must be validated against actual LABOUR videos.
- Object storage is optional and conditional on authorized need; structured cache metadata is planned in PostgreSQL.
- Cost model (about $16.20/month, $20 initial budget, alerts at 75%/90%) is a planning estimate based on 1,000 two-minute videos/month, Gemini Flash, 10% targeted re-analysis, and Jev decisions. It is not a billing guarantee or an approved spend authorization.
- Deployment details and production sizing are not specified. Pilot evaluation and a limited authorized employee group precede production.

## Workflow and state model

The PDF's state machine covers IDLE, FIND_TASK, OPEN_TASK, WAIT_FOR_EDITOR, ANALYZE_VIDEO, PREPARE_SEGMENTS, FILL_EDITOR, VERIFY_EDITOR, WAIT_FOR_REVIEW, APPLY_CORRECTIONS, APPROVED, SUBMIT_TASK, VERIFY_COMPLETION, RETURN_TO_DASHBOARD, PAUSED, and ERROR. The employee review, approval, and submission gates are distinct. State includes task ID, video hash, rule version, current state, last successful operation, pending editor operations, review/submission status, and last observed editor state.

The review UI must show the original video, timestamps, original and proposed descriptions, KEEP/CORRECT/REVIEW status, multiple-action flags, boundary warnings, evidence timestamps, and active rule version. A task is approvable only when timestamps are valid, all segments reviewed, REVIEW cases resolved, complete annotation set inspected, editor contents match approved annotations, rule version recorded, and employee explicitly approves.

## External systems, infrastructure, and integrations

- Existing LABOUR company dashboard/editor and its video player/task workflow (company-authorized access and test account are prerequisites).
- Gemini Flash provider for visual analysis and Jev provider/service for structured decisions, both called server-side only and only after authorization.
- PostgreSQL, Redis, and BullMQ; optional object storage if later justified and authorized.
- HTTPS between extension and backend; authentication/authorization constrained by user and organization.
- FFmpeg for permitted video preparation and tests; Playwright against an authorized test environment for browser testing.
- No provider API URLs, contract, cloud host, deployment target, SSO method, object-storage vendor, or existing editor API is identified.

## Risks and unresolved requirements

1. **Editor integration unknown:** No dashboard URL, DOM structure, selectors, player technology, supported editor API, timestamp behavior, save semantics, or submission behavior is documented. This is the critical Phase 0 gate.
2. **Video access and privacy:** Retrieval/processing mechanism, company permission, provider data terms, allowed regions, retention, and frame/video transfer controls need confirmation before external processing.
3. **Jev is undefined:** Provider identity, endpoint, model, schema, authentication, data handling, reliability, and any cost are absent.
4. **Authentication and roles:** User/org identity source, extension enrollment, backend auth method, admin permissions, and how users are mapped to LABOUR tasks are unspecified.
5. **Rule semantics:** Default values, precedence details, exact description format, uncertainty thresholds, duration/tolerance limits, idle behavior, conflict cases, and authorized rule editors need company decisions/examples.
6. **Accuracy acceptance:** No numerical quality thresholds for boundary error, description correctness, hand identification, false corrections, review time, or per-video cost. Human-reviewed benchmark data and acceptance thresholds are needed before pilot.
7. **Data lifecycle:** Retention/deletion timelines, video hash algorithm/input normalization, cache TTL, audit retention, database backups, encryption/key management, and object storage decision are missing.
8. **Operations:** Hosting/runtime, network access, secrets management, monitoring, alerting, deployment, disaster recovery, concurrency, queue sizing, rate limits, and production support are unspecified.
9. **Budget:** The $20/month estimate and alert levels are assumptions, not approval. Clarify budget and whether any paid AI use is permitted after mock-only development.
10. **Specification consistency/precision:** The PDF calls the system six modules while describing extension, backend, segmentation, Gemini, Jev, and database/queue (which is consistent only if database/queue counts as one). API endpoint listings are grouped incompletely; detailed request/response contracts are still required.

## Decisions needed from the project owner

- Who can provide the authorized LABOUR test account/environment and approve editor reconnaissance?
- Which exact LABOUR workflows/roles and task states are in MVP scope?
- Who authorizes sending video or extracted frames to Gemini, and under what data/retention constraints?
- What is Jev, and what is its approved interface and deployment/data policy?
- What are the canonical LABOUR rules and benchmark examples, and what measurable thresholds define pilot readiness?
- What backend hosting, auth/identity, secrets, database/Redis hosting, and retention policies are approved?
- Is the estimated $20/month budget acceptable as a ceiling, and when may live provider requests begin?
- Is object storage required, or should metadata/results remain in PostgreSQL for the initial pilot?
- Which roles may edit/activate rules, and what happens to an active task if rules change mid-session (the PDF allows either finish with pinned snapshot or explicit restart)?

## Source limits

This document captures requirements and proposals from the version 1.0 PDF. It does not claim the integrations, environment access, authorizations, accounts, infrastructure, cost assumptions, or existing codebase are already available. Resolve open items with the owner and company before implementing dependent work.

## Owner updates

**2026-12-11:** The owner requested a transition from the mock demo to a production-level product, reports Gemini/Jev use is approved, and confirms company-approved test videos/frames may be sent to Gemini. The expected deployment is a local application on each employee workstation. An authorized LABOUR test environment and provider credentials are not yet available; Jev's concrete interface, local authentication/storage design, and data retention remain open. No live requests or company-data transfer are enabled by this update alone.
