"use client";

import { useEffect, useRef, useState } from "react";

interface Stat {
  label: string;
  value: number;
  suffix?: string;
}

export default function StatsGrid({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRun(true);
      return;
    }
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          setRun(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="stats-grid" ref={ref}>
      {stats.map((s, i) => (
        <StatItem key={s.label} stat={s} run={run} delay={i * 120} />
      ))}
    </div>
  );
}

function StatItem({ stat, run, delay }: { stat: Stat; run: boolean; delay: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const dur = 1200;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * stat.value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const t = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [run, stat.value, delay]);

  return (
    <div className="stat">
      <div className="stat-num">
        {val}
        {run && stat.suffix ? <span className="stat-unit">{stat.suffix}</span> : null}
      </div>
      <div className="stat-label">{stat.label}</div>
    </div>
  );
}
