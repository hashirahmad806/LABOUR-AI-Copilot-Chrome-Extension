import {
  activeRuleProfileResponseSchema,
  demoTaskResponseSchema,
  mockAnalysisResponseSchema,
  type DemoTask,
  type MockAnalysisResponse,
} from "@labour-ai/schemas";
import type { RuleProfile } from "@labour-ai/shared";

const API_BASE_URL = "http://localhost:8787";
type Fetcher = typeof fetch;

export class MockApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MockApiError";
  }
}

async function requestJson<T>(
  fetcher: Fetcher,
  url: string,
  init: RequestInit,
  schema: { safeParse(value: unknown): { success: true; data: T } | { success: false } },
): Promise<T> {
  let response: Response;
  try {
    response = await fetcher(url, init);
  } catch {
    throw new MockApiError("Mock API is unavailable at localhost:8787.");
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new MockApiError(`Mock API returned an empty or invalid response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
      ? body.error
      : `Mock API request failed (HTTP ${response.status}).`;
    throw new MockApiError(message);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new MockApiError("Mock API returned data that does not match the expected response format.");
  }

  return parsed.data;
}

export async function fetchDemoTask(fetcher: Fetcher = fetch): Promise<DemoTask> {
  const response = await requestJson(fetcher, `${API_BASE_URL}/api/demo/task`, {}, demoTaskResponseSchema);
  return response.task;
}

export async function fetchActiveRuleProfile(fetcher: Fetcher = fetch): Promise<RuleProfile> {
  const response = await requestJson(fetcher, `${API_BASE_URL}/api/rules/active`, {}, activeRuleProfileResponseSchema);
  return response.profile;
}

export function requestMockAnalysis(
  task: DemoTask,
  profile: RuleProfile,
  fetcher: Fetcher = fetch,
): Promise<MockAnalysisResponse> {
  return requestJson(fetcher, `${API_BASE_URL}/api/analysis`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...task,
      ruleProfileId: profile.id,
      ruleVersion: profile.version,
      ruleProfile: profile,
    }),
  }, mockAnalysisResponseSchema);
}
