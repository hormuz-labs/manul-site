import { useEffect, useRef, useState } from "react";

// The meadow scene, bottom right: a painted meadow with a boy on a rock, typing on a laptop.
//
// Layers, like a little game scene:
// - the still painting (public/scene/meadow.webp);
// - two short clips of just the boy (public/scene/intro.mp4, hover.mp4), placed exactly over him
//   and cut to his outline, hidden until they play. Each starts and ends on the still pose, so
//   swapping between painting and clip is seamless;
// - a hover zone of the same outline, and the paper plane he sends from his laptop.
// intro plays once on load; hover plays when you point at (or tap) him.
// Original artwork made for Outreach (now Wavely). Purely decorative.

/** Where the clips sit on the painting, in % of the painting (left, top, width, height). */
const CLIP_BOX = { left: 62.5, top: 0, width: 27.3438, height: 64.0732 };

/**
 * Where you can point at him, in % of the box: his whole figure, with room for the wave.
 * (What the clips show is set by public/scene/mask.png: exactly the parts that move in them,
 * feathered, so everything else stays the painting itself.)
 */
const HIT_OUTLINE = "polygon(22% 12%, 82% 12%, 93% 40%, 84% 62%, 56% 64%, 36% 82%, 34% 95%, 9% 95%, 8% 86%, 23% 69%, 25% 45%)";

export function Meadow() {
  const [playing, setPlaying] = useState(null);
  const intro = useRef(null);
  const hover = useRef(null);
  const plane = useRef(null);
  const painting = useRef(null);
  const busy = useRef(false);

  const flight = useRef(0);

  /**
   * The paper plane takes off from the laptop and flies a curving path, like the butterflies:
   * a cubic Bézier up and away to the left, with a little flutter across it. It turns as it goes
   * so its nose always points along the path, grows as it lifts off, and fades out at the end.
   */
  const launch = () => {
    const el = plane.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(flight.current);
    const k = (el.parentElement?.clientWidth ?? 600) / 600; // the path scales with the scene
    const rand = (a, b) => a + Math.random() * (b - a);
    // Any direction, any distance, a different curve every time: an arc (both pulls to one side)
    // or an S-bend (one to each side).
    const heading = rand(0, Math.PI * 2);
    const distance = rand(300, 520) * k;
    const end = [Math.cos(heading) * distance, Math.sin(heading) * distance];
    const side = [-end[1] / distance, end[0] / distance]; // perpendicular to the way it's going
    const bend1 = rand(60, 170) * k * (Math.random() < 0.5 ? -1 : 1);
    const bend2 = rand(40, 150) * k * (Math.random() < 0.5 ? -1 : 1);
    const P = [
      [0, 0],
      [end[0] * 0.3 + side[0] * bend1, end[1] * 0.3 + side[1] * bend1],
      [end[0] * 0.7 + side[0] * bend2, end[1] * 0.7 + side[1] * bend2],
      end,
    ];
    const at = (t, i) => {
      const u = 1 - t;
      return u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i];
    };
    const slope = (t, i) => {
      const u = 1 - t;
      return 3 * u * u * (P[1][i] - P[0][i]) + 6 * u * t * (P[2][i] - P[1][i]) + 3 * t * t * (P[3][i] - P[2][i]);
    };
    const ease = (p) => 0.5 - Math.cos(Math.PI * p) / 2;
    const duration = rand(3200, 4600); // a slightly different pace each time
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const t = ease(p);
      const dx = slope(t, 0);
      const dy = slope(t, 1);
      const len = Math.hypot(dx, dy) || 1;
      // flutter: a small wave across the direction of flight, calming as it goes
      const flutter = Math.sin(p * Math.PI * 7) * 7 * k * (1 - 0.6 * p);
      const x = at(t, 0) + (-dy / len) * flutter;
      const y = at(t, 1) + (dx / len) * flutter;
      // the mark's nose points up-right (-45°), so turn it by the path's angle plus 45°
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 45 + Math.cos(p * Math.PI * 7) * 6;
      const scale = 0.4 + 0.6 * Math.min(1, p * 5) - 0.2 * p;
      const opacity = p < 0.06 ? p / 0.06 : p > 0.82 ? (1 - p) / 0.18 : 1;
      el.style.opacity = String(opacity);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      if (p < 1) flight.current = requestAnimationFrame(step);
      else el.style.opacity = "0";
    };
    flight.current = requestAnimationFrame(step);
  };

  /** Plays a clip from the start, unless one is playing; it shows once frames are moving. */
  const play = (which) => {
    const v = which === "intro" ? intro.current : hover.current;
    if (!v || busy.current) return;
    busy.current = true;
    v.currentTime = 0;
    v.play().catch(() => {
      busy.current = false;
    });
    if (which === "hover") launch();
  };

  const ended = () => {
    busy.current = false;
    setPlaying(null);
  };

  /** A clip the browser paused before its end (e.g. scrolled away): back to the painting. */
  const paused = (e) => {
    if (!e.currentTarget.ended) ended();
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The intro plays when the scene comes into view (browsers pause muted video that's off
    // screen), and only once the painting is shown and the clip can play through: the clip alone,
    // without the meadow around it, would look like a cut-out.
    const v = intro.current;
    const img = painting.current;
    let started = false;
    let inView = false;
    const start = () => {
      if (started || !inView || !v || v.readyState < 4 || !img?.complete) return;
      started = true;
      img
        .decode()
        .catch(() => {})
        .then(() => setTimeout(() => play("intro"), 400));
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        start();
      },
      { threshold: 0.6 },
    );
    if (img) seen.observe(img);
    v?.addEventListener("canplaythrough", start);
    img?.addEventListener("load", start);
    // Now and then he sends a plane on his own.
    let t;
    const loop = () => {
      if (!document.hidden) launch();
      t = setTimeout(loop, 11000 + Math.random() * 8000);
    };
    t = setTimeout(loop, 6000);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(flight.current);
      seen.disconnect();
      v?.removeEventListener("canplaythrough", start);
      img?.removeEventListener("load", start);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const box = {
    left: `${CLIP_BOX.left}%`,
    top: `${CLIP_BOX.top}%`,
    width: `${CLIP_BOX.width}%`,
    height: `${CLIP_BOX.height}%`,
  };

  return (
    <div className="scene" data-playing={playing ?? undefined} aria-hidden="true">
      <div className="scene__art">
        <img ref={painting} className="scene__meadow" src="/scene/meadow.webp" alt="" width="1536" height="874" decoding="async" />

        <div className="scene__clip" style={box}>
          {["intro", "hover"].map((which) => (
            <video
              key={which}
              ref={which === "intro" ? intro : hover}
              className={`scene__video scene__video--${which}`}
              src={`/scene/${which}.mp4`}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              onPlaying={() => setPlaying(which)}
              onEnded={ended}
              onPause={paused}
            />
          ))}
        </div>

        {/* point at him (or tap) */}
        <div className="scene__hit" style={{ ...box, clipPath: HIT_OUTLINE }} onPointerEnter={() => play("hover")} onClick={() => play("hover")} />

        {/* the paper plane from his laptop */}
        <svg ref={plane} className="plane" viewBox="269 309 470 470" aria-hidden="true">
          <path d="M739 309 L480.5 567.5 L574.5 779 Z" fill="#2B0A3D" />
          <path d="M739 309 L269 473.5 L480.5 567.5 Z" fill="#FF2D78" />
        </svg>
      </div>
    </div>
  );
}
