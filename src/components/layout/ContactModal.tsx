"use client";

import { useEffect, useState } from "react";
import { useContact } from "./contact-context";

interface Form {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const EMPTY: Form = { name: "", email: "", phone: "", message: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactModal() {
  const { open, closeContact } = useContact();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverErr, setServerErr] = useState("");

  useEffect(() => {
    if (!open) {
      // 关闭后重置
      const t = setTimeout(() => {
        setSent(false);
        setForm(EMPTY);
        setErrors({});
        setServerErr("");
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) closeContact();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeContact]);

  const validate = (): boolean => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (!form.name.trim()) e.name = "请填写称呼";
    if (!form.email.trim()) e.email = "请填写邮箱";
    else if (!EMAIL_RE.test(form.email)) e.email = "邮箱格式不正确";
    if (!form.message.trim()) e.message = "请填写留言内容";
    else if (form.message.trim().length < 5) e.message = "留言至少 5 个字";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerErr("");
    if (!validate()) return;
    setSending(true);
    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.code === 0) {
        setSent(true);
      } else {
        setServerErr(data.message || "提交失败，请稍后再试");
      }
    } catch {
      setServerErr("网络异常，请稍后再试");
    } finally {
      setSending(false);
    }
  };

  const set =
    (k: keyof Form) =>
    (v: string) =>
      setForm((f) => ({ ...f, [k]: v }));

  return (
    <div
      className={`modal-overlay ${open ? "open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeContact();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <h3>聊聊你的项目</h3>
            <p>填写后我会尽快回复你</p>
          </div>
          <button className="modal-close" aria-label="关闭" onClick={closeContact}>
            ×
          </button>
        </div>

        {sent ? (
          <div className="modal-sent show">
            <div className="check">✓</div>
            <p>消息已送达</p>
            <span>我会尽快通过邮箱与你联系，感谢！</span>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="field">
              <label>称呼</label>
              <input
                value={form.name}
                onChange={(e) => set("name")(e.target.value)}
                placeholder="怎么称呼你"
              />
              {errors.name && <div className="field-error">{errors.name}</div>}
            </div>
            <div className="field-row">
              <div className="field">
                <label>邮箱 *</label>
                <input
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                  placeholder="name@example.com"
                />
                {errors.email && (
                  <div className="field-error">{errors.email}</div>
                )}
              </div>
              <div className="field">
                <label>电话（选填）</label>
                <input
                  value={form.phone}
                  onChange={(e) => set("phone")(e.target.value)}
                  placeholder="方便回电的号码"
                />
              </div>
            </div>
            <div className="field">
              <label>留言 *</label>
              <textarea
                value={form.message}
                onChange={(e) => set("message")(e.target.value)}
                placeholder="简单说说你的需求或想法"
              />
              {errors.message && (
                <div className="field-error">{errors.message}</div>
              )}
            </div>
            {serverErr && <div className="field-error">{serverErr}</div>}
            <button className="modal-submit" type="submit" disabled={sending}>
              {sending ? "发送中…" : "发送消息"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
