# Repo Watchlist · GitHub 仓库收藏板

个人收藏的 GitHub 仓库列表。**React 渲染多分类 JSON 数据，GitHub Pages 托管**。
日常在本地查到好用的仓库，写进 `data/` 下的 JSON 文件，`git push` 后 Actions 自动构建部署，页面分钟级更新。

在线地址：https://quanming1.github.io/awesome-repos/

## 技术栈

- **Bun**（包管理 / 运行时 / 测试运行器，workspace）
- **React 19 + TypeScript**
- **Mantine v9** 组件库（主题主色对齐掘金蓝 `#1e80ff`）
- **Dexie**（IndexedDB 封装，本地收藏持久化）
- **rolldown-vite**（Vite 兼容层，Rolldown 引擎 + Oxc 解析，构建极快）
- **oxlint**（Oxc 生态 linter）
- **bun test** + jsdom（单元测试 / 冒烟测试 / 覆盖率）
- **@tanstack/react-virtual** 虚拟列表
- **GitHub Actions** 自动构建部署 Pages

## 页面特性

- **左右架构布局**：左侧边栏（搜索/分类/视图/主题/收藏入口）+ 右侧内容区独立滚动，一屏可见更多内容
- **本地收藏（IndexedDB）**：三视图仓库均可 ☆ 收藏；「我的收藏」视图按收藏时间倒序展示（快照合并最新数据），支持取消 / 清空 / 搜索；数据仅存于本浏览器，跨设备不同步、不写回 JSON
- **三视图切换**：卡片 / 列表 / 表格（工具栏切换，localStorage 记忆）
- **稀土掘金风格 UI**，亮/暗主题切换（默认亮色，localStorage 记忆）
- 分类导航（由 `meta.json` 驱动，新增分类不用改代码）
- 关键词搜索（名称 / 描述 / 个人备注 / 标签）
- 按 stars 排序、分页 + 虚拟列表（大数据量流畅）
- 骨架屏加载、响应式（窄屏自动降级为上下布局）

## 项目结构

```
awesome-repos/
├── apps/
│   └── web/                # React 应用（rolldown-vite + TS）
│       ├── src/
│       │   ├── App.tsx         # 主页面：状态、过滤、分页、三视图、收藏视图联动
│       │   ├── api.ts          # 数据加载：meta → 分类懒加载 → 分片合并 → 缓存
│       │   ├── db/db.ts        # IndexedDB 收藏数据层（Dexie：schema / CRUD / 订阅）
│       │   ├── lib/utils.ts    # 纯函数：过滤/排序/分页（可单测）
│       │   ├── hooks/          # useTheme / useViewMode / useFavorites
│       │   ├── theme.ts        # Mantine 主题（掘金蓝主色 + 暗色色板）
│       │   ├── components/     # RepoCard / FavoriteButton / Pagination / Controls / Skeleton / 视图组件
│       │   └── *.test.ts(x)    # 单测 + App 冒烟测试
│       ├── bunfig.toml         # bun test 配置（preload setup / coverage）
│       └── vite.config.ts      # rolldown-vite 配置
├── data/                   # 数据（协议 v2，见下）
│   ├── meta.json               # 分类索引（label 与文件列表，支持分片）
│   └── <分类>.json             # 各分类仓库列表
├── .github/workflows/deploy.yml  # 测试 + 构建 + 部署 Pages
├── CHANGELOG.md            # 版本变更记录（JSON 数据变更不入此文件）
└── AGENTS.md               # AI Agent 维护本仓库的指令
```

## JSON 协议 v2

### `data/meta.json` — 分类索引

```json
{
  "schema": 2,
  "updated_at": "2026-08-12",
  "categories": [
    { "key": "ai-agents", "label": "AI Agent", "files": ["data/ai-agents.json"] }
  ]
}
```

`files` 支持**分片**：分类超过 150 条时拆成 `data/<key>/1.json`、`2.json`…，页面自动合并去重。

### 分类数据文件

```json
{
  "schema": 2,
  "updated_at": "2026-08-12",
  "repos": [
    {
      "name": "owner/repo",
      "url": "https://github.com/owner/repo",
      "stars": 1234,
      "description": "readme 摘要（可选）",
      "note": "个人描述：这仓库是什么、解决什么问题、适合谁用（可选，页面优先展示）",
      "language": "Go",
      "updated": "2026-08-01",
      "topics": ["tag1", "tag2"]
    }
  ]
}
```

字段说明：
- `name` / `url` — 必填
- `note` — **个人描述**（自己写的，区别于 readme 的 `description`），建议 2-3 句说清是什么/解决什么问题/适合谁，页面展示优先用 `note`
- `description` — readme 摘要（可选）
- `stars` / `language` / `updated` — 可选，卡片/表格展示
- `topics` — 可选，标签 chip + 参与搜索

## 日常使用流程

```bash
# 1. 查到好仓库 → 编辑对应 data/<分类>.json（按上面格式加一条，更新 updated_at）
# 2. 提交推送（自动触发测试 + 构建 + 部署）
cd E:\awesome-repos
git add data/
git commit -m "add: owner/repo - 一句话"
git push
# 3. 约 1-2 分钟后刷新 https://quanming1.github.io/awesome-repos/
```

快速拿仓库字段：

```bash
gh api repos/owner/repo --jq '{name: .full_name, stars: .stargazers_count, language: .language, updated: .updated_at, desc: .description, topics: .topics}'
```

## 开发

```bash
bun install          # 安装依赖（生成 bun.lock）
bun run dev          # 本地开发
bun run build        # 类型检查 + 构建（rolldown-vite）
bun run preview      # 预览构建产物
bun run lint         # oxlint 代码检查
```

本地预览带数据：`bun run build && cp -r data apps/web/dist/data && bun run preview`

## 测试与覆盖率

```bash
bun run test             # 单元测试 + 冒烟测试（bun test，串行）
bun run test:watch       # 监听模式
bun run test:coverage    # 带覆盖率（输出 text + lcov 到 apps/web/coverage/）
```

- 覆盖数据层（分片合并/去重/缓存、IndexedDB 收藏 CRUD/幂等/订阅）、工具函数（过滤/排序/分页/时间格式化）、组件（卡片/分页/收藏按钮）、hooks（主题/收藏）、App 冒烟（加载/note/分类/视图/收藏全流程/清空 Modal/错误态）
- 行覆盖率 **99.54%**（65 个用例）
- 说明：bun test 使用 `--parallel=1` 串行（bun 多 worker 并发时 jsdom 全局状态共享污染，勿直接 `bun test` 并行跑）；测试环境由 `src/test/setup.ts` 手动搭建（jsdom + jest-dom + 布局 mock + fake-indexeddb）
- CI 中每次 push 自动跑 lint + test + 覆盖率，失败即中止构建部署；覆盖率报告作为 artifact 可下载

## 本地收藏（IndexedDB）

- 数据存在浏览器 **IndexedDB**（Dexie 封装，库名 `awesome-repos`，表 `favorites`），**仅本浏览器本设备**：换浏览器/清缓存会丢，跨设备不同步——这是刻意设计（收藏属于个人浏览行为，不污染公开 JSON 数据）
- 收藏时保存仓库快照（名称/链接/stars/描述/标签 + 收藏时间），展示时优先合并数据源最新字段（数据源更新后 stars/note 跟随最新，仓库下架则回退快照）
- 数据层唯一入口：`apps/web/src/db/db.ts`（新增收藏操作一律走这里，不要直接碰 Dexie 实例）

## 版本管理

- 版本号：根与 `apps/web` 的 `package.json` 同步（语义化版本）
- 变更记录：`CHANGELOG.md`（**仅记录工程变更，`data/` JSON 数据变更不入此文件**）
- 发版：更新版本号 + CHANGELOG 后，`git tag vX.Y.Z && git push --tags`

## 部署

`.github/workflows/deploy.yml`：push 到 main 自动执行 `test → build → cp data → deploy-pages`。
GitHub Pages 已配置为 **GitHub Actions 部署**（Settings → Pages → Source: GitHub Actions）。

## 维护约定

数据协议、分类/分片规则、测试要求、构建命令等：见 **[AGENTS.md](./AGENTS.md)**（AI Agent 维护时必读）。
