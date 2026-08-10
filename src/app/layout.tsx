import type { Metadata } from "next";
import "./globals.css";
import SiteChrome from "@/components/layout/SiteChrome";

export const metadata: Metadata = {
  title: "陈思远 · 全栈开发工程师",
  description: "全栈开发工程师 网页简历 · 个人能力与项目成果展示",
  icons: {
    icon: [{ url: "/logo.jpg", type: "image/jpeg" }],
  },
  openGraph: {
    title: "陈思远 · 全栈开发工程师",
    description: "全栈开发工程师 网页简历 · 个人能力与项目成果展示",
    images: ["/logo.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="aurora">
          <div className="aurora-grid" />
        </div>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
