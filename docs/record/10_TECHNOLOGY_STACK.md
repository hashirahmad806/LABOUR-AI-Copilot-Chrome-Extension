# 10. Technology Stack

Versions below distinguish package manifest ranges from the lockfile’s resolved dependency versions. A manifest range is not itself a single installed version. Resolved top-level framework versions below are taken from the current lockfile where noted; no target production runtime has been selected.

| Technology | Role and location | Evidence/status |
|---|---|---|
| TypeScript | Type system for applications and workspace packages; shared domain types and API/UI implementation | Present throughout. Root strict settings in tsconfig.base.json. Root manifest range ^5.7.0; lock resolves TypeScript 5.9.3. |
| WXT | Generates and runs the Chrome extension entrypoints and manifest | apps/extension dependency range ^0.20.0; testing report records WXT 0.20.27. |
| Chrome Manifest V3 | Browser extension format and permission model | Generated manifest includes sidePanel permission, background service worker, and local API host access. |
| React / React DOM | Side-panel component UI and local state | apps/extension package ranges ^18.3.0; lock resolves both to 18.3.1. |
| Tailwind CSS | Utility CSS build layer | apps/extension dev dependency range ^3.4.17; lock resolves 3.4.19 and style.css contains its directives. |
| Vite | Development server and extension build bundler used through WXT | Transitive tooling; lock resolves 8.4.2, also recorded by the successful WXT build. |
| Node.js | Executes Hono server and automated tests | apps/api uses Node modules and Hono Node adapter. No engines field pins a supported runtime. Testing ran under Node 25.8.1, per test-run environment; this is not a production requirement. |
| Hono | Lightweight API router | apps/api range ^4.6.0; lock resolves 4.13.24. |
| @hono/node-server | Binds Hono fetch handler to Node HTTP server | apps/api range ^1.13.0; lock resolution appears as 1.19.19 in current lock. |
| Zod | Runtime validation for API/provider/response objects | packages/schemas range ^3.24.0; lockfile resolves 3.25.76. |
| pnpm workspaces | Monorepo package linking and scripts | pnpm-workspace.yaml covers apps/* and packages/*; lockfile version 9.0. |
| Node built-in test runner | Automated tests without a separate test framework | apps/api test script uses node --test and TypeScript stripping. |

## Proposed but not installed as project functionality

The specification names PostgreSQL and Drizzle ORM for persistence; Redis and BullMQ for jobs; FFmpeg for authorized video preparation; Playwright for browser testing; and Gemini Flash and Jev as intended AI providers. No current source imports those services/tools and no deployed configuration exists for them. They are planning targets only.

## Configuration and deployment

The API’s PORT variable controls its port; the service binds to loopback. The extension API base URL is currently a source constant and the manifest host permission lists localhost and 127.0.0.1 on port 8787. No production API URL, secret manager, deployment target, environment file contract, or CI workflow is present in the inspected tree.
