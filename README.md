# DevBrief

[![Quality](https://github.com/Ryan0067618/DevBrief/actions/workflows/lint.yml/badge.svg)](https://github.com/Ryan0067618/DevBrief/actions/workflows/lint.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

DevBrief 是一个面向独立开发者与黑客松团队的 AI 项目规划助手：把模糊想法整理为可审查的 Project Brief，并明确目标用户、核心问题、MVP 范围、非目标、验收标准、风险与 Demo 脚本。

> [!IMPORTANT]
> DevBrief 基于 Vercel 的 Apache-2.0 开源项目 [vercel/chatbot](https://github.com/vercel/chatbot) 二次开发，并非从零编写的聊天系统。独立仓库的根提交来自上游 [`c2f8235`](https://github.com/vercel/chatbot/commit/c2f8235) 快照；完整上游历史请在原仓库查看。

## DevBrief 增加了什么

- 将通用助手重构为面向问题拆解、范围收敛和 Demo 规划的产品助手。
- 新增 `createProjectBrief` AI Tool，以 Zod 运行时 Schema 约束结构化输出。
- Brief 固定覆盖 MVP、非目标、验收标准、假设、未决问题、可验证风险与 Demo 步骤。
- Demo 编号由应用按数组顺序确定性生成，不要求模型生成连续数字。
- 使用专用 Brief 卡片呈现结果，并支持复制或下载 Markdown 与 JSON。
- 支持基于当前 Brief 继续“压缩范围”或“生成下一版”。
- 增加工具调用、确定性转换、持久化恢复、站点 URL 与页面刷新链路测试。

上游继续提供模型接入、身份验证、数据库持久化、聊天界面和 Artifact 等基础设施。DevBrief 的个人改动集中在产品定位、结构化工具、校验逻辑、结果呈现和发布验证。

## 数据链路

```mermaid
flowchart LR
  A[模糊想法] --> B[createProjectBrief]
  B --> C[Zod 校验]
  C --> D[确定性转换]
  D --> E[Brief 卡片]
  E --> F[(数据库恢复)]
  E --> G[Markdown / JSON]
  E --> H[压缩范围 / 生成下一版]
```

## 技术栈

Next.js 16、React 19、TypeScript、Vercel AI SDK、Zod、PostgreSQL、Playwright。

## 快速开始

### 环境要求

- Node.js 22
- pnpm 10.32.1
- PostgreSQL，以及上游聊天基础设施使用的 Redis 与 Blob 服务

```bash
git clone https://github.com/Ryan0067618/DevBrief.git
cd DevBrief
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm db:migrate
pnpm dev
```

根据 `.env.example` 配置以下变量：

| 变量 | 用途 |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | 非 Vercel 生产环境的公开站点地址 |
| `AUTH_SECRET` | 身份验证密钥 |
| `AI_GATEWAY_API_KEY` | 真实模型调用；Playwright mock 不需要 |
| `POSTGRES_URL` | 聊天与结构化 Brief 持久化 |
| `REDIS_URL` | 上游 Redis 能力 |
| `BLOB_READ_WRITE_TOKEN` | 上游 Blob/Artifact 能力 |

不要提交 `.env` 或 `.env.local`。仓库只保留无真实凭据的 `.env.example`。

## 验证

```bash
pnpm verify
pnpm test -- --list
```

`pnpm verify` 统一执行 Biome/Ultracite、Node 单元与工具集成测试、TypeScript 严格检查，并在每次 GitHub push 与 pull request 中运行。

完整 Playwright 测试需要 Postgres、Redis、Blob 与 Auth 配置，因此当前通过 GitHub Actions 手动触发，避免未配置 Secrets 的首次 push 或外部 pull request 产生误报。测试 Web Server 会自动设置 `PLAYWRIGHT=true` 并启用确定性的 mock model：

```bash
pnpm test
```

新增的 Project Brief E2E 会验证：触发工具、展示卡片、执行导出操作、刷新页面并从数据库恢复相同卡片。

## 发布配置

- 非 Vercel 生产环境必须设置 `NEXT_PUBLIC_APP_URL`，且只接受 HTTP(S) URL。
- Vercel 部署会优先使用 `VERCEL_PROJECT_PRODUCTION_URL`，其次使用 `VERCEL_URL`。
- 缺少公开 URL 的生产构建会直接失败，避免生成指向 `localhost` 的分享元数据。
- `pnpm build` 会先执行数据库迁移再构建；并行部署前应确认迁移策略。只验证前端生产构建可运行 `pnpm exec next build`。
- `.gitattributes` 固定文本文件为 LF，避免 Windows 与 CI 产生格式差异。

## 许可证与来源

DevBrief 保留上游版权声明与 Apache-2.0 许可证。上游聊天基础设施归属 [vercel/chatbot](https://github.com/vercel/chatbot)；DevBrief 特有改动见本 README、[CHANGELOG](CHANGELOG.md) 与 Git 提交记录。
