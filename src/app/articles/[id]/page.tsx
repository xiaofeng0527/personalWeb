import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { CATEGORY_LABEL, KIND_LABEL, formatRelative } from "@/lib/format";
import CommentSection from "@/components/articles/CommentSection";

export const revalidate = 60;

interface CommentDTO {
  id: string;
  author: string;
  content: string;
  createdAt: Date;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const a = await prisma.article.findUnique({
    where: { id: params.id },
    select: { title: true, summary: true },
  });
  if (!a) return { title: "动态" };
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/articles/${params.id}` },
    openGraph: {
      type: "article",
      locale: "zh_CN",
      url: `/articles/${params.id}`,
      title: a.title,
      description: a.summary,
      images: ["/logo.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: a.title,
      description: a.summary,
      images: ["/logo.jpg"],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const article = await prisma.article.findFirst({
    where: { id: params.id, visible: true, deletedAt: null },
  });
  if (!article) notFound();

  const comments = await prisma.comment.findMany({
    where: { articleId: article.id, status: "approved", deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, author: true, content: true, createdAt: true },
  });

  const body = article.content?.trim() || article.summary;

  return (
    <main className="view-articles">
      <div className="wrap articles-head-pad">
        <div className="article-detail">
          <div className="article-detail-back">
            <Link href="/articles" className="articles-back">
              ← 返回动态
            </Link>
          </div>

          <div className="article-detail-head">
            <div className="article-badges">
              <span className={`a-badge ${article.kind === "original" ? "a-badge-original" : "a-badge-repost"}`}>
                {KIND_LABEL[article.kind] || article.kind}
              </span>
              <span className="a-badge a-badge-cat">
                {CATEGORY_LABEL[article.category] || article.category}
              </span>
            </div>
            <h1 className="article-detail-title">{article.title}</h1>
            <div className="article-detail-meta">
              <span className="article-source">{article.source}</span>
              <span className="comment-date">{formatRelative(article.publishedAt)}</span>
              {article.sourceUrl && (
                <a className="article-link" href={article.sourceUrl} target="_blank" rel="noreferrer">
                  查看原文
                </a>
              )}
            </div>
          </div>

          <div className="article-detail-summary">{article.summary}</div>

          <div className="article-detail-body">
            {body.split("\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <CommentSection articleId={article.id} initialComments={comments} />
        </div>
      </div>
    </main>
  );
}
