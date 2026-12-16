import time
from playwright.sync_api import sync_playwright
exec(open('dawn.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL); time.sleep(1.5)
    after_fire(page)
    act(page, 'talk', 'dunmore'); choose(page, 'stand vigil until dawn'); quiet(page); time.sleep(0.5); quiet(page)
    time.sleep(1); page.screenshot(path='/home/claude/review/road_1.png')
    snap = page.evaluate("Fort.snapshot()")
    for (x, y, n) in [(500, 380, 'back'), (500, 520, 'front'), (900, 520, 'corner')]:
        page.evaluate("([x,y]) => Fort.clickFloor(x, y)", [x, y]); settle(page); time.sleep(0.3)
        page.screenshot(path='/home/claude/review/road_%s.png' % n); print(n, page.evaluate("Fort.state.edgar"))
    act(page, 'look', 'footpath'); print('footpath look:', lastlog(page, 1))
    exit_(page, 'left'); 
    time.sleep(1.0); page.screenshot(path='/home/claude/review/road_run.png')
    for i in range(80):
        drain(page)
        if page.evaluate("Fort.state.beat") == 4: break
        time.sleep(0.2)
    print('run -> beat', page.evaluate("Fort.state.beat"), page.evaluate("Fort.state.scene"))
    page.evaluate("s => Fort.restore(s)", snap); quiet(page)
    exit_(page, 'right'); quiet(page); print('follow -> ', page.evaluate("Fort.state.scene"))
    print('ERRORS', errors); b.close()
