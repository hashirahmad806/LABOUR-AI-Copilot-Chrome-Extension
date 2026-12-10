# LABOUR AI Copilot — Technical Record

This directory is the technical guide to the current repository. It is written for readers who need to understand what is implemented, how the parts fit together, what the demo does, and what remains proposed. Source files and the current testing report are evidence for implementation claims. The project PDF and planning documents describe intended behavior; they do not prove a feature exists.

## How to read this record

For a first overview, read [Project Overview](01_PROJECT_OVERVIEW.md), [System Architecture](02_SYSTEM_ARCHITECTURE.md), and [Current Status and Roadmap](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md). For implementation detail, read [Component Architecture](03_COMPONENT_ARCHITECTURE.md), [Data Flow](05_DATA_FLOW.md), [API Documentation](08_API_DOCUMENTATION.md), and the relevant [Artifacts](artifacts/). The workflows are separated into [complete user journey](04_COMPLETE_WORKFLOW.md), [mock analysis](06_AI_ANALYSIS_WORKFLOW.md), and [review and approval](07_REVIEW_AND_APPROVAL_WORKFLOW.md).

The [diagrams directory](diagrams/) contains standalone Mermaid diagrams. Each has a short explanation and legend. The [glossary](12_GLOSSARY.md) defines technical terms in plain language and in this project’s context.

## Contents

1. [Project overview](01_PROJECT_OVERVIEW.md)
2. [System architecture](02_SYSTEM_ARCHITECTURE.md)
3. [Component architecture](03_COMPONENT_ARCHITECTURE.md)
4. [Complete workflow](04_COMPLETE_WORKFLOW.md)
5. [Data flow](05_DATA_FLOW.md)
6. [AI analysis workflow](06_AI_ANALYSIS_WORKFLOW.md)
7. [Review and approval workflow](07_REVIEW_AND_APPROVAL_WORKFLOW.md)
8. [API documentation](08_API_DOCUMENTATION.md)
9. [Database architecture](09_DATABASE_ARCHITECTURE.md)
10. [Technology stack](10_TECHNOLOGY_STACK.md)
11. [Project structure](11_PROJECT_STRUCTURE.md)
12. [Glossary](12_GLOSSARY.md)
13. [Implementation and testing](13_IMPLEMENTATION_AND_TESTING.md)
14. [Current status and future roadmap](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md)

### Diagrams

- [System architecture](diagrams/system-architecture.md)
- [Component architecture](diagrams/component-diagram.md)
- [Complete workflow](diagrams/complete-workflow.md)
- [Data flow](diagrams/data-flow-diagram.md)
- [AI analysis](diagrams/ai-analysis-flow.md)
- [Review and approval](diagrams/review-approval-flow.md)
- [Deployment](diagrams/deployment-architecture.md)

### Technical artifacts

- [API artifacts](artifacts/api-artifacts.md)
- [Shared contracts](artifacts/shared-contracts.md)
- [Validation artifacts](artifacts/validation-artifacts.md)
- [Testing artifacts](artifacts/testing-artifacts.md)

## Status vocabulary

- **Implemented** means source code for the behavior exists in this repository.
- **Tested** means a recorded automated or manual verification covers it. A unit test is not the same as a production integration test.
- **Mock** means deterministic fixture behavior that simulates an interface. It does not establish a real provider connection or business result.
- **Planned** means described in specification or project planning but not implemented.
- **Deferred / gated** means implementation depends on a decision, authorization, or verified external behavior.

## Source and scope

The current repository is a local, mock-first monorepo. The extension communicates with the local Hono API; the API uses deterministic mock providers and a deterministic validator. There is no production persistence, user authentication, video processing, live AI service, LABOUR editor adapter, or task submission. The existing LABOUR editor remains the intended system of record. See [database status](09_DATABASE_ARCHITECTURE.md) and [roadmap](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md).
