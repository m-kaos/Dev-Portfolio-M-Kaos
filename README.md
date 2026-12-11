# DevMKaos Portfolio

Personal portfolio for Mauricio Guerra Navarro (KAOS). Red, loud and physical:
a throwable 3D K, a portal through the logo, a horizontal work rail, a priced
service menu and a blog, in English, Spanish and French. The design brief and
device table live in `docs/scrollcraft/BRIEF.md`.

Live repo: `m-kaos/Dev-Portfolio-M-Kaos`

## Stack — read this first

**This project is Create React App, not Next.js.** The global KAOS conventions
default to Next.js 15 + App Router + Tailwind v4; this repo predates that and has
not been migrated. Do not introduce Next.js imports, server components, the `@/`
alias or Tailwind v4 syntax here.

| | |
|---|---|
| Build | `react-scripts` 5 (CRA) |
| UI | React 19, TypeScript 4.9 |
| Styling | Tailwind **v3**, tokens as HSL CSS variables in `src/index.css` |
| Routing | `react-router-dom` 7, routes in `src/App.tsx` |
| Motion | `gsap` 3 (ScrollTrigger) + `lenis` smooth scroll, one ticker in `src/lib/smooth-scroll.ts` |
| 3D | `three`, lazy chunk loaded only by the hero (`src/components/kaos/logo-3d.tsx`) |
| Icons | `lucide-react`, plus `react-icons/si` for brand marks |
| Imports | relative paths — there is no path alias configured |

One art direction, no themes: warm black `#0B0A0A`, bone `#F3EEE8`, red
`#E8221B`. Raw values are CSS variables in `src/index.css` and Tailwind colours
(`canvas`, `surface`, `bone`, `bone-soft`, `red`). The old shadcn HSL tokens stay
mapped to the same palette so `/admin/work` keeps rendering.

`@types/three` needs TypeScript 5 and CRA pins 4.9, so three is declared untyped in
`src/types/three-shim.d.ts`.

## Scripts

```bash
npm start        # dev server on :3000
npm run build    # production build into build/
npm test         # CRA test runner
```

To view a production build locally, serve `build/` on a static server; the app is
a single page, so any static host works for the home route.

## Layout

| Route | What |
|---|---|
| `/` | `src/pages/home.tsx`: loader, then the acts below |
| `/card` | Business card mode, one screen, no scroll (`src/pages/card.tsx`) |
| `/blog`, `/blog/:slug` | `src/pages/blog-index.tsx`, `src/pages/blog-post.tsx` |
| `/admin/work` | Unlisted JSON editor for the work items |

Acts on the home page, all in `src/components/kaos/`:

| Act | Component | Device |
|---|---|---|
| Loader | `loader.tsx` | The K draws itself, counter follows real preloading, red zoom into the hero |
| Hero + portal | `stage.tsx` + `logo-3d.tsx` | Throwable 3D K that stamps its negative; scroll turns it into a K-shaped hole you fall through |
| Work | `work-gallery.tsx` | Pinned horizontal rail, lean with scroll speed, screenshot wipes |
| Services | `services-menu.tsx` | Price list as a menu, rows turn red on hover |
| About | `about.tsx` | Photo revealed out of the K, red K shadow, velocity marquees |
| Blog | `journal.tsx`, `blog-rows.tsx` | Rows with a cursor-following preview |
| More | `more.tsx` | Two tilt tiles |
| Finale | `finale.tsx` | KAOS wordmark, one CTA, footer |

Chrome: `site-header.tsx` (K, language, full-screen menu), `cursor.tsx`,
`scroll-rail.tsx` (desktop only), `quick-dm.tsx` (opens on `OPEN_QUICK_DM_EVENT`).

The mark is one SVG path in `src/lib/logo.ts`, traced from the simple logo. Every
use (fill, stroke, mask hole, CSS mask, 3D extrusion) reads that path.

Reduced motion keeps native scroll, swaps the portal for a plain hero, lays the
work out as a grid and stops the marquees.

## Data

### Work items

`src/data/workItems.json` — one entry per project: `id`, `url`, `title`, `date`,
`description`, `order`, and an optional `thumbnail`.

Previews are **static WebP screenshots**, never live iframes. An entry without a
`thumbnail` falls back to a typographic domain tile, so a project can ship before
its screenshot does.

To add a screenshot: capture the site at 1280x800, then compress before
committing. Raw captures land around 500 KB; the whole folder should stay in the
hundreds of KB.

```bash
ffmpeg -y -i raw.webp -vf "scale=800:-2" -c:v libwebp -quality 76 public/thumbs/<slug>.webp
```

`/admin/work` is an unlisted editor that exports the JSON; it knows about
`thumbnail` and will preserve it.

### Services

`src/lib/services/` keeps structure and prose apart on purpose:

- `catalog.ts` — id, category and price only, plus `SERVICE_CURRENCY`
- `copy.en.ts` / `copy.es.ts` / `copy.fr.ts` — the words a visitor reads
- `copy.ts` — resolves copy by language and formats prices through `Intl`
- `types.ts` — shared types

Prices are in **MXN** and confirmed. `Intl` renders them per locale from one
number: `MX$3,000` (en), `$3,000` (es), `3 000 $MX` (fr). Adding a service means
one row in `catalog.ts` and one entry in each of the three copy files.

The catalogue is derived from a private internal document. Only the
client-facing slice is public — the skills, MCPs and delivery checklists in that
document are internal method and must stay out of this repo.

## Conventions in this repo

- New components use named exports and kebab-case filenames; older top-level
  components still use default exports and PascalCase. Match whichever folder you
  are in rather than rewriting the other half.
- One component per file, kept under 200 lines.
- Copy lives in `src/translations/translations.ts` (portfolio content),
  `src/translations/ui.ts` (redesign microcopy: loader, cursor, jokes) or in the
  services copy files. All three languages are real; do not add a string to only one.
- Touch targets 44px, visible focus rings, WCAG AA contrast.
- Animate transform and opacity (clip-path for wipes). Ease out, never ease in, on UI.
  Hover effects are gated to `(hover: hover) and (pointer: fine)`.

## Open items

- **Asesor Carlos Estrada has no public URL.** Its link resolves to the Vercel
  login screen, so it is a protected preview deployment, not a live site. It
  currently renders the fallback tile. Needs a production URL, a real
  description, and a screenshot.
- **LIA Skincare Clinic** uses a deployment-hash URL
  (`lia-skincare-clinic-5oa6k2rb8-m-kaos.vercel.app`). It resolves today but
  changes on redeploy. Replace with the production alias.
- **Teté y Matatena** points at `/d2`. Confirm whether that path is the final
  route or a design variant.
- **About contains its own "Services" subsection** with vague capability blurbs
  that now competes with the priced section 02. Consider renaming it to
  "Capabilities" or removing it.

