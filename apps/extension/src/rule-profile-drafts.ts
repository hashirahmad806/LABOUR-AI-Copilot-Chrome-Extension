import { ruleProfileSchema } from "@labour-ai/schemas";
import type { RuleProfile } from "@labour-ai/shared";

export const RULE_PROFILE_STORAGE_KEY = "labour-ai-rule-profile";
export const RULE_PROFILE_HISTORY_KEY = "labour-ai-rule-profile-versions";

export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createBlankRuleProfile(id = `local-${crypto.randomUUID()}`): RuleProfile {
  return {
    id,
    name: "Untitled rule draft",
    version: 1,
    active: false,
    customRules: [],
    segmentation: {
      strategy: "action_based",
      preserveContinuousActions: true,
      detectActionTransitions: true,
      detectHandChanges: false,
      preserveMultiActionSegments: true,
      boundaryToleranceSeconds: 0,
      idlePolicy: "review",
    },
    annotation: {
      descriptionFormat: "",
      preserveCorrectDescriptions: true,
      detectHandMismatch: false,
      detectActionMismatch: false,
      detectObjectMismatch: false,
      detectMultipleActions: false,
      avoidUnsupportedDetails: true,
    },
    review: {
      uncertainBoundary: "human_review",
      uncertainDescription: "human_review",
      requireApprovalForEveryTask: true,
    },
  };
}

export function deserializeRuleProfile(serialized: string): RuleProfile {
  let value: unknown;
  try {
    value = JSON.parse(serialized);
  } catch {
    throw new Error("The saved local rule draft is not valid JSON.");
  }
  const result = ruleProfileSchema.safeParse(value);
  if (!result.success) throw new Error("The saved local rule draft does not match the rule-profile schema.");
  return { ...result.data, active: false, customRules: result.data.customRules ?? [] };
}

export function parseRuleFile(fileName: string, contents: string): { kind: "profile"; profile: RuleProfile } | { kind: "notes"; rules: string[] } {
  if (fileName.toLowerCase().endsWith(".json")) {
    let value: unknown;
    try {
      value = JSON.parse(contents);
    } catch {
      throw new Error("This file is not valid JSON.");
    }
    const result = ruleProfileSchema.safeParse(value);
    if (!result.success) {
      throw new Error(`This JSON does not match a rule profile: ${result.error.issues[0]?.message ?? "invalid data"}`);
    }
    return {
      kind: "profile",
      profile: { ...result.data, active: false, customRules: result.data.customRules ?? [] },
    };
  }

  if (/\.(txt|md)$/i.test(fileName)) {
    const rules = contents
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:[-*+]|\d+[.)])\s*/, "").trim())
      .filter((line) => !/^#{1,6}\s/.test(line))
      .filter(Boolean);
    if (!rules.length) throw new Error("No rule text found. Add one rule per line and try again.");
    return { kind: "notes", rules };
  }

  throw new Error("Choose a .json rule profile or a .txt/.md file with one rule per line.");
}

export function buildRuleDraftVersion(
  draft: RuleProfile,
  current: RuleProfile | null,
  customRules: string[],
): RuleProfile {
  const next = {
    ...draft,
    name: draft.name.trim(),
    version: current?.id === draft.id ? Math.max(current.version, draft.version) + 1 : draft.version,
    active: false,
    customRules: customRules.map((rule) => rule.trim()).filter(Boolean),
  };
  const result = ruleProfileSchema.safeParse(next);
  if (!result.success) {
    throw new Error(result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(" "));
  }
  return result.data;
}

export function saveRuleDraft(storage: StringStorage, profile: RuleProfile): RuleProfile[] {
  const validated = ruleProfileSchema.safeParse({ ...profile, active: false });
  if (!validated.success) {
    throw new Error(validated.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(" "));
  }

  let stored: unknown = [];
  try {
    stored = JSON.parse(storage.getItem(RULE_PROFILE_HISTORY_KEY) ?? "[]");
  } catch {
    // Replace corrupt local history on the next successful save.
  }
  const history = Array.isArray(stored)
    ? stored.filter((item) => ruleProfileSchema.safeParse(item).success) as RuleProfile[]
    : [];
  const nextHistory = [
    ...history.filter((item) => !(item.id === validated.data.id && item.version === validated.data.version)),
    validated.data,
  ];

  storage.setItem(RULE_PROFILE_HISTORY_KEY, JSON.stringify(nextHistory));
  storage.setItem(RULE_PROFILE_STORAGE_KEY, JSON.stringify(validated.data));
  return nextHistory;
}

export function countSavedRuleVersions(storage: Pick<StringStorage, "getItem">): number {
  try {
    const value: unknown = JSON.parse(storage.getItem(RULE_PROFILE_HISTORY_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item) => ruleProfileSchema.safeParse(item).success).length : 0;
  } catch {
    return 0;
  }
}
