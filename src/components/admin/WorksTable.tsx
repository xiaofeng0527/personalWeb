"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export interface WorkRow {
  id: string;
  title: string;
  slug: string;
  role: string;
  status: string;
  type: string;
  cover: string | null;
  sortOrder: number;
  visible: boolean;
  tech: string[];
}

const STATUS_LABEL: Record<string, string> = {
  live: "已上线",
  development: "开发中",
  concept: "概念稿",
};
const STATUS_CLASS: Record<string, string> = {
  live: "adm-badge-live",
  development: "adm-badge-dev",
  concept: "adm-badge-concept",
};

export default function WorksTable({
  rows,
  deleted = false,
}: {
  rows: WorkRow[];
  deleted?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function call(id: string, init: RequestInit, suffix = "") {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/v1/admin/works/${id}${suffix}`, {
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

  const toggleVisible = (r: WorkRow) =>
    call(r.id, {
      method: "PUT",
      body: JSON.stringify({ visible: !r.visible }),
    });

  const remove = (r: WorkRow) => {
    if (
      !confirm(
        `确认删除项目「${r.title}」?\n删除后前台立即不再展示(数据软删,可在回收站恢复)。`
      )
    )
      return;
    call(r.id, { method: "DELETE" });
  };

  const restore = (r: WorkRow) => {
    if (!confirm(`恢复项目「${r.title}」?\n恢复后将在前台重新展示。`)) return;
    call(r.id, { method: "POST" }, "/restore");
  };

  const hardRemove = (r: WorkRow) => {
    if (
      !confirm(
        `⚠ 彻底删除项目「${r.title}」?\n此操作不可恢复,作品及其所有数据将被永久删除,且 slug 会被释放。`
      )
    )
      return;
    call(r.id, { method: "DELETE" }, "/hard");
  };

  if (rows.length === 0) {
    return (
      <div className="adm-table-wrap">
        <div className="adm-empty">
          {deleted
            ? "回收站为空,没有已删除的项目。"
            : "还没有项目。点击右上角「新建项目」添加第一个作品。"}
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
              <th style={{ width: 80 }}>封面</th>
              <th>标题</th>
              <th style={{ width: 120 }}>状态</th>
              <th>技术栈</th>
              <th style={{ width: 70 }}>排序</th>
              <th style={{ width: 90 }}>可见</th>
              <th style={{ width: 150 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="adm-cover" src={r.cover} alt="" />
                  ) : (
                    <div className="adm-cover-ph">无图</div>
                  )}
                </td>
                <td>
                  <div className="adm-strong">{r.title}</div>
                  <div className="adm-mono">/{r.slug}</div>
                  <div className="adm-dim">{r.role}</div>
                </td>
                <td>
                  <span className={`adm-badge ${STATUS_CLASS[r.status] ?? ""}`}>
                    {STATUS_LABEL[r.status] ?? r.status}
                  </span>
                </td>
                <td>
                  <div className="adm-chip-row">
                    {r.tech.slice(0, 4).map((t) => (
                      <span className="adm-chip" key={t}>
                        {t}
                      </span>
                    ))}
                    {r.tech.length > 4 && (
                      <span className="adm-chip">+{r.tech.length - 4}</span>
                    )}
                    {r.tech.length === 0 && <span className="adm-dim">—</span>}
                  </div>
                </td>
                <td className="adm-mono">{r.sortOrder}</td>
                <td>
                  {deleted ? (
                    <span className="adm-badge adm-badge-off">已删除</span>
                  ) : (
                    <button
                      className={`adm-badge ${r.visible ? "adm-badge-on" : "adm-badge-off"}`}
                      style={{ cursor: "pointer" }}
                      disabled={busyId === r.id}
                      onClick={() => toggleVisible(r)}
                      title="点击切换前台可见性"
                    >
                      {r.visible ? "显示中" : "已隐藏"}
                    </button>
                  )}
                </td>
                <td>
                  <div className="adm-td-actions">
                    {deleted ? (
                      <>
                        <button
                          className="adm-btn adm-btn-sm adm-btn-primary"
                          disabled={busyId === r.id}
                          onClick={() => restore(r)}
                        >
                          恢复
                        </button>
                        <button
                          className="adm-btn adm-btn-sm adm-btn-danger"
                          disabled={busyId === r.id}
                          onClick={() => hardRemove(r)}
                        >
                          彻底删除
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          className="adm-btn adm-btn-sm"
                          href={`/admin/works/${r.id}`}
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
                      </>
                    )}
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
