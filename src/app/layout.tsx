import type { Metadata } from "next";
import "./globals.css";
import SiteChrome from "@/components/layout/SiteChrome";
import CinematicFX from "@/components/layout/CinematicFX";
import { getSiteMeta, buildSiteTitle } from "@/lib/site-meta";

/**
 * 站点默认 metadata：title/og/twitter 全部从 Profile（heroTitle + heroSubtitle）取，
 * 后台 Profile 改 → revalidateTag('profile') 触发本函数重建 → 标签页 + og 卡 同步更新。
 * 解决旧问题：之前硬编码 "陈思远 · 全栈开发工程师"，与后台设置不同步。
 */
export async function generateMetadata(): Promise<Metadata> {
  const m = await getSiteMeta();
  const title = buildSiteTitle(m);
  const description =
    `${m.heroTitle}的${m.heroSubtitle}个人主页：项目精选、能力模型、职业经历、技术动态与合作伙伴评价。`;
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://chen-siyuan.vercel.app"
    ),
    title: {
      default: title,
      template: `%s · ${m.heroTitle}`,
    },
    description,
    keywords: [
      "全栈开发",
      "个人主页",
      "网页简历",
      "Next.js",
      "React",
      "TypeScript",
      m.heroTitle,
    ],
    authors: [{ name: m.heroTitle }],
    creator: m.heroTitle,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "zh_CN",
      url: "/",
      siteName: title,
      title,
      description: `${m.heroTitle}的项目精选、能力模型、职业经历、技术动态与合作伙伴评价。`,
      images: [{ url: "/logo.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: `${m.heroTitle}的项目精选、能力模型、职业经历、技术动态与合作伙伴评价。`,
      images: ["/logo.jpg"],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <SiteChrome>{children}</SiteChrome>
        <CinematicFX />
      </body>
    </html>
  );
}
