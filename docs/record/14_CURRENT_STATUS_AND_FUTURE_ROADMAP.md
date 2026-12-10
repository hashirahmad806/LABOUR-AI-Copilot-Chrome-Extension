# 14. Current Status and Future Roadmap

## Verified feature status

| Feature | Status | Explanation |
|---|---|---|
| Chrome extension foundation | Implemented and built | WXT MV3 side panel and background action. Local dev entrypoint and production build verified. |
| Hono API | Implemented and locally tested | Four routes for health, demo task, active mock rules, and analysis. Local-only; no auth or persistence. |
| Shared contracts | Implemented | TypeScript domain types exist in shared workspace package. |
| Zod validation | Implemented and tested | Request, response, provider, rule, and segment result schemas. |
| Mock AI analysis | Implemented and tested | Deterministic fixture based on duration metadata. No video understanding or external call. |
| Mock decision provider | Implemented and tested | Always returns REVIEW with zero confidence. |
| Segmentation validator | Implemented and tested | Geometry, bounds, duration limits, gap/overlap tolerance, video duration, profile/version checks. |
| Review interface | Implemented; manually checked | Shows original and proposed text, segment data, user resolution and reviewed checkbox. |
| Local demo approval | Implemented; manually checked | Requires valid nonempty reviewed/resolved proposal. React state only. |
| Database persistence | Not implemented | PostgreSQL and Drizzle are plans only; there are no migrations or clients. |
| Authentication / user identity | Not implemented | No auth middleware, identity provider, roles, or persistent user session. |
| Real AI provider | Not implemented | No Gemini, Jev, or other external AI client/provider integration. |
| LABOUR editor integration | Not implemented | Editor contract interface only; no page adapter or editor calls. |
| Automatic/manual editor save | Not implemented | No editor writes or save operations. |
| LABOUR submission | Not implemented | No submission route/button/API; local approval is demo-only. |
| Queue / worker processing | Not implemented | Redis and BullMQ are planning targets only; there is no worker application. |
| Production deployment | Not implemented | No deployment target or service infrastructure configuration in source. |
| Evaluation / pilot | Not implemented | No authorized benchmark set, thresholds, or pilot evidence. |

## Recommended roadmap

### Next phase gate: authorized editor reconnaissance

Before implementing an editor adapter, obtain company authorization and a designated test account/environment. Observe the permitted task workflow and editor, determine how existing values and save/read-back behave, then document verified UI interactions and stop conditions. Do not use guessed selectors or real employee/company data during local mock development.

### Decisions before dependent implementation

The owner/company needs to establish canonical rules and examples; authorized video access and provider-transfer constraints; what Jev refers to and its interface; identity/authentication; hosting, data retention, operational controls and budget; and objective quality thresholds. These are recorded in [Project Understanding](../PROJECT_UNDERSTANDING.md).

### Later stages described in the plan

The existing implementation plan outlines configurable/versioned rules, authorized mock/live analysis evaluation, decision benchmarking, backend persistence/queues, recoverable extension sessions, supervised editor change/read-back, distinct approval/submission gates, and eventually a limited evaluation pilot. These are future stages, not commitments or completed work. See [Implementation Plan](../IMPLEMENTATION_PLAN.md) and [Progress](../PROGRESS.md).

## Next phase gate

Progress beyond the local mock foundation should begin only after authorized editor access and explicit approval for the phase’s scope. Live provider access, video transfer, database persistence, submission, and production deployment each need their own data/security/operational decisions and approval.
