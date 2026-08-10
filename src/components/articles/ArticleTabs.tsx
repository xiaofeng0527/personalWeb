"use client";

import { useRouter } from "next/navigation";

const TABS = [
  { key: "all", label: "全部" },
  { key: "tech", label: "技术" },
  { key: "product", label: "产品" },
  { key: "ai", label: "AI" },
  { key: "other", label: "其他" },
];

export default function ArticleTabs({ active }: { active: string }) {
  const router = useRouter();
  return (
    <div className="articles-tabs">
      {TABS.map((t) => (
        <button
          key={t.key}
          className={`atab ${active === t.key ? "active" : ""}`}
          onClick={() => router.push(`/articles?filter=${t.key}`)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
