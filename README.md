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
- No build step, no dependencies — plain HTML, CSS and JavaScript

## Project structure

```
.
├── index.html                        # All page content (edit text here)
├── assets/
│   ├── css/style.css                 # All styling (colours in :root at the top)
│   ├── js/main.js                    # Nav, scroll animations, footer year
│   └── Emmanuel-Kenneth-Kibet-CV.pdf # CV linked from the hero + contact sections
├── .nojekyll                         # Tells GitHub Pages to serve files as-is
└── README.md
```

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
