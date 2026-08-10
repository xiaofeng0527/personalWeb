"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CATEGORY_LABEL, KIND_LABEL, formatDate } from "@/lib/format";

export interface ArticleRow {
  id: string;
  title: string;
  source: string;
  sourceUrl: string | null;
  summary: string;
  kind: string;
  category: string;
  publishedAt: Date;
  visible: boolean;
}

const KIND_CLASS: Record<string, string> = {
  original: "adm-kind-original",
  repost: "adm-kind-repost",
};

export default function ArticlesTable({ rows }: { rows: ArticleRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function call(id: string, init: RequestInit) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/v1/admin/articles/${id}`, {
        headers: { "Content-Type": "application/json" },
        ...init,
      });
      const json = await res.json();
      if (json.code !== 0) {
        setError(json.message || "操作失败");
        return;
      }
      startTransition(() => router.refresh());
    } catch {
      setError("网络异常,请重试");
    } finally {
      setBusyId(null);
    }
  }

  const toggleVisible = (r: ArticleRow) =>
    call(r.id, { method: "PUT", body: JSON.stringify({ visible: !r.visible }) });

  const remove = (r: ArticleRow) => {
    if (
      !confirm(
        `确认删除动态「${r.title}」?\n删除后前台立即不再展示(数据软删可恢复)。`
      )
    )
      return;
    call(r.id, { method: "DELETE" });
  };

  if (rows.length === 0) {
    return (
      <div className="adm-table-wrap">
        <div className="adm-empty">
          还没有动态。点击右上角「新建动态」发布第一篇。
        </div>
      </div>
    );
  }

  return (
    <>
      {error && (
        <p className="adm-msg adm-msg-err" style={{ marginBottom: 12 }}>
          {error}
        </p>
      )}
      <div className="adm-table-wrap" style={{ opacity: pending ? 0.6 : 1 }}>
        <table className="adm-table">
          <thead>
            <tr>
              <th>标题</th>
              <th style={{ width: 120 }}>类型</th>
              <th style={{ width: 90 }}>分类</th>
              <th style={{ width: 110 }}>来源</th>
              <th style={{ width: 120 }}>发布时间</th>
              <th style={{ width: 90 }}>可见</th>
              <th style={{ width: 150 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <div className="adm-strong">{r.title}</div>
                  <div className="adm-dim">{r.summary.slice(0, 40)}</div>
                </td>
                <td>
                  <span
                    className={`adm-badge ${KIND_CLASS[r.kind] ?? ""}`}
                  >
                    {KIND_LABEL[r.kind] ?? r.kind}
                  </span>
                </td>
                <td>
                  <span className="adm-chip">
                    {CATEGORY_LABEL[r.category] ?? r.category}
                  </span>
                </td>
                <td className="adm-dim">{r.source}</td>
                <td className="adm-mono">
                  {formatDate(r.publishedAt)}
                </td>
                <td>
                  <button
                    className={`adm-badge ${r.visible ? "adm-badge-on" : "adm-badge-off"}`}
                    style={{ cursor: "pointer" }}
                    disabled={busyId === r.id}
                    onClick={() => toggleVisible(r)}
                    title="点击切换前台可见性"
                  >
                    {r.visible ? "显示中" : "已隐藏"}
                  </button>
                </td>
                <td>
                  <div className="adm-td-actions">
                    <Link
                      className="adm-btn adm-btn-sm"
                      href={`/admin/articles/${r.id}`}
                    >
                      编辑
                    </Link>
                    <button
                      className="adm-btn adm-btn-sm adm-btn-danger"
                      disabled={busyId === r.id}
                      onClick={() => remove(r)}
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
