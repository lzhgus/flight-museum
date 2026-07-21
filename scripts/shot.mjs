// 截图校对工具：node scripts/shot.mjs <url> <out.png> [--scroll <px>] [--full] [--wait <ms>]
// 使用系统缓存的 Playwright Chromium，无需额外下载浏览器。
import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const [url, out] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: node scripts/shot.mjs <url> <out.png> [--scroll <px>] [--full] [--wait <ms>]');
  process.exit(1);
}
const args = process.argv.slice(4);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const scroll = Number(opt('--scroll') ?? 0);
const full = args.includes('--full');
const wait = Number(opt('--wait') ?? 2500);

const exe = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium_headless_shell-1223/chrome-headless-shell-mac-arm64/chrome-headless-shell',
);

const browser = await chromium.launch({
  executablePath: exe,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto(url, { waitUntil: 'networkidle' });
if (scroll > 0) await page.mouse.wheel(0, scroll);
await page.waitForTimeout(wait);
await page.screenshot({ path: out, fullPage: full });
await browser.close();
console.log('saved', out);
