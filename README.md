# 个人网站项目

> 一个以「接私活/变现」为核心导向的开发工程师个人网站。

## 项目定位

用 AI 帮客户快速把想法落地成产品。网站本身是获客转化工具,不是纯展示站。

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js 14+ (App Router) |
| 样式 | Tailwind CSS |
| 动效 | Framer Motion (React Three Fiber 用于 3D 画廊) |
| 内容 | MDX + Contentlayer (git-based) |
| 评论 | Giscus (GitHub Discussions) |
| 部署 | Vercel |

## 快速开始

```bash
# 1. 开发前必读:恢复上下文
cat PROJECT_CONTEXT.md

# 2. 安装依赖
npm install

# 3. 启动开发
npm run dev

# 4. 开发完成后:更新 PROJECT_CONTEXT.md 和 docs/02-计划与进度/进度日志.md
```

## 文档导航

所有文档在 `docs/` 目录,分 6 大类。**新人/未来的自己请先读本文件 + PROJECT_CONTEXT.md**。

| 类别 | 路径 | 用途 |
|---|---|---|
| 项目治理 | `docs/00-项目治理/` | 章程、文档规范、开发流程 |
| 需求与设计 | `docs/01-需求与设计/` | PRD、视觉规范、交互规范 |
| 计划与进度 | `docs/02-计划与进度/` | 开发计划、进度日志、版本记录 |
| 资产 | `docs/03-资产/` | 设计资产、内容资产、技术资产 |
| 测试与验收 | `docs/04-测试与验收/` | 测试用户、验收标准、BUG记录 |
| 运维 | `docs/05-运维/` | 部署、维护、应急 |

详见 [docs/README.md](docs/README.md)。

## 核心机制(必读)

1. **每次开发前**:读 `PROJECT_CONTEXT.md` 恢复上下文
2. **每次开发后**:写进度日志 + 更新 `PROJECT_CONTEXT.md`
3. **改 BUG 前**:读上下文 → 查 BUG记录 → 查规范 → 定位根因 → 修复 → 记录

详见 [开发流程规范](docs/00-项目治理/开发流程规范.md)。

## 项目结构

```
项目根目录/
├── README.md                    # 本文件
├── PROJECT_CONTEXT.md           # 上下文快照(开发/改BUG前先读)
├── docs/                        # 所有文档
│   ├── 00-项目治理/
│   ├── 01-需求与设计/
│   ├── 02-计划与进度/
│   ├── 03-资产/
│   ├── 04-测试与验收/
│   └── 05-运维/
├── src/                         # 源代码(待创建)
├── content/                     # MDX 内容(博客/作品)
└── public/                      # 静态资源
```
