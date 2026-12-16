import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
errs=[]
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=1)
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.state.flags.cartArrived = true; Fort.render(); Fort.state.edgar={x:130,y:410,face:'right'}; Fort.Actor.place(); }"); time.sleep(1.5)
    page.evaluate("() => { window.__trail=[]; Fort.Actor.walkTo(150, 495, null); (function rec(){ window.__trail.push([Fort.state.edgar.x|0, Fort.state.edgar.y|0]); if (Fort.Actor.isWalking()) requestAnimationFrame(rec); })(); }")
    time.sleep(6)
    tr = page.evaluate("window.__trail")
    bad = [q for q in tr if 20 < q[0] < 412 and 440 < q[1] < 460]
    print('gate: points', len(tr), 'inside cart', len(bad), 'max x', max(q[0] for q in tr), 'end', tr[-1])
    # Beat 2: from the start spot round Wicker to the far side of Dunmore, and to the cart.
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); settle(page)
    for tgt in [(640, 446), (300, 446), (760, 470)]:
        page.evaluate("t => { window.__trail=[]; Fort.Actor.walkTo(t[0], t[1], null); (function rec(){ window.__trail.push([Fort.state.edgar.x|0, Fort.state.edgar.y|0]); if (Fort.Actor.isWalking()) requestAnimationFrame(rec); })(); }", list(tgt))
        time.sleep(5)
        tr = page.evaluate("window.__trail")
        bl = page.evaluate("Fort.scenes.burial.walk.blocks(Fort.state)")
        bad = [q for q in tr for r in bl if r['x1']+1 < q[0] < r['x2']-1 and r['y1']+1 < q[1] < r['y2']-1]
        print('burial to', tgt, 'end', tr[-1], 'inside blocks', len(bad))
    print('ERR', errs)
