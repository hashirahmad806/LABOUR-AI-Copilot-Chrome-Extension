# LABOUR AI Copilot — Development Instructions

## Project source of truth

- Read [`docs/PROJECT_UNDERSTANDING.md`](docs/PROJECT_UNDERSTANDING.md) before changing project structure, integrations, data handling, or workflows. It summarizes the approved baseline from `docs/Labour AI.pdf` and calls out decisions the PDF leaves open.
- Use `docs/Labour AI.pdf` as the product and technical specification. When a requirement is unclear, record the uncertainty and ask for a decision; do not turn a guess into a requirement.
- Keep the existing LABOUR dashboard and video editor as the source of truth. Integrate through a verified adapter and supported editor UI. Do not replace the editor or assume undocumented selectors or APIs.

## Safety and user control

- Keep an employee in control of every task. Every task requires review and explicit approval, and submission requires a separate explicit confirmation. Never add automatic submission or hidden submission behavior.
- AI services provide observations and structured decisions; they must not control the browser. Validate all model output and stop for human review when evidence, editor state, task identity, or boundaries are uncertain.
- Preserve correct existing annotations unless evidence and rules justify a correction. Keep video, analysis, immutable rule version, proposed changes, approvals, and audit events traceable.
- Use only company-authorized dashboard/video access. Do not transmit videos or extracted frames to an external AI provider until company permission is established. Keep provider credentials on the backend, never in the extension. Do not log company video URLs.
- Persist only what is needed and authorized; define retention before production. Do not persist original video files unless required and authorized.

## Build sequence and development constraints

- Follow [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md). The first implementation gate is LABOUR editor reconnaissance in an authorized test environment. Accuracy and rule compliance must be demonstrated before continuous browser automation.
- Use mock AI responses during initial development. Do not make paid AI calls or enable Gemini/Jev integrations until explicitly authorized and configured.
- Before the user approves implementation, limit work to specification and planning documents. Do not install dependencies, start containers, or implement application features.
- Treat the PDF's stack as the proposed target: WXT, TypeScript, React, Tailwind CSS, Node.js, Hono, PostgreSQL, Drizzle ORM, Redis, BullMQ, Zod, and FFmpeg for authorized analysis preparation/testing. Confirm deployment, versions, and provider interfaces before implementation.

## Implementation invariants

- Keep segmentation and timestamp/rule enforcement deterministic and independent of Jev. Validate rule profiles and all external/model inputs with schemas.
- Version rule profiles immutably. Each analysis uses a fixed rule-version snapshot; changing active rules must not silently change an in-flight or completed task.
- Make queued processing retryable and idempotent. Persist service-worker state needed to recover from suspension. Never assume an editor action or submission succeeded because a click was issued; read back and verify state.
- Treat selector changes, unexpected task changes, invalid output, unclear video access, save failures, and uncertain editor state as stop/review conditions. Bound retries; do not blindly repeat non-idempotent editor actions.

## Progress tracking

- Keep `docs/PROGRESS.md` current as approved phases produce verified deliverables. Mark work complete only when its stated evidence exists.
- Do not describe proposed integrations, access, authorization, or test results as already available unless verified.
