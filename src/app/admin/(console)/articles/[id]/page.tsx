import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import ArticleForm from "@/components/admin/ArticleForm";
import { makeEmptyArticle, toLocalInput, type ArticleFormValue } from "@/lib/article-form";

export const dynamic = "force-dynamic";

export default async function AdminArticleEditPage({
  params,
}: {
  params: { id: string };
}) {
  const isNew = params.id === "new";
  let initial: ArticleFormValue = makeEmptyArticle();
  let title = "新建动态";

  if (!isNew) {
    const a = await prisma.article.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!a) notFound();

    initial = {
      title: a.title,
      source: a.source,
      sourceUrl: a.sourceUrl ?? "",
      summary: a.summary,
      content: a.content,
      kind: a.kind,
      category: a.category,
      publishedAt: toLocalInput(a.publishedAt),
      visible: a.visible,
    };
    title = `编辑:${a.title}`;
  }

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">{title}</h1>
          <p className="adm-sub">
            保存后前台动态列表立即刷新(已触发缓存重建)。
          </p>
        </div>
        <Link className="adm-btn" href="/admin/articles">
          ← 返回列表
        </Link>
      </div>

      <ArticleForm id={params.id} initial={initial} />
    </div>
  );
}
