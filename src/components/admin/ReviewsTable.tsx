"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { starsText } from "@/lib/review-form";

export interface ReviewRow {
  id: string;
  author: string;
  role: string;
  company: string | null;
  stars: number;
  content: string;
  visible: boolean;
}

export default function ReviewsTable({ rows }: { rows: ReviewRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function call(id: string, init: RequestInit) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/v1/admin/reviews/${id}`, {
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

  const toggleVisible = (r: ReviewRow) =>
    call(r.id, { method: "PUT", body: JSON.stringify({ visible: !r.visible }) });

  const remove = (r: ReviewRow) => {
    if (
      !confirm(
        `确认删除评价「${r.author}」?\n删除后前台立即不再展示(数据软删可恢复)。`
      )
    )
      return;
    call(r.id, { method: "DELETE" });
  };

  if (rows.length === 0) {
    return (
      <div className="adm-table-wrap">
        <div className="adm-empty">
          还没有评价。点击右上角「新建评价」补录一条推荐语。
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
              <th>姓名</th>
              <th style={{ width: 140 }}>角色 / 公司</th>
              <th style={{ width: 130 }}>星级</th>
              <th>内容</th>
              <th style={{ width: 90 }}>可见</th>
              <th style={{ width: 150 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <div className="adm-strong">{r.author}</div>
                  <div className="adm-dim">{r.role}</div>
                </td>
                <td className="adm-dim">
                  {r.company ? `${r.role} · ${r.company}` : r.role}
                </td>
                <td>
                  <span className="adm-stars" title={`${r.stars} 星`}>
                    {starsText(r.stars)}
                  </span>
                </td>
                <td>
                  <div className="adm-dim adm-clamp-2">{r.content}</div>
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
                      href={`/admin/reviews/${r.id}`}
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
