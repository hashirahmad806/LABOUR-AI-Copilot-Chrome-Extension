# Review and Approval Flow Diagram

The provider’s REVIEW result is separate from the user-selected local resolution. Approval is a demo-only state transition.

~~~mermaid
stateDiagram-v2
  [*] --> TaskLoading
  TaskLoading --> TaskReady: both mock GET responses parse
  TaskLoading --> LoadError: fetch, HTTP, or schema error
  TaskReady --> AnalysisBusy: user requests analysis
  AnalysisBusy --> AnalysisError: API request or response fails
  AnalysisBusy --> NeedsReview: analysis response accepted
  NeedsReview --> NeedsReview: choose REVIEW / KEEP / CORRECT
  NeedsReview --> NeedsReview: mark reviewed / unreviewed
  NeedsReview --> GateSatisfied: valid plan and all nonempty segments reviewed/resolved
  GateSatisfied --> NeedsReview: a segment changes
  GateSatisfied --> DemoApproved: user clicks Approve demo
  DemoApproved --> NeedsReview: user changes a segment
  LoadError --> [*]
  AnalysisError --> [*]
  DemoApproved --> [*]
~~~

GateSatisfied is derived from current state. It is not persisted. No transition leads to a LABOUR editor or submission state because that integration is absent.
