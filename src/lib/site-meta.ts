import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

/**
 * 站点元信息（浏览器标签页 title、og、twitter 等用得到）。
 * 走 unstable_cache + tag='profile'，后台改 Profile 后 revalidateTag('profile') 即可全站失效。
 * 解决旧问题：RootLayout 硬编码 "陈思远 · 全栈开发工程师"，与后台 Profile.heroTitle/heroSubtitle 不同步。
 */
export type SiteMeta = {
  heroTitle: string;
  heroSubtitle: string;
  heroStatus: string;
};

const FALLBACK: SiteMeta = {
  heroTitle: "陈思远",
  heroSubtitle: "全栈开发工程师",
  heroStatus: "",
};

export const getSiteMeta = unstable_cache(
  async (): Promise<SiteMeta> => {
    const row = await prisma.profile.findFirst();
    if (!row) return FALLBACK;
    return {
      heroTitle: row.heroTitle,
      heroSubtitle: row.heroSubtitle,
      heroStatus: row.heroStatus,
    };
  },
  ["site-meta"],
  { tags: ["profile"] },
);

/** 拼接成站点标签页主标题：heroTitle + " · " + heroSubtitle */
export function buildSiteTitle(m: SiteMeta): string {
  const parts = [m.heroTitle, m.heroSubtitle].map((s) => s.trim()).filter(Boolean);
  return parts.join(" · ");
}
