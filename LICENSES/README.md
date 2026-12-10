# Third-party licences

## Fonts

The files in `fonts/` are distributed as they were received; none of them
is modified by this repository or its build. Their copyright and licence
notices are the ones embedded in the files (quoted below from the `name`
table of the `.ttf` files and the `<metadata>` of the `.svg` files):

- `fonts/OpenSans-*-webfont.*` (Open Sans, designed by Steve Matteson):
  "Digitized data copyright © 2010-2011, Google Corporation." These
  webfont-kit files carry no licence string of their own.
- `fonts/OpenSansHebrew/*` (Open Sans Hebrew, by Yanek Iontef):
  "Digitized data copyright (c) 2011, Google Corporation. Copyright (c)
  2012, 2013 Yanek Iontef", "Licensed under the Apache License, Version
  2.0" (<http://www.apache.org/licenses/LICENSE-2.0>, also in
  `LICENSE-APACHE`), and "Open Sans is a trademark of Google and may be
  registered in certain jurisdictions."

## Layouts and scripts

`_layouts/` is the `open-sans` theme for
[ssg-themes.github.io](https://github.com/sebastienrousseau/ssg-themes.github.io),
adapted from the `minifunctions` site theme, itself adapted from
`password-generator` and that repository's `jspassgen-site` theme at
commit `cee0f05`, which descends from the **Prism** theme (MIT, see
`PRISM-THEME-MIT.txt`) by way of the corrallib.github.io and
kyberlib.github.io adaptations.
`main.js`, `skeletonic.min.css` and `theme-init.js` are `jspassgen-site`'s;
`styles.css` is `minifunctions`' with blue accent tokens and a
type-specimen list; `base.html`, `header.html`, `footer.html`,
`index.html` and `404.html` are written for this site from the same
markup and classes, with every label read from the page's front matter
so one set of layouts serves the Latin and the Hebrew specimen.
`scripts/contrast.py` and `scripts/anchor_headings.py` are adapted from
the same repository (MIT); the other Python scripts come from
jspassgen.github.io by way of password-generator.github.io and
minifunctions.github.io.
