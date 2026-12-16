import time
from playwright.sync_api import sync_playwright
_n=open('b2_new.py').read(); exec(_n[:_n.rindex('with sync_playwright() as p:')])

def ending_now(page, wait=1.5):
    t=time.time()
    while time.time()-t < wait:
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): return page.locator('#overlay h1').inner_text()
        time.sleep(0.15)
    return None

def twice(page, label, fn, button):
    fn(); first = ending_now(page, 0.8)
    fn(); title = ending_now(page, 4)
    ok = first is None and title is not None
    retry = None
    if title:
        page.click('text=' + button); time.sleep(0.4); drain(page)
        retry = page.evaluate("Fort.state.scene")
    print(('OK  ' if ok else 'BAD ') + label.ljust(26), '| first:', first, '| ending:', title, '| back in', retry)

def use_item_self(page, item):
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.evaluate("id => Fort.clickInventory(id)", item)
    page.evaluate("id => Fort.clickInventory(id)", item)
    drain(page)

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    print('endings total:', page.evaluate("Fort.endingsTotal()"))

    # ---- Beat 2
    start(page); twice(page, 'B2 knife horse', lambda: act(page, 'use', 'horse', 'knife'), 'Return to before the horse')
    start(page); twice(page, 'B2 knife Tully', lambda: act(page, 'use', 'tully', 'knife'), 'Return to before the knife')
    start(page); twice(page, 'B2 knife Dunmore', lambda: act(page, 'use', 'dunmore', 'knife'), 'Return to before the knife')
    start(page)
    for i in range(3): act(page, 'use', 'wicker', 'knife'); drain(page)
    print('OK  ' if ending_now(page, 0.6) is None else 'BAD ', 'B2 knife Wicker x3: no death | last line:', page.evaluate("Fort.state.log.slice(-1)[0].text.slice(0,40)"))
    start(page); twice(page, 'B2 lantern on pyre', lambda: act(page, 'use', 'pyre', 'lantern'), 'Return to before the lantern')
    start(page); twice(page, 'B2 mask off', lambda: use_item_self(page, 'mask'), 'Return to before the mask')
    to_rite(page); choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    twice(page, 'B2 reach into pyre', lambda: act(page, 'use', 'pyre'), 'Return to before the fire')
    start(page); exit_(page, 'left:not(.upper)'); drain(page); settle(page)
    twice(page, 'B2 pat the ghoul', lambda: act(page, 'use', 'plot9'), 'Return to the old graves')
    act(page, 'take', 'plot9'); print('    take empty-handed still gives:', ending_now(page, 3))

    # ---- Beat 1
    page.evaluate("() => Fort.restart(1)"); time.sleep(0.5); drain(page)
    page.evaluate("() => { var o=document.querySelector('#overlay'); if (o && !o.classList.contains('hidden')) { var b=[...o.querySelectorAll('button')].find(x=>/New game/.test(x.textContent)); if (b) b.click(); } }"); time.sleep(0.2); page.click('.slide-skip'); time.sleep(0.4); time.sleep(0.4); drain(page)
    print('    beat 1 scene:', page.evaluate("Fort.state.scene"), 'beat', page.evaluate("Fort.state.beat"))
    snap = page.evaluate("JSON.stringify(Fort.snapshot())")
    def fresh(extra=''):
        page.evaluate("s => { Fort.restore(JSON.parse(s)); }", snap); page.evaluate("() => { " + extra + " Fort.render(); }"); time.sleep(0.4); settle(page); drain(page)
    fresh(); twice(page, 'B1 knife sentry', lambda: act(page, 'use', 'sentry', 'knife'), 'Return to before the knife')
    fresh("Fort.state.flags.cartArrived = true;"); twice(page, 'B1 knife horse', lambda: act(page, 'use', 'cart', 'knife'), 'Return to before the horse')
    fresh("Fort.state.flags.cartArrived = true;"); twice(page, 'B1 knife driver (no Pike)', lambda: act(page, 'use', 'driver', 'knife'), 'Return to before the knife')
    print('    last speaker:', page.evaluate("Fort.state.log.filter(e=>e.who && e.who!=='action').slice(-1)[0].who"))
    fresh("Fort.state.flags.cartArrived = true; Fort.state.flags.pikeHere = true;"); twice(page, 'B1 knife Pike', lambda: act(page, 'use', 'sergeant', 'knife'), 'Return to before the knife')
    fresh(); twice(page, 'B1 mask off at the gate', lambda: use_item_self(page, 'mask'), 'Return to before the mask')
    fresh("Fort.give('oil', true);"); twice(page, 'B1 taste the oil', lambda: use_item_self(page, 'oil'), 'Return to before the flask')
    fresh("Fort.state.scene = 'lampline';"); page.evaluate("() => Fort.go('lampline')"); time.sleep(0.6); drain(page); settle(page)
    twice(page, 'B1 touch the shadow', lambda: act(page, 'take', 'shadow'), 'Return to before the shadow')
    print('endings found:', page.evaluate("Object.keys(Fort.meta.endings).length"), 'of', page.evaluate("Fort.endingsTotal()"))
    print('ERRORS:', errors or 'none')
