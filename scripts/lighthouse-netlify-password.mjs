import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import lighthouse from 'lighthouse';
import { launch as launchChrome } from 'chrome-launcher';
import puppeteer from 'puppeteer-core';

function parseArgs(argv) {
  const out = {};
  for (const arg of argv.slice(2)) {
    const m = arg.match(/^--([^=]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function fileExists(p) {
  try {
    await fs.stat(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const url = args.url;
  const password = args.password ?? '';
  const outputDir = args.outputDir ?? './lighthouse-reports';
  const onlyCategories = (args.onlyCategories ?? 'performance').split(',').map((s) => s.trim()).filter(Boolean);
  const preset = (args.preset ?? 'mobile').toLowerCase(); // 'mobile' | 'desktop'

  if (!url) {
    console.error('Missing --url=...');
    process.exit(1);
  }
  if (!password) {
    console.error('Missing --password=...');
    process.exit(1);
  }

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const userDataDir = path.join(__dirname, '..', '.lighthouse-chrome-profile');

  // Lighthouse config（Mobile/Desktopプリセット）
  let lhConfig;
  if (preset === 'mobile') {
    lhConfig = (await import('lighthouse/core/config/lr-mobile-config.js')).default;
  } else if (preset === 'desktop') {
    lhConfig = (await import('lighthouse/core/config/lr-desktop-config.js')).default;
  } else {
    console.error(`Invalid --preset=${preset}. Use mobile or desktop.`);
    process.exit(1);
  }

  // Chrome起動（同一プロファイルでcookie保持）
  const chrome = await launchChrome({
    chromeFlags: [
      '--headless=new',
      '--no-sandbox',
      `--user-data-dir=${userDataDir}`,
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
    logLevel: 'silent',
  });

  try {
    const browser = await puppeteer.connect({
      browserURL: `http://127.0.0.1:${chrome.port}`,
      defaultViewport: { width: 1365, height: 900 },
    });

    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    // Netlify password page detection: title contains "Password Protection"
    const title = await page.title();
    if (/Password Protection/i.test(title)) {
      // password input (best-effort)
      const passwordSelector = 'input[type="password"], input[name="password"], input[autocomplete="current-password"]';
      const submitSelector = 'button[type="submit"], input[type="submit"], button';

      await page.waitForSelector(passwordSelector, { timeout: 10_000 });
      await page.focus(passwordSelector);
      await page.keyboard.type(password, { delay: 10 });

      // click submit and wait navigation
      const hasSubmit = await page.$(submitSelector);
      if (hasSubmit) {
        await Promise.allSettled([
          page.click(submitSelector),
          page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 20_000 }),
        ]);
      } else {
        await page.keyboard.press('Enter');
        await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 20_000 });
      }
    }

    // Lighthouse実行（storage resetしない＝ログインcookie維持）
    const lhResult = await lighthouse(url, {
      port: chrome.port,
      disableStorageReset: true,
      onlyCategories,
      output: ['json', 'html'],
    }, lhConfig);

    const stamp = nowStamp();
    await ensureDir(outputDir);

    const jsonPath = path.join(outputDir, `lighthouse-${stamp}.json`);
    const htmlPath = path.join(outputDir, `lighthouse-${stamp}.html`);

    await fs.writeFile(jsonPath, lhResult.report[0], 'utf-8');
    await fs.writeFile(htmlPath, lhResult.report[1], 'utf-8');

    const perf = lhResult.lhr.categories.performance?.score;
    console.log(`Lighthouse categories: ${onlyCategories.join(', ')}`);
    console.log(`Preset: ${preset}`);
    if (typeof perf === 'number') console.log(`Performance score: ${Math.round(perf * 100)}`);
    console.log(`Report JSON: ${jsonPath}`);
    console.log(`Report HTML: ${htmlPath}`);

    // 主要指標も出す（読みやすさ優先で最低限）
    const audits = lhResult.lhr.audits;
    const pick = (id) => audits[id]?.displayValue ?? audits[id]?.numericValue ?? '(n/a)';
    console.log('Metrics:');
    console.log(`- FCP: ${pick('first-contentful-paint')}`);
    console.log(`- LCP: ${pick('largest-contentful-paint')}`);
    console.log(`- TBT: ${pick('total-blocking-time')}`);
    console.log(`- CLS: ${pick('cumulative-layout-shift')}`);

    await page.close();
    await browser.disconnect();
  } finally {
    await chrome.kill();
    // userDataDir はcookie保持のため残す（必要なら消せる）
    // ただし、壊れている場合の復旧用にフラグで削除したい時があるので、ここでは何もしない
    const keepProfile = args.keepProfile ?? 'true';
    if (keepProfile === 'false' && (await fileExists(userDataDir))) {
      await fs.rm(userDataDir, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


