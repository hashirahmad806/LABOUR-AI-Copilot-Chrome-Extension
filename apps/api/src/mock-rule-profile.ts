import type { RuleProfile } from "@labour-ai/shared";

/** Development-only fixture. It is not a LABOUR/company policy profile. */
export const mockRuleProfile: RuleProfile = {
  id: "mock-development",
  name: "Development mock rules (not company policy)",
  version: 1,
  active: true,
  customRules: [],
  segmentation: {
    strategy: "action_based",
    preserveContinuousActions: true,
    detectActionTransitions: true,
    detectHandChanges: true,
    preserveMultiActionSegments: true,
    boundaryToleranceSeconds: 0.25,
    idlePolicy: "review",
  },
  annotation: {
    descriptionFormat: "Mock description",
    preserveCorrectDescriptions: true,
    detectHandMismatch: true,
    detectActionMismatch: true,
    detectObjectMismatch: true,
    detectMultipleActions: true,
    avoidUnsupportedDetails: true,
  },
  review: {
    uncertainBoundary: "human_review",
    uncertainDescription: "human_review",
    requireApprovalForEveryTask: true,
  },
};
