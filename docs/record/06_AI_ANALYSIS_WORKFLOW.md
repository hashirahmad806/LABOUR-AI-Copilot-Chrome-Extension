# 6. AI Analysis Workflow

## Meaning of “provider” here

A provider is a module behind a typed interface that accepts a request and returns structured analysis or a decision. In this repository both implementations are local mocks. Their names and contracts prepare a seam for later evaluation; they do not establish that a real AI model is integrated.

## Analysis request

The API accepts taskId, videoId, durationSeconds, videoHash, ruleProfileId, ruleVersion, and existingSegments (start/end/description). videoAnalysisRequestSchema validates these fields. These values are mock metadata; the request does not include a video URL, file, or frames.

## Mock analyzer behavior

createMockVideoAnalysisProvider parses the request and derives a fixed synthetic result from duration:

- If duration is positive, it creates one observation at half of a timeline capped at one second; action is MOCK_ACTION, hand is unknown, confidence is 0.5.
- It creates start/end boundaries at zero and the one-second-or-shorter end, with fixture reasons.
- It proposes one segment with a fixed ID, description, and evidence timestamp.
- With zero duration it emits empty observations, boundaries, and segments. The geometry validator then rejects the plan’s nonpositive video duration.

The fixture validates its own output with geminiVideoAnalysisSchema. It never opens, reads, samples, uploads, or understands video. The schema name containing Gemini reflects a future response shape only.

## Validation and decision behavior

The API builds a plan and validateSegmentationPlan checks numeric geometry against the task duration and pinned identity/version. It produces issues rather than modifying segments. See [Validation Artifacts](artifacts/validation-artifacts.md).

For each proposed segment, the API creates a decision request from the existing description at the same index, suggested text, mock observations, and annotation rules. If there is no same-index original, it supplies an empty string. createMockDecisionProvider validates that request, then always returns:

- status REVIEW
- all mismatch flags false
- reasonCode MOCK_REQUIRES_HUMAN_REVIEW
- confidence 0
- explanation that no real visual evaluation was performed
- provider mode mock

Thus the decision does not validate whether visual claims are true and must not be treated as a recommendation from a vision or language model.

## Structured output shape

The output consists of analysis duration, observations, proposed boundaries, and proposed segments. Segment fields include ID, start, end, description, multiple-action flag, confidence, and evidence timestamps. The API response adds segmentation validation, per-segment decisions, and the mock rule profile. Zod schemas provide runtime parsing at request, mock provider, and extension response boundaries.

## Planned AI work

The specification names Gemini Flash for visual analysis and Jev for structured annotation decisions. Neither service client, endpoint, credential, prompt, upload path, cost tracking, or company data permission is present. A future provider integration is gated on provider identity/contracts, company authorization for video transfer, owner approval and budget, security review, and benchmark examples. Do not infer a live connection from type names such as GeminiVideoAnalysis or JevDecision.

## Flowchart

~~~mermaid
flowchart TD
  R[Validated task metadata and rule identity] --> A[Mock analyzer parses request]
  A --> V{Duration positive?}
  V -->|yes| O[Create synthetic observation, boundaries, one segment]
  V -->|no| E[Create empty analysis arrays]
  O --> S[Zod validates mock analysis shape]
  E --> S
  S --> P[API builds segmentation plan]
  P --> G[Deterministic geometry and rule-version validation]
  G --> D[For each segment, build decision request]
  D --> M[Mock decision provider validates input]
  M --> Q[Return REVIEW, zero confidence, mock explanation]
  G --> J[API assembles response]
  Q --> J
  J --> C[Extension Zod parses response]
  C --> H[Employee reviews proposal]
  X[Real video/model analysis] -. not implemented; authorization and provider decisions required .-> A
~~~

The diagram shows the actual fixture path. The dotted real-provider node is a deferred alternative, not a running module.
