#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0 OR MIT
#
# Print the last commit date (YYYY-MM-DD) of the repository, then of each
# tracked file under the content directory, one "path<TAB>date" per line,
# for scripts/post-build.py. The path "." stands for the repository.
# Outside a git checkout it prints an empty date and no pages, and
# post-build.py falls back to SITE_DATE or 1970-01-01, as before.
set -euo pipefail

content_dir=${1:?usage: source-dates.sh CONTENT_DIR}

printf '.\t%s\n' "$(git log -1 --format=%cs 2>/dev/null || true)"
{ git ls-files -z -- "${content_dir}" 2>/dev/null || true; } |
  while IFS= read -r -d '' path; do
    printf '%s\t%s\n' "${path}" "$(git log -1 --format=%cs -- "${path}")"
  done
