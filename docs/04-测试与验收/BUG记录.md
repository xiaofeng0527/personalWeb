# BUG 记录

> 所有BUG必须记录在此。改BUG前先查这里,避免重复踩坑。
> 编号递增,不删除已修复的记录(留作知识库)。

## BUG 分级

| 级别 | 定义 | 响应时间 |
|---|---|---|
| P0 | 核心功能不可用 | 立即 |
| P1 | 功能受损但有workaround | 当天 |
| P2 | 体验问题,不影响主流程 | 本周 |
| P3 | 文案/样式小问题 | 有空 |

## BUG 记录格式

```
### BUG-XXX [级别] 简短标题

- 发现时间: YYYY-MM-DD
- 发现人: 
- 状态: 待修复 / 修复中 / 已修复 / 已验证
- 复现步骤:
  1. ...
  2. ...
- 预期行为: ...
- 实际行为: ...
- 根因: ...(定位后填)
- 修复方案: ...(修复后填)
- 修复文件: ...
- 修复时间: YYYY-MM-DD
- 关联: 关联其他BUG或需求
```

---

## BUG 列表

### BUG-001 [P0] 项目精选 Cover Flow 卡片错位堆叠(02 跑到 01 下方)

- 发现时间: 2026-08-05 18:27
- 发现人: 用户(截图)
- 状态: 已修复(待用户验证)
- 复现步骤:
  1. 打开 prototype/resume-landing.html
  2. 滚动到 "05 / 项目精选" 区域
- 预期行为: Cover Flow 水平展示 4 个作品卡片,01 居中,02/03 两侧 3D 倾斜+缩放
- 实际行为: 01 正常 active 状态,02 垂直堆叠在 01 下方且只显示上半部分
- 根因:
  1. `.swiper-slide` 自定义 `width:min(420px,82vw)` 计算值不稳定
  2. **缺少 `flex-shrink:0`**,slides 在 flex 容器中被压缩导致宽度不一致
  3. `.swiper` 用 `overflow:visible` 没给固定高度,coverflow 3D 失去 perspective 参考
- 修复方案:
  1. 固定 `.swiper-slide{width:380px!important; flex-shrink:0!important}`
  2. 给 `.swiper` 设 `height:520px; overflow:hidden`,coverflow 3D 计算稳定
  3. 按钮和分页器从 .swiper 内挪到 .works-wrap 外,避免被裁切
  4. coverflow 参数:depth 160→220, rotate 18→22,3D 感更强
- 修复文件: prototype/resume-landing.html (CSS 第 152-156 行,HTML 第 492-498 行,JS 第 812-819 行)
- 修复时间: 2026-08-05 18:35
- 关联: 无

### BUG-002 [P0] 前端页面样式全部丢失(HTML 正常渲染但 CSS 返回 404)

- 发现时间: 2026-08-06 22:40
- 发现人: 用户(浏览器观察)
- 状态: 已修复(已验证)
- 复现步骤:
  1. `npm run dev` 启动 dev server 并保持运行
  2. 在**不停止 dev server** 的情况下另开终端执行 `npm run build`
  3. 刷新 http://localhost:3000/
- 预期行为: 页面正常呈现暗黑科技感样式(极光背景/Hero/Cover Flow 等)
- 实际行为: 页面结构完整但**完全无样式**,呈现浏览器默认排版,"乱糟糟"
- 根因:
  **`next build` 会清空并重写 `.next` 目录**,而 dev server 仍持有旧的内存态编译产物索引。
  两者产物不一致后,页面 HTML 中引用的 `/_next/static/css/app/layout.css` 在磁盘上已不存在,
  请求返回 **404**(响应体是 9930 字节的 404 HTML 页面,而非 CSS)。
  HTML 由 Server Component 实时渲染因此正常,只有静态资源链路断裂 —— 故表现为"结构在、样式全裸"。
  *注:与 `globals.css` 内容无关。已校验该文件大括号平衡(389/389)、`@tailwind` 指令位置正确、`.adm-*` 段落完整。*
- 修复方案:
  1. **即时修复**: 停止 dev server → 删除 `.next`(绝对路径,规避沙箱 safe-delete) → 重启 dev server
  2. **根本防范(防复发)**: 构建输出目录隔离
     - `next.config.mjs` 增加 `distDir` 动态解析:读 `NEXT_DIST_DIR` 环境变量,
       或当 `npm_lifecycle_event === 'build:check'` 时输出到 `.next-check`
     - `package.json` 新增 `"build:check": "next build"` —— **本地校验一律用此命令**
     - `.gitignore` 忽略 `/.next-check/`
     - 生产构建(Vercel 执行 `npm run build`)仍输出默认 `.next`,**零影响**
- 修复文件: `next.config.mjs`、`package.json`、`.gitignore`
- 修复时间: 2026-08-06 22:55
- 验证结果:
  - 修复前 CSS = 404 / 9930 B(404 页面 HTML);修复后 CSS = **200 / 60093 B**
  - 打包产物含全部 52 处 `.adm-*` 后台样式
  - `/`、`/articles`、`/admin`、`/admin/works` 四页 CSS 均为 60093 B
  - **回归验证**: dev server 保持运行时执行 `npm run build:check`(14 路由通过),
    dev 的 CSS 仍为 60093 B —— 确认隔离生效,不再互相打断
- 关联: 沿用 `docs/05-运维/本地开发环境注意.md` 的沙箱删除约定(绝对路径)

### BUG-003 [P1] 动态编辑页 500:`makeEmptyArticle is not a function`

- 发现时间: 2026-08-06
- 发现人: 开发(冒烟 /admin/articles/new 返回 500)
- 状态: 已修复(已验证)
- 复现步骤:
  1. 访问 `/admin/articles/new` 或 `/admin/articles/<id>`
- 预期行为: 渲染动态新建/编辑表单(200)
- 实际行为: HTTP 500,dev 日志 `TypeError: (0 , ...makeEmptyArticle) is not a function`
- 根因: `articles/[id]/page.tsx`(Server Component)从 `"use client"` 组件 `ArticleForm.tsx` 导入并调用了 `makeEmptyArticle()` / `toLocalInput()`。Next.js 对 `"use client"` 模块的**所有导出**都视为 **client reference**(客户端引用代理),并非真实函数,服务端直接调用即抛 TypeError。Work 模块之所以正常,是因为 `EMPTY_WORK` 是普通 `const` 对象、`WorkForm` 是组件(组件作为 client reference 可被服务端正确渲染),未涉及"服务端调用 client 导出的函数"。
- 修复方案: 将纯函数与类型(`ArticleFormValue` / `makeEmptyArticle` / `toLocalInput`)移出 `ArticleForm.tsx`,新建无 `use client` 的 `src/lib/article-form.ts`,Server Component 与 client 组件都从这里导入。
- 修复文件: 新建 `src/lib/article-form.ts`;改 `src/components/admin/ArticleForm.tsx`(改为从 lib 导入,删除本地导出);改 `src/app/admin/(console)/articles/[id]/page.tsx`(从 lib 导入)
- 修复时间: 2026-08-06
- 验证结果: 14 项冒烟 + 5 项绑定验证全绿;/admin/articles/new 与 /admin/articles/[id] 均恢复 200。
- 关联: 与 BUG-002 不同类;属 Next.js App Router client/server 边界规范。通用原则:**纯函数与类型不要放在 `"use client"` 模块里导出给 Server Component 调用**。

### BUG-004 [P1] 作品 Cover Flow 无法循环(往右不动)+ 顺序乱

- 发现时间: 2026-08-07
- 发现人: 用户(反馈"循环有些乱,往右不能循环")
- 状态: 已修复(已验证)
- 复现步骤:
  1. 首页滚动到"项目精选";2. 点右侧箭头 / 拖拽往右
- 预期行为: 到末尾后无缝回到开头,双向循环,顺序 0→1→2→3→0...
- 实际行为: 点箭头完全不动、也无法循环;顺序错乱。Playwright 实测 `TOTAL_SLIDES=4, DUP=0`(Swiper 根本没创建循环副本)
- 根因: Swiper 在 `slidesPerView:"auto" + centeredSlides + coverflow` 下,需要**足够多的 slide** 才能正确首尾循环。作品仅 4 个时 Swiper 判定"slides not enough for loop"并**直接禁用 loop**(不生成 duplicate,`realIndex` 永远停在 0),导致 `slideNext/slidePrev` 失效、箭头点了不动。
- 修复方案: 当 `works.length < 6` 时把数组复制成 3 份(`[...works, ...works, ...works]`,共 12 张)喂给 Swiper,使两侧始终有充足 slide 让 loop 真正生效;`key` 用 `${wk.id}-${i}` 去重;`onSlideChange` 用 `realIndex % works.length` 映射回真实作品(0..3);分页点 `slideToLoop(i)` 仍指向对应作品。
- 修复文件: `src/components/home/WorksCoverFlow.tsx`(新增 `loopedWorks` 常量 + 改 map 数据源/key)
- 修复时间: 2026-08-07
- 验证结果: Playwright 驱动系统 Chrome 真点验证 —— `TOTAL_SLIDES=12`;NEXT 序列 `0→1→2→3→0→1→2→3`、PREV 序列 `3→2→1→0→3→2→1→0`,双向无缝循环且顺序正确;控制台 0 错误。`npm run build:check` 35 路由全绿。
- 关联: 通用原则:**Swiper loop + slidesPerView:"auto" 时,slide 数量必须 ≥ 约 2×可见数+1;作品数不足就复制数据源,不要指望 loop 自动补全**。

<!-- 发现BUG时在这里追加,按格式记录 -->
- **client/server 边界类**: 从 `"use client"` 模块导出函数给 Server Component 调用会报 `xxx is not a function`(见 BUG-003);枚举常量放 `route.ts` 会触发 `Invalid export field`(见 Phase C 决策)
- **Swiper loop 类**: `slidesPerView:"auto"` 下 slide 数不足时 Swiper **静默禁用 loop**(不报错但点击不动、不循环),需复制数据源补足(见 BUG-004)

---

## 常见根因总结(定期整理)

(积累一定数量后,按类型总结常见根因,预防重复)

- **配置类**: 环境变量缺失、路径错误
- **数据类**: 空数据未处理、数据格式不符
- **兼容类**: 移动端样式、浏览器差异
- **逻辑类**: 边界条件未考虑、状态管理错误
