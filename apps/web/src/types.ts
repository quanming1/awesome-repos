/** JSON 协议 v2 类型定义 */

export interface Repo {
  name: string
  url: string
  stars?: number
  /** readme 摘要（可选，自动抓取） */
  description?: string
  /** 个人描述：自己写的一句话，说明这个仓库解决什么问题（非 readme） */
  note?: string
  language?: string
  updated?: string
  topics?: string[]
}

/** 单个分类数据文件（支持分片：一个分类可拆成多个文件，页面按 files 顺序合并） */
export interface CategoryFile {
  schema: number
  updated_at: string
  repos: Repo[]
}

/** meta.json 中的分类索引项 */
export interface CategoryMeta {
  key: string
  label: string
  files: string[]
}

/** 仓库根 data/meta.json */
export interface Meta {
  schema: number
  updated_at: string
  categories: CategoryMeta[]
}

/** 加载完成的一个分类 */
export interface LoadedCategory {
  key: string
  label: string
  repos: Repo[]
  updatedAt: string
}
