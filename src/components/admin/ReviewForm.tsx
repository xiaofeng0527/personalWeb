"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { makeEmptyReview, type ReviewFormValue } from "@/lib/review-form";

export default function ReviewForm({
  id,
  initial,
}: {
  id: string; // "new" 或真实 id
  initial: ReviewFormValue;
}) {
  const router = useRouter();
  const isNew = id === "new";
  const [v, setV] = useState<ReviewFormValue>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const set = <K extends keyof ReviewFormValue>(k: K, val: ReviewFormValue[K]) =>
    setV((prev) => ({ ...prev, [k]: val }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!v.author.trim() || !v.content.trim()) {
      setMsg({ type: "err", text: "姓名与内容为必填项" });
      return;
    }

    const payload = {
      author: v.author,
      role: v.role,
      company: v.company,
      stars: v.stars,
      content: v.content,
      avatar: v.avatar,
      visible: v.visible,
    };

    setSaving(true);
    try {
      const res = await fetch(
        isNew ? "/api/v1/admin/reviews" : `/api/v1/admin/reviews/${id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (json.code !== 0) {
        setMsg({ type: "err", text: json.message || "保存失败" });
        return;
      }
      setMsg({ type: "ok", text: "保存成功,正在返回列表…" });
      router.push("/admin/reviews");
      router.refresh();
    } catch {
      setMsg({ type: "err", text: "网络异常,请重试" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="adm-card">
        <h2 className="adm-card-title">评价人信息</h2>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label className="adm-label">
              姓名<i>*</i>
            </label>
            <input
              className="adm-input"
              value={v.author}
              onChange={(e) => set("author", e.target.value)}
              placeholder="例如:张伟"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">角色</label>
            <input
              className="adm-input"
              value={v.role}
              onChange={(e) => set("role", e.target.value)}
              placeholder="例如:技术负责人(留空默认「推荐人」)"
            />
          </div>
        </div>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label className="adm-label">公司</label>
            <input
              className="adm-input"
              value={v.company}
              onChange={(e) => set("company", e.target.value)}
              placeholder="例如:某某科技(可留空)"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">头像 URL</label>
            <input
              className="adm-input"
              value={v.avatar}
              onChange={(e) => set("avatar", e.target.value)}
              placeholder="可选,留空时前台用姓名首字渲染"
            />
          </div>
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title">评价内容</h2>
        <div className="adm-field">
          <label className="adm-label">星级</label>
          <select
            className="adm-select"
            value={v.stars}
            onChange={(e) => set("stars", Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)}
                {"☆".repeat(5 - n)}（{n} 星）
              </option>
            ))}
          </select>
        </div>
        <div className="adm-field">
          <label className="adm-label">
            评价内容<i>*</i>
          </label>
          <textarea
            className="adm-textarea adm-textarea-md"
            value={v.content}
            onChange={(e) => set("content", e.target.value)}
            placeholder="推荐语正文,前台评价区直接展示。"
          />
        </div>
        <div className="adm-field">
          <label className="adm-check">
            <input
              type="checkbox"
              checked={v.visible}
              onChange={(e) => set("visible", e.target.checked)}
            />
            在前台评价区展示该评价
          </label>
        </div>
      </div>

      <div className="adm-actions">
        <button className="adm-btn adm-btn-primary" disabled={saving}>
          {saving ? "保存中…" : isNew ? "创建评价" : "保存修改"}
        </button>
        <Link className="adm-btn" href="/admin/reviews">
          取消
        </Link>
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
