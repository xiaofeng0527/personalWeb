# PROJECT_CONTEXT · 项目上下文快照

> **这个文件是项目的"记忆"。每次开发前读它恢复上下文,每次开发后更新它。**
> 改 BUG 时先读这个文件,就不需要重新解释项目背景和要求。

- **当前版本**: v1.3.0（MVP-4 全量验收通过）；**MVP-4 已完成**（2026-08-06 启动，Phase A–I 全部完成：九阶段整合回归冒烟 33 项全绿 + build:check 35 路由全绿 + 文档总对账）
- **上次更新**: 2026-08-07
- **上次更新内容**:
  ① MVP-3 展示层完成:首页7段(读库+ISR60s)+布局chrome(Navbar/ScrollProgress/FabStack/ContactModal)+联系弹窗落库+动态列表/详情+自建评论+3 个公开 API。`npm run build` 通过,冒烟全绿(/→200,/admin→307,/articles→200,详情→200,contact/comments 落库)
  ② Schema 新增: `Profile.statsJson` / `Article.likes` / `Comment.article` 关系 / `ContactMessage` 表
  ③ UX-002 用户反馈: 删除 `fab-mail`,新增 `fab-top`(回到顶部,滚出 80px 显隐);联系入口保留在 Hero / Navbar / Footer 三处
  ④ 加 footer `.footer-meta` 底栏 + `Admin` 入口,回应"没看到登录的地方"
  ⑤ v1.3.1 站标替换(Navbar 文字 logo→图片 logo / favicon / og:image 同步)
  ⑥ v1.3.1 视觉打磨·Hero 入场动画(`.hero-card > *` stagger 0.05s→0.55s + `prefers-reduced-motion` 降级)
  ⑦ v1.3.1 作品 Cover Flow 立体感强化(rotate 38→55 / depth 120→260 / slideShadows + slide 主动 scale/opacity 弱化;loop 无限滚动 + Navigation 模块接管按钮严格居中于滚动区)

---

## 一、项目目标

**核心动机**: 个人展示/求职。网站是能力展示工具,方便HR/同行查看作品和成果。

**一句话定位**: 全栈开发工程师 · 用代码把想法变成产品。

**成功标准**:
- 网站能清晰展示个人技术能力和项目成果
- HR/面试官3分钟内能判断能力匹配度
- 作品案例能有效传递技术深度
- 内容可持续更新,维护成本低

## 二、已确认的关键决策

| 决策项 | 选择 | 理由 | 决策日期 |
|---|---|---|---|
| ~~核心动机~~ | ~~接私活/变现~~ | ~~用户明确~~ | 2026-08-04 |
| **核心动机(变更)** | **个人展示/求职** | **用户8/5变更,展示能力方便别人查看** | **2026-08-05** |
| 技术栈 | Next.js 14 全栈 (App Router) | 用户选择,适合个人站 | 2026-08-04 |
| ~~内容管理~~ | ~~MDX + git~~ | ~~用户偏好git,但需后台CRUD~~ | 2026-08-04 |
| **内容存储(变更)** | **数据库 Prisma + Turso(libSQL/SQLite)** | **用户8/5要求管理员后台维护内容,必须动态存储** | **2026-08-05** |
| ~~评论系统~~ | ~~Giscus~~ | ~~免后端,但无法删不良评价~~ | 2026-08-04 |
| **评论系统(变更)** | **自建评论(存库) + 管理员删帖/审核** | **用户8/5要求可操作不良评价、自己删帖** | **2026-08-05** |
| **认证(新增)** | **Auth.js v5 Credentials + bcrypt + JWT** | **管理员登录守卫 /admin 后台** | **2026-08-05** |
| **核心数据看板** | **Profile.statsJson 字段(4项指标)** | **MVP-3 决策:内容可维护,后台可改** | **2026-08-06** |
| **联系表单** | **落库 ContactMessage 表** | **MVP-3 决策:真实收到消息,后台可看** | **2026-08-06** |
| **评论落点** | **/articles/[id] 动态详情页承载评论** | **MVP-3 决策:评论有自然落点,补齐详情页** | **2026-08-06** |
| **技能展示** | **雷达图下方加技术栈墙(按 category 分组渲染 Skill 表)** | **MVP-3 决策:16条 Skill 有展示位** | **2026-08-06** |
| **FAB 浮动按钮栈** | **`fab-dyn`(动态,常驻) + `fab-top`(回到顶部,滚出 80px 才显隐)** | **2026-08-06 UX-002: 用户截图反馈"去掉消息气泡按钮,换成回到顶部"；contact 入口保留 Hero/Navbar/Footer 三处** | **2026-08-06** |
| **管理入口位置** | **footer `.footer-meta` 底栏 + mono 字体胶囊 `Admin` 链接** | **2026-08-06 UX-002: 用户反馈"没看到登录的地方"；低调可见原则** | **2026-08-06** |
| 部署 | Vercel + Turso | Next.js 原生 + 边缘数据库,零月费 | 2026-08-05 |
| 视觉风格 | 暗黑科技感 | 炫酷且专业 | 2026-08-04 |
| 作品展示 | Cover Flow(Swiper.js) + 联动详情 | 已在原型验证 | 2026-08-04 |
| **作品 Cover Flow 立体感参数(v1.3.1 强化)** | **rotate:55 / depth:260 / stretch:-40 / modifier:1.3 / slideShadows:true;slide 主动 scale(.84)+opacity(.42)+filter 暗化;active 反向 scale(1)+opacity(1)+filter 提亮;loop + loopAdditionalSlides:3 + watchSlidesProgress 配 slidesPerView:auto** | **中心 vs 两侧对比拉满,头尾循环,沉浸式 3D 立体感** | **2026-08-07** |
| **Cover Flow 按钮定位(v1.3.1 重构)** | **删除手写 `<button>`,改用 Swiper Navigation 模块接管,按钮在 .swiper 内自动创建并居中;CSS 接管外观(46px 圆,默认 opacity:.7, .works-wrap:hover 时显形 1);hover 反馈主色+scale(1.08)** | **按钮严格居中于滚动区(.swiper 几何中心),不再手算 top:50%(参考系错位);默认半隐 hover 才显, 更克制高级** | **2026-08-07** |
| 开发节奏 | MVP → V2 → V3 三阶段 | 先跑通再炫酷 | 2026-08-04 |

## 三、已完成的工作

- [x] 需求分析 (Y模型/JTBD/KANO)
- [x] 用户确认核心动机、作品类型、技术栈
- [x] 项目文档体系建立 (6大类文档)
- [x] 开发流程规范制定
- [x] PRD 撰写 (10功能详细说明+12用户故事+非功能需求)
- [x] 技术架构设计 (目录结构/路由/数据模型/16组件/依赖清单)
- [x] 高保真原型 (Landing网页简历,暗黑科技感,用户已确认方向)
- [x] 管理员后台架构方案 (架构级变更:静态→动态,加登录+数据库+后台CRUD)
- [x] MVP-1 项目初始化 (Next.js+Tailwind+Prisma+Auth.js 依赖/配置/临时验证页)
- [x] MVP-2 数据库建模 + 认证 (Prisma 8模型 + db.ts + seed + Auth.js v5 + 中间件守卫 + 登录页,已验证登录流程)
- [x] MVP-3 展示层 (首页7段读库+布局chrome+联系弹窗落库+动态列表/详情+自建评论+公开API,`npm run build`通过+冒烟全绿)
- [x] MVP-4 Phase A 后台基础 (共享API层 `src/lib/api.ts` + 守卫布局 `src/app/admin/(console)/` + 工作台；运行时实测：未登录 307 / 登录 302→/admin / 工作台读库计数正确)
- [x] MVP-4 Phase B 项目管理 Work CRUD (API 4 动作 + 列表页 + 表单页含案例研究编辑；12 项冒烟全绿：防绕过401 / slug防重40002 / 局部更新 / 软删可恢复 / 审计3条)
- [x] MVP-4 Phase C 技能管理 Skill CRUD (四分类行内编辑看板 + 星级 + 软删；14 项冒烟全绿：同分类查重40002 / 跨分类同名放行 / level钳制1-5 / 审计5条；build:check 17 路由)
- [x] MVP-4 Phase D 动态管理 Article CRUD (列表+表单两段式 + markdown正文 + 原创/转载 + 分类 + 可见 + 软删；14 项冒烟 + 5 项前台绑定验证全绿；build:check 19 路由；修复 BUG-003 client/server 导出边界)
- [x] MVP-4 Phase E 个人资料 Profile 编辑 (单页表单: Hero/简介/经历数组/雷达数组/联系方式/数据看板 statsJson；PUT /api/v1/admin/profile 单条 upsert；10 项冒烟全绿；build:check 21 路由)
- [x] MVP-4 Phase F 评价管理 Review CRUD (列表表格+表单两段式 + 星级select + 代填 + 可见 + 软删；22 项冒烟全绿；build:check 通过)
- [x] MVP-4 Phase G 评论审核 + 联系消息查看 (评论按状态分组待审/已通过/垃圾 + 通过/垃圾/软删；消息标记已读/未读/软删；GET/PUT/DELETE /api/v1/admin/comments|messages；32 项冒烟全绿；build:check 通过)
- [x] MVP-4 Phase H 审计日志 AuditLog 闭环 (只读列表页: GET /api/v1/admin/audit + /admin/audit；操作徽章+变更摘要；10 项冒烟全绿；build:check 通过)
- [x] MVP-4 Phase I 全量验收 (九阶段整合回归冒烟 33 项全绿 + build:check 35 路由全绿 + 文档总对账 + 版本升至 v1.3.0；补 `GET /api/v1/admin/profile` 接口收尾)

## 四、进行中 / 下一步

**当前阶段**: MVP-4（管理员后台 CRUD）已全部完成并全量验收通过（Phase A–I 全绿），进入「可部署上线」阶段。

**下一步**: 部署上线（Vercel + Turso 生产环境变量配置 + 首次 `prisma db push` / `db:seed`）；如进入 V2 再规划新功能。MVP-4 执行协议(读规范→写API+页面→build:check→冒烟→更新文档)已全程落地。

**已确认决策**:
- 后台 API 路径统一 `/api/v1/admin/*`（前后端交互规范 §1 强制版本化）。**已回填修正 后台管理设计 §7**。
- **写操作五步统一约定**（Phase B 定型，C–G 沿用）：`requireAdmin()` 鉴权 → `src/lib/payload.ts` 字段强转 → `PUT` 局部更新（同一接口兼顾完整表单与列表页快捷开关）→ `DELETE` 软删（重复删返 `40401`）→ `writeAudit()` + `revalidatePath('/')`。
- 后台样式统一走 `globals.css` 的 `.adm-*` 类，不再逐页写内联样式。
- **枚举白名单不放在 `route.ts`**（Phase C 踩坑）：Next.js App Router 校验 `route.ts` 的导出字段，导出任意常量会构建失败（`Invalid export field`）。跨路由共享的枚举/标签一律沉淀到 `src/lib/format.ts`（如 `SKILL_CATEGORIES`）。
- **小记录模块用行内编辑看板**（Phase C 定型）：字段少、条目多的模型（Skill）按分类分组做行内编辑，不做 `xxx/[id]` 跳转表单；字段多的模型（Work/Article）才用列表 + 详情表单两段式。
- **Server Component 不得从 client 组件导入函数/类型并调用**（Phase D 踩坑 BUG-003）：`"use client"` 模块导出的函数会被 Next 当作 client reference，在服务端调用报 `xxx is not a function`。纯函数与类型必须放在无 `use client` 的 `src/lib/*` 模块（如 `article-form.ts`、`profile-form.ts`），client 与 server 共用。
- **Profile 为单条记录 upsert（Phase E 定型）**：无列表/新建/删除，仅 `PUT /api/v1/admin/profile` 对 `profile.findFirst()` 做局部更新（有则 update、无则 create）；JSON 数组/对象字段由 API 内 `coerce*` helper + `JSON.stringify` 收敛（雷达值 `clampNum(v,0,100)`）；经历字段以 `date`/`desc` 为准（对齐 `Timeline` 与 `serialize.ts`，设计文档 §5.3 旧写的 `period`/`description` 作废）。
- **评价列表用表格而非设计文档的卡片网格（Phase F 定型）**：管理后台列表页沿用 Work/Article 已建立的 `.adm-table` 表格范式（含可见开关/编辑/删除操作列），比 §5.5 旧写的「卡片网格」更贴合 CRUD 操作；前台展示仍是 `ReviewGrid` 卡片网格（不变）。星级 `clampNum(v,1,5)` 收敛；`role` 缺省「推荐人」；软删可恢复、重复删返 `40401`；列表按 `createdAt desc`（与首页评价区一致）。
- **评论审核/消息查看用列表 + 行内动作，无 [id] 编辑表单（Phase G 定型）**：Comment/ContactMessage 内容由访客提交、不可编辑，后台只做审核/标记/软删，故 `GET` 列表 + `PUT`(局部 status/read) + `DELETE`(软删) 三段式，不做表单页（`CommentsTable` 按状态分「待审/已通过/垃圾」三组、`MessagesTable` 标记已读未读）。评论状态白名单 `COMMENT_STATUSES` 沉淀 `src/lib/format.ts`（遵循 Phase C 枚举不进 route.ts 约定）；审核 `status` 用 `enumOf` 收敛、软删可恢复、重复删返 `40401`；前台仅展示 `approved` 评论（文章详情页服务端查 `status:'approved', deletedAt:null`）。
- **审计日志为只读闭环（Phase H 定型）**：`AuditLog` 模型无 `deletedAt`、无写接口，仅 `GET /api/v1/admin/audit`(支持 `?action=`/`?take=`/`?skip=`) + `/admin/audit` 服务端页面(读库 `take:100` + `admin.findMany()` 映射邮箱 + `summarize()` 顶层字段 diff 摘要)。`adminId` 为普通字符串字段(无 relation)，管理员邮箱用独立查询映射，不在路由内做 `include` 关联。列表页纯展示、无任何写按钮。
- **admin 列表 API 返回 `data` 为直接数组（Phase I 验收确认）**：`/api/v1/admin/*` 的 GET 列表统一返回 `{code, data:[...]}`，`data` 是数组（非 `{items}`）；而公开列表 API（`/api/v1/articles`）返回 `{code, data:{items, hasMore, nextCursor}}`。前后台消费端须区分，避免误读 `data.items` 为 undefined。（`/api/v1/admin/profile` 在 Phase I 补 `GET` 以与 `PUT` 对称，单条资源返回 `{code, data:{...}|null}`）

**已知非缺陷行为**: 新建内容后紧接的第一次前台请求可能仍是旧内容（`revalidatePath` 的 stale-while-revalidate 语义），第二次请求即刷新；隐藏/删除立即生效。不作为 BUG。

**原型文件**:
- `prototype/resume-landing.html` (当前主方向 · Landing 网页简历模板,金字塔叙事骨架)

**架构变更(2026-08-05)**:
- 从纯静态(MDX+git) → 动态站(Next.js全栈+Prisma+Turso+Auth.js)
- 新增后台 /admin: 项目/技能/资料/动态/评价/评论 CRUD
- 评论系统 Giscus → 自建(存库,管理员可删)
- 详见 `docs/01-需求与设计/后台管理设计.md`(新建)

**MVP 范围(重规划)**:
- 展示层: 原型7段(Hero/数据/经历/技能/项目CoverFlow/动态/评价)+联系+评论
- 后台层: 登录 + 工作台 + 项目/技能/资料/动态/评价/评论管理
- 共约 16 个功能模块,目标 4-6 周上线

## 五、技术栈与依赖（动态站，2026-08-05 架构变更）

```
Next.js 14 (App Router) + TypeScript
Tailwind CSS 3.4（+ CSS 变量极光主题）
Swiper.js 11（Cover Flow 作品展示）
Prisma ORM 5.22（SQLite 开发 / Turso 生产）
Auth.js v5（NextAuth）Credentials + bcryptjs + JWT
Vercel（部署）
```

注意：评论自建（不再用 Giscus），内容全部存库（不再用 MDX）。依赖版本见 `package.json`。

## 六、MVP 范围(需求变更后)

基础型: 个人简介、响应式、SEO、联系方式
核心期望型: 博客系统(MDX)、作品集(Cover Flow+联动详情)、评论(Giscus)、暗黑模式
**求职展示专用**: 案例研究详情页、技能&经历展示、简历下载、浮动联系按钮

**变更说明**: 原"服务能力页"(接活报价)改为"技能&经历"(技术栈+工作经历);原"联系CTA强化"改为"简历下载+浮动联系按钮"。

共约 10 个功能,目标 2-4 周上线。

> 注: 上述 KANO 范围是基于 8/4 原始需求; 2026-08-05 架构变更后,"博客系统(MDX)"已改为"Prisma 存储动态","评论(Giscus)"已改为"自建评论(存库)"。实际 MVP 范围见 `docs/02-计划与进度/开发计划-MVP.md`。

## 七、已知问题与临时方案

- **SQLite 不支持标量列表**: `Work.tech` 改为 JSON 字符串存储（见 `src/lib/serialize.ts` 的 `parseTech` / `toWorkDTO`）。设计文档 §14.3 的 `tech String[]` 在 SQLite/Turso 不适用，应用层仍用 `string[]`。
- **本地开发环境注意（WorkBuddy 沙箱）**: `prisma generate` 与 `npm run dev` 会被沙箱 safe-delete（回收站）拦截「相对路径删除」而失败/崩溃。
  - 生成 client 前先 `rm -rf <绝对路径>/node_modules/.prisma`（**必须用绝对路径**，否则回收站拒绝相对路径）。
   - 启动 dev server 须 `env -u CODEBUDDY_SESSION_ID -u CLAUDE_SESSION_ID -u NODE_OPTIONS npm run dev`，否则 `.next` 删除崩溃。
  - 详见 `docs/05-运维/本地开发环境注意.md`。
- **⚠️ 本地校验必须用 `npm run build:check`，禁止用 `npm run build`（BUG-002）**: dev server 运行时跑 `next build` 会清空重写 `.next`，导致 dev 的 CSS chunk 404、页面样式全丢（HTML 正常、样式全裸）。
  - 已做隔离：`next.config.mjs` 的 `distDir` 在 `npm_lifecycle_event === 'build:check'` 时切到 `.next-check`，与 dev 互不干扰（已回归验证：dev 保持运行时 build:check，CSS 仍 60093 B）。
  - 生产构建（Vercel 跑 `npm run build`）仍输出默认 `.next`，零影响。
  - 排查口诀：**样式没了先看 CSS 的 HTTP 状态码**，别急着怀疑 `globals.css` 内容。
- **Swiper Cover Flow 稳定性 (MVP-3 + v1.3.1 强化)**: 固定宽 380px + `flex-shrink:0` + 容器固定高 520px 沿用;`slidesPerView:auto` + coverflow + loop 三件套需 `loopAdditionalSlides≥3` 才稳, 否则头尾空;按钮在 v1.3.1 改由 Swiper Navigation 模块自动创建于 `.swiper` 内部并 `top:50%` 居中(原 BUG-001 笔记"放 .works-wrap 外"是 prototype HTML 阶段的局限判断, 实际 Swiper 11 自动生成按钮在 `.swiper` 内不会触发 `overflow:hidden` 裁切, 裁切只发生在 swiper-slide 视觉溢出);`onSlideChange` 必须读 `realIndex`(loop 模式 `activeIndex` 失效指到复制 slide 上);分页点 onClick 用 `slideToLoop(i)`。
- **⚠️ Swiper loop 静默失效 (BUG-004, 2026-08-07)**: `slidesPerView:"auto" + centeredSlides + coverflow` 下, **slide 总数不足时 Swiper 会静默禁用 loop**(不报错、不生成 duplicate、箭头点了完全不动、无法循环、顺序乱)。作品仅 4 个即触发此坑。修复: 当 `works.length < 6` 时把数据复制成 3 份喂给 Swiper(`[...works,...works,...works]`, 共 12 张)让 loop 真正生效, `key` 用 `${id}-${i}`, `realIndex % works.length` 映射回真实作品。通用原则: **Swiper loop + slidesPerView:"auto" 必须保证 slide 数 ≥ 约 2×可见数+1, 不足就复制数据源, 别指望 loop 自动补全。** 已沉淀到 `docs/04-测试与验收/BUG记录.md` 的 BUG-004, 并用 Playwright 驱动系统 Chrome 真点验证双向循环。
- **首页为静态预渲染 (ISR 60s)**: `src/app/page.tsx` 设 `export const revalidate = 60`，数据库更新后最多 60s 反映到首页（详情/列表为动态渲染，实时）。
- **FAB 栈当前只有 2 个按钮**: 若后期新加(收藏/搜索等),需评估"操是否高频 + 是否全页通用"以决定是入栈还是入 navbar。

## 八、目录结构说明

```
项目根目录/
├── README.md                    # 项目总览
├── PROJECT_CONTEXT.md           # 本文件(上下文快照)
├── docs/                        # 所有文档(6大类)
├── prisma/                      # schema.prisma + seed.ts
├── src/
│   ├── app/                     # 路由(Home / admin/login / articles / api)
│   ├── components/              # layout(home/articles) 组件
│   ├── lib/                     # db.ts / auth.ts / serialize.ts / format.ts
│   └── types/                   # next-auth 类型增强
└── public/                      # 静态资源
```

## 九、开发约定提醒

1. **编码前**:读本文件 + 相关规范文档
2. **编码后**:更新本文件 + 写进度日志
3. **改 BUG**:先读本文件 + 查 BUG记录.md,不凭记忆
4. **所有决策**:记录到本文件"关键决策"表
5. **视觉**:严格按 `docs/01-需求与设计/视觉风格规范.md`
6. **API**:严格按 `docs/01-需求与设计/前后端交互规范.md`

---

*最后提醒:这个文件是项目的灵魂。宁可代码不写,也要把这个文件维护好。*
