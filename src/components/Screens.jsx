import { useEffect, useRef, useState } from "react";

// Real screenshots of the Outreach app (public/app/*.webp), in a window frame with tabs.
// They cycle on their own until someone picks a tab. Captured from the app itself with demo data
// (made-up people and companies).

const SHOTS = [
  { id: "queue", label: "Queue", caption: "Every lead that needs you, one at a time: who they are, what they said, and why they fit." },
  { id: "agent", label: "Agent", caption: "Ask in plain words. It researches, checks with your team, and asks before sending anything." },
  { id: "whatsapp", label: "WhatsApp", caption: "It reads the groups you pick, flags the messages worth answering, and drafts the reply." },
  { id: "instagram", label: "Instagram", caption: "Your Instagram DMs and comments, answered from the same desk." },
  { id: "x", label: "X", caption: "It watches the people you follow on X and drafts replies that add something. You press Reply." },
  { id: "leads", label: "Leads", caption: "The whole pipeline: stages, who holds each person, and when to follow up." },
  { id: "knowledge-base", label: "Knowledge base", caption: "Your offers, case studies and objections. The agent only claims what's in here." },
];

const EVERY_MS = 6000;

export function Screens() {
  const [current, setCurrent] = useState(0);
  const picked = useRef(false);
  const frame = useRef(null);

  // Cycle while it's on screen and nobody has picked a tab.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 });
    if (frame.current) seen.observe(frame.current);
    const t = setInterval(() => {
      if (visible && !picked.current && !document.hidden) setCurrent((c) => (c + 1) % SHOTS.length);
    }, EVERY_MS);
    return () => {
      clearInterval(t);
      seen.disconnect();
    };
  }, []);

  const pick = (i) => {
    picked.current = true;
    setCurrent(i);
  };

  return (
    <figure className="screens">
      <div className="screens__tabs" role="tablist" aria-label="Screens in the app">
        {SHOTS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === current}
            className="screens__tab"
            onClick={() => pick(i)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="window" ref={frame} data-perch>
        <div className="window__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>Outreach</span>
        </div>
        <div className="window__view">
          {SHOTS.map((s, i) => (
            <img
              key={s.id}
              src={`/app/${s.id}.webp`}
              alt={`Outreach, ${s.label}: ${s.caption}`}
              width="1600"
              height="1000"
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className={i === current ? "is-current" : undefined}
              aria-hidden={i !== current}
            />
          ))}
        </div>
      </div>

      <figcaption className="screens__caption" aria-live="polite">
        {SHOTS[current].caption}
      </figcaption>
    </figure>
  );
}
