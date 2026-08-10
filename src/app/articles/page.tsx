import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import ArticleTabs from "@/components/articles/ArticleTabs";
import ArticleList from "@/components/articles/ArticleList";

export const metadata: Metadata = {
  title: "动态 · 陈思远",
  description: "原创思考与行业转载动态",
};

export const revalidate = 60;

const PAGE = 20;

interface ArticleItem {
  id: string;
  title: string;
  source: string;
  sourceUrl: string | null;
  summary: string;
  kind: string;
  category: string;
  likes: number;
  publishedAt: Date;
}

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: { filter?: string };
}) {
  const filter = searchParams.filter || "all";
  const where: any = { visible: true, deletedAt: null };
  if (filter !== "all") where.category = filter;

  const rows = await prisma.article.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    take: PAGE,
    select: {
      id: true,
      title: true,
      source: true,
      sourceUrl: true,
      summary: true,
      kind: true,
      category: true,
      likes: true,
      publishedAt: true,
    },
  });

  const items: ArticleItem[] = rows.map((r) => ({ ...r, sourceUrl: r.sourceUrl ?? null }));
  const hasMore = rows.length === PAGE;

  return (
    <main className="view-articles">
      <div className="wrap articles-head-pad">
        <div className="articles-bar">
          <div className="articles-bar-title">
            <span>// ARTICLES</span>
            <h2>动态</h2>
          </div>
        </div>
        <ArticleTabs active={filter} />
        <ArticleList
          initialItems={items}
          initialHasMore={hasMore}
          filter={filter}
        />
      </div>
    </main>
  );
}
