# Repo Watchlist · GitHub 仓库收藏板

个人收藏的 GitHub 仓库列表。**React 渲染多分类 JSON 数据，GitHub Pages 托管**。
日常在本地查到好用的仓库，写进 `data/` 下的 JSON 文件，`git push` 后 Actions 自动构建部署，页面分钟级更新。

在线地址：https://quanming1.github.io/awesome-repos/

## 技术栈

- **pnpm monorepo**（workspace：`apps/*`）
- **React 19 + TypeScript + Vite**（`apps/web`）
- **@tanstack/react-virtual** 虚拟列表
- **GitHub Actions** 自动构建部署 Pages

页面特性：亮/暗主题切换（默认亮色，localStorage 记忆）、分类导航、关键词搜索（名称/描述/标签）、按 stars 排序、分页 + 虚拟列表（大数据量流畅）、骨架屏加载、响应式。

## 项目结构

```
awesome-repos/
├── apps/
│   └── web/                # React 应用（Vite + TS）
│       ├── src/
│       │   ├── App.tsx         # 主页面：状态、过滤、分页、虚拟列表联动
│       │   ├── api.ts          # 数据加载：meta → 分类懒加载 → 分片合并 → 缓存
│       │   ├── types.ts        # JSON 协议 v2 类型定义
│       │   ├── hooks/useTheme.ts  # 主题 hook
│       │   └── components/     # RepoCard / VirtualRepoList / Pagination / Controls / Skeleton
│       └── vite.config.ts      # base: './'（子路径部署）
├── data/                   # 数据（协议 v2，见下）
│   ├── meta.json               # 分类索引（含 label 与文件列表，支持分片）
│   ├── ai-agents.json          # AI Agent
│   ├── dev-tools.json          # 开发工具
│   ├── code-review.json        # 代码审查与安全
│   ├── sre-ops.json            # 运维 / 可观测
│   └── mcp.json                # MCP 生态
├── .github/workflows/deploy.yml  # 自动构建 + 部署 Pages
└── AGENTS.md                # AI Agent 维护本仓库的指令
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

- `files` 支持**分片**：分类超过 150 条时拆成 `data/<key>/1.json`、`2.json`…，在 `files` 里按顺序列出，页面自动合并去重
- 分类的 `label` 由 meta 驱动，**新增/改名分类只需改 meta.json**，不用动代码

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
      "description": "一句话中文说明",
      "language": "Go",
      "updated": "2026-08-01",
      "topics": ["tag1", "tag2"]
    }
  ]
}
```

字段：`name`/`url` 必填；`stars`/`language`/`updated` 可选（卡片展示）；`description` 建议中文一句话；`topics` 可选（标签 chip + 参与搜索）。

## 日常使用流程

```bash
# 1. 查到好仓库 → 编辑对应 data/<分类>.json（按上面格式加一条，记得更新 updated_at）
# 2. 提交推送（自动触发构建部署）
cd E:\awesome-repos
git add data/
git commit -m "add: owner/repo - 一句话"
git push
# 3. 约 1-2 分钟后刷新 https://quanming1.github.io/awesome-repos/ 即可看到
```

快速拿仓库字段：

```bash
gh api repos/owner/repo --jq '{name: .full_name, stars: .stargazers_count, language: .language, updated: .updated_at, desc: .description, topics: .topics}'
```

## 开发

```bash
pnpm install          # 安装依赖
pnpm dev              # 本地开发（http://localhost:5173）
pnpm build            # 类型检查 + 构建到 apps/web/dist
pnpm preview          # 本地预览构建产物
```

本地预览注意：数据在仓库根 `data/`，开发时 Vite 的 `/data` 代理未配置，直接 `pnpm dev` 时页面加载不到 JSON。两种方式：
1. `pnpm build` 后 `cp -r data apps/web/dist/data && pnpm preview`
2. 或给 vite.config.ts 加一个 dev 代理（把 `/data` 指到仓库根）

## 部署

`.github/workflows/deploy.yml`：push 到 main 自动执行 `pnpm install --frozen-lockfile → pnpm build → cp -r data apps/web/dist/data → actions/deploy-pages`。
GitHub Pages 已配置为 **GitHub Actions 部署**（Settings → Pages → Source: GitHub Actions）。

## 维护约定

- 数据协议、分类规则、分片规则、构建命令等：见 **[AGENTS.md](./AGENTS.md)**（AI Agent 维护时必读）
