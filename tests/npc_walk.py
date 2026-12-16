import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
FR = """(k => { const n=document.querySelector('#scene [data-key="'+k+'"]'); if(!n) return 'none';
  const c=n.querySelector('[data-cycle]'); if(!c) return 'nocycle'; if(c.getAttribute('display')==='none') return 'standing';
  return Array.from(c.children).findIndex(x=>x.getAttribute('display')==='inline') + '@' + n.getAttribute('transform').slice(0,40); })"""
GH = """(() => Array.from(document.querySelectorAll('#scene [data-cycle]')).filter(c=>c.getAttribute('display')!=='none').map(c=>{const n=c.parentNode; return Array.from(c.children).findIndex(x=>x.getAttribute('display')==='inline')+'@'+(n.getAttribute('transform')||'').slice(0,44)}))"""
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    clip = {'x': 21, 'y': 52, 'width': 958, 'height': 538}
    # Gate: Hobb walks off when Edgar becomes sentry
    page.evaluate("() => { Fort.flag('isSentry', true); Fort.render(); }")
    for i in range(4): time.sleep(0.4); print('hobb exit', page.evaluate(GH))
    page.screenshot(path='/home/claude/review/w_hobb.png', clip=clip)
    time.sleep(2)
    page.evaluate("() => { Fort.flag('lamp4Lit', true); Fort.flag('pikeHere', true); Fort.render(); }")
    for i in range(3): time.sleep(0.3); print('pike enter', page.evaluate(FR, 'sergeant'))
    time.sleep(1.5); print('pike after', page.evaluate(FR, 'sergeant'))
    # Beat 2
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); time.sleep(1.5); drain(page)
    page.evaluate("() => { Fort.flag('diggersAway', true); Fort.render(); }")
    for i in range(10):
        time.sleep(0.5); g=page.evaluate(GH); print('flee', g)
        if i==3: page.screenshot(path='/home/claude/review/w_flee.png', clip=clip)
    print('fence tully', page.evaluate(FR, 'tully-fence'))
    page.screenshot(path='/home/claude/review/w_fence.png', clip=clip)
    page.evaluate("() => { Fort.flag('diggersBack', true); Fort.render(); }")
    for i in range(14):
        time.sleep(0.5); g=page.evaluate(GH)
        if i%2==0: print('back', g, '| seated op', page.evaluate("(() => {const n=document.querySelector('#scene [data-key=\"tully-cart\"]'); return n && n.getAttribute('opacity')})()"))
        if i==5: page.screenshot(path='/home/claude/review/w_back.png', clip=clip)
    print('ERRORS', errors or 'none')
    b.close()
