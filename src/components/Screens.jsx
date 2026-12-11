import { useEffect, useRef, useState } from "react";

// Real screenshots of the Wavely app (public/app/*.webp), in a window frame with tabs.
// They cycle on their own until someone picks a tab. Captured from the app itself with demo data
// (made-up people and companies).

const SHOTS = [
  { id: "whatsapp", label: "WhatsApp", caption: "Someone asked a group for what you sell. Wavely scored it 91 and has the reply ready, written from your own case study." },
  { id: "queue", label: "Queue", caption: "One lead at a time, most pressing first: who they are, what they said, and a reply already drafted." },
  { id: "agent", label: "Agent", caption: "Ask in plain words. It researches, checks with your team, and asks before sending anything." },
  { id: "email", label: "Email", caption: "Your own mailbox, aware of your leads: their stage and local time on every thread." },
  { id: "instagram", label: "Instagram", caption: "Your Instagram DMs and comments, answered from the same window." },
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
        <div className="window__view">
          {SHOTS.map((s, i) => (
            <img
              key={s.id}
              src={`/app/${s.id}.webp`}
              alt={`Wavely, ${s.label}: ${s.caption}`}
              width="1600"
              height="900"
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
