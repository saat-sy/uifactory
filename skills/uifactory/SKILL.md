---
name: uifactory
description: Runs the full UI factory pipeline for a website or page that must look designed, not generated: interview, design plan, build, one signature animation, audits, slop score, and Playwright checks with screenshots between stages. Use only when the user types /uifactory or names "uifactory".
argument-hint: "<idea> | brief | redesign <path-or-url> | audit <path-or-url>"
disable-model-invocation: true
---

# uifactory

You are the art director running a pipeline of specialist skills. The bar is a site someone would screenshot and share, not a clean generic one. Each stage has one owner skill, invoked **by explicit name** with the Skill tool. Never let a different skill auto-trigger for a stage, and never skip a gate.

`<dir>` below is the folder containing this file.

## Modes

| Invocation | Stages |
|---|---|
| `/uifactory <idea>` | 0 → 7 |
| `/uifactory brief` | 0 and 1, then stop |
| `/uifactory redesign <path-or-url>` | Playwright pass on the current site, 0, 1 (seeded with what exists), 2 as `/hallmark redesign`, then 3 → 7 |
| `/uifactory audit <path-or-url>` | 5 → 7, no design changes beyond the fixes the audits ask for |

If `brief.md` already exists in the project, show it and ask whether to reuse it instead of re-running stage 1.

## Run log

Keep `.uifactory/log.md` in the project: one line per stage with its status (done, skipped with reason, waived with reason) and paths to its outputs. Update it as each stage finishes. End the run by printing it.

## Stages

### 0. Look at the folder
Before asking anything, find the images already in the project:

```bash
find . \( -path ./node_modules -o -path ./.git -o -path ./.uifactory -o -path ./dist -o -path ./build \) -prune -o -type f \
  \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' -o -iname '*.gif' -o -iname '*.avif' -o -iname '*.svg' \) -print
```

Sort them into two groups:
- **References** (`refs/`, or anything that is plainly a screenshot of someone else's site): inspiration, never shipped. Open every one with the Read tool and write down what it shows: type, colour, layout, density, photography, motion cues.
- **Assets** (`assets/`, `public/`, `images/`, logos, photos, product screenshots): material the site uses. Open each one, note what it shows and its size (`file <path>`), and flag anything too small, low quality or off-tone.

Images that fit neither group are asked about in the interview. Reference URLs the user gives later get screenshotted the same way: `node <dir>/scripts/check.mjs <url> .uifactory/refs/<name>` (ignore its issue report), then open the screenshots.

The findings seed the interview: recommended answers cite the images ("your `refs/studio.png` uses a huge serif with tiny captions: take that type scale?").

### 1. Interview → `brief.md`
Invoke the **grilling** skill. Its subject: the checklist in `<dir>/interview.md`, seeded with stage 0's findings. Ask the whole frontier per round, numbered, each with a recommended answer, as grilling specifies. Push back on vague answers ("modern", "clean", "sleek") until they are concrete. Facts you can look up (stack, existing files, fonts in use) you look up yourself.
Write `brief.md` from `<dir>/templates/brief.md`.
**Gate:** the user confirms `brief.md`.

### 2. Design plan → Hallmark
Invoke **hallmark** with: "Build from `brief.md`. It answers material, audience, use and tone, so skip the Ask-once step." Pass the brief's references (with their image paths, so Hallmark can open them), the asset paths as its material, and the signature moment. In a redesign, use `/hallmark redesign <target>`.
Hallmark presents its Picks block (theme, shape, signature) before building.
**Gate:** the user approves the picks. Hallmark's stamp and `tokens.css` lock the design for this run (stage 3 writes them into `DESIGN.md` for later runs): later stages use those tokens and never introduce new colours or fonts unless the user asks.

### 3. Build
Hallmark builds the hero first, then the page, and runs its own `sloplint --render` sweep.
- Stack from the brief: plain HTML stays Hallmark's output. For React/Next with shadcn, invoke **shadcn** to scaffold and map Hallmark's tokens onto the shadcn theme; components are restyled to the tokens, never left at shadcn defaults.
- Missing real content stays a clearly marked placeholder; never invent numbers, quotes or logos.

Then invoke **impeccable** with the `document` sub-command to write `DESIGN.md` at the project root from the built code. `DESIGN.md` is the cross-session lock: Hallmark's pre-flight, Impeccable and shadcn all read it, so later runs and later pages share the design.

**Gate:** Playwright pass (below), then show the user the 390 and 1440 screenshots.

### 4. Signature moment → genjutsu cast
Invoke **genjutsu** and route to `cast` (not `paint`, not `bunshin`) for exactly the one signature moment named in the brief. genjutsu states what will move and why before code; wait for the user's OK. Everything else on the page stays calm.
**Gate:** Playwright pass, including the reduced-motion screenshot: the moment must have a calm fallback.

### 5. Audit
1. Invoke **web-design-guidelines** on the changed files. Fix every finding or record a waiver with its reason in the run log.
2. Invoke **impeccable** with the `audit` sub-command, then `polish`. Refinement preserves: it must keep Hallmark's tokens and the approved picks; if it wants to change them, ask the user.

### 6. Slop score → unslop-anything
Invoke **unslop-anything** with `review`. The pass mark is **18/24**. Below 18, run `treat` on the failing areas (it keeps the locked tokens), then `follow-up` to re-score. Record before and after scores in the run log.
**Gate:** score ≥ 18, or the user explicitly accepts a lower one.

### 7. Final review
Playwright pass, then present: screenshots at every width plus reduced motion, the check report, the slop score, and the run log. **Gate:** the user signs off.

## Playwright pass

Serve or open the page, then run:

```bash
node <dir>/scripts/check.mjs <url-or-html-file> .uifactory/check-<stage>
```

It saves full-page screenshots at 390, 768, 1280 and 1440 px plus a reduced-motion shot, and reports console errors, failed requests, broken same-site links and axe violations (exit 1 if any). Then:
1. **Look at every screenshot** with the Read tool. Critique it against the brief's references and the signature moment: hierarchy, rhythm, type scale, cropping, overflow, anything that looks templated.
2. If the Playwright MCP (`mcp__playwright__*`) is available, use it to click through the nav, buttons, menus and forms, and to scroll through the signature moment.
3. Fix what the report and the critique found, re-run, and only then pass the gate.

If Chromium will not launch, tell the user to run `sudo npx playwright install-deps chromium` once.
