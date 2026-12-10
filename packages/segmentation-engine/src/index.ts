import type { RuleProfile, SegmentationPlan } from "@labour-ai/shared";

export type SegmentationIssueCode =
  | "NEGATIVE_TIMESTAMP"
  | "INVALID_VIDEO_DURATION"
  | "OUTSIDE_VIDEO_DURATION"
  | "INVALID_RANGE"
  | "OVERLAPPING_SEGMENTS"
  | "UNEXPECTED_GAP"
  | "DURATION_LIMIT"
  | "RULE_VERSION_MISMATCH";

export type SegmentationIssue = {
  code: SegmentationIssueCode;
  segmentId?: string;
  message: string;
  timestamp?: number;
};

export type SegmentationValidation = {
  valid: boolean;
  requiresReview: boolean;
  issues: SegmentationIssue[];
};

/**
 * Checks segment geometry and configured duration limits without changing proposals.
 * Gaps and overlaps are surfaced for policy-aware review; this module does not infer
 * whether either is acceptable because the specification leaves those rule semantics open.
 */
export function validateSegmentationPlan(
  plan: SegmentationPlan,
  profile: RuleProfile,
): SegmentationValidation {
  const issues: SegmentationIssue[] = [];
  const rules = profile.segmentation;
  const tolerance = rules.boundaryToleranceSeconds;
  const validVideoDuration = Number.isFinite(plan.videoDurationSeconds) && plan.videoDurationSeconds > 0;
  const ordered = [...plan.segments].sort((left, right) => {
    const leftStart = Number.isFinite(left.start) ? left.start : Number.POSITIVE_INFINITY;
    const rightStart = Number.isFinite(right.start) ? right.start : Number.POSITIVE_INFINITY;
    return leftStart - rightStart;
  });

  if (!validVideoDuration) {
    issues.push({
      code: "INVALID_VIDEO_DURATION",
      message: "Video duration must be a finite number greater than zero.",
    });
  }

  if (plan.ruleProfileId !== profile.id || plan.ruleVersion !== profile.version) {
    issues.push({
      code: "RULE_VERSION_MISMATCH",
      message: "The plan's pinned rule profile does not match the profile supplied for validation.",
    });
  }

  for (const segment of ordered) {
    if (!Number.isFinite(segment.start) || !Number.isFinite(segment.end)) {
      issues.push({
        code: "INVALID_RANGE",
        segmentId: segment.id,
        message: "Segment timestamps must be finite numbers.",
      });
      continue;
    }

    if (segment.start < 0 || segment.end < 0) {
      issues.push({
        code: "NEGATIVE_TIMESTAMP",
        segmentId: segment.id,
        message: "Segment timestamps cannot be negative.",
        timestamp: Math.min(segment.start, segment.end),
      });
      continue;
    }

    if (validVideoDuration && (segment.start >= plan.videoDurationSeconds || segment.end > plan.videoDurationSeconds)) {
      issues.push({
        code: "OUTSIDE_VIDEO_DURATION",
        segmentId: segment.id,
        message: "Segment timestamps must fall within the video duration.",
        timestamp: segment.start >= plan.videoDurationSeconds ? segment.start : segment.end,
      });
      continue;
    }

    if (segment.end <= segment.start) {
      issues.push({
        code: "INVALID_RANGE",
        segmentId: segment.id,
        message: "Segment end must be later than its start.",
        timestamp: segment.start,
      });
      continue;
    }

    const duration = segment.end - segment.start;
    if (
      (rules.minimumDurationSeconds !== undefined && duration < rules.minimumDurationSeconds) ||
      (rules.maximumDurationSeconds !== undefined && duration > rules.maximumDurationSeconds)
    ) {
      issues.push({
        code: "DURATION_LIMIT",
        segmentId: segment.id,
        message: "Segment duration is outside the configured range; review action continuity before changing boundaries.",
        timestamp: segment.start,
      });
    }
  }

  for (let index = 1; index < ordered.length; index += 1) {
    const previous = ordered[index - 1];
    const current = ordered[index];
    if (!previous || !current) continue;

    const difference = current.start - previous.end;
    if (difference < -tolerance) {
      issues.push({
        code: "OVERLAPPING_SEGMENTS",
        segmentId: current.id,
        message: "Segments overlap beyond the configured boundary tolerance.",
        timestamp: current.start,
      });
    } else if (difference > tolerance) {
      issues.push({
        code: "UNEXPECTED_GAP",
        segmentId: current.id,
        message: `A ${difference.toFixed(3)} second gap requires interpretation under the active idle and segmentation rules.`,
        timestamp: previous.end,
      });
    }
  }

  return {
    valid: issues.length === 0,
    requiresReview: issues.length > 0,
    issues,
  };
}
