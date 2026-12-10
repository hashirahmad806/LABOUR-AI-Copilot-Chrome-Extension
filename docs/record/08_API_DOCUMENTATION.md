# 8. API Documentation

## Base address and conventions

The development server binds to 127.0.0.1, defaults to port 8787, and reads the PORT environment variable for another port. The extension client currently uses http://localhost:8787. The API is unauthenticated and intended for mock development only.

JSON responses use mode=mock where the route returns mock domain data. There is no pagination, query parameter, auth header, database identity, or API version prefix. JSON request bodies are parsed at runtime with Zod. Malformed or schema-invalid analysis input returns 400. Unknown routes return 404.

Source: [apps/api/src/index.ts](../../apps/api/src/index.ts), [request schemas](../../packages/schemas/src/index.ts), and [extension client](../../apps/extension/src/api.ts).

## GET /api/health

**Purpose:** local service health/mode probe. **Request:** no body or query parameters.

Example response:

~~~json
{
  "status": "ok",
  "mode": "mock"
}
~~~

This response confirms the route answered; it is not a readiness check for database, queue, authentication, or external providers, because none is configured.

## GET /api/demo/task

**Purpose:** return the single synthetic demo task. **Request:** no body or query parameters.

Example response:

~~~json
{
  "mode": "mock",
  "task": {
    "taskId": "mock-task-001",
    "videoId": "mock-video-001",
    "durationSeconds": 42,
    "videoHash": "mock-only-content-hash",
    "existingSegments": [
      {
        "start": 0,
        "end": 1,
        "description": "MOCK_EXISTING_DESCRIPTION"
      }
    ]
  }
}
~~~

The values are in-code fixtures, not a real task, video identifier, or calculated content hash. The route currently returns the object directly; the extension validates it with demoTaskResponseSchema.

## GET /api/rules/active

**Purpose:** return the development-only mock profile. **Request:** no body or query parameters.

Example response (abbreviated only where fields are grouped below):

~~~json
{
  "mode": "mock",
  "profile": {
    "id": "mock-development",
    "name": "Development mock rules (not company policy)",
    "version": 1,
    "active": true,
    "segmentation": {
      "strategy": "action_based",
      "preserveContinuousActions": true,
      "detectActionTransitions": true,
      "detectHandChanges": true,
      "preserveMultiActionSegments": true,
      "boundaryToleranceSeconds": 0.25,
      "idlePolicy": "review"
    },
    "annotation": {
      "descriptionFormat": "Mock description",
      "preserveCorrectDescriptions": true,
      "detectHandMismatch": true,
      "detectActionMismatch": true,
      "detectObjectMismatch": true,
      "detectMultipleActions": true,
      "avoidUnsupportedDetails": true
    },
    "review": {
      "uncertainBoundary": "human_review",
      "uncertainDescription": "human_review",
      "requireApprovalForEveryTask": true
    }
  }
}
~~~

There are no minimum/maximum duration values in this fixture. Its flags illustrate the contract only; they are not company policy. The route does not look up a configurable profile.

## POST /api/analysis

**Purpose:** validate a request, run deterministic mock analysis, validate proposed segment geometry, and return mock decisions. **Content-Type:** application/json. **Request body:** taskId, videoId, nonnegative durationSeconds, videoHash, ruleProfileId, positive integer ruleVersion, and existingSegments array containing finite start/end and description.

Example request:

~~~json
{
  "taskId": "mock-task-001",
  "videoId": "mock-video-001",
  "durationSeconds": 42,
  "videoHash": "mock-only-content-hash",
  "ruleProfileId": "mock-development",
  "ruleVersion": 1,
  "existingSegments": [
    {
      "start": 0,
      "end": 1,
      "description": "MOCK_EXISTING_DESCRIPTION"
    }
  ]
}
~~~

Example success response:

~~~json
{
  "mode": "mock",
  "analysis": {
    "videoDuration": 42,
    "observations": [
      {
        "timestamp": 0.5,
        "hand": "unknown",
        "action": "MOCK_ACTION",
        "attributes": [],
        "confidence": 0.5
      }
    ],
    "proposedBoundaries": [
      {
        "timestamp": 0,
        "event": "action_start",
        "confidence": 0.5,
        "reason": "Mock fixture boundary."
      },
      {
        "timestamp": 1,
        "event": "action_end",
        "confidence": 0.5,
        "reason": "Mock fixture boundary."
      }
    ],
    "proposedSegments": [
      {
        "id": "mock-segment-1",
        "start": 0,
        "end": 1,
        "description": "Mock action description",
        "multipleActions": false,
        "confidence": 0.5,
        "evidenceTimestamps": [0.5]
      }
    ]
  },
  "validation": {
    "valid": true,
    "requiresReview": false,
    "issues": []
  },
  "decisions": [
    {
      "segmentId": "mock-segment-1",
      "mode": "mock",
      "result": {
        "status": "REVIEW",
        "handMismatch": false,
        "actionMismatch": false,
        "objectMismatch": false,
        "multipleActions": false,
        "reasonCode": "MOCK_REQUIRES_HUMAN_REVIEW",
        "confidence": 0,
        "explanation": "Mock decision only; no real visual evaluation was performed."
      }
    }
  ],
  "ruleProfile": {
    "id": "mock-development",
    "name": "Development mock rules (not company policy)",
    "version": 1,
    "active": true,
    "segmentation": {
      "strategy": "action_based",
      "preserveContinuousActions": true,
      "detectActionTransitions": true,
      "detectHandChanges": true,
      "preserveMultiActionSegments": true,
      "boundaryToleranceSeconds": 0.25,
      "idlePolicy": "review"
    },
    "annotation": {
      "descriptionFormat": "Mock description",
      "preserveCorrectDescriptions": true,
      "detectHandMismatch": true,
      "detectActionMismatch": true,
      "detectObjectMismatch": true,
      "detectMultipleActions": true,
      "avoidUnsupportedDetails": true
    },
    "review": {
      "uncertainBoundary": "human_review",
      "uncertainDescription": "human_review",
      "requireApprovalForEveryTask": true
    }
  }
}
~~~

**Errors:** malformed JSON or an invalid body returns HTTP 400. For an empty JSON object, the response includes a missing-field issue such as:

~~~json
{
  "error": "INVALID_ANALYSIS_REQUEST",
  "issues": [
    {
      "path": ["taskId"],
      "message": "Required"
    }
  ]
}
~~~

The issues array contains one entry per Zod issue; exact paths/messages depend on the invalid fields. Unknown routes return HTTP 404 with {"error":"NOT_FOUND"}.

**Important behavior:** zero duration is permitted by the request schema’s nonnegative numeric field but fails plan validation with INVALID_VIDEO_DURATION; the endpoint still returns an analysis response with invalid/review-required validation. The API validates against its in-code mockRuleProfile. A request using a different profile ID or version yields a RULE_VERSION_MISMATCH. The route performs no provider network request and does not persist results.

## Endpoint inventory

Only the four routes above are registered. In particular, there is no submit, task update, editor write, authentication, users, rules administration, or database route.
