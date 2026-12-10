# Complete Workflow Diagram

The top path is the implemented demo. It ends at local UI state. The future LABOUR editor path is deliberately marked disconnected.

~~~mermaid
flowchart TD
  A[Open Chrome side panel] --> B[Fetch synthetic task and mock rules]
  B --> C{Both responses valid?}
  C -->|No| E[Show error; no task action]
  C -->|Yes| D[Display task metadata and original annotation]
  D --> F[User requests mock analysis]
  F --> G[POST task metadata and rule ID/version]
  G --> H{Request schema valid?}
  H -->|No| E
  H -->|Yes| I[Mock analyzer returns fixed structured proposal]
  I --> J[Validator checks geometry and profile version]
  J --> K[Mock decision provider returns REVIEW]
  K --> L[Display original and suggested descriptions]
  L --> M[User resolves and reviews each segment]
  M --> N{Plan valid, nonempty and all segments resolved/reviewed?}
  N -->|No| M
  N -->|Yes| O[Enable Approve demo]
  O --> P[User explicitly approves]
  P --> Q[Set local React flag]
  Q --> R[No editor write or LABOUR submission]
  LAB[Future authorized editor work] -. disconnected .-> R
~~~

The error branch covers fetch, HTTP, JSON parsing, and response-schema errors at the API client boundary. It does not imply persistent error history.
