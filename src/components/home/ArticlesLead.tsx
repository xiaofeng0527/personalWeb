import Link from "next/link";
import Reveal from "@/components/layout/Reveal";

export default function ArticlesLead({ count }: { count: number }) {
  return (
    <Reveal>
      <Link href="/articles" style={{ display: "block" }}>
        <div className="articles-lead">
          <div>
            <div className="articles-lead-num">{count}</div>
            <div className="articles-lead-meta">篇动态 · 原创思考与行业转载</div>
          </div>
          <span className="articles-lead-btn">
            浏览动态
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
              <path d="M5 12h12.2l-4.6-4.6L14 6l7 7-7 7-1.4-1.4 4.6-4.6H5z" />
            </svg>
          </span>
        </div>
      </Link>
    </Reveal>
  );
}
