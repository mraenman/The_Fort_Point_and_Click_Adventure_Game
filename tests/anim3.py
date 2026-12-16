import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
FR = "(() => { const g=document.querySelector('#edgar g[display=inline]'); return g ? g.getAttribute('data-frame') : null; })()"
def trace(page, ms, step=0.06):
    out=[]; t0=time.time()
    while time.time()-t0 < ms/1000:
        f=page.evaluate(FR)
        if not out or out[-1]!=f: out.append(f)
        time.sleep(step)
    return out
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append('FAILED ' + r.url))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    print('breathing:', trace(page, 3000))
    for name, ms in [('look',1200),('pickup',1200),('use',1200),('horror_a',1500),('horror_b',1500),('impatient',1500),('point',800)]:
        page.evaluate("([n,m]) => Fort.Actor.react(n, m)", [name, ms])
        print(name, trace(page, ms+300))
    page.evaluate("Fort.Actor.pose('kneel')"); print('kneel', trace(page, 900))
    page.evaluate("Fort.Actor.pose(null)"); print('stand', trace(page, 600))
    # idle foot tap: wait with no input
    t=time.time(); seq=trace(page, 18000, 0.1); print('idle 18s:', [s for s in seq if 'impatient' in (s or '')][:3], 'seen' if any('impatient' in (s or '') for s in seq) else 'NOT seen')
    page.mouse.click(5,5); time.sleep(0.2)
    # frames that failed to load
    bad = page.evaluate("""Array.from(document.querySelectorAll('#edgar image')).filter(i=>!i.getAttribute('href').endsWith('.webp')).length""")
    print('non-webp images:', bad)
    print('ERRORS', errors or 'none')
    b.close()
