# Component Relationship Diagram

This view focuses on package and application dependencies. The editor adapter is an interface with no implementation.

~~~mermaid
flowchart TB
  UI[Side-panel React App]
  Client[Extension API client]
  API[Hono route application]
  MockA[Mock analysis provider]
  Validator[Segmentation validator]
  MockD[Mock decision provider]
  Schema[Zod schema package]
  Shared[Shared TypeScript package]
  Editor[Editor contract package]
  State[Review-state helper]

  UI --> Client
  Client -->|HTTP to localhost:8787| API
  UI --> State
  API --> MockA
  API --> Validator
  API --> MockD
  API --> Schema
  MockA --> Schema
  MockD --> Schema
  API -. type imports .-> Shared
  Validator -. type imports .-> Shared
  Editor -. interface only .-> Shared
~~~

The Hono app invokes the analysis provider, validator, and decision provider. The client validates response JSON at the frontend boundary. Shared types disappear at runtime; Zod schemas perform runtime checking. The editor contract is not connected to the UI or API.
