# 9. Database Architecture

## Current persistence

No production database is currently connected. The current demo uses static in-code fixtures, HTTP responses, and temporary React state. The Hono app does not import a database client. There are no migrations, database schema files, repository/DAO modules, connection variables, or persistence calls in the project tree.

PostgreSQL and Drizzle ORM are architectural plans in the specification and implementation plan, not implemented functionality. Redis and BullMQ are also deferred. Authentication and persistent user identity are not available. Approval and review state do not survive page reloads.

## Proposed architecture recorded in planning

The project understanding and implementation roadmap describe a possible future backend in which PostgreSQL/Drizzle stores users, versioned rule profiles, sessions, video metadata and hash, analyses, observations, segments, decisions, proposed/original changes, approvals, jobs, usage, and audit records. These are categories proposed in planning, not existing table definitions. No migration or final relational model is supplied by the repository.

Redis/BullMQ are proposed for asynchronous processing, bounded retries, idempotency, and recovery. Cache reuse is proposed only for matching video hash, rule version, analysis version, and sampling settings. Optional object storage is mentioned in the project specification, without an approved provider or confirmed need.

## Decisions needed before implementing persistence

- Which identities and organization roles may use or administer the system?
- What data is authorized to persist, for how long, and how can it be deleted?
- What is the approved video hash definition and cache policy?
- Which data must be retained for review/audit, and what are backup/encryption requirements?
- Where will PostgreSQL and Redis be hosted, who operates them, and what recovery objectives apply?
- Is object storage necessary, and if so which provider and region are approved?

Until those decisions are made, no schema or table inventory should be treated as settled. See [Current Status](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md) and [Project Understanding](../PROJECT_UNDERSTANDING.md).
