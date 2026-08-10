"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatRelative, COMMENT_STATUS_LABEL } from "@/lib/format";

export interface CommentRow {
  id: string;
  author: string;
  email: string;
  content: string;
  status: string;
  createdAt: string | Date;
  article: { title: string } | null;
}

const STATUS_ORDER = ["pending", "approved", "spam"] as const;

export default function CommentsTable({ rows }: { rows: CommentRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function act(id: string, method: "PUT" | "DELETE", body?: object) {
    setError("");
    setBusy(id + method);
    try {
      const res = await fetch(`/api/v1/admin/comments/${id}`, {
        method,
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (res.ok && data.code === 0) {
        router.refresh();
      } else {
        setError(data.message || "操作失败");
      }
    } catch {
      setError("网络异常，请稍后再试");
    } finally {
      setBusy(null);
    }
  }

  const groups = STATUS_ORDER.map((s) => ({
    status: s,
    items: rows.filter((r) => r.status === s),
  }));

  const total = rows.length;

  return (
    <div>
      {error && <div className="field-error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="adm-group-title">
        共 {total} 条评论{pendingCount(groups) > 0 && ` · ${pendingCount(groups)} 条待审核`}
      </div>

      {total === 0 && (
        <div className="adm-empty">还没有任何评论。访客在动态详情页提交的评论会出现在这里。</div>
      )}

      {groups.map((g) => (
        <section key={g.status} className="adm-comment-group">
          <div className="adm-group-head">
            <span className={`adm-badge adm-status-${g.status}`}>
              {COMMENT_STATUS_LABEL[g.status]}
            </span>
            <span className="adm-dim">{g.items.length} 条</span>
          </div>

          {g.items.length === 0 ? (
            <div className="adm-empty-sm">暂无{COMMENT_STATUS_LABEL[g.status]}评论</div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>作者 / 邮箱</th>
                    <th>关联动态</th>
                    <th>内容</th>
                    <th>时间</th>
                    <th style={{ textAlign: "right" }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {g.items.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div className="adm-strong">{c.author}</div>
                        <div className="adm-dim">{c.email}</div>
                      </td>
                      <td className="adm-dim">
                        {c.article?.title ? (
                          <span className="adm-clamp-1">{c.article.title}</span>
                        ) : (
                          <span className="adm-dim">—</span>
                        )}
                      </td>
                      <td>
                        <div className="adm-clamp-2">{c.content}</div>
                      </td>
                      <td className="adm-dim">{formatRelative(c.createdAt)}</td>
                      <td>
                        <div className="adm-td-actions">
                          {c.status !== "approved" && (
                            <button
                              className="adm-btn-sm adm-btn-ok"
                              disabled={busy === c.id + "PUT"}
                              onClick={() => act(c.id, "PUT", { status: "approved" })}
                            >
                              通过
                            </button>
                          )}
                          {c.status !== "spam" && (
                            <button
                              className="adm-btn-sm adm-btn-warn"
                              disabled={busy === c.id + "PUT"}
                              onClick={() => act(c.id, "PUT", { status: "spam" })}
                            >
                              垃圾
                            </button>
                          )}
                          <button
                            className="adm-btn-sm adm-btn-del"
                            disabled={busy === c.id + "DELETE"}
                            onClick={() => {
                              if (confirm("确定删除这条评论？可软删恢复。")) {
                                act(c.id, "DELETE");
                              }
                            }}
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
          )}
        </section>
      ))}
    </div>
  );
}

function pendingCount(groups: { status: string; items: CommentRow[] }[]) {
  return groups.find((g) => g.status === "pending")?.items.length ?? 0;
}
