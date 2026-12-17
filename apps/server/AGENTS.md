# WeAgent 服务端

适用 `apps/server`。遵循 [NestJS 12](https://trilon.io/blog/nestjs-12-is-now-available) 和 [官方手册](https://docs.nestjs.com/)。改动前先查已有实现、模块归属和相邻测试。

## 技术栈

以下为项目选型，实际安装版本以 `package.json` 和锁文件为准。

| 技术                                   | 职责                             |
| -------------------------------------- | -------------------------------- |
| Node.js + TypeScript（ESM / NodeNext） | 服务端运行与编译                 |
| NestJS 12 + Express                    | HTTP 接口、模块装配、依赖注入    |
| Zod + Nest Standard Schema             | 输入校验与契约类型推导           |
| PostgreSQL                             | 业务数据、权限、版本与事务       |
| Redis                                  | 缓存与限流                       |
| RustFS                                 | 文档原件与附件存储               |
| Elasticsearch                          | 全文索引与关键词检索             |
| RabbitMQ                               | 异步文档处理、索引任务与事件投递 |
| LangChain.js                           | 文本分块、Embedding 与大模型调用 |
| LangGraph.js                           | 问答流程编排、证据检查与拒答分支 |
| Nest Logger + @nestjs/observe          | 结构化日志与链路追踪             |
| Vitest + Oxlint                        | 自动化测试与静态检查             |

向量存储待验证后在 PostgreSQL + pgvector 与 Elasticsearch 中择一，避免重复维护向量索引。

## 代码组织

1. 沿用 NestJS 模块化单体，不引入 DDD。入口和装配留在 `src/main.ts`、`app.*`。业务放 `src/modules/<业务名>/`，按需创建文件。
2. `src/infrastructure/{es,postgresql,rabbitmq,redis,storages}` 只管理客户端、连接和通用操作，禁止依赖业务模块。
3. Controller 校验输入并提取认证身份，Consumer 校验消息。两者只委派本模块 Service，禁止采信请求体中的身份和权限。
4. Service 负责授权、业务规则和事务范围。Repository 负责本模块 SQL、索引和数据映射，禁止跨模块读写数据。
5. 跨模块按下表 imports 目标 Module，注入其 exports 的 Service。仅共享公开签名类型和事件，禁止重复注册、导入私有实现或用 `forwardRef()` 绕过循环依赖。

| 模块      | 职责                       | 可直接调用                  |
| --------- | -------------------------- | --------------------------- |
| identity  | 账号、部门、角色           | 无                          |
| access    | 授权与撤权                 | identity                    |
| knowledge | 知识库、原件、审核与版本   | access                      |
| indexing  | 解析、分块、向量与全文索引 | knowledge                   |
| search    | 混合检索与排序             | access、knowledge、indexing |
| qa        | 问答、会话与引用           | search、knowledge、access   |
| feedback  | 反馈与修订任务             | qa、knowledge、access       |
| audit     | 订阅审计事件、记录与查询   | access                      |

### 循环依赖检查

- 新增 A → B 前，按上表核对方向并沿 B 的依赖查找 A。若可达，禁止合入。分别检查文件导入、Nest imports 和 Provider 注入，模块内部也要检查。
- knowledge 用 outbox 发索引任务，indexing 单向回报 knowledge。feedback 主动查询发布结果。access 不回调业务模块。事件消费不得无条件重发原任务。
- 禁止用动态查找或跨表访问绕过依赖限制。修改模块或消息流程时按[循环依赖分析](../../docs/space/feature0/4.循环依赖.md)验证启动、重复投递和终止条件。

## 命名与接口

6. 文件用 `kebab-case.职责.ts`，类用 PascalCase，如 `knowledge.service.ts` 和 `KnowledgeService`。NodeNext ESM 相对导入写 `.js`，纯类型用 `import type`。
7. 变量和方法用 camelCase，方法以动词开头，布尔值以 is、has、can、should 开头。环境变量用 UPPER_SNAKE_CASE。
8. 沿用 `/api/feature/{project}/`。URL 参数用 snake_case，读、建、改分别用 GET、POST、PUT。
9. 请求和响应字段用 camelCase，数字 ID 返回字符串，分页用 cursor。非私有 Zod Schema 和推导类型统一从 `@weagent/contracts` 导入，私有 Schema 就近定义在所属模块目录，禁止单建 `schema/`。使用 Nest Standard Schema 参数装饰器校验输入。

## Identity 常量规范

- 请求路径直接在 `@Controller()`、`@Get()`、`@Post()` 等路由装饰器中使用字符串字面量，不提取为常量。

- Identity 模块的业务字面量（如账号状态、令牌用途、限流阈值、有效期和错误提示）统一按业务放在 `src/modules/identity/constants/<业务名>.constants.ts`，即使仅使用一次也通过常量引用。共享契约已有的值从 `@weagent/contracts` 引用，避免重复定义。
- 常量名和成员名使用大写下划线。枚举类值使用对象配合 `as const`，例如在 `account.constants.ts` 中定义 `export const ACCOUNT_STATUS = { PENDING: 'pending', ACTIVE: 'active', DISABLED: 'disabled' } as const;`，使用时写 `ACCOUNT_STATUS.PENDING`。

## 注释规范

- 常量上方使用多行 `/** ... */` 说明用途，涉及数值时注明单位或取值范围。多处共用的策略要写明适用场景。
- 参照 Session 模块，在 Service、Repository 的公开和私有方法上方用多行 `/** ... */` 简述用途，必要时补充调用约束或特殊返回值。
- 方法内用 `//` 说明关键步骤和设计原因，重点解释事务、并发及安全边界。注释使用简洁中文，避免逐行复述代码。

## 异常与日志

10. HTTP 边界用 Nest 内置异常。参数错误、未认证、无权限、不存在、冲突分别返回 400、401、403、404、409。
11. 全局过滤器保留已知状态码，统一返回 `{"detail":"安全提示"}`。未知异常返回 500，隐藏堆栈、SQL 和上游响应。
12. 仅为恢复、转换或补充上下文而 catch。收窄 unknown，保留 cause，失败回滚并抛出，finally 释放手动获取的资源。
13. 用 `new Logger(当前类.name)`，禁用 console。debug 记调试，log 记状态变化，warn 记重试，error 记最终失败。
14. 复用 Observe，结构化记录 event、requestId 或 jobId、attempt、durationMs。失败堆栈仅在入口边界脱敏记录一次。
15. 禁止记录凭证、完整请求体、文档正文、提示词和完整问答。密钥只从运行时配置读取。

## 并发与数据一致性

16. 单例 Provider 不保存用户、权限、事务连接或问答状态。通过参数或请求上下文传递。
17. Promise 必须 await、return 或显式处理失败。禁止 `forEach(async ...)`。独立任务限并发，使用 allSettled 时处理每个失败项。
18. 全文和向量检索均过滤权限与现行版本。生成前、返回前复核证据，访问历史、引用和下载时重新判权。
19. 发布在事务内加行锁或按版本条件更新，复核审核通过且索引就绪。冲突返回 409，失败保留旧版。
20. 版本和 outbox 同事务写入。RabbitMQ 设置 `noAck: false`，按版本、步骤、代次幂等处理，忽略过期回执。持久化后确认，暂时失败限次退避，永久失败或重试耗尽转死信。

## PostgreSQL

新增或修改表、迁移、索引、Repository 查询前，先读 [数据库性能规范](../../docs/space/feature0/3.数据库性能规范.md)。按查询设计索引，评估增长与保留期，列表使用稳定复合游标。提交时附执行计划或说明未验证原因。

## 验证

在仓库根目录按改动运行 `pnpm --filter server exec tsc --noEmit` 和 `pnpm --filter server run <lint|test|test:e2e|build>`（逐项替换脚本名）。使用 Oxlint、Vitest。涉及权限、发布或消息时覆盖撤权、并发冲突、重复与乱序投递。报告未运行项。
