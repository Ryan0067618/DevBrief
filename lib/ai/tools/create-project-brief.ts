import { tool } from "ai";
import {
  buildProjectBrief,
  projectBriefInputSchema,
} from "@/lib/ai/project-brief";

export const createProjectBrief = tool({
  description:
    "Turn a vague product idea into a reviewable project brief with users, problem, MVP scope, non-goals, acceptance criteria, explicit assumptions, open questions, actionable risks, and a demo script. Use this for project planning, hackathon scoping, MVP definition, or demo preparation. Keep demo steps in presentation order; the application assigns their numbers.",
  execute: async (input) => buildProjectBrief(input),
  inputSchema: projectBriefInputSchema,
});
