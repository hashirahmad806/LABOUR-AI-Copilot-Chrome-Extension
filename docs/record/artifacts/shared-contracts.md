# Shared Contract Artifacts

## TypeScript domain contracts

packages/shared/src/index.ts defines TypeScript-only types including:

- Hand and ActionObservation.
- ProposedBoundary and ProposedSegment.
- SegmentationRules, AnnotationRules, ReviewRules, and RuleProfile.
- SegmentationPlan.
- GeminiVideoAnalysis and JevDecision.
- VideoAnalysisRequest and DecisionEvaluationRequest.

These contracts give packages a common compile-time vocabulary. TypeScript types are erased when code runs, so they do not validate untrusted JSON by themselves.

## Zod schemas

packages/schemas/src/index.ts defines runtime schemas for observations, proposed boundaries and segments, analysis input/output, decisions, rule profiles, plans, demo task responses, active-rule responses, segmentation validation, and mock analysis responses. Inferred types are exported where clients need matching TS types.

Important consumers:

| Contract | Defined at | Consumer | Produces / purpose |
|---|---|---|---|
| videoAnalysisRequestSchema | schemas/src/index.ts | Hono analysis route and mock provider | Parsed request or issue list |
| geminiVideoAnalysisSchema | schemas/src/index.ts | Mock analysis provider | Validated structured analysis object |
| decisionEvaluationRequestSchema | schemas/src/index.ts | Mock decision provider | Ensures decision input shape |
| jevDecisionSchema | schemas/src/index.ts | Mock decision provider | Validated decision result shape |
| ruleProfileSchema | schemas/src/index.ts | API/extension responses | Runtime-checked rule profile |
| demoTaskResponseSchema | schemas/src/index.ts | Extension API client | Validated mock task envelope |
| activeRuleProfileResponseSchema | schemas/src/index.ts | Extension API client | Validated mock profile envelope |
| mockAnalysisResponseSchema | schemas/src/index.ts | Extension API client | Validated analysis response envelope |
| segmentationValidationSchema | schemas/src/index.ts | Analysis response | Validation flags and issue vocabulary |

## Editor boundary contracts

packages/editor-contracts/src/index.ts defines VideoMetadata, EditorSegment, EditorState, SegmentInput, SegmentUpdate, VerificationResult, and LabourEditorAdapter. The interface specifies detect/read/create/update/set flag/save/read state/verify capabilities. It is not a concrete integration: the package exports editorIntegrationStatus as not-configured, and there is no current consumer that executes these operations.

The contract is a future boundary, not evidence that LABOUR state can currently be inspected or changed. See [Component Architecture](../03_COMPONENT_ARCHITECTURE.md).
