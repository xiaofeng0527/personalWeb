"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatRelative } from "@/lib/format";

export interface MessageRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  read: boolean;
  createdAt: string | Date;
}

export default function MessagesTable({ rows }: { rows: MessageRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function act(id: string, method: "PUT" | "DELETE", body?: object) {
    setError("");
    setBusy(id + method);
    try {
      const res = await fetch(`/api/v1/admin/messages/${id}`, {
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

  const unread = rows.filter((r) => !r.read).length;

  return (
    <div>
      {error && <div className="field-error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="adm-group-title">
        共 {rows.length} 条留言{unread > 0 && ` · ${unread} 条未读`}
      </div>

      {rows.length === 0 ? (
        <div className="adm-empty">还没有联系消息。访客在联系弹窗提交的留言会出现在这里。</div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>称呼 / 邮箱</th>
                <th>电话</th>
                <th>留言</th>
                <th>状态</th>
                <th>时间</th>
                <th style={{ textAlign: "right" }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className={m.read ? "" : "adm-row-unread"}>
                  <td>
                    <div className="adm-strong">{m.name}</div>
                    <div className="adm-dim">{m.email}</div>
                  </td>
                  <td className="adm-dim">{m.phone || "—"}</td>
                  <td>
                    <div className="adm-msg-body">{m.message}</div>
                  </td>
                  <td>
                    {m.read ? (
                      <span className="adm-badge adm-badge-off">已读</span>
                    ) : (
                      <span className="adm-badge adm-badge-on">
                        <span className="adm-read-dot" /> 未读
                      </span>
                    )}
                  </td>
                  <td className="adm-dim">{formatRelative(m.createdAt)}</td>
                  <td>
                    <div className="adm-td-actions">
                      <button
                        className="adm-btn-sm"
                        disabled={busy === m.id + "PUT"}
                        onClick={() => act(m.id, "PUT", { read: !m.read })}
                      >
                        {m.read ? "标未读" : "标已读"}
                      </button>
                      <button
                        className="adm-btn-sm adm-btn-del"
                        disabled={busy === m.id + "DELETE"}
                        onClick={() => {
                          if (confirm("确定删除这条消息？可软删恢复。")) {
                            act(m.id, "DELETE");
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
    </div>
  );
}
