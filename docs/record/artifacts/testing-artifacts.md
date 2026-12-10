# Testing Artifacts

## Test file and command

The current automated suite is apps/api/src/stabilization.test.ts and runs through the apps/api package script using Node’s built-in test runner with TypeScript stripping. It avoids adding a separate test framework dependency.

## Covered behaviors

| Coverage | Test evidence | Level / limit |
|---|---|---|
| Health, demo task, active rules, analysis | In-process Hono route tests | API route behavior with fixture providers; no socket/deployment test. |
| Invalid and malformed request | POST analysis tests | Confirms HTTP 400 and error code; does not exhaust every schema field. |
| No submission | POST /api/submit returns not found | Confirms no route is registered; static source audit also finds no editor write path. |
| Mock isolation | Deterministic provider tests | Confirms mock mode and REVIEW-only decision; source audit verifies no external provider URL/client. |
| Temporal validation | Segmentation tests | Negative/nonfinite, out-of-range, invalid duration/range, configured min/max, gaps, overlaps, profile mismatch. |
| Extension API contract | Fetcher stub test | Checks local URLs, POST method, payload; does not use a real browser network stack. |
| API errors | Fetcher stub test | Covers HTTP failure, empty/invalid JSON, invalid response shape, network failure. |
| Approval gate | Pure helper test | Checks resolved, unresolved, invalid, and empty plan cases. |

## Other recorded verification

docs/TESTING_REPORT.md records 16/16 automated tests passing, TypeScript checks on API/extension/shared packages, a production extension build, development entrypoint regression pass plus HTTP 200 module response, and a manual Chrome side-panel workflow check. The manual check used synthetic data. It is not a browser automation suite or a test against the company LABOUR editor.

The test report also documents initial environment harness issues and final resolution. Claims in this artifact refer to that report and source test file, not to a new test run by this documentation task.
