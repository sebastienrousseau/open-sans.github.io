# Open Sans Website Runbook

Domain: open-sans.com · Worker: open-sans ·
Repository: sebastienrousseau/open-sans.github.io
Last verified: 2026-12-08

Evidence below comes from `make build` on `feat/v0.0.6` and from the
preview Worker `https://open-sans-preview.team-rousseau-account.workers.dev`
(Deploy Cloudflare run 48063335616, success). Zone items wait for
`/tmp/open-sans.github.io/zone-open-sans.sh`, which the owner runs with a
Cloudflare token. Retired paths: `/hebrew.html` to `/hebrew/`.

## 1. Hosting and deploy

- [x] Workers named by product and type
  (2026-12-29: `open-sans` is now `open-sans-site` and `open-sans-preview` is now
  `open-sans-site-preview`; earlier entries use the old names.)
- [x] wrangler config: preview and env.production, route open-sans.com/*
  (2026-12-08: `wrangler.jsonc`; `npx wrangler@4.168.0 deploy --dry-run
  --env=production` read 122 files and exited cleanly)
- [x] not_found_handling 404-page; html_handling auto-trailing-slash
  (2026-12-08, preview: `/no-such-page`, `/404`, `/404/` 404;
  `/hebrew` and `/hebrew/index.html` 307 to `/hebrew/`)
- [x] Deploy workflow: preview on pull requests, production from main
  (2026-12-08: `deploy-cloudflare.yml`, dry run on pull requests, preview
  from `feat/**` pushes, production from `main`; run 48063335616 deployed
  the preview)
- [x] Deploy token created by the owner and stored as a secret
  (2026-12-08: run 48063335616 deployed with `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID`; values never read)
- [ ] GitHub Pages kept as fallback until one release has shipped.
  Pending: `pages.yml` and `CNAME` are removed in 0.0.6; the Pages site is
  deleted by `/tmp/open-sans.github.io/finish-release.sh` only after the
  Worker is verified on open-sans.com.

## 2. Cloudflare zone

- [ ] DNSSEC on, DS at registrar, AD returned. Pending: owner zone script
  (2026-12-08: `dig +dnssec open-sans.com @1.1.1.1` has no `ad` flag).
- [ ] Apex and www proxied; verification records DNS-only. Pending: owner
  zone script (apex and www answer from Cloudflare addresses, so they are
  proxied; the two `google-site-verification` TXT records are DNS-only by
  nature; the records behind the proxy are not readable without a token).
- [x] SPF -all, DMARC reject, null MX, empty DKIM (or real mail records)
  (2026-12-08: real mail records: MX `aspmx.l.google.com` and alternates,
  SPF `v=spf1 include:_spf.google.com -all`, DMARC `p=reject; sp=reject`)
- [ ] CAA. Pending: owner zone script (2026-12-08: CAA lists
  letsencrypt.org, pki.goog, ssl.com, comodoca.com and digicert.com;
  whether digicert.com is still one Cloudflare uses needs the owner).
- [ ] Full (strict), TLS >= 1.2, TLS 1.3, Always HTTPS, HTTPS rewrites.
  Pending: owner zone script (2026-12-08: `http://open-sans.com/` 301 to
  `https://`; SSL mode is set to Full (strict) by the zone script after
  Pages is retired).
- [x] HSTS 12 months, includeSubDomains, preload; preload list submitted
  (2026-12-08: live `strict-transport-security: max-age=31536000;
  includeSubDomains; preload`; preload list submission not checked)
- [ ] Redirect 1: retired paths (/hebrew.html to /hebrew/), ordered first.
  Pending: owner zone script.
- [ ] Redirect 2: www to apex, one hop, both schemes. Pending: owner zone
  script (2026-12-08: `http://www.open-sans.com/hebrew/?q=1` takes two
  hops, through `https://www.`).
- [ ] Redirect 3: /index.html to directory. Pending: owner zone script.
- [ ] Redirect 4: trailing slash. Pending: owner zone script.
- [ ] Security headers rule, CSP covering every third-party host. Pending:
  owner zone script (2026-12-08: the live site sends X-Frame-Options,
  nosniff, Referrer-Policy and Permissions-Policy; the pages set their own
  CSP meta, which allows only cloudcdn.pro off-site, for images).
- [ ] Cache rule for fingerprinted assets. Pending: owner zone script.
- [ ] WAF managed rules and the scanner/method block rule. Pending: owner
  zone script.
- [ ] Rate limit, log read after one week. Pending: owner zone script.
- [ ] Bot Fight Mode off, no AI-crawler block, Email Obfuscation off.
  Pending: owner zone script.
- [ ] security.txt: Contact
  <https://github.com/sebastienrousseau/open-sans.github.io/security/advisories/new>,
  Policy <https://github.com/sebastienrousseau/open-sans.github.io/security/policy>,
  Expires 2027-11-30. Pending: owner zone script (the preview serves the
  file at both paths; on the live domain Cloudflare's managed security.txt
  answers instead, with another contact, until the script turns it off).

## 3. Build

- [x] ssg at the latest release, pinned in mise
  (2026-12-08: `mise.toml` `"cargo:ssg" = "0.0.77"`; releases/latest
  redirects to v0.0.77; CI archive SHA-256 4e2633b0...5a55452 matches the
  published asset)
- [x] Post-build script idempotent; drops unpublished outputs
  (2026-12-08: a second `post-build.py` and `prune-output.py` run leaves
  every file's SHA-256 unchanged; preview: `/CNAME`,
  `/.ssg-plugin-cache.json` and `/_headers` 404)
- [x] No development host in the output (2026-12-08: `check-seo.py` 0
  problems; no `127.0.0.1` or `localhost` in `public/`)

## 4. Pages and SEO

- [x] Canonical, og:url, hreflang, sitemap and links use /x/
  (2026-12-08: `check-seo.py public https://open-sans.com`: 0 problems)
- [x] Titles <= 60, descriptions 110 to 160, unique
  (2026-12-08: titles 50 and 51 characters; descriptions 148 and 154)
- [x] One h1 per page (2026-12-08: ssg audit `wcag` and `html5` OK)
- [x] noindex on 404, thank-you and retired pages; not in the sitemap
  (2026-12-08, preview: `/no-such-page` carries `noindex, follow`; the
  sitemap lists `/` and `/hebrew/` only; the site has no thank-you page)
- [x] JSON-LD valid (2026-12-08: ssg audit `jsonld` OK; WebSite,
  CreativeWork, Person, WebPage)
- [x] llms.txt (2026-12-08, preview: `/llms.txt` 200, both pages)
- [ ] Every external link 200; forms post to real endpoints. Pending: the
  site has no form; `ssg audit --skip-network` skipped 31 external links,
  and the npm package page answers 403 to curl.
- [ ] Image alt, width and height; social cards. Pending: the logo and
  card URLs on cloudcdn.pro (`open-sans/v1/logos/open-sans.png`,
  `open-sans/v1/og/open-sans.png`) are not uploaded yet; the files are in
  `/tmp/open-sans.github.io/cloudcdn-incoming/`. The logo has alt, width
  and height (ssg audit `images` OK).

## 5. Search consoles

- [ ] Google Search Console verified; sitemap submitted; old ones removed.
  Pending: owner (two `google-site-verification` TXT records exist).
- [ ] Bing Webmaster Tools verified; sitemap submitted. Pending: owner.
- [ ] Ahrefs Webmaster Tools verified; site audit run. Pending: owner.
- [ ] Fixed issues sent for validation after the release. Pending: owner.

## 6. Release

- [ ] feat/v0.0.6 pull request, preview checked, merged by the owner.
  Pending: preview checked 2026-12-08 (above); the pull request is opened
  and merged by `/tmp/open-sans.github.io/finish-release.sh`.

## 7. Verification (live domain, after deploy)

- [ ] Every check in WEBSITE-STANDARD.md section 7 passes. Pending: the
  apex is still served by GitHub Pages (`x-github-request-id` present).

## Log

- 2026-12-08: ported to ssg 0.0.77 and the `open-sans` theme (renamed
  `specimen` and made anonymous the same day); preview
  Worker deployed (run 48063335616) and checked: `/` and `/hebrew/` 200,
  `/no-such-page` 404 with the site's page, every HTML, CSS, font and text
  file compared byte-identical with `public/`, images only from
  cloudcdn.pro.
