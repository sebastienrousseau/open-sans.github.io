<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

<p align="center">
  <img src="https://cloudcdn.pro/open-sans/v1/banners/banner-open-sans.min.svg" alt="Banner representing the Open Sans typeface" width="600" />
</p>

<h1 align="center">open-sans.com</h1>

<p align="center">
  The Open Sans and Open Sans Hebrew web fonts, their stylesheets, and the
  source of the <a href="https://open-sans.com/">open-sans.com</a> type
  specimen.
</p>

---

## What this is

Open Sans is a humanist sans-serif typeface designed by Steve Matteson;
Open Sans Hebrew is its Hebrew extension by Yanek Iontef. This repository
holds two things:

- the npm package
  [`@sebastienrousseau/open-sans`](https://www.npmjs.com/package/@sebastienrousseau/open-sans):
  `open-sans.css`, `css/OpenSansHebrew.css` and the font files in
  `fonts/` (the `files` list in `package.json`);
- the website open-sans.com, a specimen of every weight and style of both
  families, built with [ssg](https://static-site-generator.com/) and
  served from Cloudflare Workers static assets. The site serves the same
  stylesheets and font files as the package, unchanged.

```sh
npm install @sebastienrousseau/open-sans
```

## Build the site

Requirements: [mise](https://mise.jdx.dev/) (it installs the `ssg`
release pinned in `mise.toml`, currently 0.0.77), Python 3.11 or newer,
and Node.js (for the package check).

```sh
git clone https://github.com/sebastienrousseau/open-sans.github.io.git
cd open-sans.github.io
mise install
make build    # build into public/ and run every check
make serve    # build, then serve on http://127.0.0.1:8000
```

`make build` fails on any of these:

- `scripts/contrast.py`: a colour token pair below WCAG AAA (7:1 text,
  3:1 UI) in light or dark mode;
- ssg's 10-pillar quality gate, an SRI hash that does not match its file,
  or a dangling `#fragment` (`scripts/post-build.py`,
  `scripts/anchor_headings.py`);
- `ssg audit` (WCAG, JSON-LD, CSP/SRI, links, metadata, feeds, images);
- `scripts/check-seo.py`: a non-canonical internal link, sitemap entry or
  `og:url`, or a development host in the output;
- `scripts/check-fonts.mjs` (also `npm test`): a font `url()` in the
  package stylesheets that does not resolve to a file the package ships.

## Layout

| Path | What it holds |
| :--- | :--- |
| `open-sans.css`, `css/`, `fonts/` | The npm package; the site publishes them as they are |
| `_posts/` | The pages: the Latin specimen (`index.md`), the Hebrew specimen (`hebrew.md`, served at `/hebrew/`) and the 404 page |
| `_layouts/` | The `open-sans` theme from [ssg-themes.github.io](https://github.com/sebastienrousseau/ssg-themes.github.io); change it there and run `make theme-sync THEME_DIR=<ssg-themes>/themes/open-sans` |
| `ssg.toml` | Site configuration |
| `scripts/` | Post-build fixes and checks, run by `make build` |
| `.well-known/security.txt` | RFC 9116 contact, also published at `/security.txt` |
| `wrangler.jsonc`, `worker/` | Cloudflare Workers static assets; `worker/notFound.js` answers `/404` with status 404 |
| `docs/WEBSITE-RUNBOOK.md` | The site's checklist against the website standard, with evidence |

Every image on the site is served from
[cloudcdn.pro](https://cloudcdn.pro/); the pages' CSP allows that host for
images and nothing else outside the site.

## Deploy

`.github/workflows/deploy-cloudflare.yml` builds the site and deploys
`public/`:

- pull request: a `wrangler deploy --dry-run` of both Workers;
- push to a `feat/**` branch: the `open-sans-preview` Worker on
  workers.dev;
- push to `main`: the `open-sans` Worker on the `open-sans.com/*` route.

`.github/workflows/quality-gate.yml` runs `make build` on every pull
request and checks that `_layouts/` matches the theme at its pinned
commit.

## Licence

The font files are distributed as they were received, with the copyright
and licence notices embedded in them; see [`LICENSES/`](LICENSES/README.md).
The stylesheets, scripts and site code are dual-licensed under the
[Apache License 2.0](LICENSE-APACHE) or the [MIT licence](LICENSE-MIT), at
your option.

Unless you explicitly state otherwise, any contribution intentionally
submitted for inclusion in the work by you, as defined in the Apache-2.0
license, shall be dual licensed as above, without any additional terms or
conditions.
