// Phone-size WebKit with no window, for the roof scripts (Playwright; found where this machine keeps it).
import { createRequire } from 'node:module';
import { join } from 'node:path';
import fs from 'node:fs';
export async function phone() {
  let pw = null;
  for (const root of [import.meta.url, 'C:/Users/lilli/.codex/runtime/unfinished-island/node_modules/', 'C:/Users/lilli/AI-Shared/tools/site-reel/node_modules/']) {
    for (const name of ['playwright', 'playwright-core']) { try { pw = createRequire(root)(name); break; } catch { /* next */ } }
    if (pw) break;
  }
  if (!pw) { console.log('NOT RUN: Playwright was not found on this machine'); process.exit(2); }
  const browsers = join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  const kits = fs.existsSync(browsers) ? fs.readdirSync(browsers).filter((d) => /^webkit-\d+$/.test(d)).sort() : [];
  let browser = null;
  for (const kit of [null, ...kits.slice().reverse()]) {
    try { browser = await pw.webkit.launch(kit ? { headless: true, executablePath: join(browsers, kit, 'Playwright.exe') } : { headless: true }); break; } catch { /* next */ }
  }
  if (!browser) { console.log('NOT RUN: no WebKit build started'); process.exit(2); }
  const context = () => browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  return { browser, context };
}
