import { useEffect, useRef } from "react";

// Butterflies, flying about the page like real ones.
//
// Each is a painted, top-down butterfly (public/butterflies/*.webp) whose two wings flap in 3D,
// hinged on the body. How they move:
// - flying: the heading wanders at random with sudden jinks, the speed comes and goes, and the
//   body bobs with each wingbeat; a loose pull toward a goal keeps them on screen;
// - now and then they land on something on the page (anything marked data-perch: the title,
//   buttons, tiles, headings), stay with it as you scroll, face a random way and open and close
//   their wings slowly, then take off again;
// - they shy away from the cursor, and one resting near it takes off.
// Purely decorative: nothing to click, hidden from screen readers, off with reduced motion.

// The first two also fly on phones.
const SPECIES = ["pink", "monarch", "blue", "swallowtail", "tortoiseshell"];

const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function Butterfly({ species, refFn }) {
  const src = `/butterflies/${species}.webp`;
  return (
    <div className="butterfly" ref={refFn}>
      <div className="butterfly__body">
        <span className="wing wing--l" style={{ backgroundImage: `url(${src})` }} />
        <span className="wing wing--r" style={{ backgroundImage: `url(${src})` }} />
      </div>
    </div>
  );
}

export function Butterflies() {
  const refs = useRef([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = { x: -9999, y: -9999 };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const randomGoal = () => ({ x: rand(0.06, 0.94) * W(), y: rand(0.1, 0.85) * H() });

    /** Somewhere to land: the top edge of a visible data-perch element, at a random point along it. */
    const findPerch = (b) => {
      const options = [...document.querySelectorAll("[data-perch]")]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 20 && r.top > 40 && r.bottom < H() - 20 && r.left > -10 && r.right < W() + 10);
      if (!options.length) return null;
      const { el, r } = options[Math.floor(Math.random() * options.length)];
      const ox = rand(0.12, 0.88) * r.width;
      return { el, ox, oy: -b.size * 0.42 };
    };

    const flies = refs.current.filter(Boolean).map((el, i) => {
      const size = rand(28, 40);
      el.style.width = el.style.height = `${size}px`;
      return {
        el,
        size,
        ready: false,
        state: "flying", // flying | landing | resting
        x: 0,
        y: 0,
        heading: rand(0, TAU),
        turn: 0,
        speed: rand(45, 75),
        cruise: rand(45, 80),
        phase: rand(0, TAU),
        goal: { x: 0, y: 0 },
        perch: null,
        restUntil: 0,
        nextLanding: performance.now() + rand(4000, 12000) + i * 2500,
        facing: 0,
        fade: 0,
      };
    });

    const setFlap = (b, mode) => {
      if (b.mode === mode) return;
      b.mode = mode;
      b.el.dataset.state = mode;
    };

    let frame = 0;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = W();
      const h = H();
      for (const b of flies) {
        if (w < 50 || h < 50) break;
        if (getComputedStyle(b.el).display === "none") continue;
        if (!b.ready) {
          // Come in from just off an edge.
          const side = Math.floor(rand(0, 4));
          b.x = side === 0 ? -40 : side === 1 ? w + 40 : rand(0, w);
          b.y = side === 2 ? -40 : side === 3 ? h + 40 : rand(0.1, 0.8) * h;
          b.goal = randomGoal();
          b.heading = Math.atan2(b.goal.y - b.y, b.goal.x - b.x);
          b.ready = true;
        }
        b.fade = Math.min(1, b.fade + dt * 1.2);

        // Shy of the cursor.
        const mdx = b.x - mouse.x;
        const mdy = b.y - mouse.y;
        const near = Math.hypot(mdx, mdy) < 100;

        if (b.state === "resting") {
          const r = b.perch?.el.getBoundingClientRect();
          const gone = !r || r.top < 30 || r.bottom > h || r.right < 0 || r.left > w;
          if (near || gone || now > b.restUntil) {
            // Take off: up and away, quickly.
            b.state = "flying";
            b.perch = null;
            b.heading = -Math.PI / 2 + rand(-1, 1);
            b.speed = b.cruise * 1.5;
            b.goal = randomGoal();
            b.nextLanding = now + rand(7000, 16000);
          } else {
            b.x = r.left + b.perch.ox;
            b.y = r.top + b.perch.oy;
            setFlap(b, "resting");
            b.el.style.opacity = String(b.fade);
            b.el.style.transform = `translate3d(${(b.x - b.size / 2).toFixed(1)}px, ${(b.y - b.size / 2).toFixed(1)}px, 0) rotate(${b.facing.toFixed(1)}rad)`;
            continue;
          }
        }

        // Decide to land somewhere.
        if (b.state === "flying" && now > b.nextLanding) {
          const p = findPerch(b);
          if (p) {
            b.state = "landing";
            b.perch = p;
          } else b.nextLanding = now + rand(3000, 6000);
        }

        // Where it's heading for.
        let target = b.goal;
        if (b.state === "landing") {
          const r = b.perch.el.getBoundingClientRect();
          target = { x: r.left + b.perch.ox, y: r.top + b.perch.oy };
          if (r.top < 30 || r.bottom > h) {
            b.state = "flying";
            b.perch = null;
            b.nextLanding = now + rand(4000, 9000);
          }
        } else if (Math.hypot(b.goal.x - b.x, b.goal.y - b.y) < 60 || Math.random() < dt * 0.15) {
          b.goal = randomGoal();
        }
        const tx = target.x - b.x;
        const ty = target.y - b.y;
        const dist = Math.hypot(tx, ty);

        // Heading: a random wander, sudden jinks, a loose pull toward the target, and away from the cursor.
        b.turn += (rand(-1, 1) * 9 - b.turn * 2.2) * dt;
        if (Math.random() < dt * 0.7) b.turn += rand(-1, 1) * 6; // a jink
        let want = wrap(Math.atan2(ty, tx) - b.heading);
        const pull = b.state === "landing" ? 5 : 0.9;
        let steer = b.turn + want * pull;
        if (near) steer += wrap(Math.atan2(mdy, mdx) - b.heading) * 6;
        // Keep to the screen.
        const margin = 50;
        if (b.x < margin || b.x > w - margin || b.y < margin || b.y > h - margin) {
          steer += wrap(Math.atan2(h / 2 - b.y, w / 2 - b.x) - b.heading) * 3;
        }
        b.heading = wrap(b.heading + steer * dt);

        // Speed comes and goes; slow down to land.
        b.phase += dt * rand(10, 13);
        let speed = b.cruise * (0.75 + 0.35 * Math.sin(now / 900 + b.size));
        if (near) speed *= 1.8;
        if (b.state === "landing") speed = Math.min(speed, 25 + dist * 1.6);
        b.speed += (speed - b.speed) * Math.min(1, dt * 3);

        // Move, with a bob on every wingbeat.
        const bob = Math.sin(b.phase) * 22 * dt * (b.state === "landing" ? 0.3 : 1);
        b.x += Math.cos(b.heading) * b.speed * dt + Math.cos(b.heading + Math.PI / 2) * bob;
        b.y += Math.sin(b.heading) * b.speed * dt + Math.sin(b.heading + Math.PI / 2) * bob;

        if (b.state === "landing" && dist < 4) {
          b.state = "resting";
          b.restUntil = now + rand(2500, 7500);
          b.facing = b.heading + Math.PI / 2 + rand(-0.6, 0.6);
        }

        setFlap(b, b.state === "landing" && dist < 60 ? "landing" : "flying");
        // The image's head points up, so turn it by the heading plus a quarter turn, with a wobble.
        const angle = b.heading + Math.PI / 2 + Math.sin(b.phase * 0.5) * 0.12;
        if (b.state !== "resting") b.facing = angle;
        b.el.style.opacity = String(b.fade);
        b.el.style.transform = `translate3d(${(b.x - b.size / 2).toFixed(1)}px, ${(b.y - b.size / 2).toFixed(1)}px, 0) rotate(${angle.toFixed(3)}rad)`;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="butterfly-garden" aria-hidden="true">
      {SPECIES.map((s, k) => (
        <Butterfly key={s} species={s} refFn={(el) => (refs.current[k] = el)} />
      ))}
    </div>
  );
}
