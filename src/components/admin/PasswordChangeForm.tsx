"use client";

import { useState } from "react";

export default function PasswordChangeForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (next !== confirm) {
      setMsg({ type: "err", text: "两次输入的新密码不一致" });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next }),
      });
      const json = await res.json();
      if (json.code !== 0) {
        setMsg({ type: "err", text: json.message || "修改失败" });
        return;
      }
      setMsg({ type: "ok", text: "密码修改成功,请使用新密码重新登录。" });
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch {
      setMsg({ type: "err", text: "网络异常,请重试" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="adm-card">
        <h2 className="adm-card-title">修改登录密码</h2>
        <p className="adm-hint">
          新密码至少 8 位,且需同时包含字母与数字。
        </p>

        <div className="adm-field">
          <label className="adm-label">当前密码</label>
          <input
            className="adm-input"
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="请输入当前密码"
            autoComplete="current-password"
          />
        </div>
        <div className="adm-field">
          <label className="adm-label">新密码</label>
          <input
            className="adm-input"
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="至少 8 位,含字母与数字"
            autoComplete="new-password"
          />
        </div>
        <div className="adm-field">
          <label className="adm-label">确认新密码</label>
          <input
            className="adm-input"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="再次输入新密码"
            autoComplete="new-password"
          />
        </div>
      </div>

      <div className="adm-actions">
        <button className="adm-btn adm-btn-primary" disabled={saving} type="submit">
          {saving ? "保存中…" : "修改密码"}
        </button>
        {msg && (
          <span
            className={`adm-msg ${msg.type === "ok" ? "adm-msg-ok" : "adm-msg-err"}`}
          >
            {msg.text}
          </span>
        )}
      </div>
    </form>
  );
}
