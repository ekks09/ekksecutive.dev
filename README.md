# Emmanuel Kenneth Kibet — ekksecutive.dev

Engineering portfolio of **Emmanuel Kenneth Kibet** (Uthiru, Nairobi, Kenya) — Full-Stack,
AI & Machine Learning and systems engineer · BSc Computer Science (Second Class Honours,
Upper Division), Karatina University (2022–2026) · ICT Authority of Kenya ICT intern ·
AI model training & evaluation with CloudFactory.

**Stack:** plain HTML, CSS and JavaScript. **No build step, no framework, no runtime npm install.**
All portfolio visuals (Blood Moon sky, night-raptor silhouette, packet buses, relational/ledger
tables and ML schematics) are inline SVG and compositor-only CSS. Standalone WebGL experiment
files (`ken-creations.html`, `js/ken-creations.js`, `css/game.css`, `vendor/three.module.min.js`)
remain in the repository but are **intentionally unlinked** from navigation, hero, project cards,
footer, sitemap and profile index.

---

## Identity & action priority

- **Primary identity:** `Emmanuel Kenneth Kibet` in `<h1>`, `<title>`, meta/OG/Twitter tags,
  footer identity and Schema.org `Person` JSON-LD.
- **Primary actions & navigation (strict order):**
  1. **CV** — direct browser preview of `assets/Emmanuel-Kenneth-Kibet-CV.pdf` (`target="_blank"`),
     with a separate PDF download option in `#hire-me`.
  2. **Hire Me** — `#hire-me` (`kibetk800@gmail.com`, WhatsApp `+254 790 433 569`,
     `tel:+254790433569`, inquiry presets & validated email draft composer).
  3. **GitHub Repository** — `https://github.com/ekks09/ekksecutive.dev` (with `@ekks09` profile
     and per-project repositories indexed in `#code`).
- `Systems` (`#projects`) and `Code Proof` (`#code`) sit after those three primary actions.

## Files & structure

```
index.html                       Fixed body-level sky (Blood Moon + night bird) · Hero · #projects (1→2→3 + follow-ups) · #hire-me · #code
css/style.css                    @layer reset · tokens · base · layout · components · sky-motion · motion · responsive · overrides
js/script.js                     Nav/reveal · sky away-fade & pause · ARIA tabs · packet buses · drawers · micro-visuals · presets · copy · mailto
llms.txt                         Concise machine-readable profile, verified case-study specs & ordered primary links
assets/Emmanuel-Kenneth-Kibet-CV.pdf  Current CV (previewed from primary CTA #1; downloadable in #hire-me)
assets/hero-backdrop.jpg         Faint topographic sky texture blended into #090C10
favicon.svg                      Obsidian tile + crimson eclipse disc
robots.txt · sitemap.xml · .nojekyll  Static-host / search metadata (portfolio + CV only)
ken-creations.html · css/game.css · js/ken-creations.js · vendor/  Standalone unlinked WebGL experiment (unchanged)
assets/ken-card.jpg              Key art used only by the standalone WebGL fallback
```

## Featured Systems (`#projects`, strict 1 → 2 → 3 order)

1. **[VAYUMA](https://github.com/ekks09/VAYUMA)** — 19-role PHP/MySQL agribusiness ecosystem &
   EN/SW installable PWA; `INFORMATION_SCHEMA`-guarded migrations + composite scale indexes;
   Daraja STK Push (single pending prompt per order, MSISDN normalization, authoritative
   amount-matched idempotent callback) & Paystack plans (`payment_events` dedupe,
   `subscription_status_history`, `payment_provider` cross-gateway subscription ownership guard).
   - Flow: `19-Role Auth & EN/SW PWA → Domain API & MySQL → Payment Gateway Settlement`.
   - Spec view: cross-provider write-guard matrix, relational entity chain & control bars.
2. **[M-Biashara (`loan-platform`)](https://github.com/ekks09/loan-platform)** — Django 5/DRF
   controlled-staging lending & ledger state engine: KE phone + National ID + signed staff
   document links; versioned six-band marginal fee schedule (`2026-10-draft`) with Django system
   check & approval gates; explicit Loan/Payment/Transfer `ALLOWED_TRANSITIONS`; raw-body
   HMAC-SHA512 pre-parse + `sha256(raw_body)` `WebhookEvent` dedupe + provider API re-verification;
   balanced double-entry journals (`PROVIDER_CLEARING`, `PLATFORM_REVENUE`, `LOAN_RECEIVABLE`)
   with compensating reversal/refund postings.
   - Flow: `KYC & Offer State → DRF API & Signed Docs → Webhook Idempotency & Double-Entry Ledger`.
   - Spec view: real Dr/Cr postings, balanced `Δ = 0` meter & lifecycle FSM (incl. `Transfer.UNKNOWN`).
3. **[Smart Classroom AI (ORIS)](https://github.com/ekks09/Classroom-AI) + [Next.js UI](https://github.com/ekks09/smart-classroom-ui) + ML/CV & CloudFactory** — Socket.IO lecture audio &
   document uploads → Whisper ASR → dense chunk embeddings in PostgreSQL `pgvector` → top-k
   lecture-scoped context → grounded Qwen 2.5 streaming answers & MCQ generation; paired with
   TensorFlow CNN feature extraction (Colab / interactive inference) and CloudFactory LLM rubric
   evaluation, prompt engineering & annotation/QA gates.
   - Flow: `Audio / Lecture Stream → ASR & Dense Embedding Index → Ranked Context & Grounded Synthesis`.
   - Spec view: latent top-k graph, staggered CNN feature-map activation sweep & QA gates.

**Follow-ups:** **Mboka** (private FastAPI/PostgreSQL worker-matching backend — walkthrough) and
**[Streamly](https://github.com/ekks09/Streamly)** + Colab/Streamlit ML inference prototypes.

No invented accuracy, latency or uptime metrics and no unverified social URLs are published;
staging systems are described honestly as gated on legal/security/provider sign-off.

## Crimson Eclipse & Obsidian Slate design system

`css/style.css` uses native cascade layers and restrained editorial typography (sans headings and
prose, monospace reserved for indexes, code identifiers and compact metadata — no shell prompts):

- **Palette:** canvas `#090C10` · solid cards `#0F141B` · raised `#131A23` · hover `#17202B` ·
  text `#E2E8F0` / `#94A3B8` · blood-moon ember `#DC2626` / `#F87171` (`#FCA5A5` soft code/labels).
  Primary buttons pair `#FFFFFF` text with `#DC2626` (WCAG AA); small accent text uses `#F87171`
  or `#FCA5A5` on obsidian rather than low-contrast deep red.
- **Hairlines & geometry:** crisp `1px` slate borders (`rgba(148,163,184,.13)`) with subtle
  top/left catch-lights; `20px` case/hub panels · `14px` cards/labs · `9px` controls ·
  `999px` only for chips, tags, badges and status pills.
- **Disciplined glass:** only the fixed top bar, mobile menu and toast use backdrop blur;
  scrolling cards, profile band, case labs, contact cards, repo index and form inputs are solid.
- **Fixed out-of-flow background sky:** `.sky-stage` is a direct `<body>` child with
  `position: fixed; inset: 0; z-index: -1; pointer-events: none`. `html` paints the `#090C10`
  canvas while `body` stays transparent so the negative-z sky renders above the canvas and
  below content. It never enters page flow: no mobile sky-band spacer and `margin-top: 0`
  on `.hero-aside`.
- **Blood Moon (top-right corner):** cratered/maria inline-SVG lunar disc (`#FECACA → #F87171
  → #DC2626 → #991B1B → #3F0A10` with terminator limb shading), soft radial crimson/red-amber
  halo (`moon-halo`), `translate3d` drift (`26s`) and opacity/scale halo breathing (`11s`),
  sized with `clamp()` per breakpoint so no heading, summary, contact link or CTA glyph box
  intersects the disc at any viewport from 320px upward.
- **Night raptor silhouette:** dark inline-SVG raptor (`#020407` with a faint ember rim) gliding
  across the upper sky via `translate3d` + slight bank `rotate` and edge `opacity` fades
  (`30s`), gentle altitude bob (`7.5s`) and long-glide wing flex (`6.8s`, separate upper/lower
  wing groups using `transform` only). Two low-opacity mist wisps drift across the same plane.
- **Readability & power:** layered dark scrims keep prose on near-solid `#090C10`; when the
  hero scrolls away, JS adds `.is-away` (fades `.sky-fx` to `opacity: 0` so lower sections stay
  pure obsidian) and `.is-paused` (`animation-play-state: paused`, also when the tab is hidden).
  Every `@keyframes` rule animates only `transform` and/or `opacity`.
- **Split-pane & narrow layout:** shrink-safe `minmax(0, 1fr)` grid tracks, `flex-wrap: wrap`
  with explicit `gap`, `clamp()` type sizing, and intrinsic `auto-fit minmax(min(100%, …), 1fr)`
  grids for ML tiles, QA gates, follow-ups and form fields. Breakpoints: left rail `<1340px`,
  stacked Hire hub / 2-up credentials `≤1120px`, single-column hero & case cards `≤1080px`,
  stacked repo rows `≤920px`, solid scrollable drawer nav `≤860px`, stacked flow steps (with
  live packet rail) & 16px inputs `≤640px`, wrapped preset grid `≤520px`, compact `≤400px`.
  Scroll cue renders only on `≥1081px` wide / `≥860px` tall viewports. A single
  `scroll-margin-top: calc(var(--nav-h) + 16px)` mechanism (no duplicate `scroll-padding-top`)
  keeps both hash jumps and `scrollIntoView` clear of the fixed header. Each flow readout
  reserves the tallest stage copy via an offscreen width-matched probe so hover, focus, click
  or scroll-linked stage advances never shift downstream targets mid-scroll.
- **Reduced motion & no-JS:** `prefers-reduced-motion: reduce` stops all drift, glide, wing,
  packet and sweep loops, showing a static Blood Moon and a static mid-sky raptor while tabs,
  drawers and copy/preset controls remain fully usable. `.no-js` reveals all content, both tab
  panels, drawers and direct CV/contact/GitHub links; `.js [hidden]` scoping prevents reversed
  `!important` layer priority from hiding no-JS panels.

## Hire Me & outreach behavior (`#hire-me`)

- Four inquiry presets (`Full-Stack / Backend`, `AI & ML Systems`, `Fintech & APIs`,
  `Architecture Walkthrough`) update the live status readout, subject preview, draft body,
  character count, `[data-channel-email]` `mailto:` and `[data-channel-wa]` WhatsApp prefill.
- Case-study and walkthrough links pass `data-inquiry-preset` + `data-project` to focus the
  subject and draft; user-edited drafts are preserved on chip switches with an explicit
  `Reapply preset template` action.
- `#copy-email`, `#copy-phone` and `#copy-draft` use the async Clipboard API with an
  `execCommand` fallback and show a visible **`Copied ✓`** button state plus toast.
- The composer validates name, reply email and message length (`aria-invalid`, focus moves to
  the first invalid field), hands off a personalized `mailto:` to `kibetk800@gmail.com`, and
  leaves a clickable prefilled-email fallback link in `#form-note`.

## Run locally

ES modules for the standalone experiment require `http://` (not `file://`); the portfolio itself
also works from any static server:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
# Portfolio: http://localhost:8000/
# CV:        http://localhost:8000/assets/Emmanuel-Kenneth-Kibet-CV.pdf
```

Any static host works (`npx serve .`, Netlify, Vercel, Cloudflare Pages, GitHub Pages).

## Deploy

### GitHub Pages (zero build)

1. Merge this branch into `main`.
2. In GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**.
3. Choose **`main`** and **`/ (root)`**, then **Save**. `.nojekyll` serves files as-is.
4. Project-site subpaths work because all local asset/page URLs are relative; canonical, OG,
   `robots.txt`, `sitemap.xml` and `llms.txt` target `https://ekksecutive.dev/`.

## Updating content

- **CV:** replace `assets/Emmanuel-Kenneth-Kibet-CV.pdf` (keep the filename, or update the CV
  links in `index.html` and `llms.txt`).
- **Case studies / flow copy:** edit the case `<article>` blocks in `index.html` (`data-flow`
  JSON drives each 3-stage readout) and mirror durable facts in `llms.txt`.
- **Inquiry presets:** edit `PRESETS` in `js/script.js`.
- **Contact details:** search `index.html`, `js/script.js` and `llms.txt` for `kibetk800@gmail.com`
  and `254790433569`.

---

© Emmanuel Kenneth Kibet. Vendored Three.js © 2010–2023 Three.js Authors (MIT, `vendor/THREE-LICENSE.txt`).
