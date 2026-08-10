import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [works, skills, articles, reviews, pendingComments, unread] =
    await Promise.all([
      prisma.work.count({ where: { deletedAt: null } }),
      prisma.skill.count({ where: { deletedAt: null } }),
      prisma.article.count({ where: { deletedAt: null } }),
      prisma.review.count({ where: { deletedAt: null } }),
      prisma.comment.count({ where: { status: "pending", deletedAt: null } }),
      prisma.contactMessage.count({ where: { read: false, deletedAt: null } }),
    ]);

  const cards = [
    { label: "项目", value: works, href: "/admin/works" },
    { label: "技能", value: skills, href: "/admin/skills" },
    { label: "动态", value: articles, href: "/admin/articles" },
    { label: "评价", value: reviews, href: "/admin/reviews" },
    { label: "待审评论", value: pendingComments, href: "/admin/comments" },
    { label: "未读消息", value: unread, href: "/admin/messages" },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>
        工作台
      </h1>
      <p style={{ margin: "0 0 24px", color: "var(--text-secondary)", fontSize: 14 }}>
        维护网站全部展示内容,改动保存后前台按缓存节奏(首页 60s)反映。
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: 16,
        }}
      >
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            style={{
              display: "block",
              padding: "20px",
              borderRadius: "var(--radius-lg)",
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <div
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                marginBottom: 8,
              }}
            >
              {c.label}
            </div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                background:
                  "linear-gradient(100deg, var(--primary), var(--primary-2))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {c.value}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
