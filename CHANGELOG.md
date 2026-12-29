# Changelog

## [0.0.6] - Unreleased

### Changed

- The Cloudflare Workers say what they are: `open-sans` is now
  `open-sans-site` and `open-sans-preview` is now
  `open-sans-site-preview`. The route and the site are unchanged.
- open-sans.com is built with ssg 0.0.77 from `_posts/` instead of
  hand-maintained HTML at the repository root. ssg is pinned in
  `mise.toml` and installed in CI from its release archive, checked
  against the published SHA-256.
- The layouts are a declared ssg theme, `specimen`, kept in
  ssg-themes.github.io; `make theme-sync` copies it and CI fails when
  `_layouts/` differs from the pinned commit. The theme is anonymous and
  passes every gallery gate: the site name, logo, links, typeface facts,
  font stylesheets and copyright holder are front matter in `_posts/`,
  and `typeface.css` names the family the specimen shows.

### Fixed

- The Hebrew page no longer scrolls ten thousand pixels sideways: the
  skip link was parked at `left: -9999px`, which a right-to-left page can
  scroll to. It now waits above the page until focused.
- The search button sits in the top bar beside the mode control instead
  of floating over the page, and its accessible name matches its label.
- The specimens use the package's own fonts and stylesheets
  (`open-sans.css`, `css/OpenSansHebrew.css`, `fonts/`), published by the
  site byte for byte, instead of a stylesheet from unpkg.com. The pages
  load nothing from another host except images from cloudcdn.pro, and
  their CSP says so.
- The Hebrew specimen moves from `/hebrew.html` to `/hebrew/`, with
  `lang="he"` and `dir="rtl"`; it lists the eight styles Open Sans Hebrew
  ships (it has no Semibold). The zone redirects the old URL.
- The logo, favicon and Open Graph card are served from cloudcdn.pro;
  `images/` and `favicon.ico` leave the repository.
- open-sans.com is served from Cloudflare Workers static assets
  (WEBSITE-STANDARD section 1): `wrangler.jsonc` deploys `public/` as
  `open-sans-preview` on workers.dev from `feat/**` pushes and as
  `open-sans` on the `open-sans.com/*` route from `main`
  (`deploy-cloudflare.yml`, a dry run on pull requests). A missing path
  answers with the site's 404 page and status 404, `/404` included
  (`worker/notFound.js`).
- GitHub Pages no longer deploys: `pages.yml` and `CNAME` are removed.
- `/.well-known/security.txt` and `/security.txt` publish the RFC 9116
  contact (the repository's private advisory form).
- Dependabot keeps the pinned workflow actions up to date.

### Added

- `docs/WEBSITE-RUNBOOK.md`, the site's checklist against the website
  standard, with evidence.
- `LICENSES/README.md` quotes the copyright and licence notices embedded
  in the font files, which stay unmodified.

## [0.0.3]

### Fixed

- `open-sans.css` loads its fonts from the package (`fonts/...`) instead
  of `https://open-sans.com/fonts/...`, so the fonts shipped on npm are
  the ones used.
- `css/OpenSansHebrew.css` uses package-relative paths and the real
  `OpenSansHebrew-regular.*` filenames; the Regular weight failed to load
  on case-sensitive hosts.
- `repository`, `bugs` and download links point to
  `sebastienrousseau/open-sans.github.io`.
- The stylesheet header states the actual licence, `Apache-2.0 OR MIT`.

### Changed

- The npm package ships only the stylesheets, fonts and licences
  (`files` in `package.json`); the website (HTML, images, favicon,
  `CNAME`, `sitemap.xml`) is no longer published.
- `npm test` runs `scripts/check-fonts.mjs`, which fails if any font
  `url()` does not resolve to a file in the package.

[0.0.6]: https://github.com/sebastienrousseau/open-sans.github.io/compare/v0.0.3...v0.0.6
[0.0.3]: https://github.com/sebastienrousseau/open-sans.github.io/compare/0.0.2...v0.0.3
