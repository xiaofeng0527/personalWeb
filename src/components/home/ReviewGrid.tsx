import Reveal from "@/components/layout/Reveal";

interface Review {
  author: string;
  role: string;
  company?: string | null;
  stars: number;
  content: string;
}

export default function ReviewGrid({ reviews }: { reviews: Review[] }) {
  return (
    <div className="reco-grid">
      {reviews.map((r, i) => (
        <Reveal key={i} className="reco" delay={(i % 3) + 1}>
          <div className="reco-stars">{"★".repeat(r.stars)}</div>
          <p className="reco-quote">{r.content}</p>
          <div className="reco-author">
            <div className="reco-avatar">{(r.author || "?").slice(0, 1)}</div>
            <div>
              <div className="reco-name">{r.author}</div>
              <div className="reco-role">
                {r.role}
                {r.company ? ` · ${r.company}` : ""}
              </div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
