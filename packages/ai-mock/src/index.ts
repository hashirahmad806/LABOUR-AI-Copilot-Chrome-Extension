import type {
  DecisionEvaluationRequest,
  GeminiVideoAnalysis,
  JevDecision,
  VideoAnalysisRequest,
} from "@labour-ai/shared";
import {
  decisionEvaluationRequestSchema,
  geminiVideoAnalysisSchema,
  jevDecisionSchema,
  videoAnalysisRequestSchema,
} from "@labour-ai/schemas";

export type ProviderMode<T> = {
  mode: "mock";
  result: T;
};

export interface VideoAnalysisProvider {
  analyze(request: VideoAnalysisRequest): Promise<ProviderMode<GeminiVideoAnalysis>>;
}

export interface DecisionProvider {
  evaluate(request: DecisionEvaluationRequest): Promise<ProviderMode<JevDecision>>;
}

/** A deterministic fixture provider. It does not read, upload, or analyze video content. */
export function createMockVideoAnalysisProvider(): VideoAnalysisProvider {
  return {
    async analyze(request) {
      const input = videoAnalysisRequestSchema.parse(request);
      const duration = input.durationSeconds;
      const hasTimeline = duration > 0;
      const end = hasTimeline ? Math.min(duration, 1) : 0;
      const midpoint = end / 2;
      const result = geminiVideoAnalysisSchema.parse({
        videoDuration: duration,
        observations: hasTimeline
          ? [{
              timestamp: midpoint,
              hand: "unknown",
              action: "MOCK_ACTION",
              attributes: [],
              confidence: 0.5,
            }]
          : [],
        proposedBoundaries: hasTimeline
          ? [
              { timestamp: 0, event: "action_start", confidence: 0.5, reason: "Mock fixture boundary." },
              { timestamp: end, event: "action_end", confidence: 0.5, reason: "Mock fixture boundary." },
            ]
          : [],
        proposedSegments: hasTimeline
          ? [{
              id: "mock-segment-1",
              start: 0,
              end,
              description: "Mock action description",
              multipleActions: false,
              confidence: 0.5,
              evidenceTimestamps: [midpoint],
            }]
          : [],
      });

      return {
        mode: "mock",
        result,
      };
    },
  };
}

/** REVIEW is intentional: mock output must never imply that a real visual decision occurred. */
export function createMockDecisionProvider(): DecisionProvider {
  return {
    async evaluate(request) {
      decisionEvaluationRequestSchema.parse(request);
      const result = jevDecisionSchema.parse({
        status: "REVIEW",
        handMismatch: false,
        actionMismatch: false,
        objectMismatch: false,
        multipleActions: false,
        reasonCode: "MOCK_REQUIRES_HUMAN_REVIEW",
        confidence: 0,
        explanation: "Mock decision only; no real visual evaluation was performed.",
      });

      return {
        mode: "mock",
        result,
      };
    },
  };
}
