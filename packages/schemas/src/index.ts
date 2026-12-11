import { z } from "zod";

const confidence = z.number().min(0).max(1);
const nonNegativeSeconds = z.number().finite().min(0);

export const actionObservationSchema = z.object({
  timestamp: nonNegativeSeconds,
  hand: z.enum(["left", "right", "both", "unknown"]),
  action: z.string().min(1),
  object: z.string().optional(),
  attributes: z.array(z.string()).optional(),
  confidence,
});

export const proposedBoundarySchema = z.object({
  timestamp: nonNegativeSeconds,
  event: z.enum(["action_start", "action_end", "action_transition"]),
  confidence,
  reason: z.string().min(1),
});

export const proposedSegmentSchema = z.object({
  id: z.string().min(1),
  start: z.number().finite(),
  end: z.number().finite(),
  description: z.string(),
  multipleActions: z.boolean(),
  confidence,
  evidenceTimestamps: z.array(z.number().finite()),
});

export const geminiVideoAnalysisSchema = z.object({
  videoDuration: nonNegativeSeconds,
  observations: z.array(actionObservationSchema),
  proposedBoundaries: z.array(proposedBoundarySchema),
  proposedSegments: z.array(proposedSegmentSchema),
});

export const jevDecisionSchema = z.object({
  status: z.enum(["KEEP", "CORRECT", "REVIEW"]),
  handMismatch: z.boolean(),
  actionMismatch: z.boolean(),
  objectMismatch: z.boolean(),
  multipleActions: z.boolean(),
  reasonCode: z.string().min(1),
  confidence,
  explanation: z.string().min(1),
});

export const videoAnalysisRequestSchema = z.object({
  taskId: z.string().min(1),
  videoId: z.string().min(1),
  durationSeconds: nonNegativeSeconds,
  videoHash: z.string().min(1),
  ruleProfileId: z.string().min(1),
  ruleVersion: z.number().int().positive(),
  ruleProfile: z.unknown().optional(),
  existingSegments: z.array(z.object({
    start: z.number().finite(),
    end: z.number().finite(),
    description: z.string(),
  })),
});

export const decisionEvaluationRequestSchema = z.object({
  originalDescription: z.string(),
  suggestedDescription: z.string(),
  observations: z.array(actionObservationSchema),
  rules: z.object({
    descriptionFormat: z.string(),
    preserveCorrectDescriptions: z.boolean(),
    detectHandMismatch: z.boolean(),
    detectActionMismatch: z.boolean(),
    detectObjectMismatch: z.boolean(),
    detectMultipleActions: z.boolean(),
    avoidUnsupportedDetails: z.boolean(),
  }),
});

export const ruleProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.number().int().positive(),
  active: z.boolean(),
  customRules: z.array(z.string().trim().min(1)).optional(),
  segmentation: z.object({
    strategy: z.literal("action_based"),
    preserveContinuousActions: z.boolean(),
    detectActionTransitions: z.boolean(),
    detectHandChanges: z.boolean(),
    preserveMultiActionSegments: z.boolean(),
    minimumDurationSeconds: nonNegativeSeconds.optional(),
    maximumDurationSeconds: nonNegativeSeconds.optional(),
    boundaryToleranceSeconds: nonNegativeSeconds,
    idlePolicy: z.enum(["preserve", "exclude", "review"]),
  }).superRefine((rules, context) => {
    if (
      rules.minimumDurationSeconds !== undefined &&
      rules.maximumDurationSeconds !== undefined &&
      rules.minimumDurationSeconds > rules.maximumDurationSeconds
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["minimumDurationSeconds"],
        message: "Minimum duration cannot exceed maximum duration.",
      });
    }
  }),
  annotation: z.object({
    descriptionFormat: z.string(),
    preserveCorrectDescriptions: z.boolean(),
    detectHandMismatch: z.boolean(),
    detectActionMismatch: z.boolean(),
    detectObjectMismatch: z.boolean(),
    detectMultipleActions: z.boolean(),
    avoidUnsupportedDetails: z.boolean(),
  }),
  review: z.object({
    uncertainBoundary: z.enum(["reanalyze", "human_review"]),
    uncertainDescription: z.enum(["reanalyze", "human_review"]),
    requireApprovalForEveryTask: z.literal(true),
  }),
});

export const segmentationPlanSchema = z.object({
  videoDurationSeconds: nonNegativeSeconds,
  ruleProfileId: z.string().min(1),
  ruleVersion: z.number().int().positive(),
  segments: z.array(proposedSegmentSchema),
});

export const demoTaskSchema = z.object({
  taskId: z.string().min(1),
  videoId: z.string().min(1),
  durationSeconds: nonNegativeSeconds,
  videoHash: z.string().min(1),
  existingSegments: z.array(z.object({
    start: z.number().finite(),
    end: z.number().finite(),
    description: z.string(),
  })),
});

export const demoTaskResponseSchema = z.object({
  mode: z.literal("mock"),
  task: demoTaskSchema,
});

export const activeRuleProfileResponseSchema = z.object({
  mode: z.literal("mock"),
  profile: ruleProfileSchema,
});

export const segmentationValidationSchema = z.object({
  valid: z.boolean(),
  requiresReview: z.boolean(),
  issues: z.array(z.object({
    code: z.enum([
      "NEGATIVE_TIMESTAMP",
      "INVALID_VIDEO_DURATION",
      "OUTSIDE_VIDEO_DURATION",
      "INVALID_RANGE",
      "OVERLAPPING_SEGMENTS",
      "UNEXPECTED_GAP",
      "DURATION_LIMIT",
      "RULE_VERSION_MISMATCH",
    ]),
    segmentId: z.string().optional(),
    message: z.string(),
    timestamp: z.number().finite().optional(),
  })),
});

export const mockAnalysisResponseSchema = z.object({
  mode: z.literal("mock"),
  analysis: geminiVideoAnalysisSchema,
  validation: segmentationValidationSchema,
  decisions: z.array(z.object({
    segmentId: z.string().min(1),
    mode: z.literal("mock"),
    result: jevDecisionSchema,
  })),
  ruleProfile: ruleProfileSchema,
});

export type ActionObservationInput = z.infer<typeof actionObservationSchema>;
export type ProposedBoundaryInput = z.infer<typeof proposedBoundarySchema>;
export type ProposedSegmentInput = z.infer<typeof proposedSegmentSchema>;
export type GeminiVideoAnalysisInput = z.infer<typeof geminiVideoAnalysisSchema>;
export type JevDecisionInput = z.infer<typeof jevDecisionSchema>;
export type VideoAnalysisRequestInput = z.infer<typeof videoAnalysisRequestSchema>;
export type DecisionEvaluationRequestInput = z.infer<typeof decisionEvaluationRequestSchema>;
export type RuleProfileInput = z.infer<typeof ruleProfileSchema>;
export type SegmentationPlanInput = z.infer<typeof segmentationPlanSchema>;
export type DemoTask = z.infer<typeof demoTaskSchema>;
export type DemoTaskResponse = z.infer<typeof demoTaskResponseSchema>;
export type ActiveRuleProfileResponse = z.infer<typeof activeRuleProfileResponseSchema>;
export type SegmentationValidationInput = z.infer<typeof segmentationValidationSchema>;
export type MockAnalysisResponse = z.infer<typeof mockAnalysisResponseSchema>;
