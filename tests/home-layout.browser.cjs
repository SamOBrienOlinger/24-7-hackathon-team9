const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { extname, resolve, sep } = require('node:path');
const { chromium } = require('playwright');

const root = resolve(__dirname, '..');
const pages = ['index.html', 'learn.html', 'quiz.html', 'about.html', 'contact.html'];

for (const name of pages) {
  const html = readFileSync(resolve(root, name), 'utf8');
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0];
  assert.ok(footer, `${name}: footer exists`);
  assert.ok(!/Follow us:|https:\/\/(?:facebook|twitter|instagram|youtube)\.com/i.test(footer),
    `${name}: generic social links removed`);
  assert.match(footer, /Team LGBTQIA\+CI/);
  assert.match(footer, /Code Institute July 2024 Hackathon/);
}

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4',
};
const server = createServer((request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + pathname);
    if (!file.startsWith(root + sep)) { response.writeHead(403).end(); return; }
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(readFileSync(file));
  } catch {
    // All layout assertions use resources known to be present in the repository.
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[1024, 600], [1280, 720], [1440, 900], [1920, 1080]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
      await page.evaluate(() => document.fonts.ready);
      const geometry = await page.evaluate(() => {
        const selectors = ['nav', '.carousel-content', '.carousel-3d', '.motion-control',
          '.welcome-section', '.quiz-cta', '.learn-card img', 'footer'];
        const sections = selectors.map(selector => {
          const element = document.querySelector(selector);
          const box = element.getBoundingClientRect();
          return { selector, top: box.top, bottom: box.bottom, left: box.left,
            right: box.right, height: box.height, width: box.width };
        });
        return { width: innerWidth, height: innerHeight, scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth, sections };
      });
      console.log(`${width}x${height}: body ${geometry.scrollWidth}x${geometry.scrollHeight}`);
      if (geometry.scrollHeight > height + 1 || geometry.scrollWidth > width + 1) {
        console.log(JSON.stringify(geometry.sections));
      }
      assert.ok(geometry.scrollHeight <= height + 1,
        `${width}x${height}: vertical overflow ${geometry.scrollHeight - height}px`);
      assert.ok(geometry.scrollWidth <= width + 1, `${width}x${height}: horizontal overflow`);
      for (const box of geometry.sections) {
        assert.ok(box.height > 0 && box.width > 0, `${box.selector}: visible`);
        assert.ok(box.top >= -1 && box.bottom <= height + 1 &&
          box.left >= -1 && box.right <= width + 1,
          `${width}x${height}: ${box.selector} outside viewport`);
      }
      await page.close();
    }
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await mobile.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await mobile.locator('footer').scrollIntoViewIfNeeded();
    assert.ok(await mobile.locator('footer').isVisible(), 'mobile footer remains reachable');
    await mobile.close();
    console.log('Home layout and all five footers passed.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  server.close();
  process.exitCode = 1;
});
