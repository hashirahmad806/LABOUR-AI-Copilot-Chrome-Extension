# 2. System Architecture

## At a glance

The implemented system has two running application parts in local development:

1. A Chrome extension side panel, built with WXT, React, and TypeScript.
2. A Node.js Hono API bound to loopback, with endpoints for health, synthetic task, mock rules, and mock analysis.

The API calls workspace packages for typed contracts, Zod parsing, deterministic validation, and deterministic mock providers. These packages are source modules, not separate deployed services. The extension calls only http://localhost:8787 for its API requests. No database or external AI provider is part of this runtime.

## Components and boundaries

| Component | Current responsibility | Status |
|---|---|---|
| Chrome extension / WXT | Package the side panel and background action as MV3 extension | Implemented |
| React side panel | Load mock task/rules; request analysis; display proposal and review controls | Implemented |
| Hono API | Serve local mock endpoints and orchestrate fixture analysis, validation, and decisions | Implemented |
| Shared TypeScript package | Define domain-oriented TypeScript types used across packages | Implemented |
| Zod schema package | Parse/validate request and response structures | Implemented |
| Segmentation engine | Check plan time geometry, duration limits, gaps/overlaps, and rule version | Implemented |
| Mock analysis provider | Return a deterministic synthetic timeline; does not inspect video | Mock, implemented |
| Mock decision provider | Return a structured decision with REVIEW status every time | Mock, implemented |
| Editor contract | Define the shape of a future editor adapter | Interface only, disconnected |
| PostgreSQL / Drizzle, Redis / BullMQ | Persistence and asynchronous job processing | Planned, absent |
| LABOUR editor | Intended system of record | External, not connected |
| Gemini / Jev | Named by the specification as proposed providers | Not connected |

## Communication

When the side panel mounts, it calls GET /api/demo/task and GET /api/rules/active concurrently. On “Analyze demo video,” it sends POST /api/analysis with task fields plus the current profile ID and version. The API validates input, calls the mock analyzer, constructs a SegmentationPlan, runs the validator against the mock profile, evaluates each proposed segment with the mock decision provider, and returns JSON. The extension validates each API response with a Zod schema before using it.

The @labour-ai/* workspace packages communicate through TypeScript imports in the same Node/Vite build/runtime. They are not network services. See [Component Architecture](03_COMPONENT_ARCHITECTURE.md) and [API Artifacts](artifacts/api-artifacts.md).

## Architecture diagram

~~~mermaid
flowchart LR
  Employee[Employee]
  subgraph Browser[Chrome browser]
    WXT[WXT MV3 extension]
    UI[React side panel]
    BG[Background action handler]
    Employee --> UI
    WXT --- UI
    WXT --- BG
  end
  subgraph Local[Local development runtime]
    API[Hono API]
    Schemas[Zod schemas]
    Shared[Shared TypeScript contracts]
    Analyzer[Mock analysis provider]
    Validator[Deterministic segmentation validator]
    Decision[Mock REVIEW-only decision provider]
    API --> Schemas
    API -. type imports .-> Shared
    API --> Analyzer
    API --> Validator
    API --> Decision
  end
  UI -->|GET task / rules; POST analysis| API
  API -->|JSON responses| UI
  UI -->|Temporary review and demo approval state| UI
  Editor[LABOUR editor: external, not connected]
  DB[PostgreSQL: planned, absent]
  Queue[Redis / BullMQ: planned, absent]
  Gemini[Gemini / Jev: proposed providers, not connected]
~~~

The solid arrows represent implemented calls or local state. The disconnected bottom nodes show planned or named external systems, not active runtime integrations. The background handler opens the side panel; it does not read or alter page content.

## Trust and safety boundaries

- The API binds to 127.0.0.1 by default and supports a PORT environment variable.
- The extension manifest grants the sidePanel permission and host access only to the two local API origins on port 8787.
- There is no editor content script, LABOUR host permission, AI provider client, submit endpoint, or editor write call in the current source.
- The approval state is local React state and is lost when the panel/app reloads.
- The local demo profile is explicitly labeled as not company policy.

## Planned architecture is not deployed architecture

The version 1.0 project specification proposes authentication, PostgreSQL/Drizzle, Redis/BullMQ, audit/history, provider services, video preparation, and verified LABOUR editor adapters. These ideas are recorded in the [project understanding](../PROJECT_UNDERSTANDING.md) and [implementation plan](../IMPLEMENTATION_PLAN.md); they must not be read as components already present. See [Database Architecture](09_DATABASE_ARCHITECTURE.md) and [Deployment Diagram](diagrams/deployment-architecture.md).

## Diagram reference

The standalone architecture diagram and explanation are in [diagrams/system-architecture.md](diagrams/system-architecture.md).
