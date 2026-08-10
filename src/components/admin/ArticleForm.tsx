"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { ARTICLE_KINDS, ARTICLE_CATEGORIES, KIND_LABEL, CATEGORY_LABEL } from "@/lib/format";
import { makeEmptyArticle, toLocalInput, type ArticleFormValue } from "@/lib/article-form";

export default function ArticleForm({
  id,
  initial,
}: {
  id: string; // "new" 或真实 id
  initial: ArticleFormValue;
}) {
  const router = useRouter();
  const isNew = id === "new";
  const [v, setV] = useState<ArticleFormValue>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const set = <K extends keyof ArticleFormValue>(k: K, val: ArticleFormValue[K]) =>
    setV((prev) => ({ ...prev, [k]: val }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!v.title.trim() || !v.summary.trim()) {
      setMsg({ type: "err", text: "标题与摘要为必填项" });
      return;
    }

    const payload = {
      title: v.title,
      source: v.source,
      sourceUrl: v.sourceUrl,
      summary: v.summary,
      content: v.content,
      kind: v.kind,
      category: v.category,
      publishedAt: v.publishedAt ? new Date(v.publishedAt).toISOString() : undefined,
      visible: v.visible,
    };

    setSaving(true);
    try {
      const res = await fetch(
        isNew ? "/api/v1/admin/articles" : `/api/v1/admin/articles/${id}`,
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
      router.push("/admin/articles");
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
        <h2 className="adm-card-title">基本信息</h2>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label className="adm-label">
              标题<i>*</i>
            </label>
            <input
              className="adm-input"
              value={v.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="例如:用 Next.js 重写个人站"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">来源</label>
            <input
              className="adm-input"
              value={v.source}
              onChange={(e) => set("source", e.target.value)}
              placeholder="原创留空默认「个人」,转载填原作者/媒体"
            />
          </div>
        </div>

        <div className="adm-field">
          <label className="adm-label">
            摘要<i>*</i>
          </label>
          <textarea
            className="adm-textarea"
            value={v.summary}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="列表卡片与详情页顶部展示的摘要"
          />
        </div>

        <div className="adm-field">
          <label className="adm-label">原文链接</label>
          <input
            className="adm-input"
            value={v.sourceUrl}
            onChange={(e) => set("sourceUrl", e.target.value)}
            placeholder="转载文章填原文 URL,原创可留空"
          />
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title">分类与发布</h2>
        <div className="adm-grid-3">
          <div className="adm-field">
            <label className="adm-label">类型</label>
            <select
              className="adm-select"
              value={v.kind}
              onChange={(e) => set("kind", e.target.value)}
            >
              {ARTICLE_KINDS.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k] ?? k}
                </option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <label className="adm-label">分类</label>
            <select
              className="adm-select"
              value={v.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {ARTICLE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c] ?? c}
                </option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <label className="adm-label">发布时间</label>
            <input
              className="adm-input"
              type="datetime-local"
              value={v.publishedAt}
              onChange={(e) => set("publishedAt", e.target.value)}
            />
            <span className="adm-hint">列表按发布时间倒序排列</span>
          </div>
        </div>
        <div className="adm-field">
          <label className="adm-check">
            <input
              type="checkbox"
              checked={v.visible}
              onChange={(e) => set("visible", e.target.checked)}
            />
            在前台动态列表展示该动态
          </label>
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title">正文</h2>
        <div className="adm-field">
          <label className="adm-label">正文 (Markdown)</label>
          <textarea
            className="adm-textarea adm-textarea-lg"
            value={v.content}
            onChange={(e) => set("content", e.target.value)}
            placeholder={"支持 Markdown,按段落换行分隔。\n例如:\n## 小节标题\n这里是正文内容…"}
          />
          <span className="adm-hint">
            前台详情页按段落渲染正文;留空时详情页自动回退展示「摘要」。
          </span>
        </div>
      </div>

      <div className="adm-actions">
        <button className="adm-btn adm-btn-primary" disabled={saving}>
          {saving ? "保存中…" : isNew ? "创建动态" : "保存修改"}
        </button>
        <Link className="adm-btn" href="/admin/articles">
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
