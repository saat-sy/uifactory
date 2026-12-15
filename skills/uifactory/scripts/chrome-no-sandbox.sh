#!/usr/bin/env bash
# Launches Playwright's Chromium for Hallmark's puppeteer checks.
# shortcut: runs without Chromium's sandbox (as Playwright does by default) because Ubuntu's AppArmor blocks it for unprivileged users; install Chromium's AppArmor profile to drop this wrapper.
here="$(dirname "$(readlink -f "$0")")"
exec "$(cd "$here" && node -e "import('playwright').then(p=>console.log(p.chromium.executablePath()))")" --no-sandbox "$@"
