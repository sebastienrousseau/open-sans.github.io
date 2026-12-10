#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0 OR MIT
"""Reduce the built site to what the host should serve."""

# - ssg writes sitemap.xml, rss.xml, news-sitemap.xml, robots.txt and
#   manifest.json into every page directory as well as the root; pages
#   link only the root copies, so the nested ones are removed, and the
#   news sitemap (which lists every page, the 404 page included, as news)
#   is removed everywhere. So is CNAME, a file only GitHub Pages read.
# - ssg's build internals (.meta/, .ssg/, .ssg-cache/ and
#   .ssg-plugin-cache.json) are removed: the host would serve them.
# - ssg's i18n step writes one sitemap per locale (sitemap-en.xml...);
#   post-build.py writes the one sitemap.xml with every language, so the
#   per-locale copies are removed.
# - The 404 page is published only as the root 404.html, marked noindex,
#   so /404/ is not a 200 page that search engines report as a soft 404,
#   and its item is dropped from the RSS, Atom and JSON feeds.
#
# Running it twice gives the same tree.
#
# Usage: prune-output.py <output-dir>

from __future__ import annotations

USAGE = "Usage: prune-output.py <output-dir>"

import json
import re
import shutil
import sys
from pathlib import Path

NESTED_COPIES = (
    "sitemap.xml",
    "rss.xml",
    "news-sitemap.xml",
    "robots.txt",
    "manifest.json",
)
DROPPED = ("news-sitemap.xml", "CNAME", ".ssg-plugin-cache.json")
LOCALE_SITEMAPS = "sitemap-*.xml"
REMOVED_DIRS = (".meta", ".ssg", ".ssg-cache")
NOT_FOUND = "404"
ROBOTS_META = re.compile(r'<meta name="robots" content="[^"]*">')
NOINDEX = '<meta name="robots" content="noindex, follow">'


def drop_nested_copies(out: Path) -> int:
    removed = 0
    for page in out.rglob("index.html"):
        if page.parent == out:
            continue
        for name in NESTED_COPIES:
            copy = page.parent / name
            if copy.is_file():
                copy.unlink()
                removed += 1
    for name in DROPPED:
        (out / name).unlink(missing_ok=True)
    for sitemap in out.glob(LOCALE_SITEMAPS):
        sitemap.unlink()
    for name in REMOVED_DIRS:
        shutil.rmtree(out / name, ignore_errors=True)
    return removed


def publish_not_found(out: Path) -> None:
    page = out / "404.html"
    text = page.read_text(encoding="utf-8")
    text, count = ROBOTS_META.subn(NOINDEX, text)
    if count != 1:
        sys.exit(f"prune-output: expected one robots meta in {page}, found {count}")
    page.write_text(text, encoding="utf-8")
    shutil.rmtree(out / NOT_FOUND, ignore_errors=True)


def _is_not_found(url: str) -> bool:
    return url.rstrip("/").endswith("/" + NOT_FOUND)


def prune_feeds(out: Path) -> None:
    for name, tag, link in (
        ("rss.xml", "item", r"<link>([^<]+)</link>"),
        ("atom.xml", "entry", r'<link href="([^"]+)"'),
    ):
        path = out / name
        if not path.is_file():
            continue

        def keep(match: re.Match[str], link: str = link) -> str:
            found = re.search(link, match.group(0))
            return "" if found and _is_not_found(found.group(1)) else match.group(0)

        text = re.sub(
            rf"\s*<{tag}>.*?</{tag}>",
            keep,
            path.read_text(encoding="utf-8"),
            flags=re.DOTALL,
        )
        path.write_text(text, encoding="utf-8")
    feed_path = out / "feed.json"
    if feed_path.is_file():
        feed = json.loads(feed_path.read_text(encoding="utf-8"))
        feed["items"] = [
            i for i in feed.get("items", []) if not _is_not_found(i.get("url", ""))
        ]
        feed_path.write_text(
            json.dumps(feed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )


def main(argv: list[str]) -> None:
    if len(argv) != 2:
        sys.exit(USAGE)
    out = Path(argv[1])
    removed = drop_nested_copies(out)
    publish_not_found(out)
    prune_feeds(out)
    print(
        f"prune-output: removed {removed} nested copies; 404 published as 404.html only"
    )


if __name__ == "__main__":
    main(sys.argv)
