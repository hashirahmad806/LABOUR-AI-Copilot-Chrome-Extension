# 3. Component Architecture

## Applications

### Chrome extension — apps/extension

**Purpose:** provide the current review/demo interface inside Chrome.

**Responsibilities:** WXT generates the Manifest V3 build. The side-panel App loads the demo task and mock rules, submits the analysis request, handles loading and error UI, renders original/proposed descriptions and timing, tracks review choices, and enables a local approval action only if the validator is clean and every nonempty segment is reviewed and resolved.

**Important files:** wxt.config.ts; entrypoints/background.ts; entrypoints/sidepanel/index.html, main.tsx, App.tsx, style.css, review.css; src/api.ts; src/review-state.ts; scripts/verify-sidepanel-dev-entrypoint.mjs.

**Input/output:** makes GET requests to local task/rules endpoints and a POST request to local analysis. It receives runtime-validated JSON and displays it. User choices live in React state. No editor operation is invoked.

**Dependencies/communication:** React and React DOM; workspace schemas, shared, and editor-contracts; only local API origins in manifest host permissions. The editor-contract package is declared but no adapter is instantiated.

**Status:** working mock UI, with manual Chrome verification and API/review logic tests. No automated browser UI suite or persisted extension session.

### Hono API — apps/api

**Purpose:** expose mock backend behavior to the extension and coordinate current fixture pipeline.

**Responsibilities:** route handling; request parsing; mock analysis and decision calls; construction/validation of the proposed plan; JSON response assembly; 404 responses. The Hono app is exported for in-process testing. Server start is guarded so importing the module in tests does not bind a port.

**Important files:** src/index.ts, src/mock-rule-profile.ts, src/stabilization.test.ts, package.json, tsconfig.json.

**Input/output:** task/rule GET calls; analysis POST containing task metadata, existing segments, and rule identity/version. Output includes mode, analysis, validation, decisions, and rule profile.

**Dependencies/communication:** Hono, @hono/node-server, and workspace ai-mock, schemas, segmentation-engine, shared. It binds to 127.0.0.1 and port 8787 by default.

**Status:** implemented, locally exercised; no authentication, persistent storage, queue, real company data, or production deployment.

## Workspace packages

| Package | Purpose and files | Input → output | Consumers / status |
|---|---|---|---|
| packages/shared | Common types: RuleProfile, VideoAnalysisRequest, GeminiVideoAnalysis, JevDecision, SegmentationPlan, observations and segments | Compile-time TypeScript domain contracts | API, engine, provider, extension and editor contracts. Implemented types, not runtime validation. |
| packages/schemas | Zod runtime schemas in src/index.ts; exports inferred input/response types | Unknown JSON/object → parsed value or validation issues | API, mock adapters, and extension response client. Implemented. |
| packages/segmentation-engine | validateSegmentationPlan in src/index.ts | Plan + rule profile → valid/requiresReview/issues | API. Deterministic; reports questionable gaps/overlaps rather than choosing policy semantics. Implemented. |
| packages/ai-mock | Provider interfaces and deterministic fixtures in src/index.ts | Valid request → mock analysis or mock decision | API. Mock providers only; no video read/upload or external call. |
| packages/editor-contracts | LabourEditorAdapter and editor state/input types in src/index.ts | Future editor operations and state → defined interface | No current implementation. editorIntegrationStatus is not-configured. |

All packages export TypeScript source via package.json exports. They are workspace modules, not independently deployed processes.

## Component relationships

~~~mermaid
flowchart TB
  UI[React App in side-panel entrypoint]
  Client[Extension API client]
  API[Hono route app]
  Schema[Zod schemas]
  Shared[Shared TypeScript types]
  MockA[Mock video analysis provider]
  Engine[Segmentation validator]
  MockD[Mock decision provider]
  Review[Local review-state helper]
  Contract[LabourEditorAdapter contract]
  UI --> Client
  Client -->|HTTP localhost:8787| API
  UI --> Review
  API --> Schema
  API -. compile-time types .-> Shared
  API --> MockA
  API --> Engine
  API --> MockD
  MockA --> Schema
  MockD --> Schema
  Engine -. types .-> Shared
  Contract -. type seam only; no adapter .-> Shared
~~~

Dashed relationships indicate types or future seams; they are not network calls. For all diagrams see [the diagram index](diagrams/).

## Future editor adapter boundary

The LabourEditorAdapter declares detection, metadata and current-segment reads, segment create/update, multiple-action setting, save, editor-state read, and verification. These methods are only an interface. The repo has no concrete implementation, selector logic, browser messaging protocol, or call site. Development must first inspect the authorized editor and verify supported interactions. See [Phase 0 roadmap](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md).
