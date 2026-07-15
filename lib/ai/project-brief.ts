import { z } from "zod";

const requiredText = z.string().trim().min(1);

export const demoStepInputSchema = z.object({
  action: requiredText.describe("What the presenter does or says"),
  expectedOutcome: requiredText.describe(
    "What the audience should see or understand"
  ),
});

export const projectRiskSchema = z.object({
  mitigation: requiredText.describe(
    "What the team will do if the risk materializes"
  ),
  risk: requiredText.describe("A concrete product, technical, or demo risk"),
  validation: requiredText.describe(
    "The smallest check that can validate this risk early"
  ),
});

export const projectBriefInputSchema = z.object({
  acceptanceCriteria: z
    .array(requiredText)
    .min(1)
    .max(8)
    .describe("Observable conditions that make the MVP acceptable"),
  assumptions: z
    .array(requiredText)
    .min(1)
    .max(5)
    .describe("Important assumptions made because evidence is incomplete"),
  coreExperience: requiredText.describe(
    "The single most important user experience to preserve"
  ),
  demoScript: z
    .array(demoStepInputSchema)
    .min(1)
    .max(6)
    .describe(
      "Demo steps in presentation order; numbering is assigned by the application"
    ),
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
  openQuestions: z
    .array(requiredText)
    .max(5)
    .describe("Unresolved questions that could change the product direction"),
  problem: requiredText.describe("The concrete user problem being solved"),
  risks: z
    .array(projectRiskSchema)
    .min(1)
    .max(5)
    .describe("Risks paired with an early validation and a mitigation"),
  targetUsers: z.array(requiredText).min(1).max(5),
  title: requiredText.describe("A short working title"),
});

export type ProjectBriefInput = z.infer<typeof projectBriefInputSchema>;

export type ProjectBrief = Omit<ProjectBriefInput, "demoScript"> & {
  demoScript: Array<
    z.infer<typeof demoStepInputSchema> & {
      order: number;
    }
  >;
  schemaVersion: 1;
  summary: {
    acceptanceCriteriaCount: number;
    demoStepCount: number;
    mvpItemCount: number;
  };
};

export function buildProjectBrief(input: unknown): ProjectBrief {
  const brief = projectBriefInputSchema.parse(input);
  const { demoScript, ...briefWithoutDemoScript } = brief;

  return {
    ...briefWithoutDemoScript,
    demoScript: demoScript.map((step, index) => ({
      ...step,
      order: index + 1,
    })),
    schemaVersion: 1,
    summary: {
      acceptanceCriteriaCount: brief.acceptanceCriteria.length,
      demoStepCount: brief.demoScript.length,
      mvpItemCount: brief.mvpScope.length,
    },
  };
}

export function projectBriefToMarkdown(brief: ProjectBrief): string {
  const bullets = (items: string[]) =>
    items.map((item) => `- ${item}`).join("\n");
  const risks = brief.risks
    .map(
      ({ mitigation, risk, validation }, index) =>
        `${index + 1}. **${risk}**\n   - 验证：${validation}\n   - 应对：${mitigation}`
    )
    .join("\n");
  const demo = brief.demoScript
    .map(
      ({ action, expectedOutcome, order }) =>
        `${order}. ${action}\n   - 预期：${expectedOutcome}`
    )
    .join("\n");

  return `# ${brief.title}

${brief.oneLiner}

## 目标用户
${bullets(brief.targetUsers)}

## 问题
${brief.problem}

## 核心体验
${brief.coreExperience}

## MVP
${bullets(brief.mvpScope)}

## 非目标
${bullets(brief.nonGoals)}

## 验收标准
${bullets(brief.acceptanceCriteria)}

## 假设
${bullets(brief.assumptions)}

## 未决问题
${brief.openQuestions.length > 0 ? bullets(brief.openQuestions) : "- 暂无"}

## 风险
${risks}

## Demo 脚本
${demo}
`;
}

export function projectBriefToJson(brief: ProjectBrief): string {
  return JSON.stringify(brief, null, 2);
}
