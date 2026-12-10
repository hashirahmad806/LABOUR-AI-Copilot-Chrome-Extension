# Deployment Architecture

The left side shows the current local development topology. The right side separates the proposed future services documented in the specification. It is not an infrastructure deployment plan.

~~~mermaid
flowchart LR
  subgraph Current[Current local demonstration]
    Browser[Chrome with unpacked WXT MV3 extension]
    Node[Local Node.js process running Hono on 127.0.0.1:8787]
    Workspace[Workspace packages loaded in-process]
    Browser -->|HTTP on localhost| Node
    Node --> Workspace
  end
  subgraph Future[Proposed only; no deployment configured]
    Ext[Extension]
    Hosted[Authenticated HTTPS API]
    Jobs[Redis / BullMQ worker]
    DB[PostgreSQL / Drizzle]
    Video[Authorized video preparation]
    Provider[Approved server-side AI provider]
    Labour[Existing LABOUR editor]
    Ext --> Hosted
    Hosted --> Jobs
    Jobs --> DB
    Jobs --> Video
    Video --> Provider
    Ext -. verified human-supervised UI adapter .-> Labour
  end
~~~

The proposed boxes are drawn as an architectural direction only. Host, regions, credentials, database model, queue configuration, provider policies, and editor access are undecided. The extension’s current local host permissions do not grant these proposed connections.
