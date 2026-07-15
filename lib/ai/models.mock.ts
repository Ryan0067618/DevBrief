import type { LanguageModel } from "ai";

const mockResponses: Record<string, string> = {
  default: "This is a mock response for testing.",
  greeting: "Hello! How can I help you today?",
  weather: "The weather in San Francisco is sunny and 72°F.",
};

const E2E_BRIEF_TRIGGER = "[devbrief_e2e]";

const mockProjectBriefInput = {
  acceptanceCriteria: [
    "A complete brief is visible after one request.",
    "The same brief is visible after the page is refreshed.",
  ],
  assumptions: ["The team can access the application during the demo."],
  coreExperience: "Turn one rough idea into a reviewable build plan.",
  demoScript: [
    {
      action: "Submit an unstructured project idea.",
      expectedOutcome: "A structured brief card appears.",
    },
    {
      action: "Refresh the chat page.",
      expectedOutcome: "The same brief card is restored from persistence.",
    },
  ],
  mvpScope: ["Idea input", "Structured brief card", "Persistent history"],
  nonGoals: ["Project management", "Multi-user editing"],
  oneLiner: "A deterministic project brief used to verify the release path.",
  openQuestions: ["Which export format should be the default?"],
  problem: "Release tests need a deterministic structured tool result.",
  risks: [
    {
      mitigation: "Keep a database-to-UI round-trip unit test as a fallback.",
      risk: "The persisted tool output may not render after refresh.",
      validation: "Generate a brief, refresh the page, and assert the card.",
    },
  ],
  targetUsers: ["DevBrief maintainers"],
  title: "Release-ready DevBrief",
};

const mockUsage = {
  inputTokens: { cacheRead: 0, cacheWrite: 0, noCache: 10, total: 10 },
  outputTokens: { reasoning: 0, text: 20, total: 20 },
};

function getResponseForPrompt(prompt: unknown): string {
  const promptStr = JSON.stringify(prompt).toLowerCase();

  if (promptStr.includes("weather") || promptStr.includes("temperature")) {
    return mockResponses.weather;
  }
  if (
    promptStr.includes("hello") ||
    promptStr.includes("hi") ||
    promptStr.includes("hey")
  ) {
    return mockResponses.greeting;
  }

  return mockResponses.default;
}

function shouldCreateProjectBrief(prompt: unknown): boolean {
  const promptString = JSON.stringify(prompt).toLowerCase();
  return (
    promptString.includes(E2E_BRIEF_TRIGGER) &&
    !promptString.includes('"type":"tool-result"')
  );
}

const createMockModel = (): LanguageModel =>
  ({
    defaultObjectGenerationMode: "tool",
    doGenerate: async ({ prompt }: { prompt: unknown }) => ({
      content: [{ text: getResponseForPrompt(prompt), type: "text" }],
      finishReason: "stop",
      usage: mockUsage,
      warnings: [],
    }),
    doStream: ({ prompt }: { prompt: unknown }) => {
      if (shouldCreateProjectBrief(prompt)) {
        return {
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({
                input: JSON.stringify(mockProjectBriefInput),
                toolCallId: "release-brief-tool-call",
                toolName: "createProjectBrief",
                type: "tool-call",
              });
              controller.enqueue({
                finishReason: {
                  raw: "tool-calls",
                  unified: "tool-calls",
                },
                type: "finish",
                usage: mockUsage,
              });
              controller.close();
            },
          }),
        };
      }

      const response = getResponseForPrompt(prompt);
      const words = response.split(" ");

      return {
        stream: new ReadableStream({
          async start(controller) {
            controller.enqueue({ id: "t1", type: "text-start" });
            await words.reduce<Promise<void>>(async (previous, word) => {
              await previous;
              controller.enqueue({
                delta: `${word} `,
                id: "t1",
                type: "text-delta",
              });
              await new Promise((resolve) => {
                setTimeout(resolve, 10);
              });
            }, Promise.resolve());
            controller.enqueue({ id: "t1", type: "text-end" });
            controller.enqueue({
              finishReason: "stop",
              type: "finish",
              usage: mockUsage,
            });
            controller.close();
          },
        }),
      };
    },
    modelId: "mock-model",
    provider: "mock",
    specificationVersion: "v3",
    supportedUrls: {},
  }) as unknown as LanguageModel;

const createMockTitleModel = (): LanguageModel =>
  ({
    defaultObjectGenerationMode: "tool",
    doGenerate: async () => ({
      content: [{ text: "Test Conversation", type: "text" }],
      finishReason: "stop",
      usage: {
        inputTokens: { cacheRead: 0, cacheWrite: 0, noCache: 5, total: 5 },
        outputTokens: { reasoning: 0, text: 5, total: 5 },
      },
      warnings: [],
    }),
    doStream: () => ({
      stream: new ReadableStream({
        start(controller) {
          controller.enqueue({ id: "t1", type: "text-start" });
          controller.enqueue({
            delta: "Test Conversation",
            id: "t1",
            type: "text-delta",
          });
          controller.enqueue({ id: "t1", type: "text-end" });
          controller.enqueue({
            finishReason: "stop",
            type: "finish",
            usage: {
              inputTokens: {
                cacheRead: 0,
                cacheWrite: 0,
                noCache: 5,
                total: 5,
              },
              outputTokens: { reasoning: 0, text: 5, total: 5 },
            },
          });
          controller.close();
        },
      }),
    }),
    modelId: "mock-title-model",
    provider: "mock",
    specificationVersion: "v3",
    supportedUrls: {},
  }) as unknown as LanguageModel;

export const chatModel = createMockModel();
export const titleModel = createMockTitleModel();
