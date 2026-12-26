# meridien-core.github.io

The Arabic-first marketing homepage for **Meridien Core**, deployed at
<https://meridien-core.github.io/> with GitHub Pages.

The site is a standalone Vite + React + TypeScript + Tailwind CSS v4 project.
It lives in its own repository so the desktop application build stays untouched.

## What is here

- Arabic RTL homepage using the same palette, Tajawal and Cairo typography,
  brand mark, and terminology as the desktop app, with light mode as the default
  and a persisted light/dark theme toggle.
- An isolated recreation of the app's **New Order** form in the light theme.
  Pressing **«ابدأ المحاكاة»**, any step card, or **«إنشاء الطلب»** starts a short
  simulated flow: customer selection, address and fixed delivery fee,
  product/variant selection, submission, and the order-created toast. The demo
  sends no data anywhere and respects `prefers-reduced-motion`.
- Feature overview, real app screenshots with a keyboard-accessible lightbox,
  direct download cards for Windows and Ubuntu using GitHub's stable
  `/releases/latest/download/...` asset URLs, FAQ, and footer links.
- GitHub Actions workflow for Pages deployment on pushes to `main`.

## Local development

Requirements: Node.js 20+ (CI uses Node 24).

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run typecheck
npm run build
npm run preview
```

`npm run build` typechecks the project and writes the production site to
`dist/`.

## Deployment

The workflow in `.github/workflows/deploy-pages.yml` builds the site and
publishes `dist/` with GitHub Pages Actions on every push to `main`, or when run
manually from the Actions tab.

In the repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions**. Because this repository is named
`meridien-core.github.io`, the site is served from the domain root `/` and needs
no Vite base path.

To build for a subpath instead, set `VITE_BASE` at build time:

```bash
VITE_BASE=/some-path/ npm run build
```

## Assets and attribution

- App fonts (`Tajawal`, `Cairo`) are copied from the desktop project under
  SIL OFL 1.1; see `src/assets/fonts/OFL.txt`.
- App screenshots, the app icon, and the brand mark come from
  [meridien-core/meridien](https://github.com/meridien-core/meridien).
- The site is source-available alongside the desktop app under the MIT License.
