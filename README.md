# Repo Watchlist · GitHub 仓库收藏板

个人收藏的 GitHub 仓库列表。**HTML 渲染多分类 JSON 数据，GitHub Pages 托管**。
日常在本地查到好用的仓库，写进 `data/` 下的 JSON 文件，`git push` 后页面自动更新。

在线地址：https://quanming1.github.io/awesome-repos/

## 项目结构

```
awesome-repos/
├── index.html          # 页面：渲染 + 分类导航 + 搜索 + 按 stars 排序
├── data/               # 数据：每个分类一个 JSON 文件（不要无限膨胀单个文件）
│   ├── ai-agents.json      # AI Agent 方向
│   ├── dev-tools.json      # 开发工具 / 代码理解
│   ├── code-review.json    # 代码审查与安全
│   ├── sre-ops.json        # 运维 / 可观测
│   └── mcp.json            # MCP 生态
└── README.md
```

## JSON 数据格式

每个分类文件结构如下（`repos` 数组按需追加，`updated_at` 记得更新）：

```json
{
  "updated_at": "2026-08-12",
  "repos": [
    {
      "name": "owner/repo",
      "url": "https://github.com/owner/repo",
      "stars": 1234,
      "description": "一句话说明这个仓库是干嘛的（中文优先）",
      "language": "Go",
      "updated": "2026-08-01",
      "topics": ["tag1", "tag2"]
    }
  ]
}
```

字段说明：
- `name` / `url` — 必填，仓库完整名与链接
- `stars` / `language` / `updated` — 可选，GitHub 仓库页右侧可见，用于卡片展示
- `description` — 可选，建议自己写一句中文说明，比英文 README 描述更直观
- `topics` — 可选，标签数组，页面会渲染成 chip 并参与搜索

## 日常使用流程

1. 在 GitHub / 搜索引擎 / 本工具对话中查到一个好仓库
2. 打开对应分类的 `data/<分类>.json`，在 `repos` 数组里加一条（格式见上）
3. 提交推送：

```bash
cd E:\awesome-repos
git add data/xxx.json
git commit -m "add: owner/repo - 一句话"
git push
```

4. GitHub Pages 自动重新部署（约 1 分钟），刷新页面即可看到

## 新增分类

1. 新建 `data/新分类.json`（用上面的格式）
2. 在 `index.html` 顶部的 `CATEGORIES` 数组加一行：
   ```js
   { key: "新分类", label: "显示名称" }
   ```
3. push 即可

## 小技巧

- `gh api repos/owner/repo --jq '{name: .full_name, stars: .stargazers_count, language: .language, updated: .updated_at, desc: .description, topics: .topics}'`
  可以快速拿到一个仓库的字段，方便填 JSON
- 本地预览：在项目根目录运行 `python -m http.server 8000`，打开 http://localhost:8000
  （直接双击打开 index.html 会因浏览器 CORS 限制无法加载 JSON）
