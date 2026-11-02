# localhost

Mansi Aher's interactive developer portfolio: a dark, isometric collection of
miniature engineering workspaces. There is one workspace per flagship project,
each with tiny working characters, a project panel and a guided demo.
Quick View and static pages carry the same content for anyone who'd rather skip the 3D.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build + typecheck
npm start          # serve the production build
```

Set `NEXT_PUBLIC_SITE_URL` when deploying so canonical URLs and `sitemap.xml`
use the real domain. Nothing has been deployed.

## What's here

| Area | Where |
| --- | --- |
| 3D world (4 platforms, hover, zoom, dimming) | `/` |
| Deep link to a platform | `/?project=water-leak` |
| Static, crawlable project pages | `/projects/[slug]` |
| Static profile (About, Skills, Experience, Research, Workbench, Resume, Contact) | `/about` |
| Quick View overlay (same content, no 3D needed) | "Quick View" button / top nav |

Keyboard: Tab reaches every label and control. ←/→ switch projects while zoomed in.
Esc steps back (demo → project → overview). A skip link opens Quick View.

## Structure

```
src/
  data/
    types.ts            content model (Project, Result, Milestone, DemoInfo…)
    projects.ts         the four flagship projects — no 3D code
    profile.ts          about, skills, experience, education, workbench, contact
  lib/
    store.ts            tiny shared store (scene ⇄ DOM), URL sync
    layout.ts           diamond (landscape) / column (portrait) platform layout
    theme.ts            palette + glow() for bloom-able HDR colours
  components/
    Portfolio.tsx       root: WebGL check, error boundary, loading veil, keys
    scene/
      Experience.tsx    <Canvas>, lights, platform registry, bloom
      CameraRig.tsx     orthographic isometric camera + GSAP transitions
      ProjectPlatform.tsx  generic platform: hover, click, label anchor, dimming
      ShowcaseScreen.tsx   floating preview screen → opens the demo
      Bloom.tsx         UnrealBloomPass from three/examples (no extra dependency)
      platforms/        DevPilot, WaterLeak, Copilot, Mri + cast.ts
      primitives/       Character (5 poses), Walker, Workstation, ServerRack,
                        CarrierBot, Props, canvas textures
    demos/              guided demos (sample data, clearly labeled)
    sections/           pure content sections shared by panel/Quick View/pages
    ui/                 ProjectPanel, DemoOverlay, QuickView, TopBar, labels
```

## Adding a project platform

1. Add an entry to `projects` in `src/data/projects.ts`.
2. Create `src/components/scene/platforms/<Name>Platform.tsx`, wrapping its
   interior in `<ProjectPlatform project={project} position={position}>`.
   Reuse `Workstation`, `Character`, `Walker`, `ShowcaseScreen` and the props.
3. Register it in `PLATFORMS` in `src/components/scene/Experience.tsx`.
4. Optionally add a guided demo in `src/components/demos/` and register it in
   `DemoOverlay.tsx`. Or set `demo: { kind: "live", url }`.

The diamond layout holds four platforms. A fifth or more falls back to the column layout.
Extend `DIAMOND` in `src/lib/layout.ts` if you add more.

## Design and engineering notes

- **Art direction:** near-black background, a faint cyan grid, cyan/white light with
  violet, amber and ice accents per platform. Only colours built with `glow()`
  (HDR > 1) bloom, so screens and text stay crisp.
- **Characters:** one procedural component with chibi proportions, faces,
  hairstyles, glasses/headphones and lab coats, and five sine-driven poses
  (typing, standing, pointing, tablet, walking). There are no skeletal rigs or model files.
- **Focus dimming** multiplies material colours rather than toggling
  transparency, so there are no shader recompiles or sorting artifacts.
- **Performance:** instanced meshes for repeated parts (books, LEDs, water
  particles, embedding points); one shadow-casting light; per-monitor point
  lights removed; `PerformanceMonitor` drops bloom on slow devices;
  `AdaptiveDpr`. The overview measured 60 fps in the in-app browser on the dev
  machine.
- **Reduced motion:** with `prefers-reduced-motion`, ambient animation stops,
  camera moves are instant and CSS animations are disabled.
- **Fallbacks:** no WebGL, or a scene error, shows a static message plus Quick
  View. Every project also has a static page.
- **Honesty:** see `CONTENT.md` for sources, what is illustrative, and what's
  still needed.
