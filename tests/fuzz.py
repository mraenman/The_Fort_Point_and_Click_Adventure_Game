"""Random play for a while. After every action, check that Edgar is drawn with a sane
transform and a real size, that each person the flags say is present is drawn, and that
every speech line is inside the stage."""
import random, time, os
from playwright.sync_api import sync_playwright

URL = 'file:///home/claude/fort/index.html'
problems = []
errors = []

CHECK = r"""
() => {
  const out = [];
  const e = document.querySelector('#edgar');
  const t = e.getAttribute('transform') || '';
  if (/NaN|Infinity/.test(t)) out.push('edgar transform ' + t);
  const r = e.getBoundingClientRect();
  if (!Fort.Procedure.active && (r.width < 5 || r.height < 5)) out.push('edgar size ' + r.width + 'x' + r.height);
  const st = document.querySelector('#stage').getBoundingClientRect();
  if (r.right < st.left || r.left > st.right) out.push('edgar off stage');
  const f = Fort.state.flags, sc = Fort.state.scene;
  const has = id => document.querySelectorAll('#scene [data-hs="' + id + '"]').length > 0;
  if (sc === 'gate') {
    if (!f.isSentry && !Fort.Procedure.active && !has('sentry')) out.push('sentry missing');
    if (f.cartArrived && !f.beatDone && !has('cart')) out.push('cart missing');
    if (f.pikeHere && !f.beatDone && !Fort.Procedure.active && !has('sergeant')) out.push('sergeant missing');
  }
  if (sc === 'burial' && !Fort.Procedure.active && !f.beatDone) {
    if (!has('wicker')) out.push('wicker missing');
    if (!has('dunmore')) out.push('dunmore missing');
    if (!has('tully') || !has('brann')) out.push('digger missing');
  }
  if (sc === 'lampline' && f.seenLamp4 && !f.lamp4Lit && !has('shegra')) out.push('shegra missing');
  document.querySelectorAll('.bubble').forEach(b => {
    const q = b.getBoundingClientRect();
    if (q.left < st.left - 1 || q.right > st.right + 1 || q.top < st.top - 1) out.push('bubble outside: ' + b.textContent.slice(0, 30));
  });
  return out;
}
"""

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e) + ' @ ' + str(e.stack)[:400]))
    page.goto(URL)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5)
    if os.environ.get('BEAT2'):
        page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }")
    random.seed(int(os.environ.get('SEED', '4')))
    t0 = time.time()
    steps = 0
    while time.time() - t0 < int(os.environ.get('SECS', '30')):
        steps += 1
        if page.locator('#overlay:not(.hidden)').count():
            page.locator('#overlay button:not([disabled])').first.click()
            continue
        if page.locator('#dialogue:not(.hidden) .choices button').count():
            btns = page.locator('#dialogue .choices button')
            btns.nth(random.randrange(btns.count())).click()
        else:
            r = random.random()
            if r < 0.15:
                page.mouse.click(random.randint(40, 940), random.randint(560, 600))  # the ground
            elif r < 0.25 and page.locator('.exit').count():
                page.locator('.exit').nth(random.randrange(page.locator('.exit').count())).click()
            else:
                verb = random.choice(['walk', 'look', 'take', 'use', 'talk', 'look', 'use'] + (['voice'] if random.random() < 0.08 else []))
                page.evaluate("v => Fort.setVerb(v)", verb)
                if verb == 'use':
                    page.evaluate("() => { const all = [].concat(Fort.state.inv.items, Fort.state.inv.orders); Fort.ui.held = Math.random() < 0.8 ? all[Math.floor(Math.random()*all.length)] : null; }")
                hs = page.locator('#scene [data-hs]')
                if hs.count():
                    hs.nth(random.randrange(hs.count())).click(force=True)
        time.sleep(random.choice([0.05, 0.2, 0.6, 1.2]))
        found = page.evaluate(CHECK)
        if found:
            problems.append((steps, page.evaluate("Fort.state.scene"), found))
    b.close()

print('steps:', steps)
seen = {}
for s, sc, f in problems:
    for x in f:
        key = x.split(':')[0]
        if key not in seen:
            seen[key] = (s, sc, x)
for k, v in seen.items():
    print('PROBLEM', v)
print('total problem checks:', len(problems))
print('ERRORS:', errors[:3] or 'none')
