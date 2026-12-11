# Emmanuel Kenneth Kibet — Personal Portfolio

Personal portfolio website for **Emmanuel Kenneth Kibet**, Computer Science graduate
(Karatina University), ICT intern at the ICT Authority of Kenya, and developer of web
applications, APIs and AI solutions with Python, FastAPI and JavaScript.

🔗 **Live site:** `https://ekks09.github.io/ekksecutive.dev/` (once GitHub Pages is enabled — see below)

## Features

- Single-page layout: Hero, About, Experience, Projects, Skills, Education, Contact
- Fully responsive (mobile, tablet, desktop) with a hamburger menu
- Dark modern design, scroll-reveal animations, active-section highlighting
- Accessible: skip link, semantic landmarks, keyboard focus styles, reduced-motion support
- Downloadable CV (PDF) and a contact form that opens the visitor's email app
- A **playable 3D open-world sandbox** (`game/`) launched on demand in a fullscreen modal
- No build step, no dependencies — plain HTML, CSS and JavaScript
- Theme: Obsidian & Emerald (`#09090B` / `#121215` / `#10B981` / `#FAFAFA`)

## Project structure

```
.
├── index.html                        # All page content (edit text here)
├── assets/
│   ├── css/style.css                 # All styling (colours in :root at the top)
│   ├── js/main.js                    # Nav, scroll animations, footer year
│   └── Emmanuel-Kenneth-Kibet-CV.pdf # CV linked from the hero + contact sections
├── game/                             # Self-contained 3D sandbox (loaded only on demand)
│   ├── index.html                    # Game viewport, HUD, touch controls
│   ├── game.css                      # HUD, radar, weapon wheel, dual-stick UI
│   ├── game.js                       # Three.js third-person shooter & vehicle engine
│   └── vendor/three.module.js        # Three.js r160 (MIT), vendored — no CDN needed
├── .nojekyll                         # Tells GitHub Pages to serve files as-is
└── README.md
```

## The 3D sandbox

The game is deliberately **not part of the portfolio's initial load**: `index.html` ships
only the launcher card, and `game/index.html` is pulled into an `<iframe>` the first time a
visitor clicks *Launch Interactive Sandbox*. Closing the modal unloads the frame
(`src="about:blank"`), which stops the render loop — so the portfolio stays instant and
nothing runs in the background.

- **Engine:** Three.js r160 as an ES module, vendored in `game/vendor/` so there is no
  third-party request and it works offline.
- **World:** seeded night city — instanced buildings with emissive window facades, street
  lamps with additive glow sprites, trees, crates and barriers, all collision-aware.
- **Player:** third-person over-the-shoulder rig, walk/sprint/jump, three weapons
  (pistol / rifle / sniper) with hitscan raycasting, headshot multipliers, tracers,
  muzzle flash, particles, reload and recoil.
- **Vehicles:** drivable emerald cruiser with steering, wheel spin, headlights and underglow.
- **AI:** eight roaming bots that wander, chase, melee, die and respawn on a timer.
- **HUD:** health, ammo, weapon wheel, live radar, damage vignette, hit markers — all in the
  portfolio palette.
- **Input:** pointer-lock mouse + keyboard on desktop; dual virtual sticks and on-screen
  buttons on touch devices.
- **Audio:** synthesised with the Web Audio API (no audio files), mutable with **M**.

### Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Move / drive | `W` `A` `S` `D` | left stick |
| Look / aim | mouse | right stick |
| Shoot | left click | **FIRE** |
| Aim down sights | right click | — |
| Enter / exit vehicle | `E` | **ENTER** |
| Switch weapon | `1` `2` `3`, `Q`, wheel | **WEAPON** |
| Reload | `R` | automatic when empty |
| Sprint / brake | `Shift` / `Space` | — |
| Jump | `Space` | **JUMP** |
| Mute / hints / pause | `M` / `H` / `Esc` | speaker button |

Press **Esc** (or the **✕ Exit** button) to pause; press it again to leave the sandbox and
return to the portfolio.

## Customise it

| What | Where |
| --- | --- |
| Bio, projects, experience text | `index.html` — search for the section you want |
| Colours, fonts, spacing | `assets/css/style.css` — the `:root` block at the top |
| CV file | Replace `assets/Emmanuel-Kenneth-Kibet-CV.pdf` with an updated PDF |
| GitHub / LinkedIn links | `index.html` → Contact section (marked with `TODO`) |
| Project demo / repo links | `index.html` → Projects section (marked with `TODO`) |
| Photo / headshot | Add an image to `assets/` and insert it in the hero or About section |

## Run it locally

Any static file server works. For example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or with Node:

```bash
npx serve .
```

## Deploy on GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. Go to **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main`, folder `/ (root)`, and click **Save**.
5. Your site will be live at `https://<username>.github.io/<repo-name>/` within a minute or two.

## Contact

- **Email:** kibetk800@gmail.com
- **Phone:** +254 790 433 569
- **Location:** Uthiru, Nairobi, Kenya
