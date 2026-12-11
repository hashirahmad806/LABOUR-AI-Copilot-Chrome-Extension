import { serve } from "@hono/node-server";
import { createMockDecisionProvider, createMockVideoAnalysisProvider } from "@labour-ai/ai-mock";
import { ruleProfileSchema, videoAnalysisRequestSchema } from "@labour-ai/schemas";
import { validateSegmentationPlan } from "@labour-ai/segmentation-engine";
import type { DecisionEvaluationRequest } from "@labour-ai/shared";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { mockRuleProfile } from "./mock-rule-profile.ts";

export const app = new Hono();
app.use("*", cors({
  origin: (origin) => {
    try {
      const parsed = new URL(origin);
      return parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname) ? origin : "";
    } catch {
      return "";
    }
  },
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type"],
}));
const videoAnalysis = createMockVideoAnalysisProvider();
const decisionProvider = createMockDecisionProvider();

app.get("/api/health", (context) => context.json({ status: "ok", mode: "mock" }));

app.get("/api/demo/task", (context) => context.json({
  mode: "mock",
  task: {
    taskId: "mock-task-001",
    videoId: "mock-video-001",
    durationSeconds: 42,
    videoHash: "mock-only-content-hash",
    existingSegments: [
      { start: 0, end: 1, description: "MOCK_EXISTING_DESCRIPTION" },
    ],
  },
}));

app.get("/api/rules/active", (context) => context.json({
  mode: "mock",
  profile: mockRuleProfile,
}));

app.post("/api/analysis", async (context) => {
  const body: unknown = await context.req.json().catch(() => undefined);
  const parsed = videoAnalysisRequestSchema.safeParse(body);
  if (!parsed.success) {
    return context.json({
      error: "INVALID_ANALYSIS_REQUEST",
      issues: parsed.error.issues.map(({ path, message }) => ({ path, message })),
    }, 400);
  }

  const request = parsed.data;
  const suppliedProfile = request.ruleProfile === undefined
    ? undefined
    : ruleProfileSchema.safeParse(request.ruleProfile);
  if (suppliedProfile && !suppliedProfile.success) {
    return context.json({ error: "INVALID_RULE_PROFILE" }, 400);
  }
  const profile = suppliedProfile?.success ? suppliedProfile.data : mockRuleProfile;
  if (profile.id !== request.ruleProfileId || profile.version !== request.ruleVersion) {
    return context.json({ error: "RULE_PROFILE_VERSION_MISMATCH" }, 400);
  }
  const analysis = await videoAnalysis.analyze(request);
  const plan = {
    videoDurationSeconds: request.durationSeconds,
    ruleProfileId: request.ruleProfileId,
    ruleVersion: request.ruleVersion,
    segments: analysis.result.proposedSegments,
  };
  const validation = validateSegmentationPlan(plan, profile);

  const decisions = await Promise.all(analysis.result.proposedSegments.map(async (segment, index) => {
    const original = request.existingSegments[index];
    const decisionRequest: DecisionEvaluationRequest = {
      originalDescription: original?.description ?? "",
      suggestedDescription: segment.description,
      observations: analysis.result.observations,
      rules: profile.annotation,
    };
    return {
      segmentId: segment.id,
      ...(await decisionProvider.evaluate(decisionRequest)),
    };
  }));

  return context.json({
    mode: "mock",
    analysis: analysis.result,
    validation,
    decisions,
    ruleProfile: profile,
  });
});

app.notFound((context) => context.json({ error: "NOT_FOUND" }, 404));

const port = Number(process.env.PORT ?? 8787);
const launchedAsMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (launchedAsMain) {
  serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, (info) => {
    console.log(`LABOUR AI mock API listening on http://localhost:${info.port}`);
  });
}
