# Changelog

> 版本变更记录。**约定：`data/` 下的 JSON 数据增删改不进入本文件**（那属于数据维护，不是项目版本变更）。
> 仅记录代码、结构、功能、构建、测试等工程层面的变化。

## [2.3.0] - 2026-08-12

### 新增
- **本地收藏功能（IndexedDB + Dexie）**：三视图（卡片/列表/表格）仓库上均有 ☆ 收藏按钮；侧边栏新增「我的收藏」入口（带数量 Badge）与统计；收藏视图按收藏时间倒序展示（快照合并数据源最新字段），支持取消收藏、清空（Modal 确认）、收藏时间显示、搜索过滤
  - 数据仅存于浏览器本地（`favorites` 表，主键 = 仓库名，快照 + `favoritedAt`），跨设备不同步、不写回 GitHub JSON
  - 幂等收藏（重复收藏刷新快照、保留原收藏时间）；get→put 同一事务，并发安全；收藏按钮防重入（快速连点不会走错分支）
- **引入 Mantine v9 组件库**（`@mantine/core@9.5.1`，peer `react ^19.2.0` 精确匹配）：主题主色对齐掘金蓝 `#1e80ff`（含暗色色板），渐进式接入——新功能（收藏按钮/清空 Modal/Badge/空态/骨架屏/搜索框）使用组件库，深度定制的存量组件（虚拟列表/分页/三视图切换）保留自研
- 测试新增 10 个用例（共 65 个）：收藏数据层（快照/幂等/事务/订阅/防别名）、hook（toggle/remove/clear/卸载退订）、三视图收藏联动、清空 Modal 取消分支、统计数字、加载失败错误态、分页省略号与 ‹› 回调；行覆盖率 99.54%

### 变更
- 收藏视图排序按收藏时间倒序（最新在前），与数据层语义一致
- `Pagination` 复用 `utils.pageItems`（消除双实现：此前单测覆盖的边界窗口算法在生产中未被使用）
- `mergeFavorite` 回退分支 topics 防御性拷贝；IndexedDB 读取失败不再阻塞 UI（空列表兜底）

### 修复
- 测试隔离：`App.test` 补 `clearCache()`（api 模块级缓存串行下跨文件复用）
- `main.tsx` 样式导入顺序（自研 `index.css` 最后，避免 Mantine 全局 body 样式覆盖掘金主题变量）
- 搜索框补 `aria-label`；清理死 CSS（`--sk`/`.sk*`）、死类（`.skeleton-card`）、冗余 `.fav-row` 样式（复用 `.list-row`）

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
