# Mansi Aher · portfolio

Source for [mansiaher.com](https://mansiaher.com). The homepage is a fast,
scrolling portfolio: an introduction, four featured projects with real
screenshots and the result behind each one, more projects, experience,
education, skills and contact. An optional interactive 3D workspace and a 3D
project tour are linked from it for anyone who wants to explore.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build      # production build
npm start          # serve the production build
```

Requires Node 20.9 or newer. On Windows PowerShell, pass a port with
`npx next dev -p 3001` (PowerShell drops the `--` in `npm run dev -- -p 3001`).

Production on Vercel uses `https://mansiaher.com` for canonical URLs, Open
Graph and `sitemap.xml` (override with `NEXT_PUBLIC_SITE_URL`). Vercel previews
use their own URL and are marked `noindex` automatically.

## What's here

| Area | Where |
| --- | --- |
| Scrolling portfolio (static, no WebGL). Content in `src/data/showcase.ts` and `src/data/profile.ts` | `/` |
| Interactive 3D workspace (4 platforms, hover, zoom, guided demos, Quick View) | `/world` |
| Replay the 3D workspace's first-visit boot sequence | `/world?boot` |
| Jump into the 3D world, or to a project. Old `/?project=…` links redirect here | `/world#work`, `/world?project=water-leak` |
| Scroll-driven 3D project tour (no-JS and calm fallbacks) | `/tour` |
| Static, crawlable project case studies | `/projects/[slug]` |
| Static profile (About, Skills, Experience, Research, Workbench, Resume, Contact) | `/about` |
| Social preview image | `src/app/opengraph-image.png` |

On the homepage, every project detail is visible without interaction. Featured
demo recordings (`src/components/home/DemoVideo.tsx`) load a screen ahead,
autoplay muted and looping once half visible, pause when off screen or when the
tab is hidden, and only one plays at a time. With reduced motion, data saver or
blocked autoplay they show the poster and a Play button. Phones get tighter screenshot crops (`public/media/stills/*-m.*`).

In the 3D workspace: Tab reaches every control. "Explore My Work" lands focus on the first
workspace label. ←/→ switch projects while zoomed in. Esc steps back
(demo → project → overview). A skip link opens Quick View.

## 3D workspace flow (`/world`)

1. **Boot** (first desktop visit only): a terminal screen listing real loading
   steps with measured times: 3D engine chunk, fonts, first rendered frame.
   It closes as soon as they finish, after a 2.5 s cap, or on Skip/Esc. A tiny
   inline script in `layout.tsx` decides before first paint, so returning
   visitors, phones, reduced-motion users and direct links never see it.
2. **Landing**: name, role, one line about the work, Explore My Work, Quick
   View, Resume & contact. It fades out as you scroll.
3. **Transition**: one GSAP ScrollTrigger over a short runway feeds a 0→1
   progress value to the single `CameraRig`, which blends a distant, higher
   view into the isometric overview. Phones get a simpler zoom. Reduced motion
   skips the camera move.
4. **World**: at the bottom of the page the platforms are interactive, exactly
   as before. Scrolling up returns to the landing.

## Structure

```
src/
  app/                  routes, layout (pre-paint boot check), icon, sitemap, robots
  data/
    types.ts            content model (Project, Result, Milestone, DemoInfo…)
    projects.ts         the four flagship projects — no 3D code
    profile.ts          about, skills, experience, education, workbench, contact
    tour.ts             /tour script, pulled from projects.ts by key
  lib/
    store.ts            tiny shared store (scene ⇄ DOM), URL sync
    entrance.ts         landing → world scroll progress
    layout.ts           diamond (landscape) / column (portrait) platform layout
    theme.ts            palette + glow() for bloom-able HDR colours
  components/
    Portfolio.tsx       homepage root: WebGL check, error boundary, scroll trigger, keys
    scene/
      Experience.tsx    <Canvas>, lights, platform registry, bloom, ready signal
      CameraRig.tsx     the only camera controller: GSAP focus tweens + entrance blend
      ProjectPlatform.tsx  generic platform: hover, click, label anchor, dimming
      ShowcaseScreen.tsx   floating preview screen → opens the demo
      Bloom.tsx         UnrealBloomPass from three/examples (no extra dependency)
      platforms/        DevPilot, WaterLeak, Copilot, Mri + cast.ts
      primitives/       Character (5 poses), Walker, Workstation, ServerRack,
                        CarrierBot, Props, canvas textures
    tour/               /tour shell, story, static art and its own 3D flight
    demos/              guided demos (sample data, clearly labeled)
    sections/           pure content sections shared by panel/Quick View/pages
    ui/                 Landing, BootSequence, ProjectPanel, DemoOverlay, QuickView, TopBar, labels
```

## Adding a project platform

1. Add an entry to `projects` in `src/data/projects.ts`.
2. Create `src/components/scene/platforms/<Name>Platform.tsx`, wrapping its
   interior in `<ProjectPlatform project={project} position={position}>`.
   Reuse `Workstation`, `Character`, `Walker`, `ShowcaseScreen` and the props.
3. Register it in `PLATFORMS` in `src/components/scene/Experience.tsx`.
4. Optionally add a guided demo in `src/components/demos/` and register it in
   `DemoOverlay.tsx`. Or set `demo: { kind: "live", url }`.
5. To include it in `/tour`, add a zone in `src/data/tour.ts` and a world in
   `src/components/tour/scene/`.

The diamond layout holds four platforms. A fifth or more falls back to the column layout.
Extend `DIAMOND` in `src/lib/layout.ts` if you add more.

## Design and engineering notes

- **Art direction:** near-black background, a quiet cyan grid, cyan/white light
  with violet, amber and ice accents per platform, and a faint pool of light on
  each platform floor. Only colours built with `glow()` (HDR > 1) bloom, so
  screens and text stay crisp.
- **Characters:** one procedural component with chibi proportions, faces,
  hairstyles, glasses/headphones and lab coats, and five sine-driven poses
  (typing, standing, pointing, tablet, walking). There are no skeletal rigs or model files.
- **Focus dimming** multiplies material colours rather than toggling
  transparency, so there are no shader recompiles or sorting artifacts.
- **Performance:** instanced meshes for repeated parts; one shadow-casting
  light; `PerformanceMonitor` drops bloom on slow devices; `AdaptiveDpr`. All
  routes are static. Measured on the dev machine: LCP ≈ 80 ms, 60 fps on the
  landing and overview. The first cold load spends ~2 s uploading the scene to
  the GPU, which the boot screen covers.
- **Reduced motion:** no boot, no scroll-linked camera move, ambient animation
  stops, camera moves are instant and CSS animations are disabled.
- **Fallbacks:** no WebGL, or a scene error, leaves the landing and Quick View
  fully usable. Every project also has a static page.
- **Honesty:** claims trace back to each project's repository and verification
  notes; guided demos with sample data are labelled as such.
