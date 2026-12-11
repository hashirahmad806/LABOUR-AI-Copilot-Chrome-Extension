# LABOUR AI Copilot

Local-first Chrome extension workspace for supervised LABOUR annotation. The current app has no LABOUR connection, task queue, video analysis, editor writes, or submission path. It shows connection readiness and lets employees prepare local rule-profile drafts without activating them as company policy.

## Run the local workspace

Install workspace dependencies with `pnpm install`, then start the extension:

```sh
pnpm dev:extension
```

Load the generated Chrome MV3 development build from `apps/extension/.output/chrome-mv3-dev` as an unpacked extension and open its side panel. The local API is not needed by the current workspace.

The previous fixture API remains available only as a development harness through `pnpm dev:api:mock`; it is not used by the extension workbench or a production service.

## Current scope and production gates

- Rule-profile controls support JSON import/export and TXT/Markdown rule-note import. Drafts and version history are stored in this browser only; they are not shared or activated.
- Gemini/Jev providers, credentials, backend persistence, authentication, local service packaging, LABOUR dashboard/editor access, and verified editor behavior are not connected.
- The owner approved Gemini/Jev use and approved test video/frame transfer to Gemini. No provider credentials, approved test clips, or LABOUR test environment are configured here. Jev's interface is not identified.
- The owner selected an employee workstation as the expected local deployment target. Runtime packaging, identity, storage, and retention decisions still need to be made.
- Every task will require full employee review and explicit approval; submission will require separate confirmation through the existing LABOUR editor.

See [the implementation plan](docs/IMPLEMENTATION_PLAN.md), [project understanding](docs/PROJECT_UNDERSTANDING.md), and [current progress](docs/PROGRESS.md) for requirements and unresolved gates.
