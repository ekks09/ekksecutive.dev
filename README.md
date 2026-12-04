# ekksecutive.dev — Emmanuel Kenneth Kibet

A dark terminal-aesthetic portfolio for **Emmanuel Kenneth Kibet** (Nairobi, Kenya —
BSc CS ’26, Karatina University · NashTech Solutions · ex-ICT Authority intern),
plus **KEN_CREATIONS**, an open-world survival shooter written from scratch on Three.js.

Pure HTML/CSS/JS — **zero dependencies, no build step**. Deploys to GitHub Pages,
Netlify, Vercel, or any static host pointed at `ekksecutive.dev`.

## Structure

```
index.html                 portfolio (hero · about · projects · hire me)
ken-creations.html         KEN_CREATIONS game page
css/style.css              portfolio design system (tokens · hairlines · glass · motion)
css/game.css               game HUD/menus — token-aligned with style.css
js/script.js               typewriter, scroll reveal, counters, nav, hire form
js/ken-creations.js        game engine (~1.7k lines: terrain, AI, combat, audio, HUD)
vendor/three.module.min.js Three.js r160 (MIT) — vendored, no CDN
assets/                    CV PDF, hero backdrop, KEN_CREATIONS key art
favicon.svg
```

## Design system

- **Tokens** shared across both stylesheets: `--bg-base #0A0E12`,
  `--bg-surface #10161D`, glass `rgba(16,22,29,.76)` + `blur(14px)`,
  accents `--accent #00FF9C` / `--cyan #00E0FF` / `--gold #F59E0B`.
- **Selective geometry**: 20px outer containers · 14px cards · 9px controls ·
  999px pills reserved for chips/status/tags.
- **Directional hairline edges** (1px borders with brighter top/left) instead of
  heavy shadows; **glass only** on floating overlays (nav, HUD, modals, toasts).
- **Component micro-motion** on `transform`/`opacity` only, with a full
  `prefers-reduced-motion: reduce` hard-stop.

## Hire-me channels

| Channel  | Value                                |
| -------- | ------------------------------------ |
| Email    | kibetk800@gmail.com                  |
| WhatsApp | +254 790 433 569 (`wa.me/254790433569`) |
| Phone    | +254 790 433 569 (`tel:+254790433569`)  |
| CV       | `assets/Emmanuel-Kenneth-Kibet-CV.pdf`  |

The message form opens the visitor's mail app via `mailto:`. A step-by-step
comment block at the top of the form handler in `js/script.js` shows how to swap
it for a Supabase `messages` table with RLS.

## KEN_CREATIONS

Open-world survival FPS — procedural 400×400 m highlands (noise heightfield),
shader lake with sun glints, ~300 instanced trees, 2,600 grass tufts, rocks,
bushes, flowers, drifting clouds, five concrete bunkers, and a blinking central
comms tower. Pointer-lock FPS controls, hitscan rifle (tracers, muzzle flash,
recoil, spread, 30-round mag), drone enemies with chase/strafe/shoot AI,
headshot one-shots, wave system, health/ammo drops, live minimap radar,
score + accuracy with a local high score, and fully synthesized WebAudio.

**Controls:** WASD move · SHIFT sprint · SPACE jump · RMB aim · LMB fire ·
R reload · ESC pause. Keyboard + mouse required (mobile visitors get a warning).

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(Any static server works — ES modules need `http://`, not `file://`.)

## Content markers

Search `index.html` for `[SOCIALS]` — GitHub/LinkedIn/X URLs are derived from
the repo handle and should be swapped for the real profile links.

---

Built by hand with HTML, CSS & JavaScript. Three.js © Three.js Authors (MIT).
