import Link from "next/link";
import Reveal from "@/components/layout/Reveal";
import { KIND_LABEL, CATEGORY_LABEL, formatRelative } from "@/lib/format";

interface ArticleItem {
  id: string;
  title: string;
  source: string;
  sourceUrl: string | null;
  summary: string;
  kind: string;
  category: string;
  likes: number;
  publishedAt: Date | string;
}

export default function ArticlesLead({
  articles,
  total,
}: {
  articles: ArticleItem[];
  total: number;
}) {
  return (
    <Reveal>
      <div className="sec-head">
        <div className="sec-index">07 / 动态</div>
        <h2 className="sec-title">最新动态</h2>
        <p className="sec-desc">
          原创思考与行业转载，持续记录关于产品、技术与 AI 的观察。
        </p>
      </div>

      <div className="articles-preview-grid">
        {articles.map((a, i) => (
          <article className="article-card" key={a.id}>
            <div className="article-num">{String(i + 1).padStart(2, "0")}</div>
            <div className="article-body">
              <div className="article-head">
                <Link href={`/articles/${a.id}`} className="article-title">
                  {a.title}
                </Link>
                <div className="article-badges">
                  <span
                    className={`a-badge ${a.kind === "original" ? "a-badge-original" : "a-badge-repost"}`}
                  >
                    {KIND_LABEL[a.kind] || a.kind}
                  </span>
                  <span className="a-badge a-badge-cat">
                    {CATEGORY_LABEL[a.category] || a.category}
                  </span>
                </div>
              </div>
              <div className="article-source">
                {a.sourceUrl ? (
                  <a
                    className="article-source-link"
                    href={a.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {a.source}
                  </a>
                ) : (
                  a.source
                )}
              </div>
              <p className="article-summary clamp3">{a.summary}</p>
              <div className="article-foot">
                <span className="article-date">{formatRelative(a.publishedAt)}</span>
                <Link href={`/articles/${a.id}`} className="article-link">
                  阅读全文
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden>
                    <path d="M5 12h12.2l-4.6-4.6L14 6l7 7-7 7-1.4-1.4 4.6-4.6H5z" />
                  </svg>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="articles-preview-more">
        <Link href="/articles" className="dyn-more">
          查看全部 {total} 篇动态
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
            <path d="M5 12h12.2l-4.6-4.6L14 6l7 7-7 7-1.4-1.4 4.6-4.6H5z" />
          </svg>
        </Link>
      </div>
    </Reveal>
  );
}
