import assert from "node:assert/strict";
import test from "node:test";
import type { DemoTaskResponse, MockAnalysisResponse } from "@labour-ai/schemas";
import { createMockDecisionProvider, createMockVideoAnalysisProvider } from "@labour-ai/ai-mock";
import { canApproveDemo, type SegmentReview } from "../../../apps/extension/src/review-state.ts";
import { fetchActiveRuleProfile, fetchDemoTask, MockApiError, requestMockAnalysis } from "../../../apps/extension/src/api.ts";
import { validateSegmentationPlan } from "@labour-ai/segmentation-engine";
import type { ProposedSegment, SegmentationPlan } from "@labour-ai/shared";
import { app } from "./index.ts";
import { mockRuleProfile } from "./mock-rule-profile.ts";

const taskResponse: DemoTaskResponse = {
  mode: "mock",
  task: {
    taskId: "synthetic-task",
    videoId: "synthetic-video",
    durationSeconds: 42,
    videoHash: "synthetic-hash",
    existingSegments: [{ start: 0, end: 1, description: "Original mock description" }],
  },
};

const validResponse: MockAnalysisResponse = {
  mode: "mock",
  analysis: {
    videoDuration: 42,
    observations: [],
    proposedBoundaries: [],
    proposedSegments: [],
  },
  validation: { valid: true, requiresReview: false, issues: [] },
  decisions: [],
  ruleProfile: mockRuleProfile,
};

const sampleSegment = (id: string, start: number, end: number): ProposedSegment => ({
  id,
  start,
  end,
  description: `Mock ${id}`,
  multipleActions: false,
  confidence: 0.5,
  evidenceTimestamps: [],
});

const planFor = (segments: ProposedSegment[], overrides: Partial<SegmentationPlan> = {}): SegmentationPlan => ({
  videoDurationSeconds: 10,
  ruleProfileId: mockRuleProfile.id,
  ruleVersion: mockRuleProfile.version,
  segments,
  ...overrides,
});

test("GET health reports the mock service", async () => {
  const response = await app.request("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok", mode: "mock" });
});

test("GET demo task returns synthetic data with an existing description", async () => {
  const response = await app.request("/api/demo/task");
  assert.equal(response.status, 200);
  const body = await response.json() as DemoTaskResponse;
  assert.equal(body.mode, "mock");
  assert.match(body.task.taskId, /^mock-/);
  assert.match(body.task.existingSegments[0]?.description ?? "", /^MOCK_/);
});

test("GET active rules returns the labeled development profile", async () => {
  const response = await app.request("/api/rules/active");
  assert.equal(response.status, 200);
  const body = await response.json() as { mode: string; profile: typeof mockRuleProfile };
  assert.equal(body.mode, "mock");
  assert.match(body.profile.name, /not company policy/i);
});

test("POST analysis uses mock providers and returns a valid plan", async () => {
  const response = await app.request("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...taskResponse.task,
      ruleProfileId: mockRuleProfile.id,
      ruleVersion: mockRuleProfile.version,
    }),
  });
  assert.equal(response.status, 200);
  const body = await response.json() as MockAnalysisResponse;
  assert.equal(body.mode, "mock");
  assert.equal(body.validation.valid, true);
  assert.ok(body.analysis.proposedSegments.every((segment) => segment.description.startsWith("Mock")));
  assert.ok(body.decisions.every((decision) => decision.mode === "mock" && decision.result.status === "REVIEW"));
});

test("POST analysis uses the supplied validated rule profile snapshot", async () => {
  const profile = {
    ...mockRuleProfile,
    id: "local-profile-17",
    name: "Imported local draft",
    version: 17,
    active: false,
    customRules: ["Preserve continuous actions."],
  };
  const response = await app.request("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...taskResponse.task,
      ruleProfileId: profile.id,
      ruleVersion: profile.version,
      ruleProfile: profile,
    }),
  });
  assert.equal(response.status, 200);
  const body = await response.json() as MockAnalysisResponse;
  assert.equal(body.ruleProfile.id, profile.id);
  assert.equal(body.ruleProfile.version, profile.version);
  assert.deepEqual(body.ruleProfile.customRules, profile.customRules);
});

test("POST analysis rejects a mismatched or invalid supplied rule profile", async () => {
  const mismatch = await app.request("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...taskResponse.task,
      ruleProfileId: "different-id",
      ruleVersion: mockRuleProfile.version,
      ruleProfile: mockRuleProfile,
    }),
  });
  assert.equal(mismatch.status, 400);
  assert.equal((await mismatch.json() as { error: string }).error, "RULE_PROFILE_VERSION_MISMATCH");

  const invalid = await app.request("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...taskResponse.task,
      ruleProfileId: mockRuleProfile.id,
      ruleVersion: mockRuleProfile.version,
      ruleProfile: {},
    }),
  });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json() as { error: string }).error, "INVALID_RULE_PROFILE");
});

test("local browser origins receive CORS access and unrelated origins do not", async () => {
  const local = await app.request("/api/health", { headers: { Origin: "http://localhost:55983" } });
  assert.equal(local.headers.get("Access-Control-Allow-Origin"), "http://localhost:55983");

  const unrelated = await app.request("/api/health", { headers: { Origin: "https://example.com" } });
  assert.equal(unrelated.headers.get("Access-Control-Allow-Origin"), null);
});

test("POST analysis rejects invalid and malformed request bodies", async () => {
  const invalid = await app.request("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskId: "missing-required-fields" }),
  });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json() as { error: string }).error, "INVALID_ANALYSIS_REQUEST");

  const malformed = await app.request("/api/analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{bad json",
  });
  assert.equal(malformed.status, 400);
});

test("there is no LABOUR submission route", async () => {
  const response = await app.request("/api/submit", { method: "POST" });
  assert.equal(response.status, 404);
});

test("mock providers are deterministic, explicitly marked, and decision-safe", async () => {
  const request = {
    ...taskResponse.task,
    ruleProfileId: mockRuleProfile.id,
    ruleVersion: mockRuleProfile.version,
  };
  const analyzer = createMockVideoAnalysisProvider();
  const first = await analyzer.analyze(request);
  const second = await analyzer.analyze(request);
  assert.deepEqual(first, second);
  assert.equal(first.mode, "mock");
  assert.equal(first.result.observations[0]?.action, "MOCK_ACTION");

  const decision = await createMockDecisionProvider().evaluate({
    originalDescription: "original mock text",
    suggestedDescription: "suggested mock text",
    observations: first.result.observations,
    rules: mockRuleProfile.annotation,
  });
  assert.equal(decision.mode, "mock");
  assert.equal(decision.result.status, "REVIEW");
  assert.match(decision.result.explanation, /mock decision only/i);
});

test("segmentation validator rejects negative and non-finite timestamps", () => {
  const negative = validateSegmentationPlan(planFor([sampleSegment("negative", -0.1, 1)]), mockRuleProfile);
  assert.ok(negative.issues.some((issue) => issue.code === "NEGATIVE_TIMESTAMP"));

  const nonFinite = validateSegmentationPlan(planFor([sampleSegment("nan", Number.NaN, 1)]), mockRuleProfile);
  assert.ok(nonFinite.issues.some((issue) => issue.code === "INVALID_RANGE"));
  assert.equal(nonFinite.valid, false);
});

test("segmentation validator rejects timestamps outside the video", () => {
  const validation = validateSegmentationPlan(
    planFor([sampleSegment("outside", 9, 10.1)]),
    mockRuleProfile,
  );
  assert.ok(validation.issues.some((issue) => issue.code === "OUTSIDE_VIDEO_DURATION"));
  assert.equal(validation.valid, false);
});

test("segmentation validator rejects invalid ranges and invalid video duration", () => {
  const reversed = validateSegmentationPlan(planFor([sampleSegment("reversed", 2, 1)]), mockRuleProfile);
  assert.ok(reversed.issues.some((issue) => issue.code === "INVALID_RANGE"));

  const zeroVideo = validateSegmentationPlan(planFor([], { videoDurationSeconds: 0 }), mockRuleProfile);
  assert.ok(zeroVideo.issues.some((issue) => issue.code === "INVALID_VIDEO_DURATION"));
  assert.equal(zeroVideo.valid, false);
});

test("segmentation validator reports configured duration violations", () => {
  const profile = {
    ...mockRuleProfile,
    segmentation: { ...mockRuleProfile.segmentation, minimumDurationSeconds: 2, maximumDurationSeconds: 3 },
  };
  const tooShort = validateSegmentationPlan(planFor([sampleSegment("short", 1, 2)], { videoDurationSeconds: 10 }), profile);
  assert.ok(tooShort.issues.some((issue) => issue.code === "DURATION_LIMIT"));

  const tooLong = validateSegmentationPlan(planFor([sampleSegment("long", 1, 5)], { videoDurationSeconds: 10 }), profile);
  assert.ok(tooLong.issues.some((issue) => issue.code === "DURATION_LIMIT"));
});

test("segmentation validator surfaces gaps and overlaps beyond configured tolerance", () => {
  const gap = validateSegmentationPlan(
    planFor([sampleSegment("a", 0, 1), sampleSegment("b", 2, 3)]),
    mockRuleProfile,
  );
  assert.ok(gap.issues.some((issue) => issue.code === "UNEXPECTED_GAP"));

  const overlap = validateSegmentationPlan(
    planFor([sampleSegment("a", 0, 2), sampleSegment("b", 1, 3)]),
    mockRuleProfile,
  );
  assert.ok(overlap.issues.some((issue) => issue.code === "OVERLAPPING_SEGMENTS"));
});

test("segmentation validator requires the pinned rule profile version", () => {
  const validation = validateSegmentationPlan(
    planFor([sampleSegment("one", 0, 1)], { ruleVersion: mockRuleProfile.version + 1 }),
    mockRuleProfile,
  );
  assert.ok(validation.issues.some((issue) => issue.code === "RULE_VERSION_MISMATCH"));
  assert.equal(validation.valid, false);
});

test("frontend API client requests the task, active rules, and analysis contracts", async () => {
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  const fetcher: typeof fetch = async (input, init) => {
    const url = String(input);
    requests.push(init === undefined ? { url } : { url, init });
    if (url.endsWith("/api/demo/task")) return Response.json(taskResponse);
    if (url.endsWith("/api/rules/active")) {
      return Response.json({ mode: "mock", profile: mockRuleProfile });
    }
    return Response.json(validResponse);
  };

  const task = await fetchDemoTask(fetcher);
  const profile = await fetchActiveRuleProfile(fetcher);
  const analysis = await requestMockAnalysis(task, profile, fetcher);

  assert.deepEqual(requests.map(({ url }) => url), [
    "http://localhost:8787/api/demo/task",
    "http://localhost:8787/api/rules/active",
    "http://localhost:8787/api/analysis",
  ]);
  assert.equal(requests[2]?.init?.method, "POST");
  assert.deepEqual(JSON.parse(String(requests[2]?.init?.body)), {
    ...task,
    ruleProfileId: profile.id,
    ruleVersion: profile.version,
    ruleProfile: profile,
  });
  assert.equal(analysis.mode, "mock");
});

test("frontend API client surfaces HTTP, empty, malformed, and invalid success responses", async () => {
  await assert.rejects(
    fetchDemoTask(async () => Response.json({ error: "API_FAILURE" }, { status: 500 })),
    (error: unknown) => error instanceof MockApiError && error.message === "API_FAILURE",
  );
  await assert.rejects(
    fetchDemoTask(async () => new Response("")),
    /empty or invalid response/,
  );
  await assert.rejects(
    fetchDemoTask(async () => Response.json({})),
    /does not match the expected response format/,
  );
  await assert.rejects(
    fetchDemoTask(async () => { throw new TypeError("offline"); }),
    /Mock API is unavailable/,
  );
});

test("demo approval stays blocked until every review is resolved and validation is clean", () => {
  const clean: import("@labour-ai/schemas").SegmentationValidationInput = {
    valid: true,
    requiresReview: false,
    issues: [],
  };
  const segmentIds = ["a", "b"];
  const unresolved: Record<string, SegmentReview> = {
    a: { reviewed: true, resolution: "KEEP" },
    b: { reviewed: true, resolution: "REVIEW" },
  };
  assert.equal(canApproveDemo(segmentIds, unresolved, clean), false);

  const resolved: Record<string, SegmentReview> = {
    a: { reviewed: true, resolution: "KEEP" },
    b: { reviewed: true, resolution: "CORRECT" },
  };
  assert.equal(canApproveDemo(segmentIds, resolved, clean), true);
  assert.equal(canApproveDemo(segmentIds, resolved, { valid: false, requiresReview: true, issues: [] }), false);
  assert.equal(canApproveDemo([], {}, clean), false);
});
