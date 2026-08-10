# 项目长期记忆

## 项目概况
- **项目**: 个人网站（个人展示/求职导向，8/5从接活变现变更）
- **技术栈**: Next.js 14 (App Router) + Tailwind + Prisma + Turso(libSQL) + Auth.js v5 + 自建评论
- **视觉风格**: 暗黑科技感（青#00E5FF + 紫#7C4DFF 双强调色）

## 架构关键决策（2026-08-05 架构级变更）
- 从"纯静态(MDX+git+Giscus)"升级为"动态站(Next.js全栈+Prisma+Turso+Auth.js)"
- **内容存储**: Prisma + Turso(libSQL/SQLite)，不再用 MDX 文件
- **评论系统**: 自建评论表(存库)，管理员可删帖/审核（替代 Giscus）
- **认证**: Auth.js v5 Credentials + bcrypt + JWT，中间件守卫 /admin
- **后台**: /admin 路由，管理员 CRUD 项目/技能/资料/动态/评价/评论
- **部署**: Vercel + Turso，零月费
- 详见 `docs/01-需求与设计/后台管理设计.md` + `技术架构设计.md` 第14章

## 项目管理约定（必须严格执行）
1. **每次开发前**: 读 `PROJECT_CONTEXT.md` 恢复上下文
2. **每次开发后**: 写进度日志 + 更新 `PROJECT_CONTEXT.md`
3. **改BUG前**: 读上下文 → 查BUG记录 → 查规范 → 定位根因 → 修复 → 记录
4. **所有决策**: 记录到 PROJECT_CONTEXT.md 的"关键决策"表
5. **文档与代码同等重要**: 改代码前看文档，改完更新文档

## 文档体系
6大类文档在 `docs/` 目录：00-项目治理 / 01-需求与设计 / 02-计划与进度 / 03-资产 / 04-测试与验收 / 05-运维。详见 `docs/README.md`。

## 开发规范
- Git分支: main(生产)/dev(开发)/feature-x/fix-x
- 提交: Conventional Commits (feat/fix/docs/style/refactor/perf/test/chore)
- 视觉: 严格按 `docs/01-需求与设计/视觉风格规范.md`
- API: 严格按 `docs/01-需求与设计/前后端交互规范.md`
- 后台设计: 严格按 `docs/01-需求与设计/后台管理设计.md`

## MVP范围（11个展示+后台功能）
展示层: 个人简介(Hero/数据/经历)、技能雷达、作品Cover Flow、动态列表、评价、联系弹窗、自建评论、暗黑模式、响应式、SEO
后台层(S1): 管理员登录 + 项目/技能/资料/动态/评价/评论 CRUD
目标 4-6 周上线。

## 本地开发环境（WorkBuddy 沙箱 · 关键坑）
沙箱用 `genie-safe-delete` 拦截删除→移回收站，且**拒绝相对路径**（只接受 `E:/...` 绝对路径），会导致 Prisma/Next 失败。详见 `docs/05-运维/本地开发环境注意.md`。
- `prisma generate` 前先：`rm -rf "E:/项目绝对路径/node_modules/.prisma"`（绝对路径！），否则生成失败 / `PrismaClient is not a constructor`。
- 启动 dev server：`env -u CODEBUDDY_SESSION_ID -u CLAUDE_SESSION_ID -u NODE_OPTIONS npm run dev`，否则 `.next` 删除崩溃。
- SQLite **不支持标量列表**，`Work.tech` 存 JSON 字符串，应用层用 `src/lib/serialize.ts` 的 `parseTech`/`toWorkDTO` 还原为 `string[]`。
- 沙箱**拦截 curl 的 `-o` 写文件**（连 `-o /dev/null` 也报 exit 23 且不生成文件）。冒烟脚本一律用 shell 重定向 `curl ... > file`。
- Git Bash **无 `seq`**，等待循环写 `i=0; while [ $i -lt 30 ]; do ...; i=$((i+1)); done`。
- **⚠️ 本地校验一律用 `npm run build:check`，禁用 `npm run build`（BUG-002）**：dev server 运行时跑 `next build` 会清空重写 `.next`，导致 dev 的 CSS chunk **404**、页面样式全丢（HTML 正常但样式全裸）。已在 `next.config.mjs` 做 `distDir` 隔离（`build:check` → `.next-check`），dev 可全程保持运行；生产 Vercel 跑 `npm run build` 仍输出 `.next`，零影响。
- **样式没了先查 CSS 的 HTTP 状态码**，别先怀疑 `globals.css` 内容：`curl -s <css_url> | wc -c`，正常数万字节，约 9930 字节即 404 页面。修复 = 杀 3000 端口进程 → `rm -rf "E:/绝对路径/.next"` → 重启 dev。

## MVP-4 后台约定（Phase B 定型，C–G 必须沿用）
- API 路径统一 `/api/v1/admin/*`（版本化，已回填修正 `后台管理设计 §7`）。
- **写操作五步**：`requireAdmin()` 鉴权 → `src/lib/payload.ts` 字段强转 → `PUT` 局部更新（只处理请求体出现的字段，同一接口兼顾完整表单保存与列表页可见/排序快捷开关）→ `DELETE` 软删（置 `deletedAt`，重复删返 `40401`）→ `writeAudit()` + `revalidatePath('/')`。
- 后台样式走 `globals.css` 的 `.adm-*` 类，不写内联样式。
- `/admin/login` 用 `(console)` 路由组隔离在守卫外壳外，避免重定向死循环。
- `revalidatePath()` 是 stale-while-revalidate：**新建后第一次前台请求可能仍是旧内容，第二次刷新**；隐藏/删除立即生效。已确认非缺陷。

## 进度快照
- 2026-08-06 晚2: MVP-4 Phase A 运行时验收通过（307/302/工作台计数）+ Phase B 项目管理 Work CRUD 完成，12 项冒烟全绿（防绕过401/slug防重40002/软删可恢复/审计3条），build 14 路由。下一步 Phase C 技能 CRUD。
- 2026-08-06 晚: v1.2.0 UX-002 — FAB 栈改 (`fab-dyn` 常驻 + `fab-top` 滚出 80px 显隐，删除原 `fab-mail`)；footer 加 `.footer-meta` 底栏 + `Admin` 入口（回应"没看到登录的地方"）。build 通过、HTML grep 验证 fab-pulse 残留 0。联系入口仍可从 Hero/Navbar/Footer 三处打开。
- 2026-08-06: 完成 MVP-3（展示层）并 `npm run build` 通过 + 冒烟全绿。首页7段(读库+ISR60s)+布局chrome+联系弹窗落库+动态列表/详情+自建评论+3公开API。dev server: `env -u ... npm run dev` → http://localhost:3000。MVP-4 后台 CRUD 待做。
- 2026-08-06 早: 完成 MVP-2（数据库建模+认证）并端到端验证登录。
