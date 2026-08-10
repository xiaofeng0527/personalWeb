"use client";

import { useState } from "react";
import { formatRelative } from "@/lib/format";

interface CommentDTO {
  id: string;
  author: string;
  content: string;
  createdAt: Date | string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CommentSection({
  articleId,
  initialComments,
}: {
  articleId: string;
  initialComments: CommentDTO[];
}) {
  const [author, setAuthor] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!author.trim()) return setError("请填写昵称");
    if (!EMAIL_RE.test(email.trim())) return setError("邮箱格式不正确");
    if (content.trim().length < 2) return setError("评论内容太短");
    setSending(true);
    try {
      const res = await fetch("/api/v1/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ articleId, author, email, content }),
      });
      const data = await res.json();
      if (res.ok && data.code === 0) {
        setDone(true);
        setContent("");
        setAuthor("");
        setEmail("");
      } else {
        setError(data.message || "提交失败");
      }
    } catch {
      setError("网络异常，请稍后再试");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="comments" className="comments">
      <h2 className="comments-title">
        评论 <span className="count">{initialComments.length} 条</span>
      </h2>

      <form className="comment-form" onSubmit={submit} noValidate>
        <div className="field-row">
          <div className="field">
            <label>昵称</label>
            <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="怎么称呼你" />
          </div>
          <div className="field">
            <label>邮箱</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="不会公开" />
          </div>
        </div>
        <div className="field">
          <label>评论</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="说点什么…" />
        </div>
        {error && <div className="field-error">{error}</div>}
        {done && (
          <div className="field-error" style={{ color: "var(--success)" }}>
            ✓ 已提交，审核通过后会展示在这里
          </div>
        )}
        <button className="modal-submit" type="submit" disabled={sending}>
          {sending ? "提交中…" : "提交评论"}
        </button>
      </form>

      {initialComments.length === 0 ? (
        <div className="comments-empty">还没有评论，来抢沙发吧</div>
      ) : (
        <div className="comment-list">
          {initialComments.map((c) => (
            <div className="comment-item" key={c.id}>
              <div className="comment-item-head">
                <div className="comment-avatar">{(c.author || "?").slice(0, 1)}</div>
                <div className="comment-author">{c.author}</div>
                <div className="comment-date">{formatRelative(c.createdAt)}</div>
              </div>
              <div className="comment-content">{c.content}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
