import { useEffect, useRef } from "react";

// Butterflies, flying about the page like real ones.
//
// Each is a painted, top-down butterfly (public/butterflies/*.webp) whose two wings flap in 3D,
// hinged on the body. How they move:
// - flying: the heading wanders at random with sudden jinks, the speed comes and goes, and the
//   body bobs with each wingbeat; now and then they glide on still wings. Each roams toward a goal
//   picked far from the others, so they spread over the whole window instead of flocking;
// - they keep their distance: two that come close turn apart and speed off;
// - now and then they land on a button, tab, link or heading anywhere on screen (PERCHES), one
//   to a spot and never right beside another, stay with it as you scroll, face a random way and
//   open and close their wings slowly, then take off again;
// - they shy away from the cursor, and one resting near it takes off.
// Purely decorative: nothing to click, hidden from screen readers, off with reduced motion.

// All seven fly on phones too. "red" is the blue one, recoloured scarlet.
const SPECIES = ["pink", "monarch", "blue", "swallowtail", "tortoiseshell", "pink", "red"];

// Where they may land: buttons and things that look like them, plus headings and the title.
const PERCHES = "[data-perch], .btn, button, .screens__tab, .downloads a, .nav__links a, .nav__brand, summary, .brand, h2, h3, .list b, .steps .n, .quote, .screens__caption";
// How close two may come before they turn apart, and how near another a landing spot may be.
// Both shrink on small screens so seven still fit: 210 and 150 on a laptop, about 160 and 130 on a phone.
let SPACE = 210;
let PERCH_SPACE = 150;
const fitSpacing = (count) => {
  SPACE = Math.max(130, Math.min(210, Math.sqrt((window.innerWidth * window.innerHeight) / count) * 0.75));
  PERCH_SPACE = Math.min(150, SPACE * 0.8);
};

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
    let flies = [];
    /** Where the others are, and where they're going to land. */
    const others = (b) => {
      const pts = [];
      for (const o of flies) {
        if (o === b || !o.ready) continue;
        pts.push({ x: o.x, y: o.y });
        if (o.perch) {
          const r = o.perch.el.getBoundingClientRect();
          pts.push({ x: r.left + o.perch.ox, y: r.top + o.perch.oy });
        }
      }
      return pts;
    };
    const room = (x, y, pts) => pts.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.y - y)), Infinity);

    /** A goal anywhere in the window, the roomiest of a few random tries. */
    const randomGoal = (b) => {
      const pts = b ? [...others(b), ...flies.filter((o) => o !== b).map((o) => o.goal)] : [];
      let best = null;
      for (let k = 0; k < 8; k++) {
        const g = { x: rand(0.05, 0.95) * W(), y: rand(0.08, 0.92) * H() };
        g.room = room(g.x, g.y, pts) + rand(0, 80);
        if (!best || g.room > best.room) best = g;
      }
      return best;
    };

    /** Somewhere to land: the top edge of a visible button, tab, link or heading, with nobody near it. */
    const findPerch = (b) => {
      const pts = others(b);
      const seen = new Set();
      const options = [];
      for (const el of document.querySelectorAll(PERCHES)) {
        if (seen.has(el) || el.closest(".butterfly-garden, .scene")) continue;
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.width < 16 || r.height < 8 || r.top < 60 || r.bottom > H() - 20 || r.left < 10 || r.right > W() - 10) continue;
        const ox = rand(0.15, 0.85) * r.width;
        const x = r.left + ox;
        const y = r.top - b.size * 0.42;
        const space = room(x, y, pts);
        if (space < PERCH_SPACE) continue;
        options.push({ el, ox, oy: -b.size * 0.42, score: space + rand(0, 400) - Math.hypot(x - b.x, y - b.y) * 0.3 });
      }
      if (!options.length) return null;
      options.sort((a, c) => c.score - a.score);
      return options[Math.floor(Math.random() * Math.min(3, options.length))];
    };

    flies = refs.current.filter(Boolean).map((el, i) => {
      const small = window.innerWidth < 700;
      const size = small ? rand(22, 32) : rand(26, 42);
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
        cruise: small ? rand(38, 62) : rand(45, 80), // a little slower on a small screen
        phase: rand(0, TAU),
        goal: { x: 0, y: 0 },
        perch: null,
        restUntil: 0,
        nextLanding: performance.now() + rand(3000, 8000) + i * 1500,
        startAt: performance.now() + i * rand(900, 1800), // they arrive one by one
        glideUntil: 0,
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
      fitSpacing(flies.length || 1); // follows rotation and window resizes
      const h = H();
      for (const b of flies) {
        if (w < 50 || h < 50) break;
        if (getComputedStyle(b.el).display === "none") continue;
        if (!b.ready) {
          if (now < b.startAt) continue;
          // Come in from just off an edge, each from a different side.
          const side = (flies.indexOf(b) + Math.floor(rand(0, 2))) % 4;
          b.x = side === 0 ? -40 : side === 1 ? w + 40 : rand(0.1, 0.9) * w;
          b.y = side === 2 ? -40 : side === 3 ? h + 40 : rand(0.15, 0.85) * h;
          b.goal = randomGoal(b);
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
            // Take off: up and away, quickly, toward somewhere roomy.
            b.state = "flying";
            b.perch = null;
            b.heading = -Math.PI / 2 + rand(-1, 1);
            b.speed = b.cruise * 1.5;
            b.goal = randomGoal(b);
            b.nextLanding = now + rand(6000, 14000);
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
          // Give up if the spot scrolled away or someone else got close to it.
          const crowded = flies.some((o) => o !== b && o.ready && Math.hypot(o.x - target.x, o.y - target.y) < PERCH_SPACE * 0.6);
          if (r.top < 30 || r.bottom > h || crowded) {
            b.state = "flying";
            b.perch = null;
            b.nextLanding = now + rand(4000, 9000);
          }
        } else if (Math.hypot(b.goal.x - b.x, b.goal.y - b.y) < 60 || Math.random() < dt * 0.12) {
          b.goal = randomGoal(b);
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
        // Keep apart: turn away from any other butterfly that's close, harder the closer it is.
        let crowd = 0;
        for (const o of flies) {
          if (o === b || !o.ready) continue;
          const ox = b.x - o.x;
          const oy = b.y - o.y;
          const d = Math.hypot(ox, oy);
          if (d > SPACE || d < 0.01) continue;
          const k = 1 - d / SPACE;
          crowd = Math.max(crowd, k);
          if (b.state !== "landing" || k > 0.6) steer += wrap(Math.atan2(oy, ox) - b.heading) * 10 * k;
        }
        if (crowd > 0.5 && b.state === "flying" && Math.random() < dt * 2) b.goal = randomGoal(b);
        // Keep to the screen.
        // Keep to the screen: turn back toward its own goal, not the middle, so they don't all meet there.
        const margin = 40;
        if (b.x < margin || b.x > w - margin || b.y < margin || b.y > h - margin) {
          steer += wrap(Math.atan2(b.goal.y - b.y, b.goal.x - b.x) - b.heading) * 3;
        }
        b.heading = wrap(b.heading + steer * dt);

        // Speed comes and goes; slow down to land.
        b.phase += dt * rand(10, 13);
        let speed = b.cruise * (0.75 + 0.35 * Math.sin(now / 900 + b.size));
        // Now and then a glide: wings held still, drifting a little slower.
        if (b.state === "flying" && now > b.glideUntil + 2500 && Math.random() < dt * 0.25) b.glideUntil = now + rand(500, 1300);
        const gliding = b.state === "flying" && now < b.glideUntil && !near;
        if (gliding) speed *= 0.8;
        if (near) speed *= 1.8;
        speed *= 1 + crowd * 0.8;
        if (b.state === "landing") speed = Math.min(speed, 25 + dist * 1.6);
        b.speed += (speed - b.speed) * Math.min(1, dt * 3);

        // Move, with a bob on every wingbeat.
        const bob = Math.sin(b.phase) * 22 * dt * (b.state === "landing" || gliding ? 0.3 : 1);
        b.x += Math.cos(b.heading) * b.speed * dt + Math.cos(b.heading + Math.PI / 2) * bob;
        b.y += Math.sin(b.heading) * b.speed * dt + Math.sin(b.heading + Math.PI / 2) * bob;

        if (b.state === "landing" && dist < 4) {
          b.state = "resting";
          b.restUntil = now + rand(4000, 11000);
          b.facing = b.heading + Math.PI / 2 + rand(-0.6, 0.6);
        }

        setFlap(b, b.state === "landing" && dist < 60 ? "landing" : gliding ? "gliding" : "flying");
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
        <Butterfly key={k} species={s} refFn={(el) => (refs.current[k] = el)} />
      ))}
    </div>
  );
}
