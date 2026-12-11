import { useRef, useState } from "react";
import type { RuleProfile } from "@labour-ai/shared";
import {
  buildRuleDraftVersion,
  countSavedRuleVersions,
  createBlankRuleProfile,
  parseRuleFile,
  saveRuleDraft,
} from "../../src/rule-profile-drafts";

type Props = {
  profile: RuleProfile | null;
  onSave: (profile: RuleProfile) => void;
};

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Could not read that file.";
}

export function RulesManager({ profile, onSave }: Props) {
  const [draft, setDraft] = useState<RuleProfile | null>(profile);
  const [text, setText] = useState((profile?.customRules ?? []).join("\n"));
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const [savedVersions, setSavedVersions] = useState(() => countSavedRuleVersions(localStorage));
  const fileInput = useRef<HTMLInputElement>(null);

  function setSegmentation<K extends keyof RuleProfile["segmentation"]>(key: K, value: RuleProfile["segmentation"][K]) {
    setDraft((current) => current ? { ...current, segmentation: { ...current.segmentation, [key]: value } } : current);
  }

  function setAnnotation<K extends keyof RuleProfile["annotation"]>(key: K, value: RuleProfile["annotation"][K]) {
    setDraft((current) => current ? { ...current, annotation: { ...current.annotation, [key]: value } } : current);
  }

  function setReview<K extends keyof RuleProfile["review"]>(key: K, value: RuleProfile["review"][K]) {
    setDraft((current) => current ? { ...current, review: { ...current.review, [key]: value } } : current);
  }

  async function importFile(file?: File) {
    if (!file) return;
    setProblem("");
    setMessage("");
    try {
      const result = parseRuleFile(file.name, await file.text());
      if (result.kind === "profile") {
        setDraft(result.profile);
        setText((result.profile.customRules ?? []).join("\n"));
        setMessage(`Loaded ${file.name}. Save to create a new local version.`);
      } else {
        if (!draft) setDraft(createBlankRuleProfile());
        setText((current) => [current.trim(), ...result.rules].filter(Boolean).join("\n"));
        setMessage(`Added ${result.rules.length} text rule${result.rules.length === 1 ? "" : "s"} from ${file.name}.`);
      }
    } catch (cause) {
      setProblem(errorText(cause));
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function saveProfile() {
    if (!draft) return;
    try {
      const next = buildRuleDraftVersion(draft, profile, text.split(/\r?\n/));
      const nextHistory = saveRuleDraft(localStorage, next);
      setSavedVersions(nextHistory.length);
      onSave(next);
      setDraft(next);
      setText((next.customRules ?? []).join("\n"));
      setProblem("");
      setMessage(`Saved local draft v${next.version}. It is not active for task processing.`);
    } catch (cause) {
      setProblem(`Could not save in this browser: ${errorText(cause)}`);
    }
  }

  function exportProfile() {
    if (!draft) return;
    const value = { ...draft, customRules: text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${draft.id}-rules-v${draft.version}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Exported the current draft as JSON.");
  }

  if (!draft) return <section className="rules-empty">
    <p className="eyebrow">RULES WORKSPACE</p><h2>Start a rule profile</h2>
    <p>Create a blank local draft or import an existing JSON profile. Nothing here is activated as company policy.</p>
    <div className="rules-toolbar">
      <button className="primary-button" onClick={() => { setDraft(createBlankRuleProfile()); setText(""); setProblem(""); setMessage(""); }}>Create blank draft</button>
      <button className="quiet-button" onClick={() => fileInput.current?.click()}>Import profile</button>
      <input ref={fileInput} className="visually-hidden" type="file" accept=".json,.txt,.md,application/json,text/plain,text/markdown" onChange={(event) => void importFile(event.target.files?.[0])} />
    </div>
    {problem && <div className="rules-alert" role="alert">{problem}</div>}
    {message && <div className="rules-message" role="status">{message}</div>}
  </section>;

  const textRules = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return <section className="rules-page">
    <div className="rules-title-row">
      <div><p className="eyebrow">RULES WORKSPACE</p><h2>Rule profiles</h2><p className="rules-lede">Edit structured controls or bring in a profile file. Changes stay in this browser.</p></div>
      <span className="version-chip">LOCAL · v{draft.version}</span>
    </div>

    <div className="rules-toolbar">
      <button className="quiet-button" onClick={() => fileInput.current?.click()}>Import file</button>
      <button className="quiet-button" onClick={exportProfile}>Export JSON</button>
      <input ref={fileInput} className="visually-hidden" type="file" accept=".json,.txt,.md,application/json,text/plain,text/markdown" onChange={(event) => void importFile(event.target.files?.[0])} />
    </div>
    <p className="rules-help">JSON imports a complete profile. TXT and Markdown imports add one custom rule per line.</p>

    {problem && <div className="rules-alert" role="alert">{problem}</div>}
    {message && <div className="rules-message" role="status">{message}</div>}

    <label className="form-field">Profile name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>

    <div className="rule-group">
      <div className="rule-group-heading"><div><span className="eyebrow">01 / BOUNDARIES</span><h3>Segmentation</h3></div><span>Draft configuration</span></div>
      <label className="form-field">Idle time<select value={draft.segmentation.idlePolicy} onChange={(event) => setSegmentation("idlePolicy", event.target.value as RuleProfile["segmentation"]["idlePolicy"])}><option value="preserve">Preserve</option><option value="exclude">Exclude</option><option value="review">Send for review</option></select></label>
      <div className="number-grid">
        <label className="form-field">Minimum duration (s)<input type="number" min="0" step="0.1" value={draft.segmentation.minimumDurationSeconds ?? ""} onChange={(event) => setSegmentation("minimumDurationSeconds", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
        <label className="form-field">Maximum duration (s)<input type="number" min="0" step="0.1" value={draft.segmentation.maximumDurationSeconds ?? ""} onChange={(event) => setSegmentation("maximumDurationSeconds", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
      </div>
      <label className="form-field">Boundary tolerance (s)<input type="number" min="0" step="0.05" value={draft.segmentation.boundaryToleranceSeconds} onChange={(event) => setSegmentation("boundaryToleranceSeconds", Number(event.target.value))} /></label>
      <div className="toggle-list">
        <Toggle label="Preserve continuous actions" checked={draft.segmentation.preserveContinuousActions} onChange={(value) => setSegmentation("preserveContinuousActions", value)} />
        <Toggle label="Detect action transitions" checked={draft.segmentation.detectActionTransitions} onChange={(value) => setSegmentation("detectActionTransitions", value)} />
        <Toggle label="Detect hand changes" checked={draft.segmentation.detectHandChanges} onChange={(value) => setSegmentation("detectHandChanges", value)} />
        <Toggle label="Keep multiple actions in one segment" checked={draft.segmentation.preserveMultiActionSegments} onChange={(value) => setSegmentation("preserveMultiActionSegments", value)} />
      </div>
    </div>

    <div className="rule-group">
      <div className="rule-group-heading"><div><span className="eyebrow">02 / DESCRIPTIONS</span><h3>Annotation</h3></div><span>Draft configuration</span></div>
      <label className="form-field">Description format<textarea rows={2} value={draft.annotation.descriptionFormat} onChange={(event) => setAnnotation("descriptionFormat", event.target.value)} /></label>
      <div className="toggle-list">
        <Toggle label="Keep correct existing descriptions" checked={draft.annotation.preserveCorrectDescriptions} onChange={(value) => setAnnotation("preserveCorrectDescriptions", value)} />
        <Toggle label="Check hand mismatch" checked={draft.annotation.detectHandMismatch} onChange={(value) => setAnnotation("detectHandMismatch", value)} />
        <Toggle label="Check action mismatch" checked={draft.annotation.detectActionMismatch} onChange={(value) => setAnnotation("detectActionMismatch", value)} />
        <Toggle label="Check object mismatch" checked={draft.annotation.detectObjectMismatch} onChange={(value) => setAnnotation("detectObjectMismatch", value)} />
        <Toggle label="Check multiple actions" checked={draft.annotation.detectMultipleActions} onChange={(value) => setAnnotation("detectMultipleActions", value)} />
        <Toggle label="Avoid unsupported details" checked={draft.annotation.avoidUnsupportedDetails} onChange={(value) => setAnnotation("avoidUnsupportedDetails", value)} />
      </div>
    </div>

    <div className="rule-group">
      <div className="rule-group-heading"><div><span className="eyebrow">03 / UNCERTAINTY</span><h3>Review policy</h3></div><span>Human approval stays required</span></div>
      <div className="number-grid">
        <label className="form-field">Unclear boundary<select value={draft.review.uncertainBoundary} onChange={(event) => setReview("uncertainBoundary", event.target.value as RuleProfile["review"]["uncertainBoundary"])}><option value="human_review">Human review</option><option value="reanalyze">Reanalyze</option></select></label>
        <label className="form-field">Unclear description<select value={draft.review.uncertainDescription} onChange={(event) => setReview("uncertainDescription", event.target.value as RuleProfile["review"]["uncertainDescription"])}><option value="human_review">Human review</option><option value="reanalyze">Reanalyze</option></select></label>
      </div>
    </div>

    <div className="rule-group text-rules-group">
      <div className="rule-group-heading"><div><span className="eyebrow">04 / IMPORTED NOTES</span><h3>Plain-text rules</h3></div><span>{textRules.length} saved</span></div>
      <p className="rules-help">Write one rule per line. Notes are saved and exported, but are not interpreted as executable rules. Convert approved policies into the structured controls before activation.</p>
      <label className="form-field">Rule text<textarea rows={7} placeholder={'Example: Preserve continuous actions unless a clear action transition is visible.'} value={text} onChange={(event) => setText(event.target.value)} /></label>
    </div>

    <div className="save-bar"><span>Save a new local draft version. The profile remains inactive until an approved service supports activation.</span><button className="primary-button" onClick={saveProfile}>Save draft version</button></div>
    <div className="rule-origin-note">{savedVersions} version{savedVersions === 1 ? "" : "s"} stored in this browser. No backend persistence or company policy activation.</div>
  </section>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="toggle-row"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /></label>;
}
