"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export interface WorkFormValue {
  title: string;
  slug: string;
  description: string;
  role: string;
  status: string;
  type: string;
  tech: string;
  cover: string;
  url: string;
  repo: string;
  sortOrder: number;
  visible: boolean;
  caseBg: string;
  caseChallenges: string;
  caseSolution: string;
  casePoints: string;
  caseResults: { num: string; label: string }[];
  gallery: string[];
  galleryInterval: number;
}

export const EMPTY_WORK: WorkFormValue = {
  title: "",
  slug: "",
  description: "",
  role: "",
  status: "live",
  type: "website",
  tech: "",
  cover: "",
  url: "",
  repo: "",
  sortOrder: 0,
  visible: true,
  caseBg: "",
  caseChallenges: "",
  caseSolution: "",
  casePoints: "",
  caseResults: [],
  gallery: [],
  galleryInterval: 4,
};

const toLines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

export default function WorkForm({
  id,
  initial,
}: {
  id: string; // "new" 或真实 id
  initial: WorkFormValue;
}) {
  const router = useRouter();
  const isNew = id === "new";
  const [v, setV] = useState<WorkFormValue>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const set = <K extends keyof WorkFormValue>(k: K, val: WorkFormValue[K]) =>
    setV((prev) => ({ ...prev, [k]: val }));

  const setResult = (i: number, key: "num" | "label", val: string) =>
    setV((prev) => {
      const next = [...prev.caseResults];
      next[i] = { ...next[i], [key]: val };
      return { ...prev, caseResults: next };
    });

  const setGallery = (next: string[]) => setV((prev) => ({ ...prev, gallery: next }));
  const removeGallery = (i: number) =>
    setGallery(v.gallery.filter((_, idx) => idx !== i));
  const moveGallery = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= v.gallery.length) return;
    const next = [...v.gallery];
    [next[i], next[j]] = [next[j], next[i]];
    setGallery(next);
  };
  const addGalleryUrl = (url: string) => {
    const u = url.trim();
    if (u) setGallery([...v.gallery, u]);
  };

  const [uploading, setUploading] = useState(false);
  async function uploadGalleryFile(file: File) {
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    setUploading(true);
    try {
      const res = await fetch("/api/v1/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (json.code !== 0) {
        setMsg({ type: "err", text: json.message || "上传失败" });
        return;
      }
      setGallery([...v.gallery, json.data.url]);
    } catch {
      setMsg({ type: "err", text: "上传异常，请重试" });
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!v.title.trim() || !v.description.trim() || !v.role.trim()) {
      setMsg({ type: "err", text: "标题、简介、我的角色为必填项" });
      return;
    }

    const caseObj = {
      bg: v.caseBg.trim() || undefined,
      challenges: toLines(v.caseChallenges),
      solution: v.caseSolution.trim() || undefined,
      points: toLines(v.casePoints),
      results: v.caseResults.filter((r) => r.num.trim() && r.label.trim()),
    };
    const hasCase =
      !!caseObj.bg ||
      !!caseObj.solution ||
      caseObj.challenges.length > 0 ||
      caseObj.points.length > 0 ||
      caseObj.results.length > 0;

    const payload = {
      title: v.title,
      slug: v.slug,
      description: v.description,
      role: v.role,
      status: v.status,
      type: v.type,
      tech: toLines(v.tech.replace(/,/g, "\n")),
      cover: v.cover,
      url: v.url,
      repo: v.repo,
      sortOrder: Number(v.sortOrder) || 0,
      visible: v.visible,
      case: hasCase ? caseObj : null,
      gallery: v.gallery,
      galleryInterval: Number(v.galleryInterval) || 4,
    };

    setSaving(true);
    try {
      const res = await fetch(
        isNew ? "/api/v1/admin/works" : `/api/v1/admin/works/${id}`,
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
      router.push("/admin/works");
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
              项目标题<i>*</i>
            </label>
            <input
              className="adm-input"
              value={v.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="例如:企业级数据看板"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">URL 标识 slug</label>
            <input
              className="adm-input"
              value={v.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="留空则按标题自动生成"
            />
            <span className="adm-hint">仅小写字母、数字与连字符,需全站唯一</span>
          </div>
        </div>

        <div className="adm-field">
          <label className="adm-label">
            一句话简介<i>*</i>
          </label>
          <textarea
            className="adm-textarea"
            value={v.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="首页作品卡片上展示的描述"
          />
        </div>

        <div className="adm-grid-3">
          <div className="adm-field">
            <label className="adm-label">
              我的角色<i>*</i>
            </label>
            <input
              className="adm-input"
              value={v.role}
              onChange={(e) => set("role", e.target.value)}
              placeholder="全栈开发 / 前端负责人"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">项目状态</label>
            <select
              className="adm-select"
              value={v.status}
              onChange={(e) => set("status", e.target.value)}
            >
              <option value="live">已上线</option>
              <option value="development">开发中</option>
              <option value="concept">概念稿</option>
            </select>
          </div>
          <div className="adm-field">
            <label className="adm-label">项目类型</label>
            <select
              className="adm-select"
              value={v.type}
              onChange={(e) => set("type", e.target.value)}
            >
              <option value="website">网站</option>
              <option value="app">应用</option>
              <option value="design">设计</option>
              <option value="other">其他</option>
            </select>
          </div>
        </div>

        <div className="adm-field">
          <label className="adm-label">技术栈</label>
          <input
            className="adm-input"
            value={v.tech}
            onChange={(e) => set("tech", e.target.value)}
            placeholder="React, TypeScript, Node.js"
          />
          <span className="adm-hint">用英文逗号分隔</span>
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title">链接与展示</h2>
        <div className="adm-grid-3">
          <div className="adm-field">
            <label className="adm-label">封面图地址</label>
            <input
              className="adm-input"
              value={v.cover}
              onChange={(e) => set("cover", e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">线上地址</label>
            <input
              className="adm-input"
              value={v.url}
              onChange={(e) => set("url", e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">代码仓库</label>
            <input
              className="adm-input"
              value={v.repo}
              onChange={(e) => set("repo", e.target.value)}
              placeholder="https://github.com/…"
            />
          </div>
        </div>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label className="adm-label">排序值</label>
            <input
              className="adm-input"
              type="number"
              value={v.sortOrder}
              onChange={(e) => set("sortOrder", Number(e.target.value))}
            />
            <span className="adm-hint">数字越小越靠前</span>
          </div>
          <div className="adm-field">
            <label className="adm-label">前台可见</label>
            <label className="adm-check">
              <input
                type="checkbox"
                checked={v.visible}
                onChange={(e) => set("visible", e.target.checked)}
              />
              在首页作品区展示该项目
            </label>
          </div>
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title">作品图集（详情页轮播）</h2>
        <div className="adm-field">
          <label className="adm-label">轮播间隔(秒)</label>
          <input
            className="adm-input"
            type="number"
            min={1}
            max={30}
            value={v.galleryInterval}
            onChange={(e) => set("galleryInterval", Number(e.target.value))}
          />
          <span className="adm-hint">详情页预览图自动轮播的停留时长，默认 4 秒</span>
        </div>
        <div className="adm-field">
          <label className="adm-label">图集图片</label>
          <div className="gp-list">
            {v.gallery.map((url, i) => (
              <div className="gp-row" key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="gp-thumb" src={url} alt="" />
                <input
                  className="adm-input"
                  value={url}
                  onChange={(e) => {
                    const n = [...v.gallery];
                    n[i] = e.target.value;
                    setGallery(n);
                  }}
                />
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  onClick={() => moveGallery(i, -1)}
                  disabled={i === 0}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  onClick={() => moveGallery(i, 1)}
                  disabled={i === v.gallery.length - 1}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm adm-btn-danger"
                  onClick={() => removeGallery(i)}
                >
                  移除
                </button>
              </div>
            ))}
            {v.gallery.length === 0 && (
              <span className="adm-hint">暂无图片，可粘贴地址或上传文件</span>
            )}
          </div>
        </div>
        <div className="adm-field">
          <label className="adm-label">添加图片地址</label>
          <div style={{ display: "flex", gap: 10 }}>
            <input className="adm-input" id="gp-url" placeholder="https://…" />
            <button
              type="button"
              className="adm-btn adm-btn-sm"
              onClick={() => {
                const el = document.getElementById("gp-url") as HTMLInputElement | null;
                if (el && el.value.trim()) {
                  addGalleryUrl(el.value);
                  el.value = "";
                }
              }}
            >
              添加
            </button>
          </div>
        </div>
        <div className="adm-field">
          <label className="adm-label">上传文件</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadGalleryFile(f);
              e.target.value = "";
            }}
            disabled={uploading}
          />
          {uploading && <span className="adm-hint">上传中…</span>}
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title">案例研究(选填)</h2>
        <div className="adm-field">
          <label className="adm-label">项目背景</label>
          <textarea
            className="adm-textarea"
            value={v.caseBg}
            onChange={(e) => set("caseBg", e.target.value)}
          />
        </div>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label className="adm-label">面临的挑战</label>
            <textarea
              className="adm-textarea"
              value={v.caseChallenges}
              onChange={(e) => set("caseChallenges", e.target.value)}
              placeholder="每行一条"
            />
            <span className="adm-hint">每行一条</span>
          </div>
          <div className="adm-field">
            <label className="adm-label">技术亮点</label>
            <textarea
              className="adm-textarea"
              value={v.casePoints}
              onChange={(e) => set("casePoints", e.target.value)}
              placeholder="每行一条"
            />
            <span className="adm-hint">每行一条</span>
          </div>
        </div>
        <div className="adm-field">
          <label className="adm-label">解决方案</label>
          <textarea
            className="adm-textarea"
            value={v.caseSolution}
            onChange={(e) => set("caseSolution", e.target.value)}
          />
        </div>

        <div className="adm-field">
          <label className="adm-label">量化成果</label>
          {v.caseResults.map((r, i) => (
            <div
              key={i}
              style={{ display: "flex", gap: 10, marginBottom: 8 }}
            >
              <input
                className="adm-input"
                style={{ maxWidth: 160 }}
                value={r.num}
                onChange={(e) => setResult(i, "num", e.target.value)}
                placeholder="60%"
              />
              <input
                className="adm-input"
                value={r.label}
                onChange={(e) => setResult(i, "label", e.target.value)}
                placeholder="首屏加载耗时下降"
              />
              <button
                type="button"
                className="adm-btn adm-btn-sm adm-btn-danger"
                onClick={() =>
                  set(
                    "caseResults",
                    v.caseResults.filter((_, idx) => idx !== i)
                  )
                }
              >
                移除
              </button>
            </div>
          ))}
          <button
            type="button"
            className="adm-btn adm-btn-sm"
            style={{ alignSelf: "flex-start" }}
            onClick={() =>
              set("caseResults", [...v.caseResults, { num: "", label: "" }])
            }
          >
            + 添加一条成果
          </button>
        </div>
      </div>

      <div className="adm-actions">
        <button className="adm-btn adm-btn-primary" disabled={saving}>
          {saving ? "保存中…" : isNew ? "创建项目" : "保存修改"}
        </button>
        <Link className="adm-btn" href="/admin/works">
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
