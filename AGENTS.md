# WeAgent 仓库

**后端开发必须先阅读并遵循 [apps/server/AGENTS.md](./apps/server/AGENTS.md)**。修改涉及服务端的共享契约时也适用。

## Monorepo 结构

使用 pnpm workspace，匹配 `apps/*` 和 `packages/*`。以下是目标结构，按需创建。

```text
apps/
  server/       NestJS 12 服务端
  web/          React + TypeScript + Ant Design 前端
packages/
  contracts/    所有非私有 Zod Schema 及其推导类型
  utils/        跨应用复用的纯函数，不依赖框架、浏览器或 Node.js
docs/space/     产品与工程文档
```

## 共享包规则

- 所有非私有 Schema 从首次定义起就放在 `packages/contracts/src/<业务名>/`，包括公开 API 的请求、响应和错误结构。通过 `@weagent/contracts` 导出 Schema 和推导类型，禁止重复定义。
- 仅模块内部使用的私有 Schema 与使用方文件同目录，不单建 `schema/` 目录或 `packages/schema` 包。对外开放或跨模块复用时移入 `packages/contracts`，同步更新引用。
- 其他工具至少两个工作区实际复用时再提取。数据库模型、权限逻辑和队列处理留在 server，React 组件和 Axios 实例留在 web。
- 新共享包命名为 `@weagent/<目录名>`，例如 `@weagent/contracts`。每包维护独立的 `package.json` 和 `exports`。代码包以 `src/index.ts` 为源码入口，配置包直接导出 JSON。
- 应用之间通过 HTTP 通信，禁止互相导入。允许 `apps → packages`、`contracts → utils`。各代码包可将 tsconfig 声明为开发依赖。禁止反向依赖、循环引用和跨包访问内部文件。
- 在使用方声明依赖，内部包用 `workspace:*`，配置包放入 `devDependencies`。修改共享包后验证所有直接使用方。

## 常用命令

```shell
pnpm install
pnpm run start:dev
pnpm exec tsc --noEmit
pnpm run lint
pnpm run test
pnpm run build
```

# 提交消息

遵循 [约定式提交](https://www.conventionalcommits.org/) 规范。保留英文类型前缀，提交摘要和正文使用中文。

- `feat` 新增功能
- `fix` 修复缺陷
- `docs` 仅修改文档
- `style` 调整代码格式，不改变运行逻辑
- `refactor` 重构代码，不新增功能或修复缺陷
- `perf` 优化性能
- `test` 新增或修改测试
- `chore` 调整构建流程或辅助工具

示例：`docs: 更新数据库性能规范`
