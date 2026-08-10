"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CATEGORY_LABEL, KIND_LABEL, formatRelative } from "@/lib/format";

interface ArticleItem {
  id: string;
  title: string;
  source: string;
  sourceUrl: string | null;
  summary: string;
  kind: string;
  category: string;
  likes: number;
  publishedAt: string | Date;
}

export default function ArticleList({
  initialItems,
  initialHasMore,
  filter,
}: {
  initialItems: ArticleItem[];
  initialHasMore: boolean;
  filter: string;
}) {
  const [items, setItems] = useState<ArticleItem[]>(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const cursorRef = useRef<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // filter 变化（由 URL 切换触发 server 重渲染并传入新 initial）时重置
  useEffect(() => {
    setItems(initialItems);
    setHasMore(initialHasMore);
    cursorRef.current = null;
  }, [initialItems, initialHasMore, filter]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      async (entries) => {
        if (!entries[0].isIntersecting || loading || !hasMore) return;
        setLoading(true);
        try {
          const params = new URLSearchParams({ filter });
          if (cursorRef.current) params.set("cursor", cursorRef.current);
          const res = await fetch(`/api/v1/articles?${params.toString()}`);
          const json = await res.json();
          if (json.code === 0) {
            const { items: more, hasMore: m, nextCursor } = json.data;
            setItems((prev) => [...prev, ...more]);
            setHasMore(m);
            cursorRef.current = nextCursor;
          }
        } finally {
          setLoading(false);
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loading, hasMore, filter]);

  return (
    <div className="articles-scroll">
      {items.length === 0 ? (
        <div className="articles-empty">该分类下还没有动态</div>
      ) : (
        items.map((a, i) => (
          <article className="article-card" key={a.id}>
            <div className="article-num">{String(i + 1).padStart(2, "0")}</div>
            <div className="article-body">
              <div className="article-head">
                <Link href={`/articles/${a.id}`} className="article-title">
                  {a.title}
                </Link>
                <div className="article-badges">
                  <span className={`a-badge ${a.kind === "original" ? "a-badge-original" : "a-badge-repost"}`}>
                    {KIND_LABEL[a.kind] || a.kind}
                  </span>
                  <span className="a-badge a-badge-cat">
                    {CATEGORY_LABEL[a.category] || a.category}
                  </span>
                </div>
              </div>
              <div className="article-source">
                {a.source}
              </div>
              <p className="article-summary">{a.summary}</p>
              <div className="article-foot">
                <Link href={`/articles/${a.id}`} className="article-link">
                  阅读全文
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden>
                    <path d="M5 12h12.2l-4.6-4.6L14 6l7 7-7 7-1.4-1.4 4.6-4.6H5z" />
                  </svg>
                </Link>
                <div className="article-actions">
                  <span className="act-btn">
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d="M12 21s-7.5-4.6-10-9.3C.4 8.3 2 5 5.3 5c2 0 3.3 1.1 4.2 2.4l.5.7.5-.7C11.4 6.1 12.7 5 14.7 5 18 5 19.6 8.3 22 11.7 19.5 16.4 12 21 12 21z" />
                    </svg>
                    {a.likes}
                  </span>
                  <Link href={`/articles/${a.id}#comments`} className="act-btn">
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d="M4 4h16v12H7l-3 3V4z" />
                    </svg>
                    评论
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))
      )}
      <div ref={sentinelRef} className="articles-sentinel" />
      {loading && <div className="articles-end">加载中…</div>}
      {!hasMore && items.length > 0 && (
        <div className="articles-end">— 已经到底了 —</div>
      )}
    </div>
  );
}
