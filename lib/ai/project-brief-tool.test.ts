import assert from "node:assert/strict";
import test from "node:test";
import { isStepCount, streamText } from "ai";
import { chatModel } from "./models.mock";
import type { ProjectBrief } from "./project-brief";
import { createProjectBrief } from "./tools/create-project-brief";

test("the deterministic model calls createProjectBrief and receives its result", async () => {
  const result = streamText({
    model: chatModel,
    prompt: "[DEVBRIEF_E2E] Create the release verification brief.",
    stopWhen: isStepCount(3),
    tools: { createProjectBrief },
  });

  await result.consumeStream();
  const steps = await result.steps;
  const toolResult = steps[0]?.toolResults[0];

  assert.equal(steps.length, 2);
  assert.equal(toolResult?.toolName, "createProjectBrief");
  const brief = toolResult?.output as ProjectBrief;
  assert.equal(brief.title, "Release-ready DevBrief");
  assert.deepEqual(
    brief.demoScript.map((step) => step.order),
    [1, 2]
  );
});
