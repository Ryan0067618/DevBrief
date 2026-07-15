import { tool } from "ai";
import {
  buildProjectBrief,
  projectBriefInputSchema,
} from "@/lib/ai/project-brief";

export const createProjectBrief = tool({
  description:
    "Turn a vague product idea into a reviewable project brief with users, problem, MVP scope, non-goals, acceptance criteria, risks, and a numbered demo script. Use this for project planning, hackathon scoping, MVP definition, or demo preparation.",
  execute: async (input) => buildProjectBrief(input),
  inputSchema: projectBriefInputSchema,
});
