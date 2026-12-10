# API Artifacts

The API implementation is in apps/api/src/index.ts. Routes are registered on an exported Hono app and can be invoked in tests using Hono’s in-process request method. The Node listener starts only when the module is run as the entry file and binds to loopback.

## Route artifacts

| Artifact | Definition / consumer | Effect |
|---|---|---|
| Health route | GET /api/health in apps/api/src/index.ts | Returns status=ok and mode=mock; does not probe dependencies. |
| Demo task route | GET /api/demo/task in apps/api/src/index.ts | Returns a fixed synthetic task and existing mock segment; the extension client parses it with demoTaskResponseSchema. |
| Active rules route | GET /api/rules/active and apps/api/src/mock-rule-profile.ts | Returns one profile fixture explicitly labeled not company policy; client parses activeRuleProfileResponseSchema. |
| Analysis route | POST /api/analysis in apps/api/src/index.ts | Validates request, invokes analyzer, validates plan, collects decisions, and returns the composed response. |
| Unknown route | Hono notFound handler | Returns HTTP 404 with NOT_FOUND. There is no submit route. |

## POST request artifact

videoAnalysisRequestSchema requires taskId, videoId, finite nonnegative durationSeconds, videoHash, ruleProfileId, positive integer ruleVersion, and an array of existing segments with finite start/end and a description. Parsing errors are mapped to HTTP 400 with error code and path/message issues.

The API then calls createMockVideoAnalysisProvider.analyze; constructs the plan from request duration and rule version plus mock proposed segments; validates it against mockRuleProfile; invokes createMockDecisionProvider.evaluate for each proposed segment; and returns mode, analysis, validation, decisions, and ruleProfile.

## Extension request artifact

apps/extension/src/api.ts owns the single API base URL and the fetch contract:

- GET localhost:8787/api/demo/task
- GET localhost:8787/api/rules/active
- POST localhost:8787/api/analysis with JSON body and content type

requestJson maps fetch failure, empty/unparseable JSON, non-2xx responses, and response-schema failure to MockApiError. The UI displays caught errors as an alert. No auth token or company data is sent.

See [API Documentation](../08_API_DOCUMENTATION.md) for exact examples and [Testing Artifacts](testing-artifacts.md) for route test evidence.
