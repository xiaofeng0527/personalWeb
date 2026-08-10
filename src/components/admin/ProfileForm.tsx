"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  makeEmptyProfile,
  type ProfileFormValue,
  type ProfileExpValue,
  type ProfileRadarValue,
  type ProfileStatValue,
} from "@/lib/profile-form";

export default function ProfileForm({
  initial,
}: {
  initial: ProfileFormValue;
}) {
  const router = useRouter();
  const [v, setV] = useState<ProfileFormValue>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const setTop = <K extends keyof ProfileFormValue>(
    k: K,
    val: ProfileFormValue[K]
  ) => setV((p) => ({ ...p, [k]: val }));

  // 经历
  const updateExp = (idx: number, patch: Partial<ProfileExpValue>) =>
    setV((p) => ({
      ...p,
      experiences: p.experiences.map((it, i) =>
        i === idx ? { ...it, ...patch } : it
      ),
    }));
  const addExp = () =>
    setV((p) => ({
      ...p,
      experiences: [
        ...p.experiences,
        { date: "", role: "", company: "", desc: "", tags: [] },
      ],
    }));
  const removeExp = (idx: number) =>
    setV((p) => ({
      ...p,
      experiences: p.experiences.filter((_, i) => i !== idx),
    }));

  // 雷达维度
  const updateRadar = (idx: number, patch: Partial<ProfileRadarValue>) =>
    setV((p) => ({
      ...p,
      radar: p.radar.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  const addRadar = () =>
    setV((p) => ({ ...p, radar: [...p.radar, { label: "", value: 0 }] }));
  const removeRadar = (idx: number) =>
    setV((p) => ({ ...p, radar: p.radar.filter((_, i) => i !== idx) }));

  // 数据看板指标
  const updateStat = (idx: number, patch: Partial<ProfileStatValue>) =>
    setV((p) => ({
      ...p,
      stats: p.stats.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  const addStat = () =>
    setV((p) => ({
      ...p,
      stats: [...p.stats, { label: "", value: 0, suffix: "" }],
    }));
  const removeStat = (idx: number) =>
    setV((p) => ({ ...p, stats: p.stats.filter((_, i) => i !== idx) }));

  // 联系方式
  const setContact = (
    k: keyof ProfileFormValue["contacts"],
    val: string
  ) => setV((p) => ({ ...p, contacts: { ...p.contacts, [k]: val } }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const json = await res.json();
      if (json.code !== 0) {
        setMsg({ type: "err", text: json.message || "保存失败" });
        return;
      }
      setMsg({ type: "ok", text: "保存成功,前台缓存已触发重建。" });
      router.refresh();
    } catch {
      setMsg({ type: "err", text: "网络异常,请重试" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {/* Hero 展示区 */}
      <div className="adm-card">
        <h2 className="adm-card-title">Hero 展示区</h2>
        <div className="adm-field">
          <label className="adm-label">
            姓名 / 标题<i>*</i>
          </label>
          <input
            className="adm-input"
            value={v.heroTitle}
            onChange={(e) => setTop("heroTitle", e.target.value)}
            placeholder="例如: 陈思远"
          />
        </div>
        <div className="adm-field">
          <label className="adm-label">副标题</label>
          <input
            className="adm-input"
            value={v.heroSubtitle}
            onChange={(e) => setTop("heroSubtitle", e.target.value)}
            placeholder="例如: 全栈开发工程师 · 用代码把想法变成产品"
          />
        </div>
        <div className="adm-field">
          <label className="adm-label">状态标语</label>
          <input
            className="adm-input"
            value={v.heroStatus}
            onChange={(e) => setTop("heroStatus", e.target.value)}
            placeholder="例如: 开放工作机会 · 欢迎联系"
          />
        </div>
      </div>

      {/* 个人简介 */}
      <div className="adm-card">
        <h2 className="adm-card-title">个人简介</h2>
        <div className="adm-field">
          <label className="adm-label">简介正文</label>
          <textarea
            className="adm-textarea"
            value={v.bio}
            onChange={(e) => setTop("bio", e.target.value)}
            placeholder="一两句话概括你的定位与优势"
          />
        </div>
      </div>

      {/* 经历时间轴 */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2 className="adm-card-title">经历时间轴</h2>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addExp}>
            + 添加经历
          </button>
        </div>
        {v.experiences.length === 0 && (
          <p className="adm-hint">暂无经历,点击右上角「添加经历」。</p>
        )}
        <div className="adm-dyn">
          {v.experiences.map((it, idx) => (
            <div className="adm-dyn-item" key={idx}>
              <div className="adm-dyn-top">
                <span className="adm-dyn-idx">#{idx + 1}</span>
                <button
                  type="button"
                  className="adm-icon-btn is-danger"
                  onClick={() => removeExp(idx)}
                  aria-label="删除经历"
                >
                  ✕
                </button>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">时间段</label>
                  <input
                    className="adm-input"
                    value={it.date}
                    onChange={(e) => updateExp(idx, { date: e.target.value })}
                    placeholder="例如: 2024 — 至今"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">角色</label>
                  <input
                    className="adm-input"
                    value={it.role}
                    onChange={(e) => updateExp(idx, { role: e.target.value })}
                    placeholder="例如: 高级全栈开发工程师"
                  />
                </div>
              </div>
              <div className="adm-field">
                <label className="adm-label">公司</label>
                <input
                  className="adm-input"
                  value={it.company}
                  onChange={(e) => updateExp(idx, { company: e.target.value })}
                  placeholder="例如: 某 AI 科技公司"
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">描述</label>
                <textarea
                  className="adm-textarea"
                  value={it.desc}
                  onChange={(e) => updateExp(idx, { desc: e.target.value })}
                  placeholder="这段经历做了什么、取得什么结果"
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">标签(逗号分隔)</label>
                <input
                  className="adm-input"
                  value={it.tags.join(", ")}
                  onChange={(e) =>
                    updateExp(idx, {
                      tags: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Next.js, LLM 应用, 团队协同"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 能力雷达 */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2 className="adm-card-title">能力雷达</h2>
          <button
            type="button"
            className="adm-btn adm-btn-sm"
            onClick={addRadar}
          >
            + 添加维度
          </button>
        </div>
        {v.radar.length === 0 && (
          <p className="adm-hint">暂无维度,点击右上角「添加维度」。</p>
        )}
        <div className="adm-dyn">
          {v.radar.map((it, idx) => (
            <div className="adm-dyn-item" key={idx}>
              <div className="adm-dyn-top">
                <span className="adm-dyn-idx">#{idx + 1}</span>
                <button
                  type="button"
                  className="adm-icon-btn is-danger"
                  onClick={() => removeRadar(idx)}
                  aria-label="删除维度"
                >
                  ✕
                </button>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">维度名称</label>
                  <input
                    className="adm-input"
                    value={it.label}
                    onChange={(e) => updateRadar(idx, { label: e.target.value })}
                    placeholder="例如: 前端工程"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">能力值 (0-100)</label>
                  <input
                    className="adm-input"
                    type="number"
                    min={0}
                    max={100}
                    value={it.value}
                    onChange={(e) =>
                      updateRadar(idx, { value: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 联系方式 */}
      <div className="adm-card">
        <h2 className="adm-card-title">联系方式</h2>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label className="adm-label">邮箱</label>
            <input
              className="adm-input"
              value={v.contacts.email}
              onChange={(e) => setContact("email", e.target.value)}
              placeholder="name@example.com"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">电话</label>
            <input
              className="adm-input"
              value={v.contacts.phone}
              onChange={(e) => setContact("phone", e.target.value)}
              placeholder="选填"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">微信</label>
            <input
              className="adm-input"
              value={v.contacts.wechat}
              onChange={(e) => setContact("wechat", e.target.value)}
              placeholder="选填"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">GitHub</label>
            <input
              className="adm-input"
              value={v.contacts.github}
              onChange={(e) => setContact("github", e.target.value)}
              placeholder="https://github.com/..."
            />
          </div>
        </div>
      </div>

      {/* 数据看板 */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2 className="adm-card-title">核心数据看板</h2>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addStat}>
            + 添加指标
          </button>
        </div>
        {v.stats.length === 0 && (
          <p className="adm-hint">暂无指标,点击右上角「添加指标」。</p>
        )}
        <div className="adm-dyn">
          {v.stats.map((it, idx) => (
            <div className="adm-dyn-item" key={idx}>
              <div className="adm-dyn-top">
                <span className="adm-dyn-idx">#{idx + 1}</span>
                <button
                  type="button"
                  className="adm-icon-btn is-danger"
                  onClick={() => removeStat(idx)}
                  aria-label="删除指标"
                >
                  ✕
                </button>
              </div>
              <div className="adm-grid-3">
                <div className="adm-field">
                  <label className="adm-label">名称</label>
                  <input
                    className="adm-input"
                    value={it.label}
                    onChange={(e) => updateStat(idx, { label: e.target.value })}
                    placeholder="例如: 年全栈开发经验"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">数值</label>
                  <input
                    className="adm-input"
                    type="number"
                    value={it.value}
                    onChange={(e) =>
                      updateStat(idx, { value: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">后缀</label>
                  <input
                    className="adm-input"
                    value={it.suffix}
                    onChange={(e) => updateStat(idx, { suffix: e.target.value })}
                    placeholder="如 + / 年 / %"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="adm-actions">
        <button className="adm-btn adm-btn-primary" disabled={saving} type="submit">
          {saving ? "保存中…" : "保存修改"}
        </button>
        <Link className="adm-btn" href="/admin">
          返回工作台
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
