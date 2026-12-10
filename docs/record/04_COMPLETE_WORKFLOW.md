# 4. Complete Workflow

This page separates the **implemented demo journey** from the **intended production journey**. The latter is not available in the current application.

## Implemented demo journey

| Step | Component and action | Data and result |
|---|---|---|
| 1. Open panel | Chrome action handler calls chrome.sidePanel.open for the current window. WXT loads sidepanel.html; main.tsx mounts React App. | No LABOUR page is inspected. |
| 2. Load task/rules | React effect calls fetchDemoTask() and fetchActiveRuleProfile() concurrently. | Two GET calls to localhost:8787; loading state appears until both finish. |
| 3. Display task | Validated task response is stored in React state. | Synthetic task ID, duration, mock profile name/version, and existing mock segment are displayed. |
| 4. Request analysis | User clicks “Analyze demo video.” UI clears previous analysis/reviews/approval and shows a busy-button state. | POST contains task metadata, existing descriptions, profile ID, and version. |
| 5. Parse request | Hono parses JSON and validates with videoAnalysisRequestSchema. | Invalid input returns HTTP 400 with INVALID_ANALYSIS_REQUEST and path/message issues. |
| 6. Mock analysis | API invokes createMockVideoAnalysisProvider().analyze. | Synthetic observation, boundaries, and segment are built from duration only. No actual video is accessed. |
| 7. Validate segments | API builds a plan and calls validateSegmentationPlan(plan, mockRuleProfile). | Returns validation issues for invalid duration, ranges, duration limits, gaps/overlaps beyond tolerance, or profile/version mismatch. |
| 8. Mock decision | API calls the decision provider once per proposal, passing original text, suggestion, observations, and mock annotation rules. | Provider always returns REVIEW, zero confidence, and an explicit mock explanation. |
| 9. Return proposal | API returns a typed mock analysis response; extension parses it with mockAnalysisResponseSchema. | On success, proposal, original text, timing, evidence and mock decision explanation appear. |
| 10. Review segments | For each segment, user selects REVIEW/KEEP/CORRECT and checks “I reviewed this segment.” | These are local UI choices. They do not update provider output or editor content. |
| 11. Gate approval | canApproveDemo requires clean validation, at least one segment, and for each segment reviewed=true and a resolution other than REVIEW. | Otherwise the approval button is disabled. |
| 12. Approve demo | User clicks the enabled “Approve demo” button. | A local approved React state flag changes. The screen states that no LABOUR work was changed or submitted. |

Errors from API loading/analysis render an alert. A failed task/rule load leaves the task absent; a failed analysis leaves analysis cleared. An empty proposal array is shown as an empty state and cannot satisfy the approval gate. See [API client](../../apps/extension/src/api.ts) and [review gate](../../apps/extension/src/review-state.ts).

## Intended journey beyond the demo

The specification describes identifying an authorized task in LABOUR, pinning a rule version, analyzing permitted video, validating proposals, showing evidence, applying employee-approved changes through verified existing editor controls, reading back editor state, requiring explicit task approval and separate submission confirmation, then verifying completion. This is a target workflow, not current behavior. The repo has no editor integration or submission code.

## Workflow diagram

~~~mermaid
flowchart TD
  A[Employee opens side panel] --> B[Load mock task and rules]
  B -->|valid responses| C[Display task]
  B -->|network / HTTP / schema error| E[Show error alert]
  C --> F[Employee requests mock analysis]
  F --> G[POST analysis to local API]
  G --> H{Zod request valid?}
  H -->|no| E
  H -->|yes| I[Deterministic mock analysis]
  I --> J[Validate segment plan]
  J --> K[Mock decision returns REVIEW]
  K --> L[Render original and proposed descriptions]
  L --> M[Employee chooses resolution and marks segment reviewed]
  M --> N{Valid plan, nonempty segments, all reviewed and resolved?}
  N -->|no| M
  N -->|yes| O[Enable local demo approval]
  O --> P[Employee explicitly approves demo]
  P --> Q[Local UI state only; no LABOUR write or submission]
  X[LABOUR editor workflow] -. not connected; future authorized work .-> Q
~~~

The dotted editor node is only a boundary marker. It is not part of the executable demo.

## Related documentation

[Data Flow](05_DATA_FLOW.md) · [AI Analysis](06_AI_ANALYSIS_WORKFLOW.md) · [Review and Approval](07_REVIEW_AND_APPROVAL_WORKFLOW.md)
