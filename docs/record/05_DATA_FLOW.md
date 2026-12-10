# 5. Data Flow

## Implemented data journey

1. **Task and rules:** the side panel issues independent GET requests. The API returns static synthetic task data and an in-code development rule profile. The client parses them using demoTaskResponseSchema and activeRuleProfileResponseSchema.
2. **Analysis request:** the client serializes the task ID, video ID, duration, hash, existing segment text/ranges, and selected rule profile ID/version to POST /api/analysis.
3. **Request validation:** videoAnalysisRequestSchema.safeParse checks structure and basic values. The API returns a 400 error on invalid or malformed bodies.
4. **Mock output:** the analyzer returns a structured result; the API constructs a plan using request duration/profile identity and proposed segments.
5. **Deterministic check:** validateSegmentationPlan compares ranges against duration and rules, then returns validity/review issues.
6. **Decision fixture:** the API pairs a suggested segment with the existing segment at the same array index (or empty text if there is none), supplies mock observations/rules to the decision provider, and receives a REVIEW-only result.
7. **Response validation:** the extension validates successful API JSON with mockAnalysisResponseSchema. It rejects malformed or structurally unexpected responses.
8. **Employee review:** selection and checkbox state are held in local React state. They are not sent to the backend.
9. **Demo approval:** a local state flag changes when the gate is satisfied. There is no persistence or write to LABOUR.

The videoHash is synthetic fixture text. It is not calculated from video. The videoId is also mock data.

## Data flow diagram

~~~mermaid
sequenceDiagram
  actor User as Employee
  participant UI as React side panel
  participant API as Hono local API
  participant Zod as Zod schemas
  participant MockA as Mock analyzer
  participant Engine as Segmentation validator
  participant MockD as Mock decision fixture

  UI->>API: GET /api/demo/task
  API-->>UI: Synthetic task JSON
  UI->>Zod: Parse task response
  UI->>API: GET /api/rules/active
  API-->>UI: Mock rule profile JSON
  UI->>Zod: Parse profile response
  User->>UI: Request analysis
  UI->>API: POST /api/analysis with task and rule id/version
  API->>Zod: safeParse request
  alt invalid request
    Zod-->>API: validation issues
    API-->>UI: HTTP 400 INVALID_ANALYSIS_REQUEST
  else valid request
    Zod-->>API: parsed task metadata
    API->>MockA: analyze request metadata
    MockA-->>API: synthetic observations, boundaries, segments
    API->>Engine: validate plan against mock profile
    Engine-->>API: valid / requiresReview / issues
    loop each proposed segment
      API->>MockD: evaluate original, suggestion, observations, rules
      MockD-->>API: mode mock, status REVIEW
    end
    API-->>UI: Mock analysis response
    UI->>Zod: Parse response
    Zod-->>UI: Structured data
    UI-->>User: Render text, timing, evidence and decision explanation
    User->>UI: Choose resolution and reviewed checkbox
    Note over UI: Local React state only
    User->>UI: Approve demo when gate passes
    Note over UI: No API call, editor write, or submission
  end
~~~

## Boundaries and absent flows

There is no video byte/frame flow, no upload request, no live AI request, no LABOUR page read/write, and no approval API. The API base URL is a source constant in apps/extension/src/api.ts. The extension manifest only grants local API host access. The proposed future system needs a separately authorized and documented data path; none should be inferred from the present mock fields.

## Related artifacts

[API Artifacts](artifacts/api-artifacts.md) · [Shared Contracts](artifacts/shared-contracts.md) · [Validation Artifacts](artifacts/validation-artifacts.md)
