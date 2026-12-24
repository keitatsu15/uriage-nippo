// 最初の色が緑になっているか。自分で色を選んだ人の色は変わらないか。
const { chromium, devices } = require('playwright'); let bad = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await chromium.launch();
  for (const [name, theme, want, pick] of [['未選択は緑', undefined, 'rgb(19, 128, 74)', 'green'], ['ティールを選んだ人はそのまま', 'teal', 'rgb(14, 124, 134)', 'teal'], ['赤を選んだ人はそのまま', 'red', 'rgb(212, 20, 12)', 'red']]) {
    const c = await b.newContext({ ...devices['Pixel 7'] }); const st = { cfg: { stores: [{ id: 'sa', name: '本店' }], last: 'sa', cats: ['食材'], cv: 2, events: ['ライブ'], guided: 1, mode: 'light', ...(theme ? { theme } : {}) }, days: {} };
    await c.addInitScript(`localStorage.getItem('uriage-v1')||localStorage.setItem('uriage-v1',${JSON.stringify(JSON.stringify(st))})`);
    const p = await c.newPage(); await p.goto('http://localhost:8765/index.html'); await wait(300); await p.click('[data-pick]'); await wait(600);
    const got = await p.$eval('#open-slip', e => getComputedStyle(e).backgroundColor); await p.screenshot({ path: `./${pick}.png` }); await p.click('#gear'); await wait(300);
    const sel = await p.$eval('#themes [aria-pressed="true"]', e => e.dataset.themePick); const ok = got === want && sel === pick; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name, got, sel); await c.close(); }
  await b.close(); process.exit(bad ? 1 : 0); })();