# LABOUR AI Copilot — Progress

Planning state: **The mock-first foundation has prior verification evidence; the user-facing extension is now an unconnected local workbench with no synthetic task or demo approval. Production provider, LABOUR, persistence, and identity integrations remain gated.** No containers were started for this transition.

Production transition requested by the owner on 2026-12-11. Gemini/Jev use and transfer of company-approved test video/frames to Gemini are approved. Expected deployment is one local app per employee workstation. LABOUR test access and provider credentials are not available; Jev's interface, local identity/storage design, and retention remain open. Production integrations remain gated on these prerequisites.

## Specification and planning

- [x] Read the complete `docs/Labour AI.pdf` (version 1.0).
- [x] Record objectives, modules, architecture, technologies, workflows, requirements, risks, and open questions in `docs/PROJECT_UNDERSTANDING.md`.
- [x] Create project-wide constraints in `AGENTS.md`.
- [x] Create phased development roadmap in `docs/IMPLEMENTATION_PLAN.md`.
- [x] Owner directed implementation of the plain mock-first foundation; company-specific inputs will follow later.

## Stabilization and functional testing

- [x] Add automated tests for mock API routes, malformed requests, mock-provider isolation, and the no-submit boundary.
- [x] Add segmentation validator coverage for invalid/non-finite, negative, out-of-range, reversed/zero-duration, too short/long, gaps, overlaps, and rule-version mismatch cases.
- [x] Add frontend API-client coverage for request URLs/method/payload, HTTP/network/empty/invalid responses, and the local approval gate.
- [x] Verify live `GET /api/health`, `GET /api/demo/task`, `GET /api/rules/active`, and `POST /api/analysis` using synthetic data.
- [x] Manually verify the side panel, original/suggested descriptions, segment resolution, review checkbox, approval gating, and local demo approval.
- [x] Verify development side-panel HTML references the WXT-served entrypoint and that the module returns HTTP 200.
- [x] Run TypeScript checks for the API, extension, and all shared packages.
- [x] Run the production extension build.
- [x] Reduce the extension permission list to the permission currently used (`sidePanel`).
- [x] Record results and remaining limitations in `docs/TESTING_REPORT.md`.

## Phase 0 — LABOUR editor reconnaissance (critical gate)

- [ ] Obtain company authorization and a designated test account/environment.
- [ ] Verify dashboard/task selection and accessible task metadata.
- [ ] Verify video player, metadata, and permitted analysis access path.
- [ ] Verify editor segment/timestamp/description/multiple-action controls.
- [ ] Verify save, read-back, submission, and completion behavior.
- [ ] Record confirmed integration behavior in `docs/editor-integration.md`.
- [ ] Owner/company confirms permitted integration and data-transfer constraints.

## Existing implementation roadmap status

- [x] Mock-first schemas, deterministic validator, mock analyzer and review provider, Hono API, WXT side panel, task/rules loading, segment review, and local demo-only approval are implemented.
- [x] Local rule-profile workspace: structured segmentation/annotation/review controls, schema-validated JSON import/export, TXT/Markdown text-note import, and browser-local versioned saves. Custom text notes are retained but not interpreted by mock providers. Extension/API typechecks and the production extension build passed.
- [x] Retire synthetic task and demo-approval UI from the extension. The work queue reports verified integration gaps; rule profiles are saved only as inactive browser-local drafts.
- [x] Add 8 rule-draft unit tests and extend the mock API suite to 19 tests for supplied profile snapshots, mismatch rejection, and local-origin CORS. All 27 tests passed; API and extension TypeScript checks passed.
- [ ] Obtain canonical company rules and approved evaluation examples.
- [ ] Complete authorized LABOUR editor reconnaissance before adding editor integration.
- [ ] Decide identity/authentication, persistence, hosting, retention, operations, provider data policy, and budget before dependent work.
- [ ] Obtain explicit approval before starting the next development phase.

No real AI provider is connected. No video/editor data is read or written. No LABOUR operation can submit or modify a task.
