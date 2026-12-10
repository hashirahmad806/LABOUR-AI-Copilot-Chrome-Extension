import type { ProposedSegment } from "@labour-ai/shared";

export type VideoMetadata = {
  taskId: string;
  videoId: string;
  durationSeconds: number;
  videoHash: string;
};

export type EditorSegment = ProposedSegment;

export type EditorState = {
  detected: boolean;
  taskId?: string;
  videoId?: string;
  segments: EditorSegment[];
  dirty: boolean;
};

export type SegmentInput = Omit<EditorSegment, "id">;
export type SegmentUpdate = Partial<SegmentInput>;
export type VerificationResult = {
  matchesExpected: boolean;
  details: string[];
};

/**
 * The only supported seam for reading or changing LABOUR editor state.
 * Implementations must be based on authorized inspection of the real editor.
 */
export interface LabourEditorAdapter {
  detectEditor(): Promise<boolean>;
  getVideoMetadata(): Promise<VideoMetadata>;
  getCurrentSegments(): Promise<EditorSegment[]>;
  createSegment(input: SegmentInput): Promise<void>;
  updateSegment(segmentId: string, input: SegmentUpdate): Promise<void>;
  setMultipleActions(segmentId: string, enabled: boolean): Promise<void>;
  saveChanges(): Promise<void>;
  getEditorState(): Promise<EditorState>;
  verifyChanges(expected: SegmentInput[]): Promise<VerificationResult>;
}

/** Explicit placeholder used until a verified LABOUR implementation is supplied. */
export const editorIntegrationStatus = "not-configured" as const;
