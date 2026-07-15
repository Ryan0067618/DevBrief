import { generateDummyPassword } from "./db/utils";

export const isProductionEnvironment = process.env.NODE_ENV === "production";
export const isDevelopmentEnvironment = process.env.NODE_ENV === "development";
export const isTestEnvironment = Boolean(
  process.env.PLAYWRIGHT_TEST_BASE_URL ||
    process.env.PLAYWRIGHT ||
    process.env.CI_PLAYWRIGHT
);

export const guestRegex = /^guest-\d+$/;

export const DUMMY_PASSWORD = generateDummyPassword();

export const suggestions = [
  "把一个模糊的 AI 学习工具想法拆成可演示的 MVP",
  "为 48 小时黑客松项目生成验收标准和 Demo 脚本",
  "找出我的产品设想中风险最高的三个假设",
  "把现有功能清单压缩成一周可以完成的范围",
];
