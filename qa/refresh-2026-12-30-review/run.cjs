const fs = require('node:fs/promises');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { chromium } = require('/opt/homebrew/lib/node_modules/playwright');

const base = process.env.SITE_URL || 'http://127.0.0.1:4402/';
const axePath = process.env.AXE_PATH || '/tmp/axe.min.js';
const outDir = __dirname;
const resultsFile = process.env.RESULTS_FILE || 'results.json';
const screenshotPrefix = process.env.SCREENSHOT_PREFIX || '';
const checks = [];
const violations = [];
const browserErrors = [];

async function check(name, fn) {
  try { checks.push({ name, passed: true, detail: (await fn()) || '' }); }
  catch (error) { checks.push({ name, passed: false, detail: String(error) }); }
}

async function pageFor(browser, viewport, colorScheme = 'light', reducedMotion = 'no-preference') {
  const context = await browser.newContext({ viewport, colorScheme, reducedMotion, acceptDownloads: true });
  const page = await context.newPage();
  page.on('pageerror', error => browserErrors.push(error.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.locator('#app[data-ready]').waitFor();
  return { context, page };
}

async function axe(page, label) {
  await page.addScriptTag({ path: axePath });
  const found = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
  });
  if (found.length) violations.push({ label, found });
  checks.push({ name: `axe ${label}`, passed: found.length === 0, detail: JSON.stringify(found) });
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const desktop = await pageFor(browser, { width: 1440, height: 1000 });
    await check('desktop study and saved network render', async () => {
      if (!(await desktop.page.locator('#net svg').count())) throw new Error('Network diagram missing');
      if (!(await desktop.page.locator('#clock svg').count())) throw new Error('Round clock missing');
      const size = await desktop.page.evaluate(() => ({ w: innerWidth, d: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      if (size.d > size.w) throw new Error(JSON.stringify(size));
      await desktop.page.screenshot({ path: path.join(outDir, `${screenshotPrefix}desktop-home.png`), fullPage: true });
      return JSON.stringify(size);
    });
    await axe(desktop.page, 'desktop default');
    await check('keyboard skip link receives focus', async () => {
      await desktop.page.keyboard.press('Tab');
      if (!(await desktop.page.evaluate(() => document.activeElement?.matches('.skip')))) throw new Error('Skip link did not receive first Tab focus');
    });
    await check('paper detail link opens disclosure', async () => {
      await desktop.page.locator('[data-open-details][href="#paper-details"]').click();
      if (!(await desktop.page.locator('#paper-details').evaluate(e => e.open))) throw new Error('Paper detail remained closed');
    });
    await axe(desktop.page, 'paper detail open');
    await check('extension detail link opens disclosure', async () => {
      await desktop.page.locator('[data-open-details][href="#extension-details"]').click();
      if (!(await desktop.page.locator('#extension-details').evaluate(e => e.open))) throw new Error('Extension detail remained closed');
    });

    const phone = await pageFor(browser, { width: 390, height: 844 });
    await check('phone has no overflow and screenshot renders', async () => {
      const s = await phone.page.evaluate(() => ({ w: innerWidth, d: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      if (s.d > s.w) throw new Error(JSON.stringify(s));
      await phone.page.screenshot({ path: path.join(outDir, `${screenshotPrefix}phone-home.png`), fullPage: true });
      return JSON.stringify(s);
    });
    await axe(phone.page, 'phone default');
    await check('phone text at 250 percent stays within viewport', async () => {
      await phone.page.addStyleTag({ content: 'html { font-size: 250% !important; }' });
      const s = await phone.page.evaluate(() => ({ w: innerWidth, d: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      if (s.d > s.w) throw new Error(JSON.stringify(s));
      await phone.page.screenshot({ path: path.join(outDir, `${screenshotPrefix}phone-text-250.png`), fullPage: true });
      return JSON.stringify(s);
    });

    const tablet = await pageFor(browser, { width: 768, height: 960 });
    await check('tablet has no overflow', async () => {
      const s = await tablet.page.evaluate(() => ({ w: innerWidth, d: document.documentElement.scrollWidth }));
      if (s.d > s.w) throw new Error(JSON.stringify(s));
      return JSON.stringify(s);
    });
    await axe(tablet.page, 'tablet default');
    await check('tablet text at 200 percent stays within viewport', async () => {
      await tablet.page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      const s = await tablet.page.evaluate(() => ({ w: innerWidth, d: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      if (s.d > s.w) throw new Error(JSON.stringify(s));
      await tablet.page.screenshot({ path: path.join(outDir, `${screenshotPrefix}tablet-text-200.png`), fullPage: true });
      return JSON.stringify(s);
    });

    await check('saved-run and comparison selectors update the table', async () => {
      const runs = await desktop.page.locator('#case option').evaluateAll(xs => xs.map(x => x.value));
      if (runs.length !== 60) throw new Error(`Expected 60 runs, found ${runs.length}`);
      await desktop.page.selectOption('#case', runs[0]);
      await desktop.page.selectOption('#compare', runs[runs.length - 1]);
      const result = await desktop.page.locator('#comparison').innerText();
      if (!result.includes('Vectorized rounds') || !result.includes('Element-wise rounds') || !result.includes('Bytes, each form')) throw new Error(result);
      await desktop.page.screenshot({ path: path.join(outDir, `${screenshotPrefix}case-comparison.png`), fullPage: true });
      return `${runs.length} runs listed; selected first and last saved seed`;
    });
    await axe(desktop.page, 'comparison selected');
    await check('layer playback starts, pauses and completes', async () => {
      const play = desktop.page.locator('#play');
      await play.click();
      if ((await desktop.page.locator('#playstate').innerText()) !== 'playing') throw new Error('Playback did not start');
      await desktop.page.waitForTimeout(450);
      await play.click();
      if ((await desktop.page.locator('#playstate').innerText()) !== 'paused') throw new Error('Playback did not pause');
      await play.click();
      await desktop.page.waitForTimeout(4300);
      if ((await desktop.page.locator('#playstate').innerText()) !== 'done') throw new Error('Playback did not finish');
    });
    await check('comparison export passes the saved-data checker', async () => {
      const downloadPromise = desktop.page.waitForEvent('download');
      await desktop.page.locator('#export').click();
      const download = await downloadPromise;
      const exportPath = path.join(outDir, 'case-comparison.json');
      await download.saveAs(exportPath);
      const result = spawnSync('python3', ['website/tools/check_export.py', exportPath], { cwd: path.resolve(outDir, '../..'), encoding: 'utf8' });
      if (result.status !== 0) throw new Error(result.stderr || result.stdout);
      return result.stdout.trim();
    });

    const dark = await pageFor(browser, { width: 1440, height: 900 }, 'dark');
    await axe(dark.page, 'dark scheme');
    const reduced = await pageFor(browser, { width: 390, height: 844 }, 'light', 'reduce');
    await check('reduced motion hides playback and shows the note', async () => {
      if (await reduced.page.locator('#play').isVisible()) throw new Error('Play button is visible');
      if (!(await reduced.page.locator('#motion-note').isVisible())) throw new Error('Reduced-motion note is hidden');
    });
    await axe(reduced.page, 'reduced motion');

    const failed = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    await failed.route('**/data.json', route => route.abort());
    await failed.goto(base, { waitUntil: 'networkidle' });
    await check('data load failure gives a retry action', async () => {
      if (!(await failed.locator('#error').isVisible())) throw new Error('Error explanation is hidden');
      await failed.locator('#retry').click();
      await failed.waitForTimeout(250);
      if (!(await failed.locator('#error').isVisible())) throw new Error('Retry did not restore the error state');
    });
    await axe(failed, 'load failure');

    const notFound = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await notFound.goto(new URL('404.html', base).toString(), { waitUntil: 'networkidle' });
    await check('404 page has an explanatory heading', async () => {
      if (!(await notFound.locator('h1').innerText()).includes('not found')) throw new Error('404 heading missing');
    });
    await axe(notFound, '404');

    const report = { createdAt: new Date().toISOString(), url: base, checks, browserErrors, axeViolations: violations };
    await fs.writeFile(path.join(outDir, resultsFile), `${JSON.stringify(report, null, 2)}\n`);
    console.log(JSON.stringify(report, null, 2));
    if (checks.some(x => !x.passed) || browserErrors.length || violations.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
