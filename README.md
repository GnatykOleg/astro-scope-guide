# astro-scope-guide

A beginner's guide to amateur astronomy: pick a first telescope, see what its eyepiece will show under your sky, and find out what is worth observing tonight. The interface is available in Ukrainian (default) and English.

Live site: <https://gnatykoleg.github.io/astro-scope-guide/>

![Eyepiece simulator: the Pleiades in a 130 mm telescope](docs/simulator.png)

![Telescope finder: recommendation card](docs/recommender.png)

## Features

- **Telescope finder.** A three-question wizard (location, target, setup complexity) that recommends up to three telescopes (the best pick and alternatives within 80% of its score; “no collimation” excludes Newtonians and Dobsonians, “ready to tinker” recommends only telescopes that need collimation and favours larger apertures) from a catalog of thirteen (refractors, Newtonians, Dobsonians, Maksutovs and a Schmidt-Cassegrain), with photos, pros and cons, weight, a "what to buy extra" list, reasons why the other models were not chosen, and a side-by-side comparison of any two telescopes.
- **Eyepiece simulator.** A circular eyepiece view on canvas: stars by limiting magnitude, real photos of the Moon (with phases), Jupiter, Saturn, M31, M42, M13, M45, the Double Cluster and M57 drawn at their true angular size. Controls for aperture, focal length, eyepiece focal length and type, Barlow lens, Bortle sky class (also by city), seeing and dark adaptation, plus sky drift for an untracked mount. Shareable links, saved presets and keyboard shortcuts.
- **What's up tonight.** Ephemerides for a chosen city and date (via `astronomy-engine`): altitude and best time for the Moon, planets and deep-sky objects, with a warning when the Moon interferes. It also shows the average night cloud cover from the free [Open-Meteo](https://open-meteo.com) forecast (only the city coordinates are sent; the city list is Ukrainian cities only) and links to Windy and the light pollution map.
- **Guides.** Where to start, a first-night checklist, collimation steps (text only), a categorized glossary with an alphabetical index and search, a list of useful external resources (Windy, Light Pollution Map, Clear Outside, Stellarium Web and more). A footer with an auto-updating year links to the sources/licenses page, a methodology page (formulas, data sources, limits of accuracy) and an issue form; a scroll-to-top button helps on long pages.
- **Platform.** Ukrainian and English UI, a red night mode, offline support (PWA), responsive layout with a sticky eyepiece on phones.

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4 (no config file), lucide-react, astronomy-engine. Tests: Vitest and Playwright (with axe accessibility checks).

## Getting started

```bash
npm install
npm run dev           # development server
npm run build         # type-check and production build
npm run lint          # oxlint
npm run test:unit     # Vitest: optics, recommender, catalog, translations, assets
npm run test:e2e      # Playwright (builds and previews the app; uses the system Chrome)
npm run test:visual   # optional pixel comparison of the simulator canvas
```

Playwright runs a desktop and a mobile profile. `npm run test:e2e:headed` and `npm run test:e2e:debug` open a browser; `SLOWMO=400` slows the actions down.

## Project structure

- `src/App.tsx` — header with tabs, language and night-mode switches, shared simulator state, hash routing (`#/`, `#/recommender`, `#/simulator`, `#/tonight`, `#/learn`, `#/sources`)
- `src/components/` — one component per file (home, recommender, simulator controls and viewport, tonight page, guides)
- `src/lib/` — optics formulas, the recommendation engine, the sky renderer, the ephemeris helper, URL and `localStorage` persistence
- `src/data/` — telescope catalog, sky objects and photo credits, cities, glossary
- `src/i18n/` — translation helpers and `en.ts`, the English dictionary
- `public/` — WebP photos (`sky/`, `telescopes/`), PWA manifest and service worker, social preview image
- `e2e/` — Playwright specs

## Translations

Ukrainian is the source language: strings are written in Ukrainian in the code and wrapped in `t('…')` (or `msg('…')` for module-level constants). `src/i18n/en.ts` maps each Ukrainian string to its English text; `{name}` placeholders must match. The unit test in `src/i18n/i18n.test.ts` fails when a string is missing, stale or has mismatched placeholders, so adding text means adding its English entry.

## Photos and data

All photos come from Wikimedia Commons under free licenses only (CC0, CC BY, CC BY-SA, public domain); the credit is shown next to each photo and listed on the sources page. A unit test checks that every referenced file exists, has a license and is not orphaned. Telescope weights, city Bortle classes and the angular scale of some images are estimates and are labeled as such in the interface.

## Deployment

Pushes to `main` run lint, unit tests and Playwright, then deploy to GitHub Pages. Pull requests run the checks only. The Vite `base` is set to `/astro-scope-guide/` when `GITHUB_ACTIONS` is defined.
