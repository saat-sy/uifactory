#!/usr/bin/env bash
# Installs the uifactory toolchain globally for Claude Code. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")"

add() { npx -y skills add "$@" -g -a claude-code -y --no-telemetry; }

echo "== Skills"
add mattpocock/skills --skill grill-me --skill grilling
add nutlope/hallmark
add shadcn-ui/ui --skill shadcn
add https://genjutsu.athevon.dev
add vercel-labs/agent-skills --skill web-design-guidelines
add pbakaus/impeccable
add erkamyaman/unslop-anything

echo "== uifactory skill"
mkdir -p ~/.claude/skills
ln -sfn "$PWD/skills/uifactory" ~/.claude/skills/uifactory

echo "== Browser: Playwright Chromium, shared with Hallmark's puppeteer checks"
npm install --no-fund --no-audit
npx playwright install chromium
chrome="$(node -e "import('playwright').then(p=>console.log(p.chromium.executablePath()))")"
if [ "$(uname)" = Linux ]; then
  chmod +x skills/uifactory/scripts/chrome-no-sandbox.sh
  chrome="$PWD/skills/uifactory/scripts/chrome-no-sandbox.sh"
fi
# Hallmark finds puppeteer-core and Chrome through these two variables.
node -e '
const fs = require("fs"), f = process.env.HOME + "/.claude/settings.json";
const s = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
s.env = { ...s.env, HALLMARK_PUPPETEER: process.argv[1], CHROME_PATH: process.argv[2] };
fs.writeFileSync(f, JSON.stringify(s, null, 2) + "\n");
' "$PWD" "$chrome"

echo "== Playwright MCP"
claude_bin="$(command -v claude || echo ~/.local/bin/claude)"
"$claude_bin" mcp get playwright >/dev/null 2>&1 \
  || "$claude_bin" mcp add --scope user playwright -- npx -y @playwright/mcp@latest

echo
echo "Done. Restart Claude Code, then run /uifactory."
echo "If Chromium fails to launch, install its system libraries once:"
echo "  sudo npx playwright install-deps chromium"
