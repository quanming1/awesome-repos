# Changelog

> 版本变更记录。**约定：`data/` 下的 JSON 数据增删改不进入本文件**（那属于数据维护，不是项目版本变更）。
> 仅记录代码、结构、功能、构建、测试等工程层面的变化。

## [2.2.0] - 2026-08-12

### 变更（技术栈升级）
- **包管理：pnpm → Bun**（workspace 改用 `package.json` 的 `workspaces` 字段，`bun install` / `bun.lock`）
- **构建引擎：Vite → rolldown-vite**（Rolldown 引擎，内部基于 Oxc，构建提速约 6 倍：1.4s → 0.24s）
- **Lint：新增 oxlint**（Oxc 生态，0 配置起步，CI 强制执行）
- **测试：Vitest → bun test**（bun 内置运行器；jsdom 手动环境 + jest-dom matchers 扩展 + 显式 cleanup）
- 测试并发：`--parallel=1` 串行规避 bun 多 worker 下 jsdom 全局共享污染（39 用例 5s 内完成）
- CI（deploy.yml）：pnpm → oven-sh/setup-bun，新增 lint 步骤

## [2.1.1] - 2026-08-12

### 变更
- **UI 改为左右架构**：左侧边栏（品牌/统计/搜索/分类导航/视图切换/主题开关/数据源链接）+ 右侧内容区独立滚动，横向空间利用更充分，一屏可见更多内容
- 窄屏（≤768px）自动降级为上下布局
- 表格视图表头 sticky 固定

## [2.1.0] - 2026-08-12

### 新增
- **三视图切换**：卡片 / 列表 / 表格，工具栏切换，localStorage 记忆（`rw-view`）
- **JSON 协议增强**：仓库条目新增可选 `note` 字段（个人一句话描述，区别于 readme 的 `description`），页面展示优先 `note`
- **稀土掘金风格 UI**：主色 `#1e80ff`、浅色底、卡片/列表/表格全新样式，亮暗主题均适配
- **单元测试 + 冒烟测试**：Vitest + Testing Library，41 个用例覆盖数据层、工具函数、组件与 App 冒烟
- **测试覆盖率报告**：`pnpm test:coverage`（v8 provider，html + lcov），CI 自动生成并上传 artifact
- **CHANGELOG 与版本管理**：本文件 + git tag（`v2.1.0`）

### 变更
- 重构工具函数至 `src/lib/utils.ts`（过滤/排序/分页页码，纯函数可单测）
- `VirtualRepoList` 泛化为 `VirtualContainer`（render-prop，卡片/列表共用）
- 分页页码算法：边界页窗口扩至 3 个

### 修复
- 无

## [2.0.0] - 2026-08-12

### 新增
- **pnpm monorepo** 结构（`apps/*` workspace）
- **React 19 + TypeScript + Vite** 重写页面（原静态 HTML）
- **亮/暗主题切换**（默认亮色，localStorage 记忆 `rw-theme`，首帧无闪烁）
- **分页**（每页 100 条）+ **虚拟列表**（@tanstack/react-virtual）
- **JSON 协议 v2**：`data/meta.json` 分类索引（label 移出代码、支持分片）、分类文件 `schema:2`
- **GitHub Actions 自动部署** Pages（push main → 构建 → copy data → deploy-pages）
- `AGENTS.md` 项目级 AI Agent 维护指令

### 变更
- 页面从原生 JS 单文件迁移至 React 组件化
- 部署方式由「main 分支静态文件」切换为「GitHub Actions 构建产物」

## [1.0.0] - 2026-08-12

### 新增
- 首个版本：静态 HTML 渲染 5 个分类 JSON（30 个仓库种子数据）
- GitHub Pages 部署（main 分支根目录）
