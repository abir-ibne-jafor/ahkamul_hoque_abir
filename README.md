# Ahkamul Hoque Abir — Portfolio

Personal portfolio website for Ahkamul Hoque Abir, vibe coder / AI-assisted
developer and founder of Colied (Chittagong, Bangladesh).

## Stack

Plain HTML + CSS + JavaScript. **No build step, no dependencies** — it is a
static site and deploys anywhere (GitHub Pages, Vercel, Netlify, Render
Static Site).

- Dark theme with glassmorphism cards, animated gradient orbs, marquee,
  scroll-reveal animations, hero typing effect, cursor glow
- Fully responsive, mobile nav, `prefers-reduced-motion` respected
- Fonts: Space Grotesk + Inter + JetBrains Mono (Google Fonts)

## Files

```
index.html          — the whole page (hero, about, work, skills, services, contact)
assets/styles.css   — all styling
assets/main.js      — nav, reveal animations, typing effect, cursor glow
```

## Preview locally

```bash
cd abir-portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser.

## Deploy (when ready)

- **GitHub Pages:** push this folder to a repo, enable Pages on the branch root.
- **Vercel / Netlify:** import the repo, no build command, output directory = root.
- **Render:** New → Static Site, publish directory = `.`, no build command.

## Content notes

Honest content only — live proof links (Business Hub, Colied), real skills,
no invented metrics or degrees.
