# Mansi Aher · portfolio

Source for [mansiaher.com](https://mansiaher.com): a scrolling homepage, a page
for each project, and a 3D workspace where every project has its own small lab.
Built with Next.js, TypeScript, Tailwind, React Three Fiber and GSAP.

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

## Routes

| Route | What it is |
| --- | --- |
| `/` | Homepage. The first screen is the 3D scene; the rest is a regular page. |
| `/projects/[slug]` | One write-up per project, static. |
| `/world` | The 3D workspace. `/world?project=dataguard` opens a project, `/world?boot` replays the first-visit loading screen. |

`/tour` and `/about` redirect to `/world` and `/#about`.

## Where things live

```
src/data/projects.ts      project write-ups, used by the pages and the workspace
src/data/showcase.ts      short homepage copy
src/data/profile.ts       about, skills, experience, education, contact
src/components/home/      homepage: project rail, demo player, the dot, color swatches
src/components/sections/  write-up and profile sections
src/components/scene/     3D scene: camera, platforms, characters, props
src/components/demos/     guided demos on sample data
src/components/ui/        landing, workspace panel, Quick View, dialogs
src/lib/                  shared store, platform layout, palette
```

## Adding a project

1. Add it to `projects` in `src/data/projects.ts`. A write-up is a list of
   titled sections made of text, lists, steps and tables, so each one can follow
   its own outline.
2. For the 3D workspace, add a platform in `src/components/scene/platforms/`,
   register it in `Experience.tsx`, and give it a position in
   `src/lib/layout.ts` (one list for wide screens, one for tall ones).

## Fallbacks

- **No WebGL:** the first screen and Quick View still work, and every project has a static page.
- **Reduced motion:** no loading screens, no scroll-linked camera, and animations stop.
- **Slow devices:** bloom turns off and the resolution adapts.
