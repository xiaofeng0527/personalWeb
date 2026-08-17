# 开发计划 - MVP

> MVP 阶段任务分解与排期（动态站架构，详见技术架构设计 §14）。
> 目标：约 4-6 周上线「展示层 + 管理员后台」全栈个人站。

## MVP 阶段划分

| 阶段 | 内容 | 状态 |
|---|---|---|
| MVP-1 | 项目初始化（Next.js14 + Tailwind + Prisma + Auth.js + Swiper 脚手架） | ✅ 完成 |
| MVP-2 | 数据库建模 + 认证（8 模型 + Prisma client + seed + Auth.js v5 + 中间件守卫 + 登录页） | ✅ 完成 |
| MVP-3 | 展示层（首页 7 段 + 联系弹窗落库 + 动态列表/详情 + 自建评论 + 公开 API） | ✅ 完成 |
| MVP-4 | 管理员后台 CRUD（Work/Skill/Profile/Article/Review/Comment 管理 + 联系消息查看） | ✅ 完成（v1.3.0） |
| M5 | 部署 Vercel + Turso + SEO/验收 | ⏳ 待开始 |

## MVP-3 功能清单（已完成）

| 功能 | 说明 | 状态 |
|---|---|---|
| 首页 7 段 | Hero / 数据看板 / 经历时间轴 / 技能雷达+技术栈墙 / 项目 Cover Flow / 动态引导 / 评价 | ✅ |
| 布局 chrome | 导航(滚动态/active/移动汉堡) / 滚动进度 / FAB 栈 / 联系弹窗 | ✅ |
| 联系弹窗 | 4 字段 + 校验 + IP 限频，落库 ContactMessage | ✅ |
| 动态列表 | /articles，tab 筛选 + 无限滚动（IntersectionObserver） | ✅ |
| 动态详情 | /articles/[id]，正文 + 评论区 | ✅ |
| 自建评论 | 提交→pending，审核后展示（approved） | ✅ |
| 公开 API | POST /api/v1/contact、POST /api/v1/comments、GET /api/v1/articles | ✅ |
| 无障碍 | 系统字体栈 / 响应式 / prefers-reduced-motion 全套 | ✅ |

## 开发顺序（实际执行）

### MVP-1 基础设施
1. Next.js 14 App Router + Tailwind + TS 脚手架
2. Prisma + Turso/SQLite + Auth.js v5 依赖
3. 全局 CSS 变量（极光主题）+ 根布局

### MVP-2 数据与认证
4. schema 8 模型 + db 单例 + seed
5. Auth.js Credentials + bcrypt + JWT
6. middleware 守卫 /admin + 登录页

### MVP-3 展示层（本次完成）
7. 首页 Server 组件读库（revalidate=60）+ 7 段组件
8. 布局 chrome（Navbar/ScrollProgress/FabStack/ContactModal + useContact）
9. 视觉系统迁移（原型 CSS 并入 globals.css，补汉堡菜单/技术栈墙）
10. 动态列表页（tab + 无限滚动）
11. 动态详情页 + 评论组件
12. 公开 API（contact / comments / articles）
13. 构建验证 + 冒烟测试通过

### MVP-4 后台（下一步）
14. /admin 布局 + 侧边导航
15. 各模块 CRUD（Work/Skill/Profile/Article/Review）
16. 评论审核（pending→approved/spam）、联系消息查看
17. AuditLog 记录关键操作

## 里程碑

| 里程碑 | 目标 | 验收 |
|---|---|---|
| M1 基础就绪 | MVP-1 完成 | 脚手架 + 空页面可跑 |
| M2 数据闭环 | MVP-2 完成 | 登录守卫 + seed 数据就位 |
| M3 展示上线 | MVP-3 完成 | 首页/动态/评论/联系全通，构建通过 |
| M4 后台 | MVP-4 完成 | 管理员可维护全部内容 |
| M5 部署 | 部署 Vercel | 线上可访问 + 验收通过 |

## 风险与应对

| 风险 | 应对 |
|---|---|
| 沙箱 safe-delete 拦截相对路径删除 | dev/prisma 命令用 `env -u ...` 关闭 shim；详见 `docs/05-运维/本地开发环境注意.md` |
| Swiper coverflow 错位 | slide 固定宽 + flex-shrink:0 + 容器固定高（已沉淀） |
| Auth.js edge 运行时引入 bcryptjs | authorize 内动态 import，避开边缘打包 |
| 评论/联系审核流 | 默认 pending，后台 MVP-4 审核 |

## 进度快照

- 2026-08-12：MVP-3 视觉打磨（v1.4.0）。作品海报式卡片 + 两侧悬浮切换按钮 + 导航重排（动态降级次级入口）+ 首页动态 3 篇预览卡 + SEO metadata + stats 对比度；commit `74e716e` 已推 `origin/main`。移动端专项打磨暂缓。
- 2026-08-07：MVP-4 完成（v1.3.0）。管理员后台九阶段（A 基础 / B 项目 / C 技能 / D 动态 / E 资料 / F 评价 / G 评论+消息 / H 审计 / I 验收）全部完成，`build:check` 35 路由 + 33 项整合冒烟全绿。
- 2026-08-06：MVP-3 完成。首页 7 段 + 联系弹窗落库 + 动态列表/详情 + 自建评论 + 3 个公开 API，构建通过，冒烟测试全绿。
- 2026-08-05：MVP-2 完成。数据库建模 + 认证 + 中间件守卫 + 登录页，端到端登录验证通过。
- 2026-08-05（前）：MVP-1 完成。脚手架初始化。
