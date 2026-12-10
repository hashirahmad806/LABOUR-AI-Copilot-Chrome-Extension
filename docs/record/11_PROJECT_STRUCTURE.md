# 11. Project Structure

This compact workspace splits browser UI, API behavior, and reusable contracts/logic. The packages are TypeScript workspace imports, not separately deployed services.

| Path | What it contains and how it contributes |
|---|---|
| AGENTS.md | Project invariants and rules for future development, including authorization and no automatic submission. |
| README.md | Local mock demo instructions, scope warning, workspace summary, and entry to this technical record. |
| package.json | Root workspace scripts and root TypeScript dev dependency. |
| pnpm-workspace.yaml / pnpm-lock.yaml | Workspace package patterns and dependency resolution record. |
| tsconfig.base.json | Shared strict TypeScript compiler configuration. |
| apps/api/package.json / tsconfig.json | API scripts, dependencies, test command, and Node type configuration. |
| apps/api/src/index.ts | Hono routes, request orchestration, response assembly, and guarded loopback server startup. |
| apps/api/src/mock-rule-profile.ts | In-code mock rule fixture; not company policy. |
| apps/api/src/stabilization.test.ts | 16 automated tests of APIs, validator, provider mocks, client, and approval gate. |
| apps/extension/wxt.config.ts | MV3 manifest metadata, side-panel entry, permissions, and local API host access. |
| apps/extension/entrypoints/background.ts | Opens the side panel when the extension action is clicked. |
| apps/extension/entrypoints/sidepanel/ | HTML root, React mount, App view, CSS styles. Contains no LABOUR editor bridge. |
| apps/extension/src/api.ts | Local API client; request, error, and response-schema handling. |
| apps/extension/src/review-state.ts | Pure approval-gate helper. |
| apps/extension/scripts/verify-sidepanel-dev-entrypoint.mjs | Guards against the earlier malformed WXT development entrypoint path and checks generated HTML reference. |
| apps/extension/package.json / tsconfig.json | Extension scripts, runtime/dev packages, and compile settings. |
| packages/shared/ | Shared TypeScript domain types. |
| packages/schemas/ | Zod runtime schemas and inferred types. |
| packages/segmentation-engine/ | Deterministic time geometry and rule-version validator. |
| packages/ai-mock/ | Provider interfaces and deterministic mock outputs. |
| packages/editor-contracts/ | Future editor adapter interface, with no configured implementation. |
| docs/PROJECT_UNDERSTANDING.md | Requirement summary and unresolved decisions from the project specification. |
| docs/IMPLEMENTATION_PLAN.md | Phased roadmap; includes future work not yet implemented. |
| docs/PROGRESS.md | Verified project checklist. |
| docs/TESTING_REPORT.md | Phase 2 test, pass/fail, fix, and limitation record. |
| docs/record/ | This detailed technical documentation and its Mermaid diagrams/artifact references. |

The requested full directory listing is provided by the repository itself; generated output and node_modules are intentionally excluded here because they are build/install artifacts rather than maintained source. No worker application, database migrations, infrastructure-as-code, or production deployment configuration appears in the inspected source tree.
