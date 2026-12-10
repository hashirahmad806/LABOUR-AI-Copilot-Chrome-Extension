# AI Analysis Flow Diagram

The diagram documents only the current mock pipeline. A future real analysis provider is not wired in.

~~~mermaid
flowchart TD
  Req[Validated task metadata]
  Req --> Analyzer[Mock video analysis provider]
  Analyzer --> Input[Zod parse request]
  Input --> Pos{Duration greater than zero?}
  Pos -->|Yes| Fixture[One synthetic observation and segment]
  Pos -->|No| Empty[Empty observations and segments]
  Fixture --> OutSchema[Parse with analysis output schema]
  Empty --> OutSchema
  OutSchema --> Plan[API constructs segmentation plan]
  Plan --> Validate[Check times, duration, tolerance and rule version]
  Validate --> Decision[For each segment call mock decision provider]
  Decision --> Review[Always REVIEW, confidence zero]
  Validate --> Response[Assemble API response]
  Review --> Response
  Response --> Client[Extension validates response schema]
  Client --> Human[Human sees mock proposal]
  Real[Real video analysis] -. not implemented; provider and data-transfer authorization required .-> Analyzer
~~~

The analyzer uses duration metadata only; it does not decode or inspect a video. “Evidence timestamp” in this mock is a generated midpoint.
