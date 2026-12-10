import type { SegmentationValidationInput } from "@labour-ai/schemas";

export type SegmentReview = {
  reviewed: boolean;
  resolution: "REVIEW" | "KEEP" | "CORRECT";
};

export function canApproveDemo(
  segmentIds: string[],
  reviews: Record<string, SegmentReview>,
  validation: SegmentationValidationInput,
): boolean {
  return validation.valid && !validation.requiresReview && segmentIds.length > 0 && segmentIds.every((id) => {
    const review = reviews[id];
    return review?.reviewed === true && review.resolution !== "REVIEW";
  });
}
