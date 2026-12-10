# 12. Glossary

Each entry begins with a plain-language meaning and then explains its use here.

| Term | Plain-language meaning and project context |
|---|---|
| Architecture | The arrangement of a system’s parts and their connections. Here, extension UI, local API, shared packages, and absent planned services. |
| Frontend | The part a person interacts with. Here, the React side panel packaged as a Chrome extension. |
| Backend | Server-side logic and services. Here, a local Hono API that orchestrates mock analysis. |
| API | A defined way for programs to exchange requests and responses. The extension calls four localhost API routes. |
| Endpoint | One address and operation exposed by an API, such as GET /api/demo/task. |
| Request | Data sent to a server operation. The analysis request contains task metadata and existing segment data. |
| Response | Data returned after a request. Analysis returns proposal, validation, decisions, and profile. |
| Middleware | Logic that runs around requests to apply shared behavior such as auth or logging. No custom API middleware is configured in current routes. |
| Schema | A definition of acceptable data shape and constraints. Zod schemas parse API and provider inputs/outputs. |
| Zod | A TypeScript-friendly runtime schema library. The schema package uses it to check values that TypeScript types alone cannot validate at runtime. |
| TypeScript | JavaScript with static type checking. All project application and package source is TypeScript. |
| Workspace | A set of packages managed together. pnpm-workspace.yaml includes apps/* and packages/*. |
| Monorepo | One source repository containing multiple related applications/packages. This project’s API, extension, and libraries share one workspace. |
| WXT | A framework/tooling layer for building browser extensions. It creates the MV3 extension entrypoints and dev/build output. |
| Chrome Manifest V3 | Current Chrome extension packaging and permission format. The generated manifest declares a service worker and side panel. |
| Side Panel | Chrome’s browser side-panel surface. The extension’s React UI appears there. |
| AI Provider | A replaceable module that analyzes input and returns structured output. The project has provider interfaces and mocks, but no live AI provider. |
| Mock Provider | A deterministic substitute used for development/testing. Here it creates a fixed synthetic timeline and a REVIEW-only decision. |
| Structured Output | Data returned in named fields rather than free-form prose alone. The analysis includes observations, boundaries, and segments. |
| Segmentation | Dividing a video timeline into action intervals. Current code validates proposed intervals; the mock fixture creates only one. |
| Segment Boundary | A timestamp marking the beginning or end of an interval. The validator checks segment starts/ends against video duration. |
| Validation | Checking data against rules before relying on it. Zod checks shape; the segmentation engine checks temporal geometry and profile version. |
| Review Decision | A KEEP, CORRECT, or REVIEW label. The provider mock always returns REVIEW; the UI lets the user separately select a local resolution. |
| Human-in-the-Loop | Keeping a person responsible for reviewing an automated suggestion. Every demo segment requires a review checkbox and resolved UI choice. |
| Approval Gate | A condition that must be met before an action becomes enabled. The demo gate requires valid plan and all nonempty segments reviewed/resolved. |
| Contract | A shared agreement on data shape or operations. Shared types, Zod schemas, and editor interface each express different contracts. |
| Integration | Connection between systems. LABOUR editor and real provider integrations are not configured. |
| Persistence | Saving data beyond the lifetime of the current process/UI. Not implemented; demo state is in memory. |
| Database Migration | A versioned change to database structure. No database or migration exists here. |
| PostgreSQL | A relational database proposed for future data persistence. Not connected or used by current code. |
| Drizzle ORM | A TypeScript database mapping/query tool proposed with PostgreSQL. Not present in package manifests or source. |
| Redis | An in-memory data service proposed for queue/cache needs. Not configured here. |
| BullMQ | A Redis-backed job queue proposed for asynchronous tasks. Not configured here. |
| Audit Log | A record of actions and decisions for later review. The specification requires it; current app has none. |
| Deployment | Installing/running software in a target environment. Current build is for local development/extension packaging; no service deployment target is configured. |
| Environment Variable | A process setting supplied outside source. The API reads PORT; no production secret configuration is defined. |
| Unit Test | A focused automated check for a function or module. The suite tests pure validation and approval logic as well as in-process Hono routes. |
| Integration Test | A check that connected parts work together. Tests exercise Hono routing and mocked extension fetch contracts; there is no production-system integration test. |
| Loopback | A network address that refers to the same computer. The API binds to 127.0.0.1 for local mock use. |
| Idempotency | Repeating an operation has no additional effect. Planned for future queued/editor actions; not needed or implemented in current mock flow. |
| MV3 Service Worker | Event-driven extension background script that Chrome may suspend. Current background code only opens the panel; durable state recovery is not implemented. |
| Rule Profile | Versioned configuration for segmentation, annotations, and review. The only active profile is a fixture explicitly labeled not company policy. |
| Evidence Timestamp | A time reference associated with a model observation or proposed segment. The mock emits one synthetic midpoint, not evidence from actual video. |
| Loopback API Host Permission | Extension permission to call an allowed local URL. Manifest grants only localhost/127.0.0.1 port 8787. |
