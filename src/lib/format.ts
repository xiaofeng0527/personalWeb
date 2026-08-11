// 展示层格式化辅助（服务端/客户端通用，纯函数）

// 服务端相对时间（避免 hydration 不一致：固定用服务器基准，客户端不再重算）
export function formatRelative(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const day = 24 * 60 * 60 * 1000;
  if (diff < day) return "今天";
  if (diff < 2 * day) return "昨天";
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  if (diff < 30 * day) return `${Math.floor(diff / (7 * day))} 周前`;
  if (diff < 365 * day) return `${Math.floor(diff / (30 * day))} 个月前`;
  return `${Math.floor(diff / (365 * day))} 年前`;
}

// 绝对日期（YYYY-MM-DD）
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// 项目状态: 规范值 → 中文标签
export const STATUS_MAP: Record<string, string> = {
  live: "已上线",
  development: "开发中",
  concept: "构思中",
};

// 项目类型: 规范值 → 中文标签
export const TYPE_LABEL: Record<string, string> = {
  website: "网站",
  app: "应用",
  design: "设计",
  other: "其他",
};

// 动态分类: 规范值 → 中文标签
export const CATEGORY_LABEL: Record<string, string> = {
  tech: "技术",
  product: "产品",
  ai: "AI",
  other: "其他",
};

// 动态类型: 原创 / 转载
export const KIND_LABEL: Record<string, string> = {
  original: "原创",
  repost: "转载",
};

// 技能分类白名单 (后台管理设计 §5.2) — 顺序即后台分组展示顺序
export const SKILL_CATEGORIES = ["frontend", "backend", "ai", "tool"] as const;
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

// 技能分类 → 中文标签
export const SKILL_CATEGORY_LABEL: Record<string, string> = {
  frontend: "前端",
  backend: "后端",
  ai: "AI",
  tool: "工具",
};

// 动态类型白名单 (后台管理设计 §5.4) — original=原创 / repost=转载
export const ARTICLE_KINDS = ["original", "repost"] as const;
export type ArticleKind = (typeof ARTICLE_KINDS)[number];

// 动态分类白名单 (后台管理设计 §5.4) — 顺序即前台 tab 顺序
export const ARTICLE_CATEGORIES = ["tech", "product", "ai", "other"] as const;
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

// 派生 No.x 徽章（按 1-based 序号）
export function numBadge(i: number): string {
  return String(i + 1).padStart(2, "0");
}

// 评论状态白名单 (后台管理设计 §5.6) — pending=待审 / approved=已通过 / spam=垃圾
export const COMMENT_STATUSES = ["pending", "approved", "spam"] as const;
export type CommentStatus = (typeof COMMENT_STATUSES)[number];

// 评论状态 → 中文标签（后台评论管理分组标题/徽章）
export const COMMENT_STATUS_LABEL: Record<string, string> = {
  pending: "待审核",
  approved: "已通过",
  spam: "垃圾",
};
