# 7. Review and Approval Workflow

## Three separate concepts

1. **Mock provider decision:** the backend decision fixture always outputs REVIEW. It has zero confidence and explicitly states that no real visual evaluation occurred.
2. **Employee’s segment resolution:** the interface exposes REVIEW, KEEP, and CORRECT. These values are local choices stored in React state; the displayed pill reflects the employee’s choice. The UI does not transmit this choice back to the API.
3. **Local demo approval:** a separate button becomes available after the implemented gate and changes one local boolean. It is not task approval in LABOUR and does not save, edit, or submit work.

KEEP means the user chooses to retain the original description; CORRECT means the user chooses to accept the suggested correction for the demo; REVIEW means unresolved. In the current UI, no text editor exists to author a modified correction.

## Implemented approval gate

canApproveDemo(segmentIds, reviews, validation) returns true only when all of these are true:

- validation.valid is true;
- validation.requiresReview is false;
- there is at least one proposed segment;
- every segment ID maps to a review whose reviewed property is exactly true;
- every segment resolution is not REVIEW.

The component disables the button otherwise, and disables it after approved becomes true. Changing a segment decision or checkbox resets the approved state. An empty proposal therefore never enables approval. Validation issues are shown with an additional warning and message.

This helper does not verify editor state, complete annotation-set inspection, backend-persisted approval, or rule snapshots beyond the plan validation result. Those are future product requirements, not checks implemented by the demo gate.

## State sketch

~~~mermaid
stateDiagram-v2
  [*] --> LoadingTask
  LoadingTask --> TaskReady: task and rules loaded
  LoadingTask --> LoadError: network / HTTP / schema error
  TaskReady --> Analyzing: user requests mock analysis
  Analyzing --> AnalysisError: request fails
  Analyzing --> ProposalNeedsReview: valid API response received
  ProposalNeedsReview --> ProposalNeedsReview: choose KEEP / CORRECT / REVIEW
  ProposalNeedsReview --> ProposalNeedsReview: toggle reviewed checkbox
  ProposalNeedsReview --> ApprovalEnabled: valid plan and every segment reviewed/resolved
  ApprovalEnabled --> ProposalNeedsReview: change a segment review value
  ApprovalEnabled --> DemoApproved: explicit local demo click
  DemoApproved --> ProposalNeedsReview: change a segment review value
  LoadError --> [*]
  AnalysisError --> [*]
  DemoApproved --> [*]
~~~

ApprovalEnabled is derived from the helper rather than stored separately. The React approved flag is local. Reloading the extension does not restore prior review or approval state.

## Submission safety

The current API has no submit route; the extension has no editor content script, form submit or LABOUR API call; the background worker only opens the side panel. The button label and confirmation copy say demo and explain that no LABOUR work changes. There is no automatic task submission.

The specification intends a further explicit submission confirmation in the existing LABOUR editor after editing is read back and verified. That future workflow is not present and must not be conflated with demo approval.

## Related documentation

[Complete Workflow](04_COMPLETE_WORKFLOW.md) · [API](08_API_DOCUMENTATION.md) · [Current Status](14_CURRENT_STATUS_AND_FUTURE_ROADMAP.md)
