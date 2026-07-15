# DevBrief

DevBrief 是一个面向独立开发者与黑客松团队的 AI 项目规划助手：把模糊想法整理为可审查的 Project Brief，并明确目标用户、核心问题、MVP 范围、非目标、验收标准、风险与 Demo 脚本。

本项目基于 Vercel 的 Apache-2.0 开源项目 [vercel/chatbot](https://github.com/vercel/chatbot) 进行学习与二次开发，不是从零编写的聊天系统。上游提供了 Next.js、AI SDK、模型接入、身份验证、数据库持久化和聊天界面等基础能力。

## 本次二次开发

- 将通用助手提示词改为面向产品问题拆解、范围收敛和 Demo 规划的系统提示词。
- 新增 `createProjectBrief` AI Tool，使用 Zod 对结构化输出进行运行时校验。
- Brief 固定覆盖 MVP、非目标、验收标准、风险与按顺序编号的 Demo 步骤。
- 新增结构化 Brief 卡片，在对话中直接呈现范围、验收条件和演示路径，而不是只输出原始 JSON。
- 新增确定性转换函数与单元测试，覆盖有效输入、空 MVP 和非法 Demo 顺序。
- 重写首页标题、建议操作、元数据与上游归属信息。

## 技术栈

Next.js 16、React 19、TypeScript、Vercel AI SDK、Zod、PostgreSQL、Playwright。

## 本地验证

```bash
pnpm install --frozen-lockfile
pnpm test:brief
pnpm exec tsc --noEmit
```

完整应用沿用上游的数据库和模型配置。运行前需要根据 `.env.example` 配置 Postgres、Auth 与 AI Gateway：

```bash
pnpm db:migrate
pnpm dev
```

## 许可证与来源

本项目保留上游 Git 历史与 Apache-2.0 许可证。原项目：[vercel/chatbot](https://github.com/vercel/chatbot)。
