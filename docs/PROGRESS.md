# LABOUR AI Copilot — Progress

Planning state: **Mock-first foundation stabilized for local testing. Phase 2 functional testing is complete; later implementation phases remain pending approval.** Dependencies were already present in the workspace; no new dependencies were added during stabilization. No containers were started.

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
- [ ] Obtain canonical company rules and approved evaluation examples.
- [ ] Complete authorized LABOUR editor reconnaissance before adding editor integration.
- [ ] Decide identity/authentication, persistence, hosting, retention, operations, provider data policy, and budget before dependent work.
- [ ] Obtain explicit approval before starting the next development phase.

No real AI provider is connected. No video/editor data is read or written. No LABOUR operation can submit or modify a task.
