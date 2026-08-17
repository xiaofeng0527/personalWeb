"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const NAV = [
  { href: "/admin", label: "工作台" },
  { href: "/admin/works", label: "项目" },
  { href: "/admin/skills", label: "技能" },
  { href: "/admin/articles", label: "动态" },
  { href: "/admin/profile", label: "个人资料" },
  { href: "/admin/settings", label: "账号安全" },
  { href: "/admin/reviews", label: "评价" },
  { href: "/admin/comments", label: "评论" },
  { href: "/admin/messages", label: "联系消息" },
  { href: "/admin/audit", label: "审计日志" },
];

export default function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 220,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        padding: "20px 16px",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        position: "sticky",
        top: 0,
        height: "100vh",
      }}
    >
      <div
        style={{
          fontSize: 12,
          letterSpacing: 2,
          color: "var(--primary)",
          padding: "0 8px",
        }}
      >
        ADMIN CONSOLE
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {NAV.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "block",
                padding: "9px 12px",
                borderRadius: "var(--radius-sm)",
                fontSize: 14,
                textDecoration: "none",
                color: active ? "#06121a" : "var(--text-secondary)",
                background: active
                  ? "linear-gradient(100deg, var(--primary), var(--primary-2))"
                  : "transparent",
                fontWeight: active ? 700 : 500,
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div
        style={{
          marginTop: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          padding: "0 8px",
        }}
      >
        <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{userName}</div>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          style={{
            width: "100%",
            padding: "8px 0",
            fontSize: 13,
            color: "var(--text-secondary)",
            background: "transparent",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
          }}
        >
          退出登录
        </button>
      </div>
    </aside>
  );
}
