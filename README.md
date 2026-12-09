# ekksecutive.dev — Emmanuel Kenneth Kibet

Personal portfolio of **Emmanuel Kenneth Kibet** (Uthiru, Nairobi, Kenya) — BSc Computer
Science, Second Class Honors Upper Division, Karatina University (2022–2026) · ICT Authority
of Kenya intern · AI model training & evaluation with CloudFactory — plus **KEN_CREATIONS:
Highlands Protocol**, a playable open-world survival FPS built from scratch on Three.js.

**Stack:** plain HTML, CSS and JavaScript. **No build step, no framework, no runtime npm install.**
Three.js r160 (MIT) is vendored locally so the site works offline from any static host and
never depends on a third-party CDN.

---

## Pages & structure

```
index.html                       Portfolio: hero · about · projects · hire me
ken-creations.html               KEN_CREATIONS game shell (HUD, title, pause, game over, fallbacks)
css/style.css                    Portfolio design system (tokens, hairlines, geometry, motion)
css/game.css                     Game HUD & menus — token-aligned with style.css
js/script.js                     Typewriter, reveal, counters, mobile nav, copy actions, hire form
js/ken-creations.js              Game engine: world gen, GLSL water/sky, colliders, AI, combat, WebAudio, radar
vendor/three.module.min.js       Vendored Three.js r160 (see vendor/THREE-LICENSE.txt)
vendor/THREE-LICENSE.txt         Three.js MIT license
assets/Emmanuel-Kenneth-Kibet-CV.pdf  Downloadable CV (served by the Hire Me section)
assets/hero-backdrop.jpg         Topographic hero art blended into --bg-base
assets/ken-card.jpg              Highlands key art (featured card, OG image, WebGL fallback)
favicon.svg                      Terminal prompt mark
robots.txt · sitemap.xml · .nojekyll  Static-host / search-engine metadata
```

## What's on the site

- **Hero** — full-bleed topographic art with dual scrim fades into `#0A0E12`, looping
  terminal typewriter (with a screen-reader static summary), primary CTAs and live status pill.
- **About** — CV-grounded bio covering Karatina University (2:1, 2022–2026), the
  **ICT Authority of Kenya** internship (May–July 2025: first-line HW/SW/printer/network support,
  Cisco Packet Tracer VLAN & routing labs, preventive maintenance, internal Leave Management
  System), **CloudFactory** AI evaluation/annotation, and enterprise IT / secure infrastructure /
  fintech interests, plus a sticky `whoami` profile terminal and animated stats.
- **Projects** — flagship **KEN_CREATIONS** card + real builds with verified links where public:
  - [Smart Classroom AI (ORIS)](https://github.com/ekks09/Classroom-AI) + [Next.js UI](https://github.com/ekks09/smart-classroom-ui) — FastAPI · Whisper · RAG · Supabase pgvector
  - [VAYUMA](https://github.com/ekks09/VAYUMA) — PHP/MySQL agribusiness ecosystem, EN/SW PWA, M-Pesa / Paystack integration work
  - **Mboka** — FastAPI + Supabase digital labor & worker-matching backend (private; walkthrough on request)
  - [M-Biashara](https://github.com/ekks09/loan-platform) — Django 5 / DRF Kenyan loan application PWA with audit log & Paystack webhook design
  - **ML & Computer Vision** — TensorFlow CNN in Colab + interactive Streamlit AI prototypes ([Streamly](https://github.com/ekks09/Streamly))
  - **AI Model Training & Evaluation** — CloudFactory LLM eval, prompt engineering, annotation & QA
- **Hire me** — four direct channels plus a validated message form and copy buttons.

### Hire-me channels

| Channel  | Destination |
| -------- | ----------- |
| Email    | `mailto:kibetk800@gmail.com` (subject & greeting pre-filled) |
| WhatsApp | `https://wa.me/254790433569` (`+254 790 433 569`, message pre-filled) |
| Phone    | `tel:+254790433569` (`+254 790 433 569`) |
| CV       | `assets/Emmanuel-Kenneth-Kibet-CV.pdf` (`download`) |

The message form validates inline (`aria-invalid`, focus moves to the first invalid field) and
opens the visitor's mail client addressed to `kibetk800@gmail.com`. A commented guide at the top
of the form section in `js/script.js` shows how to switch delivery to an insert-only, RLS-protected
Supabase `messages` table (ideally behind an Edge Function with Turnstile/rate limiting).

Only verified links are shipped: GitHub is [`@ekks09`](https://github.com/ekks09). Add LinkedIn /
X URLs in `index.html` (`.social-rail` and `.footer-links`) once the exact profile URLs are confirmed.

## Design system

`css/style.css` and `css/game.css` share one token language:

- **Surfaces:** `--bg-base: #0A0E12` · `--bg-surface: #10161D` · hover `#161F29` ·
  glass `rgba(16, 22, 29, 0.76)` with `backdrop-filter: blur(14px)`.
- **Accents:** `--accent: #00FF9C` · `--emerald: #10B981` · `--cyan: #00E0FF` · `--gold: #F59E0B`.
- **Type:** `#F1F5F9` primary / `#94A3B8` muted / `#64748B` faint; `JetBrains Mono → Fira Code →
  system monospace` for prompts, metadata and metrics.
- **Selective geometry:** `20px` outer terminals & modals · `14px` cards · `9px` controls ·
  `999px` reserved for pills (chips, tags, badges, status dots, health bar, radar).
- **Disciplined glass:** only floating/overlay UI (sticky nav, mobile menu, HUD floaters,
  pause/game-over/fallback modals, toasts). Scrolling cards, bio/timeline blocks and form fields
  stay on solid surfaces with directional 1px catch-light borders instead of heavy shadows.
- **60fps component motion:** hover/press/reveal transitions use `transform` / `opacity` / color
  tokens; hover rings fade via `::after` opacity; permanent `will-change` is avoided;
  `prefers-reduced-motion: reduce` hard-stops animation in both stylesheets. Content remains
  fully visible with JavaScript disabled (`.no-js` / `.js` gating).

## KEN_CREATIONS — Highlands Protocol

- **World:** seeded 400×400 m fBm + ridge heightfield highlands, lake basin with custom GLSL
  waves, fresnel and sun glints, gradient sky shader with sun disc, ~300 instanced conifers,
  ~2,600 grass tufts, rocks, bushes, emissive flowers, drifting clouds, five concrete bunkers
  with crates, and a central comms mast with a blinking beacon; ACES filmic tone mapping and
  player-following soft shadow frustum.
- **Cover & physics:** shared oriented-box + cylinder colliders (`SOLIDS` / `CYLINDERS`) drive
  player push-out, hitscan bullet occlusion and enemy projectile occlusion — bunker walls,
  roofs, crates and the mast block both movement and fire. Terrain hits use adaptive ray
  marching with bracketed binary refinement.
- **Combat:** hitscan 5.56 auto rifle (30-round mag, ~620 rpm, recoil, heat-driven spread,
  tracers, muzzle flash + point light, hip/ADS pose + FOV blend, reload dip); drone enemies with
  spinning rotors, chase / back-off / orbit AI, hit flash, a one-shot front sensor weak point, contact
  damage and projectiles; escalating waves with clear bonuses, health & instant-mag drops,
  kill/hit markers, damage vignette, score + accuracy, and `localStorage` personal best.
- **Audio:** fully synthesized WebAudio (rifle, impacts, explosions, pickups, reload, wave stinger,
  ambient wind and proximity drone hum) — zero audio files.
- **HUD & radar:** glass score/wave/accuracy panel, health pill, ammo panel, reload hint,
  event toasts, and a rotating tactical minimap with range rings, lake basin, bunker footprints,
  tower, drops and rim-clamped off-range drone contacts.

### Controls

| Input | Action |
| ----- | ------ |
| `W A S D` / arrow keys | Move (`A`/`D` strafe left/right, matched to radar) |
| `Shift` | Sprint |
| `Space` | Jump |
| Mouse | Look (pointer lock) |
| `LMB` | Fire (while pointer-locked) |
| `F` | Fire (works in both pointer-lock and drag-look fallback) |
| `RMB` | Aim down sights |
| `R` | Reload |
| `Esc` / `P` / top `menu` pill | Pause / resume |

**If pointer lock is blocked** (for example inside a sandboxed iframe), the game automatically
switches to **drag-look fallback**: drag on the battlefield to aim, hold **`F`** or the
on-screen **FIRE** control to shoot (dragging never wastes ammo), double-click to retry mouse
capture, and `Esc` / `P` / `menu` to pause. Opening `ken-creations.html` top-level (or adding
`allow="pointer-lock"` to an embedding iframe) enables native pointer lock.

**Device & GPU handling:** coarse-pointer touch devices get a clear keyboard+mouse notice; if
WebGL is unavailable or the context is lost, a key-art fallback modal appears instead of a
blank canvas. Appending `?debug=1` exposes `window.__KEN_DEBUG__` for automated smoke tests.

## Run locally

ES modules require `http://` (not `file://`):

```sh
python3 -m http.server 8000
# Portfolio: http://localhost:8000/
# Game:      http://localhost:8000/ken-creations.html
```

Any static server works (`npx serve .`, Netlify Drop, Vercel, Cloudflare Pages, GitHub Pages).

## Deploy

### GitHub Pages (zero build)

1. Merge this work into `main`.
2. In GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**.
3. Choose **`main`** and **`/ (root)`**, then **Save**. `.nojekyll` is included so files are served as-is.
4. Your site publishes at `https://ekks09.github.io/ekksecutive.dev/`. All asset and page URLs are
   relative, so project-site subpaths work without changes.

### Custom domain (`ekksecutive.dev`)

Once DNS is pointed at your host (for GitHub Pages: **Settings → Pages → Custom domain**, enter
`ekksecutive.dev`, enforce HTTPS after the certificate provisions), update `<link rel="canonical">`,
`og:url` / `og:image`, `robots.txt` and `sitemap.xml` if you choose a different primary domain.

## Updating content

- **CV:** replace `assets/Emmanuel-Kenneth-Kibet-CV.pdf` (keep the filename, or update the two
  `download` links in `index.html`).
- **Projects / bio / skills:** edit the semantic cards in `index.html`; terminal lines for the
  hero typewriter live in the `lines` array at the top of `js/script.js`.
- **Contact details:** search `index.html` and `js/script.js` for `kibetk800@gmail.com` and
  `254790433569`.

---

© Emmanuel Kenneth Kibet. Three.js © 2010–2023 Three.js Authors (MIT, see `vendor/THREE-LICENSE.txt`).
