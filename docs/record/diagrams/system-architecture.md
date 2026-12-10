# System Architecture Diagram

This diagram shows executable local components and names disconnected systems only to make the boundary clear. The browser extension calls the local API. Workspace packages are modules inside that application runtime, not independent services.

~~~mermaid
flowchart LR
  E[Employee]
  subgraph Chrome[Chrome browser]
    X[WXT Manifest V3 extension]
    UI[React side panel]
    BG[Background action handler]
    E --> UI
    X --- UI
    X --- BG
  end
  subgraph Runtime[Local development]
    API[Hono API on loopback]
    Z[Zod schemas]
    T[Shared TypeScript types]
    M[Mock analysis provider]
    V[Deterministic segmentation validator]
    D[Mock REVIEW decision provider]
    API --> Z
    API -. types .-> T
    API --> M
    API --> V
    API --> D
  end
  UI -->|GET task / rules; POST analysis| API
  API -->|Mock JSON response| UI
  UI -->|Review and demo approval in React state| UI
  LAB[LABOUR editor: external, not connected]
  DB[PostgreSQL / Drizzle: planned]
  Q[Redis / BullMQ: planned]
  AI[Gemini / Jev: proposed, not connected]
~~~

**Legend:** solid arrows are current requests or local state; dashed arrows indicate compile-time type use. Nodes outside the browser/runtime subgraphs are external or proposed and have no active link to the demo.

Source: apps/extension, apps/api, packages/shared, packages/schemas, packages/ai-mock, packages/segmentation-engine.
