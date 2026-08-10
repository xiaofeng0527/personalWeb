"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { SKILL_CATEGORIES, SKILL_CATEGORY_LABEL } from "@/lib/format";

export interface SkillRow {
  id: string;
  name: string;
  category: string;
  level: number;
  sortOrder: number;
}

/** 星级选择器: 只读态与可点击态共用 */
function Stars({
  value,
  onPick,
  disabled,
}: {
  value: number;
  onPick?: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <span className="adm-stars" title={`熟练度 ${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={`adm-star ${n <= value ? "is-on" : ""}`}
          disabled={disabled || !onPick}
          onClick={() => onPick?.(n)}
          aria-label={`设为 ${n} 星`}
        >
          {n <= value ? "★" : "☆"}
        </button>
      ))}
    </span>
  );
}

export default function SkillsBoard({ rows }: { rows: SkillRow[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // 行内草稿: 仅保存与原值不同的行, 未编辑的行不进 state
  const [draft, setDraft] = useState<Record<string, { name: string; level: number }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // 新增行: 每个分类各自一份输入态
  const [adding, setAdding] = useState<Record<string, { name: string; level: number }>>({});

  const grouped = useMemo(() => {
    const map: Record<string, SkillRow[]> = {};
    for (const c of SKILL_CATEGORIES) map[c] = [];
    for (const r of rows) (map[r.category] ||= []).push(r);
    return map;
  }, [rows]);

  const valueOf = (r: SkillRow) => draft[r.id] ?? { name: r.name, level: r.level };
  const isDirty = (r: SkillRow) => {
    const v = draft[r.id];
    return !!v && (v.name !== r.name || v.level !== r.level);
  };

  async function send(url: string, init: RequestInit, okText: string) {
    setMsg(null);
    try {
      const res = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...init,
      });
      const json = await res.json();
      if (json.code !== 0) {
        setMsg({ kind: "err", text: json.message || "操作失败" });
        return false;
      }
      setMsg({ kind: "ok", text: okText });
      startTransition(() => router.refresh());
      return true;
    } catch {
      setMsg({ kind: "err", text: "网络异常,请重试" });
      return false;
    }
  }

  async function save(r: SkillRow) {
    const v = valueOf(r);
    if (!v.name.trim()) {
      setMsg({ kind: "err", text: "技能名称不能为空" });
      return;
    }
    setBusyId(r.id);
    const done = await send(
      `/api/v1/admin/skills/${r.id}`,
      { method: "PUT", body: JSON.stringify({ name: v.name.trim(), level: v.level }) },
      `已保存「${v.name.trim()}」`
    );
    if (done) {
      setDraft((d) => {
        const next = { ...d };
        delete next[r.id];
        return next;
      });
    }
    setBusyId(null);
  }

  /**
   * 同分类内上下移动(替代设计 §5.2 的「拖拽」: 零依赖 + 键盘可达)。
   * 交换两行的 sortOrder; 若二者相等(seed 数据可能重复), 则把目标行推到邻居之外一位。
   */
  async function move(list: SkillRow[], idx: number, dir: -1 | 1) {
    const cur = list[idx];
    const nb = list[idx + dir];
    if (!nb) return;

    const curSort = cur.sortOrder === nb.sortOrder ? nb.sortOrder + dir : nb.sortOrder;
    const nbSort = cur.sortOrder === nb.sortOrder ? nb.sortOrder : cur.sortOrder;

    setBusyId(cur.id);
    setMsg(null);
    try {
      const [a, b] = await Promise.all([
        fetch(`/api/v1/admin/skills/${cur.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: curSort }),
        }).then((r) => r.json()),
        fetch(`/api/v1/admin/skills/${nb.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: nbSort }),
        }).then((r) => r.json()),
      ]);
      if (a.code !== 0 || b.code !== 0) {
        setMsg({ kind: "err", text: a.message || b.message || "排序失败" });
      } else {
        setMsg({ kind: "ok", text: `已调整「${cur.name}」的顺序` });
        startTransition(() => router.refresh());
      }
    } catch {
      setMsg({ kind: "err", text: "网络异常,请重试" });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(r: SkillRow) {
    if (!confirm(`确认删除技能「${r.name}」?\n删除后首页雷达图与技术栈墙将不再展示(软删可恢复)。`))
      return;
    setBusyId(r.id);
    await send(`/api/v1/admin/skills/${r.id}`, { method: "DELETE" }, `已删除「${r.name}」`);
    setBusyId(null);
  }

  async function add(category: string) {
    const v = adding[category] ?? { name: "", level: 3 };
    if (!v.name.trim()) {
      setMsg({ kind: "err", text: "请先填写技能名称" });
      return;
    }
    setBusyId(`add:${category}`);
    const done = await send(
      "/api/v1/admin/skills",
      {
        method: "POST",
        body: JSON.stringify({ name: v.name.trim(), category, level: v.level }),
      },
      `已添加「${v.name.trim()}」`
    );
    if (done) setAdding((a) => ({ ...a, [category]: { name: "", level: 3 } }));
    setBusyId(null);
  }

  return (
    <>
      {msg && (
        <p
          className={`adm-msg ${msg.kind === "ok" ? "adm-msg-ok" : "adm-msg-err"}`}
          style={{ marginBottom: 14 }}
        >
          {msg.text}
        </p>
      )}

      <div className="adm-skill-groups">
        {SKILL_CATEGORIES.map((cat) => {
          const list = grouped[cat] ?? [];
          const addState = adding[cat] ?? { name: "", level: 3 };
          const addBusy = busyId === `add:${cat}`;

          return (
            <section className="adm-skill-group" key={cat}>
              <header className="adm-skill-group-head">
                <span className="adm-skill-group-title">
                  {SKILL_CATEGORY_LABEL[cat] ?? cat}
                </span>
                <span className="adm-skill-group-count">{list.length} 项</span>
              </header>

              {list.length === 0 && (
                <p className="adm-dim" style={{ padding: "10px 0", fontSize: 12 }}>
                  该分类暂无技能,可在下方添加。
                </p>
              )}

              {list.map((r, idx) => {
                const v = valueOf(r);
                const dirty = isDirty(r);
                const busy = busyId === r.id;
                return (
                  <div className={`adm-skill-row ${dirty ? "is-dirty" : ""}`} key={r.id}>
                    <input
                      className="adm-skill-name"
                      value={v.name}
                      disabled={busy}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          [r.id]: { ...valueOf(r), name: e.target.value },
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && dirty) save(r);
                      }}
                    />
                    <Stars
                      value={v.level}
                      disabled={busy}
                      onPick={(n) =>
                        setDraft((d) => ({
                          ...d,
                          [r.id]: { ...valueOf(r), level: n },
                        }))
                      }
                    />
                    <div className="adm-skill-ops">
                      <button
                        type="button"
                        className="adm-icon-btn"
                        disabled={idx === 0 || busy}
                        onClick={() => move(list, idx, -1)}
                        title="上移"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        disabled={idx === list.length - 1 || busy}
                        onClick={() => move(list, idx, 1)}
                        title="下移"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        disabled={!dirty || busy}
                        onClick={() => save(r)}
                        title={dirty ? "保存修改" : "未修改"}
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn is-danger"
                        disabled={busy}
                        onClick={() => remove(r)}
                        title="删除"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="adm-skill-add">
                <input
                  className="adm-skill-name"
                  placeholder={`新增${SKILL_CATEGORY_LABEL[cat] ?? cat}技能…`}
                  value={addState.name}
                  disabled={addBusy}
                  onChange={(e) =>
                    setAdding((a) => ({ ...a, [cat]: { ...addState, name: e.target.value } }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") add(cat);
                  }}
                />
                <Stars
                  value={addState.level}
                  disabled={addBusy}
                  onPick={(n) => setAdding((a) => ({ ...a, [cat]: { ...addState, level: n } }))}
                />
                <button
                  type="button"
                  className="adm-btn adm-btn-sm adm-btn-primary"
                  disabled={addBusy || !addState.name.trim()}
                  onClick={() => add(cat)}
                >
                  添加
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
