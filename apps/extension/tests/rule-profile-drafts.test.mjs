import assert from "node:assert/strict";
import test from "node:test";
import {
  buildRuleDraftVersion,
  countSavedRuleVersions,
  createBlankRuleProfile,
  deserializeRuleProfile,
  parseRuleFile,
  RULE_PROFILE_HISTORY_KEY,
  RULE_PROFILE_STORAGE_KEY,
  saveRuleDraft,
} from "../src/rule-profile-drafts.ts";

function profile(id = "profile-a", version = 1) {
  return {
    ...createBlankRuleProfile(id),
    name: "Example profile",
    version,
  };
}

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    values,
  };
}

test("blank profile is valid, inactive, and requires human review", () => {
  const result = createBlankRuleProfile("local-test");
  assert.equal(result.id, "local-test");
  assert.equal(result.active, false);
  assert.equal(result.segmentation.idlePolicy, "review");
  assert.equal(result.review.uncertainBoundary, "human_review");
  assert.equal(result.review.uncertainDescription, "human_review");
  assert.equal(result.review.requireApprovalForEveryTask, true);
});

test("JSON import validates a profile and forces it to remain an inactive draft", () => {
  const source = profile();
  source.active = true;
  source.customRules = ["Keep continuous actions together."];

  const imported = parseRuleFile("RULES.JSON", JSON.stringify(source));
  assert.equal(imported.kind, "profile");
  assert.equal(imported.profile.active, false);
  assert.deepEqual(imported.profile.customRules, ["Keep continuous actions together."]);
});

test("JSON import rejects malformed JSON and schema-invalid profiles", () => {
  assert.throws(() => parseRuleFile("rules.json", "{"), /not valid JSON/);
  const invalid = profile();
  invalid.segmentation.minimumDurationSeconds = 12;
  invalid.segmentation.maximumDurationSeconds = 2;
  assert.throws(() => parseRuleFile("rules.json", JSON.stringify(invalid)), /Minimum duration cannot exceed maximum duration/);
});

test("TXT and Markdown import strip list markers and reject empty or unsupported files", () => {
  const imported = parseRuleFile("rules.MD", "# Rules\n\n- Preserve continuous actions\n2. Review unclear boundaries\n  * Keep supported details");
  assert.equal(imported.kind, "notes");
  assert.deepEqual(imported.rules, ["Preserve continuous actions", "Review unclear boundaries", "Keep supported details"]);
  assert.throws(() => parseRuleFile("rules.txt", " \n\n"), /No rule text found/);
  assert.throws(() => parseRuleFile("rules.pdf", "content"), /Choose a .json rule profile/);
});

test("saving a profile increments only its own version and normalizes notes", () => {
  const current = profile("profile-a", 3);
  const draft = { ...current, version: 2, name: "  Updated profile  ", active: true };
  const saved = buildRuleDraftVersion(draft, current, [" First note ", "", "Second note"]);
  assert.equal(saved.version, 4);
  assert.equal(saved.name, "Updated profile");
  assert.equal(saved.active, false);
  assert.deepEqual(saved.customRules, ["First note", "Second note"]);

  const importedProfile = buildRuleDraftVersion(profile("imported", 8), current, []);
  assert.equal(importedProfile.version, 8);
});

test("local persistence preserves immutable versions and stores inactive current profile", () => {
  const storage = memoryStorage();
  const first = profile("profile-a", 1);
  const second = profile("profile-a", 2);

  assert.equal(saveRuleDraft(storage, first).length, 1);
  assert.equal(saveRuleDraft(storage, second).length, 2);
  assert.equal(saveRuleDraft(storage, second).length, 2);

  const history = JSON.parse(storage.getItem(RULE_PROFILE_HISTORY_KEY));
  const active = JSON.parse(storage.getItem(RULE_PROFILE_STORAGE_KEY));
  assert.deepEqual(history.map((item) => item.version), [1, 2]);
  assert.equal(active.version, 2);
  assert.equal(active.active, false);
  assert.equal(countSavedRuleVersions(storage), 2);
});

test("corrupt local profile and version history fail closed", () => {
  assert.throws(() => deserializeRuleProfile("not json"), /not valid JSON/);
  assert.throws(() => deserializeRuleProfile("{}"), /does not match the rule-profile schema/);

  const storage = memoryStorage();
  storage.setItem(RULE_PROFILE_HISTORY_KEY, "not json");
  assert.equal(countSavedRuleVersions(storage), 0);
});

test("profile storage failures are surfaced to the caller", () => {
  const storage = {
    getItem: () => null,
    setItem: () => { throw new Error("storage quota exceeded"); },
  };
  assert.throws(() => saveRuleDraft(storage, profile()), /storage quota exceeded/);
});
