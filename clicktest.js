// Course-generic click test for the SPEC click-test list.
// Usage: node clicktest.js dist/<CODE>.html <screenshot dir>   (needs Playwright + Chromium)
const { chromium } = require("playwright");
const [F, OUT] = process.argv.slice(2);
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1500, height: 900 } });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + F);
  const C = await pg.evaluate(() => JSON.parse(document.getElementById('content').textContent));
  const cb = n => pg.locator(`input[data-page=${n}]`);
  const names = ['concepts', 'problems', 'sheet'];
  for (let m = 1; m < 8; m++) {
    for (let i = 0; i < 3; i++) await cb(names[i]).setChecked(!!(m & (1 << i)));
    const w = await pg.$$eval('.page:not([hidden])', a => a.map(e => Math.round(e.getBoundingClientRect().width)));
    const order = await pg.$$eval('.page:not([hidden])', a => a.map(e => e.id.slice(3)).join('|'));
    const n = [0, 1, 2].filter(i => m & (1 << i)).length;
    ok(w.length === n && Math.max(...w) - Math.min(...w) <= 2, `1 combo ${order} widths ${w}`);
  }
  for (const n of names) await cb(n).setChecked(true);
  const p0 = C.problems[0], P = '#prob-' + p0.id, P2 = '#prob-' + C.problems[1].id;
  const btn = i => pg.locator(`${P} .tiers button`).nth(i), panel = i => pg.locator(`${P} .panel`).nth(i);
  ok(!(await panel(0).isVisible()) && !(await panel(1).isVisible()) && !(await panel(2).isVisible()), '2 all tiers closed');
  if (!C.locking) {
    await btn(2).click(); ok(await panel(2).isVisible() && !(await pg.isVisible(`${P} .stuck`)), '3/4 locking=false: Solution opens directly, no stuck button');
    await btn(0).click(); await btn(1).click(); ok(await panel(0).isVisible() && await panel(1).isVisible(), '2 locking=false: hints open on click');
  } else {
    ok(!(await panel(0).isVisible()) && !(await panel(1).isVisible()) && !(await panel(2).isVisible()), '2 all tiers closed');
    ok(!(await pg.isVisible(`${P} .stuck`)), '3 stuck hidden before Hint 1');
    ok(await btn(1).isDisabled() && await btn(2).isDisabled(), '4 Hint 2 and Solution locked');
    await btn(1).click({ force: true }); ok(!(await panel(1).isVisible()), '4 forced click on locked tier ignored');
    await btn(0).click(); ok(await panel(0).isVisible() && await pg.isVisible(`${P} .stuck`), '2/3 Hint 1 opens, stuck appears');
    await pg.click(`${P} .stuck`); ok(await panel(1).isVisible() && !(await panel(2).isVisible()), '3 first stuck -> Hint 2');
    await pg.click(`${P} .stuck`); ok(await panel(2).isVisible() && !(await pg.isVisible(`${P} .stuck`)), '3 second stuck -> Solution');
  }
  await pg.click(`${P2} .tiers button >> nth=0`);
  await cb('sheet').setChecked(false); await pg.reload();
  ok(await panel(2).isVisible() && !(await pg.isVisible('#pg-sheet')), '5 refresh keeps toggles and hints');
  await pg.click(`${P} .head button`);
  ok(!(await panel(0).isVisible()) && !(await panel(2).isVisible()) && (!C.locking || await btn(1).isDisabled()) && await pg.isVisible(`${P2} .panel >> nth=0`), '6 reset clears one problem only');
  await pg.fill('#tmin', '1'); await pg.press('#tmin', 'Tab'); await pg.click('#tstart'); await pg.waitForTimeout(1300);
  const t1 = await pg.textContent('#tdisp'); await pg.click('#tpause'); await pg.waitForTimeout(1100);
  ok(/0:5[89]/.test(t1) && t1 === await pg.textContent('#tdisp'), '7 timer counts and pauses ' + t1);
  await pg.click('#tstart'); for (const n of names) await cb(n).setChecked(false); await pg.waitForTimeout(1100);
  ok(await pg.isVisible('#timer') && (await pg.textContent('#tdisp')) !== t1, '7 timer survives toggling');
  for (const n of names) await cb(n).setChecked(true);
  await pg.evaluate(() => { const o = Date.now; Date.now = () => o() + 70000; }); await pg.waitForTimeout(500);
  ok(await pg.$eval('#timer', e => e.classList.contains('alarm')), '7 alert at zero');
  await pg.click('#treset'); ok((await pg.textContent('#tdisp')) === '1:00', '7 reset');
  await pg.reload();
  // search word: the most frequent 7+ letter word in the concept bodies (outside the math)
  const freq = {};
  for (const c of C.concepts) for (const w of c.body_html.replace(/<[^>]+>|\$\$[\s\S]*?\$\$|\$[^$]*\$/g, ' ').toLowerCase().match(/[a-z]{7,}/g) || []) freq[w] = (freq[w] || 0) + 1;
  const word = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
  await pg.fill('#q', word);
  const n = await pg.locator('mark.hit').count(); ok(n >= 2 && (await pg.textContent('#hitn')) === `1 / ${n}`, `8 search "${word}" ${n} hits`);
  await pg.click('#next'); ok((await pg.textContent('#hitn')) === `2 / ${n}`, '8 next'); await pg.fill('#q', '');
  const last = C.problems[C.problems.length - 1];
  await cb('concepts').setChecked(false);
  await pg.click(`#prob-${last.id} .head a`); await pg.waitForTimeout(200);
  const top = await pg.$eval('#concept-' + last.concept_id, e => e.getBoundingClientRect().top);
  ok(await pg.isVisible('#pg-concepts') && top < 200, `9 concept link -> ${last.concept_id} (top ${Math.round(top)})`);
  const mode = C.equation_sheet.mode;
  if (mode === 'embed') ok(await pg.$eval('#pdf', e => e.src.startsWith('blob:')), '10 embed PDF iframe');
  else if (mode === 'generated') ok(await pg.isVisible('.sheet'), '10 generated sheet');
  else ok((await pg.textContent('#sheet')).includes(C.equation_sheet.note), '10 none note');
  console.log(mode === 'generated' ? '11 (run print check)' : '11 n/a: sheet is not generated');
  ok((await pg.locator('.katex-error').count()) === 0, 'no KaTeX errors');
  ok(errs.length === 0, 'no JS errors ' + errs.join('; '));
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
