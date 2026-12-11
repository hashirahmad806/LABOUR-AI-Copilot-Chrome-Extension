import { useEffect, useState } from "react";
import type { RuleProfile } from "@labour-ai/shared";
import { RulesManager } from "./RulesManager";
import { deserializeRuleProfile, RULE_PROFILE_STORAGE_KEY } from "../../src/rule-profile-drafts";

export function App() {
  const [profile, setProfile] = useState<RuleProfile | null>(null);
  const [view, setView] = useState<"work" | "rules">("work");
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RULE_PROFILE_STORAGE_KEY);
      if (!stored) return;
      setProfile(deserializeRuleProfile(stored));
    } catch (cause) {
      setProfileError(cause instanceof Error ? cause.message : "The saved local rule draft could not be read.");
    }
  }, []);

  return <main className="shell min-h-screen antialiased">
    <header className="topbar">
      <div className="brand-mark">L</div>
      <div><p className="eyebrow">LABOUR AI</p><h1>Copilot</h1></div>
      <span className="mode-pill local-pill"><i /> LOCAL</span>
    </header>

    <section className="notice production-notice" role="status">
      <strong>Workspace not connected</strong>
      <span>No LABOUR task is loaded. Task analysis and editor actions stay unavailable until an authorized editor connection is configured and verified.</span>
    </section>

    <nav className="view-tabs" aria-label="Workspace views">
      <button className={view === "work" ? "active" : ""} onClick={() => setView("work")}>Work queue</button>
      <button className={view === "rules" ? "active" : ""} onClick={() => setView("rules")}>Rules</button>
    </nav>

    {view === "work" && <section className="work-empty">
      <div className="connection-mark" aria-hidden="true"><span /></div>
      <p className="eyebrow">WORKSPACE STATUS</p>
      <h2>Connect an authorized LABOUR workspace</h2>
      <p className="work-empty-copy">This local build does not have the LABOUR test environment or a verified editor adapter. It will not create synthetic tasks or change editor content.</p>

      <div className="readiness-list">
        <ReadinessRow title="LABOUR dashboard and editor" status="Test access unavailable" />
        <ReadinessRow title="Gemini visual analysis" status="Owner approved · server configuration pending" />
        <ReadinessRow title="Jev decision service" status="Provider interface not identified" />
        <ReadinessRow title="Local app and persistence" status="Workstation-per-employee selected · storage/auth pending" />
      </div>

      <div className="safety-note"><b>Employee control</b><span>Every task will require full review and explicit approval. Submission will require a separate confirmation.</span></div>
    </section>}

    {view === "rules" && <>
      {profileError && <div className="error" role="alert">{profileError}</div>}
      <RulesManager key={`${profile?.id ?? "empty"}:${profile?.version ?? 0}`} profile={profile} onSave={setProfile} />
    </>}

    <footer><span className="footer-dot" /> Local workspace <span>•</span> no connected LABOUR account</footer>
  </main>;
}

function ReadinessRow({ title, status }: { title: string; status: string }) {
  return <div className="readiness-row"><span>{title}</span><b>{status}</b></div>;
}
