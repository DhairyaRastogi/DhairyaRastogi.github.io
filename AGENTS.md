# Transform with Puja — website

Plain static site. No build step, no dependencies.

- Everything that is served lives in `public/` (one `index.html` per page folder, shared `style.css` and `site.js`, images and video in `public/media/`).
- Links and assets use root-absolute paths (`/about/`, `/style.css`). Keep that.
- Any commit that lands on `main` is published automatically within about a minute (`.github/workflows/deploy.yml`). Do not edit that workflow.
- Keep the `noindex` robots settings until the owner says the site is launching.
