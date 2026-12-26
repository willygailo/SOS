# NoxFrame — 3D Scroll-Driven Portfolio

Zero-build, static-first **HTML5, CSS3, ES Modules, and Three.js** portfolio featuring a **Hybrid Exploded Optical Core** hero (toggleable between `HYBRID`, pure real-time `3D`, and scroll-scrubbed `VIDEO`).

## Folder Structure

- `index.html`, `project.html`, `404.html` — semantic HTML shells, SEO/OG/JSON-LD, import map
- `css/` — design tokens (`tokens.css`), reset, base, layout, components, sections, animations, responsive
- `js/config.js` — runtime switch (`heroMode: 'hybrid' | '3d' | 'video' | 'static'`), DPR caps, form endpoint
- `js/data/` — editable portfolio content (`site.js`, `projects.js`, `testimonials.js`, `faq.js`)
- `js/core/` — capability detection, single-rAF scroll engine, IntersectionObserver, `#work/<slug>` modal
- `js/three/` — resilient WebGL scene manager, camera spline, procedural Exploded Optical Core, GLB loader, shaders
- `js/sections/` — header, hero HUD, scroll-scrub video, work showcase, process, about, testimonials, FAQ, contact form
- `assets/` — WebP/JPG media, brand SVGs, optional `hero-scroll.mp4`/`.webm`, optional `.glb` + HDRI + decoders
- `vendor/three/` — self-hosted Three.js `0.174.0` ES modules (zero external CDN dependency)
- `.htaccess`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml` — Hostinger Apache configuration & SEO
- `scripts/` — local dev helpers (`serve.sh`, `optimize-video.sh`, `qa-check.sh`, `optimize-3d.md`)

## Local Preview & QA

```bash
bash scripts/qa-check.sh
bash scripts/serve.sh 8080
```

Then open `http://localhost:8080`.

## Customizing Content

- **Brand, hero beats, process, about:** edit `js/data/site.js`
- **Case studies (currently launch-ready sample entries):** edit `js/data/projects.js`
- **Testimonials & FAQ:** edit `js/data/testimonials.js` and `js/data/faq.js`
- **Palette, fonts, spacing:** edit `css/tokens.css`
- **Hero mode & contact form endpoint:** edit `js/config.js` (`formEndpoint` accepts Formspree, Web3Forms, or a custom Worker URL)
- **Swap hero video or 3D GLB:** run `bash scripts/optimize-video.sh <source.mp4>` or follow `scripts/optimize-3d.md`

## Hostinger Deployment (`public_html/`)

Upload everything at the repository root **except** `.git/`, `.gitignore`, and `scripts/`:

- `index.html`, `project.html`, `404.html`, `.htaccess`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`
- `assets/`, `css/`, `js/`, `vendor/`

Enable SSL/HTTPS in Hostinger hPanel, verify `.htaccess` is present (show hidden files in File Manager), and update the domain URL in `robots.txt`, `sitemap.xml`, and `index.html` JSON-LD before going live.
