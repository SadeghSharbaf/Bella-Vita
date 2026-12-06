# Bella Vita · Milano

**Interactive Web Prototype — Preview Release · v0.1.0-preview**

Bella Vita is a premium beauty and wellness management platform concept for the Italian market. It combines a customer booking experience with scheduling and management tools for two fictional Milan ateliers.

![Bella Vita desktop home in the running Phase 01.3 prototype](design/previews/phase-01-3/layouts/customer-desktop.webp)

[Live demo address](https://sadeghsharbaf.github.io/Bella-Vita/) · [Release notes](docs/releases/v0.1.0-preview.md) · [Changelog](CHANGELOG.md)

## Product

- **Customer experience:** Onboarding, treatment discovery and favourites, branch and specialist selection, booking, rescheduling, cancellation and calendar export.
- **Bella Vita Club:** Digital membership card, spendable points, lifetime progress and reward redemption.
- **Reception:** Revenue and occupancy dashboards, staff schedules and searchable customer records.
- **Design:** Immersive Editorial combines locally served photography, Cormorant Garamond, Manrope, and a warm ivory and forest palette. Both Italian and English and light and dark themes are available.

[Mobile home](design/previews/phase-01-3/home-mobile.webp) · [Onboarding](design/previews/phase-01-3/layouts/onboarding-mobile.webp) · [Treatment](design/previews/phase-01-3/treatment-details-mobile.webp) · [Booking](design/previews/phase-01-3/booking-calendar-mobile.webp) · [Membership card](design/previews/phase-01-3/membership-card-mobile.webp) · [Dashboard](design/previews/phase-01-3/dashboard-desktop.webp) · [Staff calendar](design/previews/phase-01-3/staff-calendar-desktop.webp) · [Customer management](design/previews/phase-01-3/customer-management-desktop.webp)

## Run locally

Requires Node.js 22 or later. Run from the repository root.

~~~sh
npm ci
npm test
npm run build
npm start
~~~

Open [the local preview](http://127.0.0.1:4173/). To rerun browser QA with the server running, use `node scripts/visual-qa.mjs` with Chrome and Python/Pillow available. Set `PREVIEW_BASE_PATH=/Bella-Vita` in both server and QA processes to exercise the GitHub Pages path. Use **Profile → Reset demo data** to restore the seed.

## Architecture and status

Native JavaScript modules, HTML and CSS are built into `dist/`. Hash routes and relative assets work on static hosting and under a project subdirectory. Customer and reception views share a deterministic demo model persisted in localStorage. The demo clock is fixed to 3 December 2026 in Europe/Rome.

The people, business data, appointments and payments are simulated. The editorial photography is generated, and seven specialists use initials pending additional portraits. Verification covers Chromium on Windows and emulated viewport sizes. Physical-device, Safari/WebKit and screen-reader testing remain open.

Development is intentionally paused after Phase 01.3. Flutter, the production administration platform, Go/PostgreSQL and integrated payments are planned future phases. [Roadmap](ROADMAP.md) · [Phase 01.3 report](docs/phases/01-3.md) · [Photo provenance](design/assets/asset-manifest.json)
