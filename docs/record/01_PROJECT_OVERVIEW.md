# 1. Project Overview

## In simple terms

LABOUR AI Copilot is intended to help an employee review video annotations in the company’s existing LABOUR editor. It aims to reduce repetitive work by suggesting action time ranges and descriptions, while leaving review, approval, and submission under the employee’s control.

What currently exists is a safe local demonstration of the interaction pattern. It loads one synthetic task, returns a fixed mock analysis, checks segment timing, and lets a person resolve and approve the proposal inside the extension UI. This local approval changes only temporary UI state. It does not save to or submit anything to LABOUR.

## Technical description

The repository is a TypeScript workspace containing a WXT Chrome Manifest V3 extension, a Hono HTTP API, and shared domain, schema, validation, mock-provider, and future-editor-contract packages. The extension’s React side panel requests a demo task and rule profile from the API. On user action it posts those values to the API. The backend validates the request with Zod, invokes a deterministic analysis fixture, validates proposed segment geometry against a mock rule profile, invokes a deterministic REVIEW-only decision fixture, and returns a structured response.

The concrete demo is documented in [Complete Workflow](04_COMPLETE_WORKFLOW.md), [Data Flow](05_DATA_FLOW.md), and [API Documentation](08_API_DOCUMENTATION.md). Source: [extension app](../../apps/extension/entrypoints/sidepanel/App.tsx), [API](../../apps/api/src/index.ts), [mock providers](../../packages/ai-mock/src/index.ts), and [validator](../../packages/segmentation-engine/src/index.ts).

## Problem and objectives

The specification describes a workflow in which employees annotate action segments in video. The envisioned assistant should help identify action boundaries, produce evidence-grounded descriptions, compare those suggestions with existing annotations, and surface uncertainty. It must preserve correct work, keep rules versioned, and require human oversight.

Project objectives in the specification include:

- Reduce repetitive annotation effort while maintaining annotation quality.
- Keep deterministic segmentation and timestamp/rule enforcement separate from probabilistic visual reasoning.
- Present evidence, original text, proposals, confidence and warnings for a human decision.
- Keep the existing LABOUR editor authoritative.
- Verify editor changes and require separate employee approval and submission confirmation.
- Protect video and company data, with provider access and retention governed by authorization.

Those objectives describe the intended product. Only the mock-first slice is implemented. No quality or productivity impact has been measured.

## Users and system boundary

The intended primary user is an employee who performs or reviews video annotation in LABOUR. The specification also anticipates authorized administrators who manage policy/rule profiles. Neither an employee identity system nor administrator role is implemented in this repository.

The LABOUR dashboard/editor is an external system and remains the intended source of truth. This codebase has no connection to it. The [editor contract package](../../packages/editor-contracts/src/index.ts) defines a seam for a future adapter, but explicitly reports not-configured.

## Why an extension plus backend is proposed

A Chrome extension is proposed because the workflow is intended to sit alongside the existing browser-based editor and provide review controls without replacing it. A backend is proposed to validate requests, host future provider credentials, coordinate analysis, and eventually persist traceable state. In the current implementation, the extension only shows a side panel and fetches local mock API responses. The API is local-only and has no authentication or database.

## Current scope and exclusions

Implemented now: local synthetic task and rule-profile endpoints, mock analysis and decision adapters, timestamp/geometry validation, extension task loading, proposal rendering, per-segment review controls, and local demo approval.

Not implemented: LABOUR access or editor manipulation, video retrieval or frame extraction, real Gemini/Jev or other AI calls, task writes, submission, user accounts, authentication, persistence, queue workers, production deployment, and measured evaluation. See [Current Status](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md).

## Related documentation

[System Architecture](02_SYSTEM_ARCHITECTURE.md) · [Glossary](12_GLOSSARY.md) · [Project Understanding](../PROJECT_UNDERSTANDING.md)
