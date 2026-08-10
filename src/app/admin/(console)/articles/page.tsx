import Link from "next/link";
import { prisma } from "@/lib/db";
import ArticlesTable, { type ArticleRow } from "@/components/admin/ArticlesTable";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const rows = await prisma.article.findMany({
    where: { deletedAt: null },
    orderBy: { publishedAt: "desc" },
  });

  const data: ArticleRow[] = rows.map((a) => ({
    id: a.id,
    title: a.title,
    source: a.source,
    sourceUrl: a.sourceUrl,
    summary: a.summary,
    kind: a.kind,
    category: a.category,
    publishedAt: a.publishedAt,
    visible: a.visible,
  }));

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">动态管理</h1>
          <p className="adm-sub">
            共 {data.length} 篇。列表按发布时间倒序排列,与首页动态区一致。
          </p>
        </div>
        <Link className="adm-btn adm-btn-primary" href="/admin/articles/new">
          + 新建动态
        </Link>
      </div>

      <ArticlesTable rows={data} />
    </div>
  );
}
