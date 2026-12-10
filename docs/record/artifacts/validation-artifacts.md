# Validation Artifacts

## Request and output validation

packages/schemas/src/index.ts defines Zod schemas. The API uses safeParse for POST /api/analysis request validation. The mock providers parse both their input and constructed fixture output. The extension parses successful JSON responses before consuming them. Invalid API request bodies receive HTTP 400; the frontend converts invalid response JSON/shape to a user-visible MockApiError.

## Deterministic segmentation validator

packages/segmentation-engine/src/index.ts exports validateSegmentationPlan(plan, profile). It returns:

- valid: no issues were emitted;
- requiresReview: at least one issue was emitted;
- issues: typed code, message, and optional segmentId/timestamp.

Current codes are NEGATIVE_TIMESTAMP, INVALID_VIDEO_DURATION, OUTSIDE_VIDEO_DURATION, INVALID_RANGE, OVERLAPPING_SEGMENTS, UNEXPECTED_GAP, DURATION_LIMIT, and RULE_VERSION_MISMATCH.

It checks positive finite video duration, plan profile ID/version equality, finite segment endpoints, negative timestamps, segment location within video duration, end later than start, configured minimum/maximum duration, and gaps or overlaps exceeding profile tolerance. It sorts segments by finite start time before examining neighbor relationships. It does not change the proposed segments.

The implementation intentionally reports gap/overlap for interpretation instead of deciding whether it violates business policy. The current mock profile supplies 0.25 seconds of tolerance, does not set min/max duration, and has idlePolicy review. Those values are fixtures, not company rules.

## Approval validation

apps/extension/src/review-state.ts exports canApproveDemo. The helper requires valid=true, requiresReview=false, at least one segment, and every listed segment ID reviewed and resolved to KEEP or CORRECT. It does not validate editor state or persist the approval.

## Automated edge-case evidence

apps/api/src/stabilization.test.ts includes coverage for negative and NaN timestamps, timestamps beyond video length, reversed ranges and zero video duration, configured duration minimum/maximum failures, gap and overlap detection, rule version mismatch, and review-gate behavior. See [Testing Artifacts](testing-artifacts.md) and the top-level [testing report](../../TESTING_REPORT.md).
