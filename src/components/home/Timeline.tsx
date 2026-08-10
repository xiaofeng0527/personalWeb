import Reveal from "@/components/layout/Reveal";

interface ExpItem {
  date: string;
  role: string;
  company: string;
  desc: string;
  tags: string[];
}

export default function Timeline({ items }: { items: ExpItem[] }) {
  return (
    <div className="timeline">
      {items.map((it, i) => (
        <Reveal key={i} className="tl-item" delay={(i % 4) + 1}>
          <div className="tl-head">
            <span className="tl-date">{it.date}</span>
            <span className="tl-role">
              {it.role}
              {it.company && (
                <>
                  <span className="arrow">@</span>
                  <span className="tl-company">{it.company}</span>
                </>
              )}
            </span>
          </div>
          <p className="tl-desc">{it.desc}</p>
          {it.tags?.length > 0 && (
            <div className="tl-tags">
              {it.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}
        </Reveal>
      ))}
    </div>
  );
}
