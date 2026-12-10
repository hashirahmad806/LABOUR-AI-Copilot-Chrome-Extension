# LABOUR AI Copilot

Mock-first Chrome extension and API workspace for the LABOUR AI Copilot specification.

## Local mock demo

The demo uses synthetic task data and deterministic mock analysis/decision providers. It does not connect to the company LABOUR environment, read or transmit video, use Gemini or Jev, modify editor state, or submit work.

Install the declared workspace dependencies with `pnpm install`, then:

1. Start the mock API in one terminal: `pnpm dev:api` (default `http://localhost:8787`).
2. Start the extension in another terminal: `pnpm dev:extension`.
3. Load the generated Chrome MV3 development build from `apps/extension/.output/chrome-mv3` as an unpacked extension.
4. Open the extension side panel and use the synthetic demo task to review the mock proposal.

The API exposes `/api/health`, `/api/demo/task`, `/api/rules/active`, and `POST /api/analysis`. The development rule profile is a fixture, not company policy. The demo approval is local UI state only. Editor writes and submission stay unavailable until an authorized editor reconnaissance establishes a verified adapter.

## Workspace

- `apps/extension` — WXT Manifest V3 side panel shell.
- `apps/api` — local Hono API using mock AI providers.
- `packages/shared` — shared domain contracts.
- `packages/schemas` — Zod input/output schemas.
- `packages/segmentation-engine` — deterministic proposal validation.
- `packages/ai-mock` — mock-only analysis and decision adapters.
- `packages/editor-contracts` — interface for a future inspected LABOUR editor adapter.

See `docs/IMPLEMENTATION_PLAN.md` for remaining implementation phases and `docs/PROJECT_UNDERSTANDING.md` for requirements and unresolved decisions.

## Technical record

The detailed, code-verified technical record is in [docs/record/](docs/record/README.md). It explains the current architecture, component boundaries, implemented demo workflow, API and contracts, mock-only analysis, validation, review gates, testing evidence, and deferred roadmap. Read the [current status](docs/record/14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md) to distinguish working functionality from proposed or authorization-gated work.
