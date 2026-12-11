# Phase 2 Functional Testing Report

## Scope

Stabilization and functional testing of the current mock-first LABOUR AI Copilot foundation. Testing used synthetic task data and local services only. No company data, external AI provider, paid API, or production LABOUR account was used.

## Local-workbench regression run — 2026-12-11

- **27/27 automated tests passed:** 8 extension rule-profile draft tests and 19 API/segmentation contract tests.
- Added cases for blank inactive drafts, JSON validation, TXT/Markdown list parsing, version incrementing, local history persistence, corrupt storage, and storage errors.
- Extended API coverage for caller-supplied validated profile snapshots, profile ID/version mismatch rejection, and localhost-only CORS.
- TypeScript checks passed for the extension and API. The WXT production extension build passed.
- The user-facing extension no longer loads the synthetic task or demo-approval flow. Automated tests cover the extracted rule-draft helpers and API contracts; no browser-driven component test framework is configured.

## Tests performed

- Added and ran Node built-in automated tests for API routes, input validation, provider behavior, segmentation validation, frontend API contracts/error handling, and approval gating.
- Called the local API endpoints directly: `GET /api/health`, `GET /api/demo/task`, `GET /api/rules/active`, and `POST /api/analysis`.
- Opened the installed development extension in Chrome and inspected its side panel. Verified task data, original and suggested descriptions, segment status controls, and the approval interaction.
- Verified that resolving the segment alone does not enable approval; marking it reviewed enables the local demo approval. Confirmed the UI states that only local demo state changed.
- Ran the WXT development entrypoint regression script and requested the generated module over HTTP.
- Ran TypeScript checks for API, extension, and shared packages, then ran the production extension build.
- Reviewed extension permissions, runtime requests, API routes, mock provider code, and background worker behavior for external provider calls and submission/edit paths.

## Passed tests

- **16/16 automated tests passed.** Coverage includes health/demo/rules/analysis routes, invalid/malformed analysis requests, missing submit route, deterministic mock-only analyzer and REVIEW-only decision provider, timestamp/range/duration/gap/overlap/version validator cases, frontend request contracts, HTTP/network/empty/invalid response handling, and the approval gate.
- All four requested live API routes returned the expected mock response. `POST /api/analysis` returned schema-valid mock analysis, valid segmentation, and a REVIEW-only mock decision.
- Side panel rendered the synthetic demo task with original and suggested descriptions. Resolution changes updated the segment status. Approval remained disabled before review completion, then enabled and completed local demo approval.
- `npm run verify:dev-entrypoint --prefix apps/extension` passed. Generated HTML references `http://localhost:3000/entrypoints/sidepanel/main.tsx`; that URL returned HTTP 200. The generated HTML had no broken `/@fs/<drive>/main.tsx` reference.
- TypeScript checks passed for `apps/api`, `apps/extension`, `packages/shared`, `packages/schemas`, `packages/segmentation-engine`, `packages/ai-mock`, and `packages/editor-contracts`.
- `npm run build --prefix apps/extension` passed with WXT 0.20.27 and Vite 8.4.2.
- Static audit found no real AI provider URL/client or LABOUR submission/edit implementation. Extension network access is limited to the local API origins, and the extension permission list now contains only `sidePanel`.

## Failed tests

- No application tests remain failing.
- The first test harness attempt using the installed `tsx` loader stopped before executing tests because this environment's Node `os.userInfo()` fails (`uv_os_get_passwd` / `ENOMEM`). Tests were switched to Node's built-in TypeScript strip mode, with no dependency added. The first native-run attempt also exposed a stale local workspace link for the extension's schema package; the existing workspace package was linked in the ignored `node_modules` tree, without fetching or installing packages. Final run: 16 passed, 0 failed.
- A first manual HTTP check used legacy PowerShell `Invoke-WebRequest` behavior without `-UseBasicParsing`; rerunning with basic parsing succeeded. This was a shell harness issue, not an application failure.

## Bugs fixed

- Strict TypeScript checking exposed an optional rule-profile duration type mismatch between shared contracts and Zod-inferred response types. The shared type now explicitly permits `undefined` for those optional fields.
- Removed a duplicate loading message in the side panel.
- Removed the unused `storage` permission to follow least privilege; no current code uses Chrome storage.
- Added automated coverage for previously untested behaviors. No application architecture or design was replaced.

## Remaining limitations

- The API, task, rules, analysis, and decision paths are mock-only. The demo provider does not inspect video.
- Demo approval is ephemeral local UI state, not a persisted or company-authoritative approval.
- LABOUR editor interaction, task writes, and submission are intentionally absent. No automatic submit path exists.
- The local API has no authentication or persistence and is intended only for loopback mock development.
- No browser-driven automated UI test framework is configured; the UI workflow was checked manually in Chrome and the underlying API/review logic has automated coverage.
- Current development API port was already occupied by an existing local server, so its endpoints were tested against the running mock API. A fresh API process could not bind simultaneously. No production deployment or real-data behavior was tested.
- Rule semantics for acceptable gaps/overlaps and canonical company policy remain unconfirmed; flagged geometry conservatively requires review.

## Next recommended development phase

Complete Phase 0 LABOUR editor reconnaissance only after company authorization and access to a designated test environment. Record verified editor behavior and owner/company constraints, then request approval before implementing editor integration or starting another feature phase.
