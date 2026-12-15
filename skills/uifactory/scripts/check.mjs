#!/usr/bin/env node
// Playwright pass: screenshots at four widths, console/network errors,
// broken same-site links, axe accessibility scan, reduced-motion screenshot.
// Usage: node check.mjs <url-or-html-file> [out-dir]
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [target, outDir = '.uifactory/check'] = process.argv.slice(2);
if (!target) {
  console.error('usage: check.mjs <url-or-html-file> [out-dir]');
  process.exit(2);
}
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;
const WIDTHS = [390, 768, 1280, 1440];
mkdirSync(outDir, { recursive: true });
// Dev servers keep live-reload sockets open, so networkidle is best-effort.
const settle = async (p) => {
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
};

const browser = await chromium.launch();
const report = { url, screenshots: [], consoleErrors: [], failedRequests: [], brokenLinks: [], axe: [] };

try {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', (m) => m.type() === 'error' && report.consoleErrors.push(`[${width}] ${m.text()}`));
    page.on('pageerror', (e) => report.consoleErrors.push(`[${width}] ${e.message}`));
    page.on('requestfailed', (r) => report.failedRequests.push(`[${width}] ${r.url()} ${r.failure()?.errorText}`));
    await settle(page);
    // Scroll to the bottom so scroll-triggered and lazy content renders before the shot.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(300);
    const file = `${outDir}/w${width}.png`;
    await page.screenshot({ path: file, fullPage: true });
    report.screenshots.push(file);

    if (width === 1440) {
      report.axe = (await new AxeBuilder({ page }).analyze()).violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length,
      }));
      const links = await page.$$eval('a[href]', (as) => [...new Set(as.map((a) => a.href))]);
      const local = url.startsWith('file:');
      const origin = new URL(url).origin;
      for (const href of links.filter((h) => (local ? h.startsWith('file:') : h.startsWith(origin)) && !h.includes('#'))) {
        if (local) {
          if (!existsSync(fileURLToPath(href))) report.brokenLinks.push(`${href} -> missing file`);
          continue;
        }
        const res = await page.request.get(href).catch((e) => ({ status: () => e.message }));
        if (typeof res.status() !== 'number' || res.status() >= 400) report.brokenLinks.push(`${href} -> ${res.status()}`);
      }
    }
    await ctx.close();
  }

  const reducedCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const reduced = await reducedCtx.newPage();
  await settle(reduced);
  await reduced.screenshot({ path: `${outDir}/reduced-motion.png` });
  report.screenshots.push(`${outDir}/reduced-motion.png`);
  await reducedCtx.close();
} finally {
  await browser.close();
}

writeFileSync(`${outDir}/report.json`, JSON.stringify(report, null, 2));
const issues = report.consoleErrors.length + report.failedRequests.length + report.brokenLinks.length + report.axe.length;
console.log(JSON.stringify(report, null, 2));
console.log(issues ? `\n${issues} issue group(s) found.` : '\nClean: no errors, broken links or axe violations.');
process.exit(issues ? 1 : 0);
