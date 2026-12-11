export type Hand = "left" | "right" | "both" | "unknown";

export type ActionObservation = {
  timestamp: number;
  hand: Hand;
  action: string;
  object?: string | undefined;
  attributes?: string[] | undefined;
  confidence: number;
};

export type ProposedBoundary = {
  timestamp: number;
  event: "action_start" | "action_end" | "action_transition";
  confidence: number;
  reason: string;
};

export type ProposedSegment = {
  id: string;
  start: number;
  end: number;
  description: string;
  multipleActions: boolean;
  confidence: number;
  evidenceTimestamps: number[];
};

export type SegmentationRules = {
  strategy: "action_based";
  preserveContinuousActions: boolean;
  detectActionTransitions: boolean;
  detectHandChanges: boolean;
  preserveMultiActionSegments: boolean;
  minimumDurationSeconds?: number | undefined;
  maximumDurationSeconds?: number | undefined;
  boundaryToleranceSeconds: number;
  idlePolicy: "preserve" | "exclude" | "review";
};

export type AnnotationRules = {
  descriptionFormat: string;
  preserveCorrectDescriptions: boolean;
  detectHandMismatch: boolean;
  detectActionMismatch: boolean;
  detectObjectMismatch: boolean;
  detectMultipleActions: boolean;
  avoidUnsupportedDetails: boolean;
};

export type ReviewRules = {
  uncertainBoundary: "reanalyze" | "human_review";
  uncertainDescription: "reanalyze" | "human_review";
  requireApprovalForEveryTask: true;
};

export type RuleProfile = {
  id: string;
  name: string;
  version: number;
  active: boolean;
  /** Human-entered draft rules. Stored for review; mock providers do not interpret them. */
  customRules?: string[] | undefined;
  segmentation: SegmentationRules;
  annotation: AnnotationRules;
  review: ReviewRules;
};

export type SegmentationPlan = {
  videoDurationSeconds: number;
  ruleProfileId: string;
  ruleVersion: number;
  segments: ProposedSegment[];
};

export type GeminiVideoAnalysis = {
  videoDuration: number;
  observations: ActionObservation[];
  proposedBoundaries: ProposedBoundary[];
  proposedSegments: ProposedSegment[];
};

export type JevDecision = {
  status: "KEEP" | "CORRECT" | "REVIEW";
  handMismatch: boolean;
  actionMismatch: boolean;
  objectMismatch: boolean;
  multipleActions: boolean;
  reasonCode: string;
  confidence: number;
  explanation: string;
};

export type VideoAnalysisRequest = {
  taskId: string;
  videoId: string;
  durationSeconds: number;
  videoHash: string;
  ruleProfileId: string;
  ruleVersion: number;
  existingSegments: Array<{
    start: number;
    end: number;
    description: string;
  }>;
};

export type DecisionEvaluationRequest = {
  originalDescription: string;
  suggestedDescription: string;
  observations: ActionObservation[];
  rules: AnnotationRules;
};
