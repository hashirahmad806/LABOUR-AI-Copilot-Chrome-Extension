# Data Flow Diagram

This sequence diagram includes the actual endpoint calls, in-process package calls, and local-only user decisions. No video payload or external provider call exists.

~~~mermaid
sequenceDiagram
  actor Employee
  participant UI as React side panel
  participant API as Hono API
  participant Z as Zod schemas
  participant A as Mock analyzer
  participant V as Segment validator
  participant D as Mock decision provider

  UI->>API: GET /api/demo/task
  API-->>UI: Synthetic task JSON
  UI->>Z: Parse demo task response
  UI->>API: GET /api/rules/active
  API-->>UI: Mock profile JSON
  UI->>Z: Parse active profile response
  Employee->>UI: Click Analyze demo video
  UI->>API: POST /api/analysis with task + rule ID/version
  API->>Z: Validate request
  Z-->>API: Parsed request or validation issues
  API->>A: Analyze task metadata
  A-->>API: Mock observations, boundaries, segments
  API->>V: Validate constructed plan
  V-->>API: validity, review requirement, issues
  loop each proposed segment
    API->>D: Evaluate original, suggestion, observations, rules
    D-->>API: REVIEW-only mock decision
  end
  API-->>UI: Analysis, validation, decisions, mock profile
  UI->>Z: Validate response contract
  UI-->>Employee: Render proposal and evidence
  Employee->>UI: Select resolution and reviewed state
  Note over UI: Local React state
  Employee->>UI: Approve demo
  Note over UI: Local flag; no backend or LABOUR write
~~~

All mock package calls are in-process function calls. Only extension-to-API arrows are HTTP.
