# KAOS portfolio, brief

Built with the ScrollCraft method (interview, feeling curve, peak, grammar,
device table, verify). The implementation is GSAP + Lenis inside the existing
Create React App, not the ScrollCraft engine, so the Cloudflare deploy keeps
working unchanged.

## Interview

| Question | Answer |
| --- | --- |
| What is it | Mauricio Guerra Navarro's portfolio. Work name: KAOS. The logo doubles as the K. |
| Who is it for | Businesses that need a site, a tool or an AI agent built, and other studios. |
| What should they feel | Red, insolent, physical, crazy. |
| What should they do | Open a project, read the price list, write on WhatsApp or the Quick DM. |
| Energy over time | It explodes at the start and calms down on the way out. |
| Content | Exactly the current content: translations in en/es/fr, 16 work items, the services catalogue, 3 blog posts, contact links. |
| Constraints | The simple logo is the only mark. Max 3 Higgsfield generations. Business card mode lives on its own page. The journey never pauses. |
| References | lamalama (attitude), bruno-simon (a little 3D you can touch), dkton.at (one figure, many animations), graficheturato (card mode), quang.studio (humour, interactivity), codybrowndesign (simple and effective). |

## Feeling curve

1. Loader: anticipation, because the logo draws itself while a real counter climbs and a cheeky line talks back.
2. Hero: shock, because the screen turns red, the K drops in and you can grab it and throw it, and it leaves its mark.
3. Portal: vertigo, because the K becomes a hole, swallows the screen and you fall through it into the work.
4. Work: momentum, because sixteen real projects slide sideways and lean with your speed.
5. Services: confidence, because the prices are written down, in a menu, without hiding.
6. About: closeness, because his face appears inside the K and his tools stream past.
7. Blog and More: ease, because the pace drops to reading speed.
8. Finale: calm, because KAOS is spelled once more, quietly, with one thing left to do.

## Peak

The logo swallowed the screen, I entered through the hole of the K and came out inside his projects.

## It's the site where

…you throw the logo across the screen and then fall through it.

## Grammar

**Detonation → decay** (named, new). Cutlist energy at the top (hard cuts, a physics toy, a full-screen mask), gallery pan in the middle, editorial calm at the bottom.

Why the others lost:
- A single continuous world (one camera) would fight the "explodes then calms" curve. Calm needs flat editorial pages, not a fly-through.
- A pure editorial grammar fails "loco" and "físico".
- A pure cutlist cannot slow down. It would end as loud as it starts.

## Signature move

The K is a real object. It is a 3D extruded logo with a red lacquer matcap and hand-rolled 2D physics (gravity, wall bounces, spin). You grab it, throw it, and every hard hit stamps its silhouette, as a negative, onto the red wall. When you scroll, the same K becomes the hole you fall through.

## Device table

| Beat | Device | Family | Why |
| --- | --- | --- | --- |
| Loader | Stroke draw + counter tied to real preloading, then the filled K scales up to cover the screen in red | Draw / scale | The logo is "his everything", so it is the first thing that exists |
| Hero | Physics toy (throwable 3D K, stamps), cursor-repelling letters | Physics | "Físico, loco" |
| Portal | Logo-shaped hole scaled by scroll (scrub 1 of 2) | Mask | The peak |
| Work | Pinned horizontal pan with velocity skew and clip reveals (scrub 2 of 2) | Pan | Sixteen items need a rail, not a wall |
| Services | Category switch with staggered rows, red inversion on hover | List / stagger | Prices read best as a menu |
| About | Portrait inside the K mask, offset red shadow, velocity marquees | Mask + marquee | Logo as negative, tools in motion |
| Blog | Editorial rows with a cursor-following preview | Follow | Reading pace |
| More | Two tilt tiles | Tilt | Low energy, still alive |
| Finale | Wordmark rising out of a mask, one CTA | Type reveal | Resolving close |

There are 8 device families, no device appears twice in a row, and there are exactly two scrub acts.

Length is about 14 to 16 viewport heights on desktop. That is over the usual 8 to 14 budget because the work rail has to carry sixteen real projects. The pan moves at one-to-one speed, so it never feels padded.

## Chrome

- Custom cursor with contextual labels (throw, open, drag). It shows on fine pointers only.
- Custom scroll rail. Its thumb is a tiny K that turns with scroll velocity. It shows on desktop only.
- Fixed corners hold the K (home), the language switch and the menu. The menu opens a full-screen red overlay.
- These intentionally break two ScrollCraft bans, the custom cursor and the custom scroll, because the client asked for both.

## Art direction

- Canvas `#0B0A0A`, surface `#151313`, bone `#F3EEE8`, soft bone `#A79E97`, red `#E8221B`.
- Clash Display for display, General Sans for body, Geist Mono for prices and labels.
- No gradient text, no glow, no pure black, no ease-in on UI.

## Generated assets (Higgsfield, 2 of 3 used)

1. `public/kaos/render.webp` and `og.jpg`: the K as a red lacquer sculpture. Used as the share image and the card page poster.
2. `public/kaos/matcap.webp`: red lacquer matcap for the real-time 3D K.
3. Reserved, unused.

## Reduced motion

Lenis smoothing is off and the loader is a short fade. The portal becomes a cross-fade, the work rail becomes a vertical list, and marquees stop. The K stays draggable because the visitor starts that motion, but it no longer drops in on its own.
