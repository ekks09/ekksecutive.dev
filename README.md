# ekksecutive.dev — Emmanuel Kenneth Kibet

Hire-first engineering portfolio of **Emmanuel Kenneth Kibet** (Uthiru, Nairobi, Kenya) —
Full-Stack, Fintech & Applied AI/ML engineer · BSc Computer Science (Second Class Upper),
Karatina University (2022–2026) · ICT Authority of Kenya ICT intern · AI model training &
evaluation with CloudFactory. **KEN_CREATIONS: Highlands Protocol** ships alongside the
portfolio as an optional bottom-of-page WebGL / shader bonus lab (Three.js r160).

**Stack:** plain HTML, CSS and JavaScript. **No build step, no framework, no runtime npm install.**
Three.js r160 (MIT) is vendored locally for the bonus lab so nothing depends on a third-party CDN.

---

## Pages & structure

```
index.html                       Hire-first portfolio: hero · #projects (1→2→3 + follow-ups + bonus lab) · #hire-me · #code
ken-creations.html               KEN_CREATIONS bonus lab shell (HUD, title, pause, game over, fallbacks)
css/style.css                    @layer cascade: reset · tokens · base · layout · components · motion · responsive · overrides
css/game.css                     Bonus-lab HUD & menus — token-aligned with style.css
js/script.js                     Nav/reveal · ARIA case tabs · packet buses · drawers · micro-visuals · inquiry presets · copy · mailto
js/ken-creations.js              Bonus-lab engine: world gen, GLSL water/sky, colliders, AI, combat, WebAudio, radar
llms.txt                         Concise machine-readable profile, verified case-study specs & direct contact
vendor/three.module.min.js       Vendored Three.js r160 (see vendor/THREE-LICENSE.txt)
vendor/THREE-LICENSE.txt         Three.js MIT license
assets/Emmanuel-Kenneth-Kibet-CV.pdf  Downloadable current CV (linked from hero rail, #hire-me & footer)
assets/hero-backdrop.jpg         Topographic hero art blended into #0A0E12
assets/ken-card.jpg              Highlands key art (bottom bonus-lab banner & WebGL fallback)
favicon.svg                      Terminal prompt mark
robots.txt · sitemap.xml · .nojekyll  Static-host / search-engine metadata
```

## Conversion & section order

1. **Top bar & Hire-first Hero** — crisp role pitch, BSc CS (2:1 ’26) + Nairobi availability,
   ranked `#01 → #03` proof terminal, and a compact credential/stack band (Karatina, ICT
   Authority May–Jul 2025, CloudFactory model QA, systems stack).
   CTA order is strictly **Hire Me (`#hire-me`) → Projects (`#projects`) → GitHub (`@ekks09`)**,
   backed by immediate email / WhatsApp / call / `cv.pdf` links.
2. **Featured Systems (`#projects`)** — three deep case studies in fixed order:
   - **#1 [VAYUMA](https://github.com/ekks09/VAYUMA)** — 19-role PHP/MySQL agribusiness ecosystem,
     EN/SW installable PWA, `INFORMATION_SCHEMA`-guarded migrations + scale indexes, Daraja STK
     Push (single pending prompt, amount match, authoritative idempotent callback) & Paystack
     plans with `payment_events` dedupe and the `payment_provider` subscription ownership guard.
   - **#2 [M-Biashara (`loan-platform`)](https://github.com/ekks09/loan-platform)** — Django 5/DRF
     controlled-staging lending engine: KE phone + National ID + signed staff document links,
     versioned six-band fee schedule (`2026-10-draft`), explicit Loan/Payment/Transfer state
     machines, raw-body HMAC-SHA512 pre-parse + `sha256(raw_body)` `WebhookEvent` dedupe +
     provider re-verification, and balanced double-entry journals (`PROVIDER_CLEARING`,
     `PLATFORM_REVENUE`, `LOAN_RECEIVABLE`) with compensating reversal/refund postings.
   - **#3 [Smart Classroom AI (ORIS)](https://github.com/ekks09/Classroom-AI) + [Next.js UI](https://github.com/ekks09/smart-classroom-ui) + ML/CV & CloudFactory** — Socket.IO audio &
     document uploads → Whisper ASR → chunk embeddings in PostgreSQL `pgvector` → top-k grounded
     Qwen 2.5 streaming answers & MCQ generation; paired with TensorFlow CNN feature extraction
     (Colab / interactive inference) and CloudFactory LLM rubric eval, prompt engineering &
     annotation/QA gates.
   - **Follow-ups:** **Mboka** (private FastAPI/PostgreSQL worker-matching backend — walkthrough)
     and **[Streamly](https://github.com/ekks09/Streamly)** + Colab/Streamlit ML prototypes.
   - **Bonus lab (bottom):** **KEN_CREATIONS** banner + quiet footer link — never hero identity.
3. **Hire Me & Direct Outreach Hub (`#hire-me`)** — four inquiry presets (`Full-Stack / Backend`,
   `AI & ML Systems`, `Fintech & APIs`, `Architecture Walkthrough`) that tailor subject, message
   draft, `mailto:` payload and WhatsApp prefill (plus project focus when launched from a card),
   announce changes via `role="status"`, preserve user edits with a one-click template reapply,
   and power one-click **Copied ✓** buttons for email, phone and the full webmail-ready draft.
4. **GitHub & Code Proof (`#code`)** — second-tier verification index pointing to exact files,
   handlers, migrations, runbooks and test suites across `@ekks09`, with private-work walkthroughs.

No invented metrics, accuracies, latencies or unverified social URLs are used; staging systems
are described honestly as gated on legal/security/provider verification.

### Hire-me channels

| Channel  | Destination |
| -------- | ----------- |
| Email    | `mailto:kibetk800@gmail.com` (preset subject + body pre-filled) |
| WhatsApp | `https://wa.me/254790433569` (`+254 790 433 569`, preset message pre-filled) |
| Phone    | `tel:+254790433569` (`+254 790 433 569`) |
| CV       | `assets/Emmanuel-Kenneth-Kibet-CV.pdf` (`download`) |
| Copy     | `#copy-email`, `#copy-phone`, `#copy-draft` (async Clipboard API + `execCommand` fallback, explicit `Copied ✓` state) |

The composer validates inline (`aria-invalid`, focuses the first invalid field), builds a
personalized `mailto:` with inquiry track, name/org/reply-to and message, hands off to the mail
client, and leaves a clickable prefilled-email fallback link in `#form-note`.

Only verified links are shipped: GitHub is [`@ekks09`](https://github.com/ekks09). Add LinkedIn /
X URLs only once the exact profile URLs are confirmed.

## Interactive & motion architecture

- **Per-case 2-tab switcher:** WAI-ARIA `tablist` / `tab` / `tabpanel` with roving `tabindex`
  and Arrow/Home/End keys; `data-tab-index="0|1"` drives a spring-damped `.tab-glider`
  (`transform: translateX(...)`) while panels crossfade via `opacity` + `translateY`.
- **3-stage packet-flow bus:** clickable/focusable/hoverable stage nodes update `aria-pressed`,
  `data-stage` (progress `scaleX`) and the handoff readout; packets run on `translateX` +
  `opacity` only, triggered by hover, focus, tab activation and viewport entry — never an
  always-on background loop — and pause when offscreen, hidden (`visibilitychange`) or reduced-motion.
- **SVG / CSS micro-visuals:** VAYUMA cross-provider guard matrix + relational chain;
  M-Biashara Dr/Cr journal table + balanced `Δ = 0` meter + lifecycle FSM; ORIS latent top-k
  graph, staggered CNN feature-map activation sweep, and CloudFactory QA gates.
- **Tactile controls:** fine-pointer magnetic offset (`translate: var(--mx) var(--my)`) layered
  under spring `translateY` hover lift and hairline catch-light changes on CTAs, preset chips,
  copy buttons and contact cards.

## Design system

`css/style.css` uses native cascade layers (`reset < tokens < base < layout < components <
motion < responsive < overrides`) and shares its token language with `css/game.css`:

- **Surfaces:** base `#0A0E12` · surface `#10161D` · raised `#141C25` · hover `#161F29`.
  Elevation comes from progressively lighter surfaces, not muddy dark drop shadows.
- **Accents:** neon `#00FF9C` · emerald `#10B981` · cyan `#00E0FF` · amber/gold `#F59E0B`.
- **Type:** `#F1F5F9` primary / `#CBD5E1` secondary / `#94A3B8` muted; system sans for prose and
  `JetBrains Mono → ui-monospace → system monospace` for prompts, tabs, metadata and schematics.
- **Selective geometry:** `20px` case studies & hub panels · `14px` cards/labs/terminals ·
  `9px` controls · `999px` only for chips, tags, badges and status pills.
- **Directional hairlines:** top `.16` · left `.12` · base `.08` inset white highlights.
- **Disciplined glass:** strictly overlays — sticky nav, mobile menu, game HUD/modals, toast.
  Scrolling cards, credential band, spec labs, contact cards and form inputs stay solid.
- **Accessibility & no-JS:** WCAG-minded contrast, visible `:focus-visible`, `.no-js` shows all
  reveals, both tab panels and drawer content without JS; `.js .reveal` fails open;
  `prefers-reduced-motion: reduce` removes packet/sweep loops, cursor blink, magnetic offsets,
  smooth scrolling and lift transforms while keeping every panel and state readable.
- **SEO / machine readability:** Schema.org `@graph` (`WebSite` + `ProfilePage` + `Person`),
  canonical/OG/Twitter metadata, `robots.txt`, `sitemap.xml` and `llms.txt`.

## KEN_CREATIONS — Highlands Protocol (bottom bonus lab)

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

- **CV:** replace `assets/Emmanuel-Kenneth-Kibet-CV.pdf` (keep the filename, or update the
  `download` links in `index.html`).
- **Case studies / flow copy:** edit the case `<article>` blocks in `index.html` (`data-flow`
  JSON drives each 3-stage readout) and mirror durable facts in `llms.txt`.
- **Inquiry presets & typewriter:** edit `PRESETS` and `typeLines` in `js/script.js`.
- **Contact details:** search `index.html`, `js/script.js` and `llms.txt` for `kibetk800@gmail.com`
  and `254790433569`.

---

© Emmanuel Kenneth Kibet. Three.js © 2010–2023 Three.js Authors (MIT, see `vendor/THREE-LICENSE.txt`).
