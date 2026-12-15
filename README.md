# DevPulse — Developer Dashboard & Portfolio

A semantic, accessible, and responsive developer dashboard and portfolio template built with modern HTML, CSS, and progressive-enhancement JavaScript.

## Project Structure

- `index.html` — Semantic document landmarks (`<aside>`, `<header>`, `<main>`, `<footer>`), skip link, portfolio hero, static manifest card, SVG-backed project showcase cards with native `<details>` disclosures, `<meter>` skill gauges, `<ol>` activity timeline, KPI subgrid cards, responsive deployments table, build logs, and demo contact form.
- `styles.css` — Layered CSS architecture (`@layer reset, base, layout, components`), automatic light/dark theming (`color-scheme: light dark`, `light-dark()`, `prefers-color-scheme` fallback), OS text-scale support, `@container` responsive grids, `forced-colors: active` support, reduced-motion safeguards, and print styles.
- `shell.js` — Progressive enhancement for the narrow-screen `popover="auto"` navigation menu (with feature-detected polyfill fallback) and synchronized accessible form validation (`aria-invalid`, `aria-describedby`, and polite live-region announcements).
- `assets/images/` — Local SVG previews (`folio.svg`, `orbit.svg`, `taskflow.svg`).

## Local Preview

Open `index.html` directly in a modern browser or serve the directory with any static HTTP server:

```sh
npx serve .
```