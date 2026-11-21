# IAM portfolio site

Static site built with [Astro](https://astro.build). No cookies, analytics or trackers.

## Edit
- **Personal details:** `src/site.config.ts` (name, email, links, repo base URL). Every `TODO` must be filled before going live.
- **About page:** `src/pages/about.astro` (experience, certifications).
- **Case studies:** `src/content/projects/*.md`. Set `status: built` to publish a full case-study page; `planned` entries appear on the roadmap only.
- **Domain:** `site` in `astro.config.mjs`.

## Run
```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # output in dist/
```

## Deploy (any static host)
- **GitHub Pages / GitLab Pages:** build in CI and publish `dist/`.
- **Cloudflare Pages / Netlify:** build command `npm run build`, output directory `dist`.

Diagrams in case studies are written as Mermaid code blocks and rendered in the browser (Mermaid 11.4.1 from jsDelivr, loaded only on case-study pages).
