import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import type { DBMessage } from "@/lib/db/schema";
import { convertToUIMessages } from "@/lib/utils";
import {
  buildProjectBrief,
  projectBriefInputSchema,
  projectBriefToJson,
  projectBriefToMarkdown,
} from "./project-brief";

const validBrief = {
  acceptanceCriteria: [
    "A user can submit an idea and receive a complete brief.",
    "The result includes a demo script with visible outcomes.",
  ],
  assumptions: ["The team has access to an LLM provider."],
  coreExperience: "Move from an ambiguous idea to a buildable first demo.",
  demoScript: [
    {
      action: "Paste an unstructured project idea.",
      expectedOutcome: "The assistant identifies the user and problem.",
    },
    {
      action: "Generate the project brief.",
      expectedOutcome: "The UI shows scoped features and acceptance criteria.",
    },
  ],
  mvpScope: ["Idea input", "Structured brief generation"],
  nonGoals: ["Team task management"],
  oneLiner: "An AI assistant that turns rough ideas into demo-ready briefs.",
  openQuestions: ["Which export format do teams use most?"],
  problem: "Small teams lose time turning an idea into a testable scope.",
  risks: [
    {
      mitigation: "Offer a one-click scope reduction action.",
      risk: "The generated scope may still be too broad.",
      validation: "Ask three teams to estimate the generated MVP.",
    },
  ],
  targetUsers: ["Hackathon teams", "Independent developers"],
  title: "DevBrief",
};

test("buildProjectBrief assigns deterministic demo numbers and metadata", () => {
  const brief = buildProjectBrief(validBrief);

  assert.equal(brief.schemaVersion, 1);
  assert.deepEqual(
    brief.demoScript.map((step) => step.order),
    [1, 2]
  );
  assert.deepEqual(brief.summary, {
    acceptanceCriteriaCount: 2,
    demoStepCount: 2,
    mvpItemCount: 2,
  });
});

test("the model-facing JSON Schema does not expose demo order", () => {
  const schema = z.toJSONSchema(projectBriefInputSchema) as unknown as {
    properties: {
      demoScript: {
        items: { properties: Record<string, unknown> };
      };
    };
  };

  assert.equal("order" in schema.properties.demoScript.items.properties, false);
});

test("buildProjectBrief rejects an empty MVP scope", () => {
  assert.throws(() => buildProjectBrief({ ...validBrief, mvpScope: [] }));
});

test("buildProjectBrief rejects risks without validation and mitigation", () => {
  assert.throws(() =>
    buildProjectBrief({
      ...validBrief,
      risks: [{ risk: "The generated scope may be too broad." }],
    })
  );
});

test("projectBriefToMarkdown exports the actionable sections", () => {
  const markdown = projectBriefToMarkdown(buildProjectBrief(validBrief));

  assert.match(markdown, /## 假设/);
  assert.match(markdown, /验证：Ask three teams/);
  assert.match(markdown, /1\. Paste an unstructured project idea/);
});

test("projectBriefToJson includes the schema version", () => {
  const json = projectBriefToJson(buildProjectBrief(validBrief));

  assert.equal(JSON.parse(json).schemaVersion, 1);
});

test("a persisted tool result survives the database-to-UI conversion", () => {
  const brief = buildProjectBrief(validBrief);
  const persistedParts = JSON.parse(
    JSON.stringify([
      {
        input: validBrief,
        output: brief,
        state: "output-available",
        toolCallId: "brief-tool-call",
        type: "tool-createProjectBrief",
      },
    ])
  );
  const dbMessage: DBMessage = {
    attachments: [],
    chatId: "00000000-0000-4000-8000-000000000001",
    createdAt: new Date("2026-07-15T00:00:00.000Z"),
    id: "00000000-0000-4000-8000-000000000002",
    parts: persistedParts,
    role: "assistant",
  };

  const [message] = convertToUIMessages([dbMessage]);
  assert.deepEqual(message.parts, persistedParts);
  assert.equal(message.parts[0]?.type, "tool-createProjectBrief");
});
