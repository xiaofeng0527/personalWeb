import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ── 原型示例数据（来自 prototype/resume-landing.html「数据区」）─────────

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123456";

const PROFILE = {
  heroTitle: "陈思远",
  heroSubtitle: "全栈开发工程师 · 用代码把想法变成产品",
  heroStatus: "开放工作机会 · 欢迎联系",
  bio: "6 年 Web 全栈与 AI 应用落地经验，擅长把模糊的想法快速做成能跑、能上线、能说服人的产品。前端到后端、架构到部署，端到端负责。",
  experiencesJson: JSON.stringify([
    {
      date: "2024 — 至今",
      role: "高级全栈开发工程师",
      company: "某 AI 科技公司",
      desc: "主导 AI 产品从 0 到 1 全栈落地，负责核心链路架构与性能优化，带 3 人小组。",
      tags: ["Next.js", "LLM 应用", "PostgreSQL", "团队协同"],
    },
    {
      date: "2022 — 2024",
      role: "前端技术负责人",
      company: "某互联网公司",
      desc: "负责核心业务前端架构与组件库建设，推动性能优化，首屏 LCP 从 3.4s 降到 1.6s。",
      tags: ["前端架构", "性能优化", "组件库", "TypeScript"],
    },
    {
      date: "2020 — 2022",
      role: "Web 全栈工程师",
      company: "某创业公司",
      desc: "从需求到上线全流程参与，独立交付多个 B 端后台与对外落地页，支撑业务早期增长。",
      tags: ["全栈", "Node.js", "独立交付"],
    },
    {
      date: "2018 — 2020",
      role: "初级前端工程师",
      company: "某软件公司",
      desc: "参与企业级中后台开发，夯实工程化与组件化基础，建立对高质量交付的偏好。",
      tags: ["中后台", "工程化", "基础夯实"],
    },
  ]),
  radarJson: JSON.stringify([
    { label: "前端工程", value: 95 },
    { label: "后端 / API", value: 85 },
    { label: "AI / LLM", value: 80 },
    { label: "架构设计", value: 82 },
    { label: "DevOps / 云", value: 75 },
    { label: "产品 / UX", value: 70 },
  ]),
  contactsJson: JSON.stringify({
    email: "chen.siyuan@example.com",
    phone: "",
    wechat: "",
    github: "https://github.com/yourname",
  }),
  statsJson: JSON.stringify([
    { label: "年全栈开发经验", value: 6, suffix: "+" },
    { label: "主导 / 参与交付项目", value: 24, suffix: "+" },
    { label: "精通技术栈", value: 8, suffix: "" },
    { label: "AI 应用落地实践", value: 3, suffix: "年" },
  ]),
};

const SKILLS = [
  { name: "Next.js", category: "frontend", level: 5 },
  { name: "React", category: "frontend", level: 5 },
  { name: "TypeScript", category: "frontend", level: 5 },
  { name: "Tailwind CSS", category: "frontend", level: 4 },
  { name: "性能优化", category: "frontend", level: 4 },
  { name: "Node.js", category: "backend", level: 4 },
  { name: "PostgreSQL", category: "backend", level: 4 },
  { name: "API 设计", category: "backend", level: 4 },
  { name: "WebSocket", category: "backend", level: 3 },
  { name: "LLM 应用", category: "ai", level: 4 },
  { name: "Prompt 工程", category: "ai", level: 4 },
  { name: "智能体 / Agent", category: "ai", level: 3 },
  { name: "Git", category: "tool", level: 5 },
  { name: "Vercel", category: "tool", level: 4 },
  { name: "组件库", category: "tool", level: 4 },
  { name: "工程化", category: "tool", level: 4 },
];

// 注意: 原型 status 有 'dev', 已规范为 'development'
const WORKS = [
  {
    title: "AI 简历优化工具",
    slug: "ai-resume-optimizer",
    description:
      "基于 LLM 的简历分析与多轮对话式打磨平台，给出可执行的改进建议。",
    role: "全栈 · 独立完成",
    status: "live",
    type: "website",
    tech: ["Next.js", "OpenAI", "PostgreSQL", "Tailwind"],
    url: "https://example.com",
    repo: "https://github.com/yourname/ai-resume",
    caseJson: JSON.stringify({
      bg: "求职者投递后简历石沉大海，核心痛点是与岗位匹配度低、不知如何改。",
      challenges: [
        "简历结构复杂，需准确解析",
        "AI 建议需具体可操作",
        "多轮对话成本控制",
        "首屏加载性能",
      ],
      solution:
        "Next.js 全栈 + Edge Functions 降延迟，结构化 Prompt + JSON 校验保证输出质量。",
      points: [
        "简历解析：结构化 Prompt + JSON Schema",
        "AI 对话：流式输出 + 上下文管理",
        "登录：NextAuth 轻量鉴权",
        "部署：Vercel Edge Network",
      ],
      results: [
        { num: "500+", label: "服务用户" },
        { num: "35%", label: "匹配度提升" },
        { num: "¥0.3", label: "单次成本" },
      ],
    }),
  },
  {
    title: "电商实时数据看板",
    slug: "ecommerce-realtime-dashboard",
    description: "实时可视化电商核心指标，支持自定义图表与告警规则配置。",
    role: "前端负责人",
    status: "development",
    type: "app",
    tech: ["React", "D3.js", "WebSocket", "Node.js"],
    url: "https://example.com",
    repo: "https://github.com/yourname/dashboard",
    caseJson: JSON.stringify({
      bg: "运营需要实时监控 GMV / 转化率，原有报表 T+1 无法支撑实时决策。",
      challenges: [
        "海量数据实时聚合",
        "多维筛选与自定义图表",
        "告警规则灵活配置",
        "移动端也要可用",
      ],
      solution:
        "WebSocket 推实时数据，D3.js 渲染可交互图表，Node 做聚合与告警引擎。",
      points: [
        "实时推送：WebSocket + 增量更新",
        "图表：D3.js + Canvas 混合",
        "告警：规则引擎 + 多渠道通知",
        "响应式：桌面看板 + 移动简版",
      ],
      results: [
        { num: "<1s", label: "数据延迟" },
        { num: "20+", label: "图表类型" },
        { num: "99.9%", label: "可用性" },
      ],
    }),
  },
  {
    title: "个人作品集网站",
    slug: "personal-portfolio",
    description: "暗黑科技风个人站，MDX 内容管理，Cover Flow 作品展示。",
    role: "全栈 · 独立完成",
    status: "live",
    type: "website",
    tech: ["Next.js", "MDX", "Tailwind", "Swiper"],
    url: "https://example.com",
    repo: "https://github.com/yourname/portfolio",
    caseJson: JSON.stringify({
      bg: "需要一个自有网站集中展示技术深度与作品，现有平台无法承载。",
      challenges: [
        "视觉炫酷但不失专业",
        "作品展示要有交互感",
        "内容可持续更新、维护成本低",
        "SEO 友好",
      ],
      solution: "Next.js + MDX 构建，Swiper 实现 Cover Flow，SSG 保证性能与 SEO。",
      points: [
        "视觉：暗黑科技感，双强调色",
        "作品：Cover Flow + 联动详情",
        "内容：MDX + git 管理",
        "SEO：SSG + 结构化数据",
      ],
      results: [
        { num: "90+", label: "Lighthouse" },
        { num: "<2s", label: "加载" },
        { num: "100%", label: "自研" },
      ],
    }),
  },
  {
    title: "AI 代码审查助手",
    slug: "ai-code-reviewer",
    description:
      "自动审查 PR 代码，给出优化建议与风险提示，在人工审查前先过滤常见问题。",
    role: "全栈 · 独立完成",
    status: "concept",
    type: "other",
    tech: ["Next.js", "GitHub API", "LLM", "TypeScript"],
    url: "",
    repo: "https://github.com/yourname/ai-reviewer",
    caseJson: JSON.stringify({
      bg: "团队代码审查质量参差，同类问题反复出现，希望用 AI 自动预处理。",
      challenges: [
        "理解代码上下文",
        "建议要指向具体代码行",
        "PR 提交 30s 内出结果",
        "支持多语言",
      ],
      solution:
        "GitHub API 取 PR diff，LLM 分析变更，输出结构化建议映射到代码行。",
      points: [
        "diff 解析：GitHub API + 语法树",
        "AI 分析：结构化 Prompt + 上下文",
        "输出：JSON 映射代码行",
        "集成：GitHub Action 触发",
      ],
      results: [
        { num: "30s", label: "审查时间" },
        { num: "80%", label: "问题覆盖" },
        { num: "3种", label: "语言" },
      ],
    }),
  },
];

const REVIEWS = [
  {
    stars: 5,
    author: "王磊",
    role: "技术总监",
    company: "某 AI 科技公司",
    content:
      "思远是我们最靠谱的全栈，需求到他手里基本不用操心。AI 产品那波从架构到上线全是他在推，质量稳。",
  },
  {
    stars: 5,
    author: "林晓",
    role: "产品负责人",
    company: "合作方",
    content:
      "跟他协作很省心，技术判断准，还能从产品角度提建议，不只是接需求。交付节奏也稳。",
  },
  {
    stars: 5,
    author: "赵明",
    role: "创始人 / CEO",
    company: "某创业公司",
    content:
      "创业早期能找到这样端到端都能扛的人太难得了。从落地页到后台一把梭，帮我们省了大量外包成本。",
  },
];

const ARTICLES = [
  {
    title: "谷歌研究揭示：结构化问询与可穿戴数据是 AI 医疗诊断的关键",
    source: "X · @kimmonismus",
    sourceUrl: "",
    summary:
      "谷歌团队通过 FitBit 对近 1.4 万名用户进行了为期 9 个月的 AI 症状检查测试。盲评中临床医生将 AI 诊断列为首选的比例达 53%，显著高于独立医生的 24%。研究核心发现并非「AI 击败医生」，而是揭示了当前消费级大模型仅凭用户输入直接回答的模式存在缺陷。",
    kind: "repost",
    category: "ai",
    publishedAt: new Date("2026-08-04"),
  },
  {
    title: "我用 Next.js + MDX 重做了个人站，踩过的 6 个坑",
    source: "我自己 · @陈思远",
    sourceUrl: "",
    summary:
      "从选型到部署的完整复盘：为什么放弃 Contentlayer 转用 next-mdx-remote、SSG 与 ISR 的取舍、Cover Flow 用 Swiper 而非手写、暗色主题防 FOUC 的方案、以及评论系统免后端选型。每一条都是真金白银的时间换来的。",
    kind: "original",
    category: "tech",
    publishedAt: new Date("2026-08-04"),
  },
  {
    title: "GLM-5V-Turbo 技术报告发布，迈向原生多模态智能体基础模型",
    source: "X · 智谱 Z.ai",
    sourceUrl: "",
    summary:
      "GLM-5V-Turbo 技术报告总结了其在模型设计、多模态训练、强化学习、工具链扩展以及与智能体框架集成等方面的主要改进，使其在多模态编码、视觉工具使用和基于框架的智能体任务中表现亮眼。",
    kind: "repost",
    category: "ai",
    publishedAt: new Date("2026-08-03"),
  },
  {
    title: "我对 Agent 产品化的一点理解：别把流程当产品",
    source: "我自己 · @陈思远",
    sourceUrl: "",
    summary:
      "很多团队把「编排 N 个工具」当成产品卖点，但用户只在乎结果可不可信、能不能回退、出错了找谁。Agent 产品的护城河不在模型，在于确定性、可观测和兜底策略。这篇文章聊了三个我从 0 到 1 落地 AI 产品后的体感。",
    kind: "original",
    category: "product",
    publishedAt: new Date("2026-08-03"),
  },
  {
    title: "为什么我们最终放弃了微服务，回到了单体",
    source: "X · @danluu",
    sourceUrl: "",
    summary:
      "从实际团队规模与业务复杂度出发，论证 5 人以下团队在单体上能跑得更快：部署、调试、code review、跨服务事务、版本兼容——微服务带来的运维与协作开销远超它的收益。",
    kind: "repost",
    category: "tech",
    publishedAt: new Date("2026-08-03"),
  },
  {
    title: "前端性能优化 5 个实战点（首屏 < 1.6s 是怎么做到的）",
    source: "我自己 · @陈思远",
    sourceUrl: "",
    summary:
      "把首屏 LCP 从 3.4s 压到 1.6s 的全过程：图片 AVIF + 响应式 srcset、关键 CSS 内联、字体 preload 与 display=swap、路由级代码分割、以及把第三方脚本改成 requestIdleCallback 延迟加载。每个点都附了量化收益。",
    kind: "original",
    category: "tech",
    publishedAt: new Date("2026-08-02"),
  },
  {
    title: "求职季，我把简历站重做了一遍",
    source: "我自己 · @陈思远",
    sourceUrl: "",
    summary:
      "作为全栈工程师，简历站就是我的第一份作品。这次重做的核心思路：用猎头视角组织信息（金字塔叙事），用 Awwwards 级交互留住人，同时严格尊重 prefers-reduced-motion。这篇文章记录了设计决策和取舍。",
    kind: "original",
    category: "product",
    publishedAt: new Date("2026-08-01"),
  },
  {
    title: "LLM 应用落地的 7 个常见坑",
    source: "X · @swyx",
    sourceUrl: "",
    summary:
      "从评测缺失、上下文污染、到成本失控，作者系统整理了把 LLM 塞进生产环境最常踩的坑，并给了对应的工程化解法。",
    kind: "repost",
    category: "ai",
    publishedAt: new Date("2026-07-31"),
  },
  {
    title: "为什么我放弃了某状态管理库，回到 Zustand",
    source: "我自己 · @陈思远",
    sourceUrl: "",
    summary:
      "在一个中型项目里纠结了半年状态方案，最后发现：样板代码多的方案迟早被团队嫌弃。Zustand 的极简心智模型在小团队里反而最稳。这篇是选型复盘，不是安利。",
    kind: "original",
    category: "tech",
    publishedAt: new Date("2026-07-31"),
  },
  {
    title: "Tailwind CSS v4 发布：引擎重写，构建快 10 倍",
    source: "Tailwind Blog",
    sourceUrl: "",
    summary:
      "v4 用 Rust 重写了引擎，CSS-first 配置（@theme），与浏览器原生级联对齐。本文对比了 v3 到 v4 的迁移差异。",
    kind: "repost",
    category: "tech",
    publishedAt: new Date("2026-07-30"),
  },
];

async function main() {
  console.log("▶ 开始写入种子数据...");

  // 1. 管理员
  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.admin.upsert({
    where: { email: ADMIN_EMAIL },
    update: { password: hashed },
    create: { email: ADMIN_EMAIL, password: hashed, name: "陈思远" },
  });
  console.log(`✓ 管理员就绪: ${ADMIN_EMAIL}`);

  // 2. 个人资料（单行）
  const existingProfile = await prisma.profile.findFirst();
  if (existingProfile) {
    await prisma.profile.update({ where: { id: existingProfile.id }, data: PROFILE });
  } else {
    await prisma.profile.create({ data: PROFILE });
  }
  console.log("✓ 个人资料就绪");

  // 3. 技能（先清后写, 保持顺序稳定）
  await prisma.skill.deleteMany({ where: { deletedAt: null } });
  await prisma.skill.createMany({
    data: SKILLS.map((s, i) => ({ ...s, sortOrder: i })),
  });
  console.log(`✓ 技能就绪: ${SKILLS.length} 条`);

  // 4. 项目（tech 存为 JSON 字符串）
  for (const w of WORKS) {
    const data = { ...w, tech: JSON.stringify(w.tech) };
    await prisma.work.upsert({
      where: { slug: w.slug },
      update: data,
      create: { ...data, sortOrder: WORKS.indexOf(w) },
    });
  }
  console.log(`✓ 项目就绪: ${WORKS.length} 条`);

  // 5. 评价
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0) {
    await prisma.review.createMany({ data: REVIEWS });
  }
  console.log(`✓ 评价就绪: ${REVIEWS.length} 条`);

  // 6. 动态
  const articleCount = await prisma.article.count();
  if (articleCount === 0) {
    const ARTICLE_LIKES = [128, 64, 89, 52, 76, 58, 93, 41, 67, 112];
    await prisma.article.createMany({
      data: ARTICLES.map((a, i) => ({ ...a, likes: ARTICLE_LIKES[i] ?? 0 })),
    });
  }
  console.log(`✓ 动态就绪: ${ARTICLES.length} 条`);

  console.log("\n✅ 种子数据写入完成");
}

main()
  .catch((e) => {
    console.error("❌ 种子写入失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
