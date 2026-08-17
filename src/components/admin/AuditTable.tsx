"use client";

export interface AuditRow {
  id: string;
  createdAt: string; // 已格式化的本地时间字符串
  action: string; // create | update | delete
  target: string; // 形如 "Work:ckxxx"
  admin: string; // 管理员邮箱(或 adminId)
  summary: string; // 紧凑变更摘要
}

const ACTION_LABEL: Record<string, string> = {
  create: "新增",
  update: "更新",
  delete: "删除",
  restore: "恢复",
  "hard-delete": "彻底删除",
};

export default function AuditTable({ rows }: { rows: AuditRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="adm-table-wrap">
        <div className="adm-empty">
          暂无审计记录。任何后台写操作(新增 / 更新 / 删除)都会自动在此留痕。
        </div>
      </div>
    );
  }

  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th style={{ width: 180 }}>时间</th>
            <th style={{ width: 90 }}>操作</th>
            <th style={{ width: 220 }}>目标</th>
            <th style={{ width: 200 }}>管理员</th>
            <th>变更摘要</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="adm-mono adm-dim">{r.createdAt}</td>
              <td>
                <span className={`adm-act adm-act-${r.action}`}>
                  {ACTION_LABEL[r.action] || r.action}
                </span>
              </td>
              <td className="adm-mono adm-dim">{r.target}</td>
              <td className="adm-dim">{r.admin}</td>
              <td>
                <div className="adm-audit-summary">{r.summary}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
