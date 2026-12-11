# wavely.manul.si

The landing page for **Wavely by Manul** (formerly Outreach), the desktop outreach app (macOS, Windows, Linux), sold as a lifetime deal on AppSumo. React + Vite, no other runtime dependencies; it builds to static files that any host can serve.

```bash
npm install
npm run dev       # http://localhost:5180
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
```

## Before launch

Fill in `src/links.js`:

- `appsumo`: the deal page. Until it's set, the deal buttons scroll to the deal section and a line says the page goes live at launch.
- `mac`, `windows`, `linux`: the installers. Until they're set, the download cards point at the download section. The "Download" button picks the visitor's system.
- `CONTACT_EMAIL`: currently `hello@manul.si`.

## Hosting (Cloudflare Pages, or any static host)

- Build command: `npm run build`
- Output directory: `dist`
- Custom domain: `wavely.manul.si` (`outreach.manul.si` redirects here)

## How it's put together

- `src/App.jsx`: the page. `[h] [f] [p] [d] [q]` jump to sections from the keyboard.
- `src/components/Butterflies.jsx`: five painted butterflies (`public/butterflies/`) whose wings flap in 3D. They wander at random, jink, bob with each wingbeat, land on anything marked `data-perch` (the title, buttons, tiles, headings), rest with slow wingbeats and fly off; they shy away from the cursor.
- `src/components/Meadow.jsx`: the scene at the bottom right. A painting (`public/scene/meadow.webp`) with two short clips of the boy (`intro.mp4` when it scrolls into view, `hover.mp4` when you point at or tap him), shown through `mask.png` so only the parts that move are replaced. Every clip starts and ends on the painting's pose, and is colour-matched to it. A paper plane, in Wavely's pink, flies off his laptop on a random curve, nose first.
- `src/styles.css`: Open Runde (`public/assets/fonts/`, SIL Open Font License, `OFL.txt`), 14px with a 1.7 line height, warm off-white paper.
- Everything moving is decorative and turns off with the system's reduced-motion setting.

The butterflies, the meadow painting and the clips are original artwork made for Outreach, now Wavely.

## Screenshots

`public/app/*.webp` are stills of the real app with invented data, from the demo build in the app repository (`video/README.md`), resized to 1600x900.
