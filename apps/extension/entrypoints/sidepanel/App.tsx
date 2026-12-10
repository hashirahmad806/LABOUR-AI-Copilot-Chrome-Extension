import { useEffect, useState } from "react";
import type { DemoTask, MockAnalysisResponse } from "@labour-ai/schemas";
import type { RuleProfile } from "@labour-ai/shared";
import { fetchActiveRuleProfile, fetchDemoTask, requestMockAnalysis } from "../../src/api";
import { canApproveDemo, type SegmentReview } from "../../src/review-state";

export function App() {
  const [task, setTask] = useState<DemoTask | null>(null);
  const [ruleProfile, setRuleProfile] = useState<RuleProfile | null>(null);
  const [analysis, setAnalysis] = useState<MockAnalysisResponse | null>(null);
  const [reviews, setReviews] = useState<Record<string, SegmentReview>>({});
  const [approved, setApproved] = useState(false);
  const [loadingTask, setLoadingTask] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    Promise.all([fetchDemoTask(), fetchActiveRuleProfile()])
      .then(([demoTask, activeRules]) => {
        if (!current) return;
        setTask(demoTask);
        setRuleProfile(activeRules);
      })
      .catch((cause: unknown) => {
        if (current) setError(cause instanceof Error ? cause.message : "Could not load demo task.");
      })
      .finally(() => {
        if (current) setLoadingTask(false);
      });
    return () => { current = false; };
  }, []);

  const allReviewed = analysis !== null && canApproveDemo(
    analysis.analysis.proposedSegments.map((segment) => segment.id),
    reviews,
    analysis.validation,
  );

  async function runMockAnalysis() {
    if (!task || !ruleProfile) return;
    setBusy(true);
    setError("");
    setAnalysis(null);
    setReviews({});
    setApproved(false);
    try {
      const result = await requestMockAnalysis(task, ruleProfile);
      setAnalysis(result);
      const initialReviews: Record<string, SegmentReview> = {};
      for (const segment of result.analysis.proposedSegments) {
        initialReviews[segment.id] = { reviewed: false, resolution: "REVIEW" };
      }
      setReviews(initialReviews);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Mock analysis failed.");
    } finally {
      setBusy(false);
    }
  }

  function updateReview(id: string, patch: Partial<SegmentReview>) {
    setReviews((previous) => {
      const current = previous[id] ?? { reviewed: false, resolution: "REVIEW" as const };
      return {
        ...previous,
        [id]: {
          reviewed: patch.reviewed ?? current.reviewed,
          resolution: patch.resolution ?? current.resolution,
        },
      };
    });
    setApproved(false);
  }

  return (
    <main className="shell min-h-screen antialiased">
      <header className="topbar">
        <div className="brand-mark">L</div>
        <div>
          <p className="eyebrow">LABOUR AI</p>
          <h1>Copilot</h1>
        </div>
        <span className="mode-pill"><i /> MOCK</span>
      </header>

      <section className="notice" role="status">
        <strong>Development preview</strong>
        <span>Uses synthetic task data and mock AI. It is not connected to LABOUR and cannot edit or submit work.</span>
      </section>

      {error && <div className="error" role="alert">{error}<span>Verify the mock API is running and returning valid mock data.</span></div>}
      {loadingTask && <p className="loading-state" role="status">Loading demo task and active mock rules…</p>}

      {task && <>
        <section className="task-card">
          <div className="section-heading">
            <div><p className="eyebrow">CURRENT TASK</p><h2>Demo annotation</h2></div>
            <span className="status-chip">{approved ? "Approved for demo" : analysis ? "Review needed" : "Ready"}</span>
          </div>
          <div className="task-meta">
            <div><span>Task</span><b>{task.taskId}</b></div>
            <div><span>Video length</span><b>{task.durationSeconds}s</b></div>
            <div><span>Rule profile</span><b>{ruleProfile ? `${ruleProfile.name} · v${ruleProfile.version}` : "Mock development rules"}</b></div>
          </div>
          <button className="primary-button" onClick={runMockAnalysis} disabled={busy}>
            {busy ? <><span className="spinner" /> Analyzing mock…</> : analysis ? "Run mock analysis again" : "Analyze demo video"}
          </button>
        </section>

        {analysis && <>
          <section className="result-heading">
            <div><p className="eyebrow">PROPOSAL</p><h2>Review each segment</h2></div>
            <span className="count-pill">{analysis.analysis.proposedSegments.length} {analysis.analysis.proposedSegments.length === 1 ? "segment" : "segments"}</span>
          </section>
          {analysis.analysis.proposedSegments.length === 0 && (
            <p className="empty-state">The mock provider returned no segments. Review and approval stay unavailable.</p>
          )}
          {analysis.analysis.proposedSegments.map((segment, index) => {
            const decision = analysis.decisions.find((item) => item.segmentId === segment.id)?.result;
            const originalDescription = task.existingSegments[index]?.description ?? "No existing annotation in this mock task.";
            const review = reviews[segment.id] ?? { reviewed: false, resolution: "REVIEW" as const };
            return <article className="segment-card" key={segment.id}>
              <div className="segment-topline"><span className="segment-index">{String(index + 1).padStart(2, "0")}</span><span className="review-pill">{review.resolution}</span></div>
              <div className="time-range"><b>{segment.start.toFixed(2)}s</b><span>to</span><b>{segment.end.toFixed(2)}s</b></div>
              <div className="original-description"><span>Original</span><p>{originalDescription}</p></div>
              <div className="field-label">Mock suggestion</div>
              <p className="description">{segment.description}</p>
              <div className="segment-facts">
                <span>Multiple actions <b>{segment.multipleActions ? "Yes" : "No"}</b></span>
                <span>Confidence <b>{Math.round(segment.confidence * 100)}% · mock</b></span>
              </div>
              <div className="mock-explanation">{decision?.explanation}</div>
              <label className="field-label" htmlFor={`resolution-${segment.id}`}>Your decision</label>
              <select id={`resolution-${segment.id}`} value={review.resolution} onChange={(event) => updateReview(segment.id, { resolution: event.target.value as SegmentReview["resolution"] })}>
                <option value="REVIEW">Needs review</option>
                <option value="KEEP">Keep original</option>
                <option value="CORRECT">Accept correction</option>
              </select>
              <label className="check-row">
                <input type="checkbox" checked={review.reviewed} onChange={(event) => updateReview(segment.id, { reviewed: event.target.checked })} />
                <span>I reviewed this segment</span>
              </label>
              <div className="evidence-row"><span>Evidence</span><b>{segment.evidenceTimestamps.map((time) => `${time.toFixed(2)}s`).join(", ") || "None"}</b></div>
            </article>;
          })}

          {analysis.validation.issues.map((issue, index) => <div className="warning" key={`${issue.code}-${index}`}><b>{issue.code}</b><span>{issue.message}</span></div>)}

          <section className="approval-card">
            <div className="approval-icon">✓</div>
            <div className="approval-copy">
              <h3>{approved ? "Demo review approved" : "Task review"}</h3>
              <p>{approved ? "This changes only the local demo state. No LABOUR work was changed or submitted." : "Review and resolve every mock decision to enable this demo approval."}</p>
              {!approved && analysis.validation.requiresReview && (
                <p className="approval-blocked">Resolve segmentation validation issues before approval.</p>
              )}
            </div>
            <button className="approve-button" disabled={!allReviewed || approved} onClick={() => setApproved(true)}>
              {approved ? "Approved" : "Approve demo"}
            </button>
          </section>
          <p className="blocked-note">LABOUR editing and submission will be connected after the authorized editor workflow is inspected.</p>
        </>}
      </>}
      <footer><span className="footer-dot" /> Local mock workspace <span>•</span> no provider calls</footer>
    </main>
  );
}
