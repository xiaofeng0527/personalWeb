import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";

// 守卫: 未登录不放行(中间件已拦截, 这里再做一层防御 + 提供 user 给侧边栏)
export default async function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const user = session.user as { name?: string | null; email?: string | null };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--bg-primary)",
      }}
    >
      <Sidebar userName={user.name ?? user.email ?? "Admin"} />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <header
          style={{
            height: 56,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 32px",
            borderBottom: "1px solid var(--border)",
            background: "var(--bg-secondary)",
          }}
        >
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            内容管理后台
          </span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            未发布改动将在前台按缓存节奏生效
          </span>
        </header>
        <main
          style={{
            flex: 1,
            padding: "28px 32px",
            overflowX: "hidden",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
