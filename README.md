# uifactory

A Claude Code skill that runs one pipeline for websites that look designed, not generated. Type `/uifactory` in any project and it interviews you, plans the design, builds, adds one signature animation, audits, scores the result for AI slop, and checks every stage in a real browser with Playwright.

## Pipeline

| # | Stage | Owner skill | Gate |
|---|---|---|---|
| 0 | Look at the folder | uifactory: opens every reference and asset image | — |
| 1 | Interview → `brief.md` | [grilling](https://github.com/mattpocock/skills) with the [design checklist](skills/uifactory/interview.md) | You confirm the brief |
| 2 | Design plan | [Hallmark](https://github.com/nutlope/hallmark): theme, shape and signature from the brief | You approve the picks; its tokens lock the design |
| 3 | Build, then lock the design in `DESIGN.md` | Hallmark; [shadcn](https://ui.shadcn.com) for React/Next stacks; Impeccable `document` | Playwright pass |
| 4 | Signature moment | [genjutsu](https://genjutsu.athevon.dev) `cast`: one moving moment, everything else calm | Playwright pass incl. reduced motion |
| 5 | Audit | [web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines), then [Impeccable](https://github.com/pbakaus/impeccable) audit + polish | Findings fixed or waived |
| 6 | Slop score | [unslop-anything](https://github.com/erkamyaman/unslop-anything) | Score ≥ 18/24 |
| 7 | Final review | Playwright | You sign off |

The **Playwright pass** ([`check.mjs`](skills/uifactory/scripts/check.mjs)) takes full-page screenshots at 390, 768, 1280 and 1440 px plus a reduced-motion shot, and reports console errors, failed requests, broken links and axe accessibility violations. Claude reads the screenshots and critiques them against your references; with the Playwright MCP it also clicks through the page.

## Usage

```
/uifactory landing page for my coffee roastery
/uifactory brief                      # interview only, writes brief.md
/uifactory redesign ./site            # or a URL
/uifactory audit http://localhost:3000
```

Drop images into the project before running it: inspiration screenshots in `refs/` (never shipped) and your own photos, logos and product shots in `assets/`. Claude opens every image it finds, and the interview starts from what it saw. Images elsewhere in the project are found too and sorted with you.

The brief matters most: bring 2–5 references and say exactly what you like in each. The [brief template](skills/uifactory/templates/brief.md) shows what the interview fills in.

## Install

Requires Node 18+ and Claude Code.

```bash
git clone https://github.com/saat-sy/uifactory ~/source/uifactory
~/source/uifactory/setup.sh
```

`setup.sh` is safe to re-run. It:
- installs the skills above globally with [`npx skills`](https://skills.sh);
- links `skills/uifactory` into `~/.claude/skills`;
- installs Playwright, axe and Chromium into this repo;
- sets `HALLMARK_PUPPETEER` and `CHROME_PATH` in `~/.claude/settings.json`, so Hallmark's browser checks use the same Chromium;
- adds the Playwright MCP server at user scope.

Restart Claude Code afterwards. If Chromium cannot start, run `sudo npx playwright install-deps chromium` once.

On Linux, Hallmark launches Chromium through [`chrome-no-sandbox.sh`](skills/uifactory/scripts/chrome-no-sandbox.sh), because Ubuntu's AppArmor blocks Chromium's sandbox for unprivileged users. Playwright does the same by default. Only point the checks at pages you trust.

## Optional tools

Not installed by `setup.sh`; add them per project when the brief calls for them:
- [21st.dev MCP](https://21st.dev/mcp): React/Tailwind component catalog (paid beyond 2 retrievals a day).
- [Astryx](https://astryx.atmeta.com): Meta's React 19 + StyleX design system.
- [hairline](https://github.com/lucasmarkes/hairline): interactive isometric line-art figures.
- [GSAP skills](https://github.com/greensock/gsap-skills), [Emil Kowalski's skills](https://github.com/emilkowalski/skills), [Three.js skills](https://github.com/cloudai-x/threejs-skills): heavier motion and 3D.

Further reading: [23 tools to build websites that aren't AI slop](https://aibuilderspace.substack.com/p/23-tools-to-build-websites-that-arent).

Third-party skills run with full agent permissions. `setup.sh` shows the skills.sh security assessment for each; review them before use.
