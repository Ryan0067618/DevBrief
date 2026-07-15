import { z } from "zod";

const requiredText = z.string().trim().min(1);

export const demoStepSchema = z.object({
  action: requiredText.describe("What the presenter does or says"),
  expectedOutcome: requiredText.describe(
    "What the audience should see or understand"
  ),
  order: z.number().int().positive(),
});

export const projectBriefInputSchema = z
  .object({
    acceptanceCriteria: z
      .array(requiredText)
      .min(1)
      .max(8)
      .describe("Observable conditions that make the MVP acceptable"),
    coreExperience: requiredText.describe(
      "The single most important user experience to preserve"
    ),
    demoScript: z.array(demoStepSchema).min(1).max(6),
    mvpScope: z
      .array(requiredText)
      .min(1)
      .max(7)
      .describe("Only the capabilities required for the first working demo"),
    nonGoals: z
      .array(requiredText)
      .min(1)
      .max(5)
      .describe("Tempting features intentionally excluded from this MVP"),
    oneLiner: requiredText.describe(
      "One sentence explaining the product and its value"
    ),
    problem: requiredText.describe("The concrete user problem being solved"),
    risks: z
      .array(requiredText)
      .min(1)
      .max(5)
      .describe("Product, technical, or demo risks to validate early"),
    targetUsers: z.array(requiredText).min(1).max(5),
    title: requiredText.describe("A short working title"),
  })
  .superRefine(({ demoScript }, context) => {
    const orders = demoScript.map((step) => step.order);
    const uniqueOrders = new Set(orders);
    const isConsecutive = orders.every((order, index) => order === index + 1);

    if (uniqueOrders.size !== orders.length || !isConsecutive) {
      context.addIssue({
        code: "custom",
        message: "Demo steps must use unique consecutive order values from 1.",
        path: ["demoScript"],
      });
    }
  });

export type ProjectBriefInput = z.infer<typeof projectBriefInputSchema>;

export type ProjectBrief = ProjectBriefInput & {
  summary: {
    acceptanceCriteriaCount: number;
    demoStepCount: number;
    mvpItemCount: number;
  };
  version: 1;
};

export function buildProjectBrief(input: unknown): ProjectBrief {
  const brief = projectBriefInputSchema.parse(input);

  return {
    ...brief,
    summary: {
      acceptanceCriteriaCount: brief.acceptanceCriteria.length,
      demoStepCount: brief.demoScript.length,
      mvpItemCount: brief.mvpScope.length,
    },
    version: 1,
  };
}
