import time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/fort/index.html'
def drain(page): page.evaluate("() => { let n = 0; while (Fort.ui.talking && n < 300) { Fort.skipLine(); n++; } }")
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    for beat, fn in ((2,'Fort.startBeat2(null)'),(3,'Fort.startBeat3(null)')):
        page.evaluate("Fort.hideOverlay(); "+fn); time.sleep(1.5)
        for _ in range(40):
            drain(page); time.sleep(0.2)
            if page.evaluate("!Fort.ui.busy && !Fort.ui.talking"): break
        print('before', page.locator('#scene [data-who]').count()); ok=page.evaluate("Fort.Menu.save()"); sc=page.evaluate("Fort.state.scene")
        page.reload(); page.wait_for_selector('#overlay button:has-text("Continue"):not([disabled])', timeout=60000)
        lab=page.locator('#overlay button', has_text='Continue').inner_text()
        page.locator('#overlay button', has_text='Continue').click(); time.sleep(0.5)
        print(beat, 'saved', ok, sc, '|', lab, '| now', page.evaluate("Fort.state.beat"), page.evaluate("Fort.state.scene"), '| actors', page.locator('#scene [data-who]').count())
        page.screenshot(path='m_load%d.png'%beat)
    print('ERRORS', errs or 'none')
