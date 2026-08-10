"use client";

import { useEffect, useRef, useState } from "react";
import { SKILL_CATEGORY_LABEL } from "@/lib/format";

interface RadarItem {
  label: string;
  value: number;
}
interface SkillItem {
  name: string;
  category: string;
  level: number;
}
type Groups = Record<string, SkillItem[]>;

const SIZE = 360;
const C = SIZE / 2;
const R = 120;

function pointAt(i: number, n: number, scale: number) {
  const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return [C + Math.cos(ang) * R * scale, C + Math.sin(ang) * R * scale];
}

export default function RadarSkills({
  radar,
  skillGroups,
}: {
  radar: RadarItem[];
  skillGroups: Groups;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  const n = radar.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ring = [0.25, 0.5, 0.75, 1];
  const areaPts = radar
    .map((d, i) => pointAt(i, n, d.value / 100).join(","))
    .join(" ");

  return (
    <div className="radar-layout" ref={ref}>
      <div className="radar-box">
        <svg className="radar-svg" viewBox={`0 0 ${SIZE} ${SIZE}`}>
          {ring.map((r, ri) => (
            <polygon
              key={ri}
              className="radar-grid"
              points={radar
                .map((_, i) => pointAt(i, n, r).join(","))
                .join(" ")}
            />
          ))}
          {radar.map((_, i) => {
            const [x, y] = pointAt(i, n, 1);
            return <line key={i} className="radar-axis" x1={C} y1={C} x2={x} y2={y} />;
          })}
          <polygon
            className={`radar-area ${shown ? "in-view" : ""}`}
            points={areaPts}
          />
          {radar.map((d, i) => {
            const [x, y] = pointAt(i, n, d.value / 100);
            return <circle key={i} className="radar-dot" cx={x} cy={y} r={3.5} />;
          })}
          {radar.map((d, i) => {
            const [x, y] = pointAt(i, n, 1.18);
            const anchor = x < C - 5 ? "end" : x > C + 5 ? "start" : "middle";
            return (
              <text key={i} className="radar-label" x={x} y={y} textAnchor={anchor}>
                {d.label}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="radar-legend">
        {radar.map((d) => (
          <div className="leg-row" key={d.label}>
            <span className="leg-name">{d.label}</span>
            <span className="leg-bar">
              <i style={{ width: shown ? `${d.value}%` : 0 }} />
            </span>
            <span className="leg-val">{d.value}</span>
          </div>
        ))}
      </div>

      {/* 技术栈墙 */}
      <div className="skills-wall" style={{ gridColumn: "1 / -1" }}>
        {Object.entries(skillGroups).map(([cat, list]) => (
          <div className="skills-wall-group" key={cat}>
            <div className="skills-wall-cat">
              {SKILL_CATEGORY_LABEL[cat] || cat}
            </div>
            <div className="skills-wall-tags">
              {list.map((s) => (
                <span className="skill-chip" key={s.name}>
                  {s.name}
                  <span className="lv">
                    L<b>{s.level}</b>
                  </span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
