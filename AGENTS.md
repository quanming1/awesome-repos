# AGENTS.md — 本仓库的 AI Agent 维护指令

> 本文件是给 AI Agent（ftre / Cursor / Claude Code 等）维护此仓库时的行为规范。
> 目标：**仓库收藏板** — React 页面渲染 `data/` 下的分类 JSON，GitHub Pages 托管，日常把查到的好仓库写进 JSON 推送即可。

## 仓库结构与职责

| 路径 | 职责 | 谁改 |
|---|---|---|
| `data/meta.json` | 分类索引：key / label / files（支持分片） | 新增分类、改名分类 |
| `data/<key>.json` | 某分类的仓库列表 | 日常加仓库 |
| `apps/web/src/db/db.ts` | **IndexedDB 收藏数据层**（Dexie：favorites 表 / CRUD / 订阅） | 收藏功能改动 |
| `apps/web/src/*` | React 应用（页面逻辑/样式/数据加载/收藏 UI） | 页面功能改动 |
| `.github/workflows/deploy.yml` | 自动构建 + 部署 Pages | 部署改动 |
| `README.md` / `AGENTS.md` | 文档 | 结构性变化时同步更新 |

## JSON 协议 v2（强制遵守）

### 分类数据文件 `data/<key>.json`

```json
{
  "schema": 2,
  "updated_at": "YYYY-MM-DD",
  "repos": [
    {
      "name": "owner/repo",
      "url": "https://github.com/owner/repo",
      "stars": 1234,
      "description": "readme 摘要（可选，可自动抓取）",
      "note": "个人描述：是什么/解决什么问题/适合谁用（可选，页面优先展示，建议 2-3 句）",
      "language": "Go",
      "updated": "YYYY-MM-DD",
      "topics": ["tag1", "tag2"]
    }
  ]
}
```

规则：
- `schema` 必须是 `2`；`updated_at` 每次改动都要更新为当天日期
- `repos` 是数组；条目 `name`（owner/repo）全局唯一，不得重复
- `note` 是**个人描述**（区别于 readme 的 `description`），页面优先展示 `note`；建议写 2-3 句说清这仓库是什么、解决什么问题、适合谁用，不要只抄英文 README
- 新增条目插到数组末尾即可（页面会按 stars 排序，顺序无所谓）
- `description` 是 readme 摘要（可留空或自动抓取）；真正要写的个人理解放 `note`
- 不要修改已有条目的 `name`/`url`（会破坏去重）；其他字段（stars/note/description 等）可更新

### 分片规则（防止单文件无限膨胀）

- 单个分类文件 `repos` 超过 **150 条**时，拆分为 `data/<key>/1.json`、`data/<key>/2.json`…
- 每个分片结构同分类文件；分片之间按 name 去重（页面合并时去重）
- 分片文件列表必须登记在 `data/meta.json` 对应分类的 `files` 数组里（按顺序）
- 拆分后原单文件删除；`updated_at` 取所有分片中最新的

### 分类索引 `data/meta.json`

```json
{
  "schema": 2,
  "updated_at": "YYYY-MM-DD",
  "categories": [
    { "key": "ai-agents", "label": "AI Agent", "files": ["data/ai-agents.json"] }
  ]
}
```

- `key` 唯一、小写短横线命名（如 `ai-agents`）；`label` 是页面显示的标题
- 新增分类：加一个 category 项 + 新建对应数据文件；**页面代码无需改动**（分类由 meta 驱动）

## 本地收藏（IndexedDB）约定

- 数据层唯一入口：`apps/web/src/db/db.ts`。**任何收藏操作（增/删/清空/查询/订阅）都走这里**，不要直接操作 Dexie 实例 `db`，不要另起 localStorage 方案存收藏
- 表 `favorites`：主键 `name`（= 仓库名，协议全局唯一）；字段为仓库快照 + `favoritedAt`（收藏时间，列表按此倒序）
- 收藏是**浏览器本地行为**：不写回 `data/` JSON、不参与分片规则、不随 git 提交；换浏览器/清缓存即丢失（刻意设计，见 README）
- UI 层状态统一用 `src/hooks/useFavorites.ts`（订阅 db 变更自动刷新）；按钮组件用 `src/components/FavoriteButton.tsx`（三视图共用）
- 展示时 `mergeFavorite()` 合并数据源最新字段：数据源有的字段以数据源为准，仓库下架则回退快照
- 测试：fake-indexeddb polyfill 在 `src/test/setup.ts` 全局注入；每个涉及收藏的测试文件 beforeEach 必须 `db.favorites.clear()` 隔离
- 组件库 **Mantine v9**：主题在 `src/theme.ts`（主色对齐掘金蓝）；新增交互组件优先用 Mantine，深度定制的存量组件（虚拟列表/分页/三视图）保持自研

## 日常任务：添加一个仓库

1. 判断分类：找不到合适分类 → 新增分类（见上）；模棱两可 → 看仓库主要解决什么问题
2. 打开 `data/<key>.json`，末尾追加一条（协议见上）；更新 `updated_at`
3. 需要字段但不知道值时：`gh api repos/owner/repo --jq '{name: .full_name, stars: .stargazers_count, language: .language, updated: .updated_at, desc: .description, topics: .topics}'`
4. 不要动 `apps/web`、`deploy.yml`，除非任务明确涉及
5. 提交信息格式：`add: owner/repo - 一句话`

## 构建与部署

- 包管理器：**Bun**（根目录 `package.json` 的 `workspaces` 字段，workspace 为 `apps/*`）
- 本地构建：`bun run build`（= `tsc -b && vite build`（rolldown-vite），产物在 `apps/web/dist`）
- 本地预览带数据：`bun run build && cp -r data apps/web/dist/data && bun run preview`
- 代码检查：`bun run lint`（oxlint）；测试：`bun run test`（bun test，串行 `--parallel=1`）
- 部署：push 到 `main` 自动触发 `.github/workflows/deploy.yml`（lint → test → build → copy data → deploy-pages）
- 改动后必须本地 `bun run lint && bun run build && bun run test` 通过再提交

## 禁止事项

- 不删除 / 不重命名已有仓库条目（`name`/`url`）
- 不改变 `schema` 版本号，除非协议升级并同步更新 `apps/web/src/types.ts` 与页面逻辑
- 不把 JSON 塞进单个无限膨胀的文件 — 超 150 条必须分片
- 不提交 `node_modules`、`dist`、`bun.lock` 之外的大文件（`.gitignore` 已排除，注意别 `git add -f`）
- 不擅自改部署方式（Pages 已配置为 GitHub Actions 部署）
