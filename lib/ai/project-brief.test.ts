import assert from "node:assert/strict";
import test from "node:test";
import { buildProjectBrief } from "./project-brief";

const validBrief = {
  acceptanceCriteria: [
    "A user can submit an idea and receive a complete brief.",
    "The result includes a demo script with visible outcomes.",
  ],
  coreExperience: "Move from an ambiguous idea to a buildable first demo.",
  demoScript: [
    {
      action: "Paste an unstructured project idea.",
      expectedOutcome: "The assistant identifies the user and problem.",
      order: 1,
    },
    {
      action: "Generate the project brief.",
      expectedOutcome: "The UI shows scoped features and acceptance criteria.",
      order: 2,
    },
  ],
  mvpScope: ["Idea input", "Structured brief generation"],
  nonGoals: ["Team task management"],
  oneLiner: "An AI assistant that turns rough ideas into demo-ready briefs.",
  problem: "Small teams lose time turning an idea into a testable scope.",
  risks: ["The generated scope may still be too broad."],
  targetUsers: ["Hackathon teams", "Independent developers"],
  title: "DevBrief",
};

test("buildProjectBrief returns deterministic metadata", () => {
  const brief = buildProjectBrief(validBrief);

  assert.equal(brief.version, 1);
  assert.deepEqual(brief.summary, {
    acceptanceCriteriaCount: 2,
    demoStepCount: 2,
    mvpItemCount: 2,
  });
});

test("buildProjectBrief rejects an empty MVP scope", () => {
  assert.throws(() => buildProjectBrief({ ...validBrief, mvpScope: [] }));
});

test("buildProjectBrief rejects duplicate or non-consecutive demo order", () => {
  const invalidDemo = validBrief.demoScript.map((step) => ({
    ...step,
    order: 1,
  }));

  assert.throws(() =>
    buildProjectBrief({ ...validBrief, demoScript: invalidDemo })
  );
});
