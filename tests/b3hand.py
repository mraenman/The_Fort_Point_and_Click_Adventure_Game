import time
from playwright.sync_api import sync_playwright
exec(open('b3lib.py').read())
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); Fort.give('mirror', true); Fort.beat2EndCard('pyre'); }")
    print(wait_card(page)); page.click('text=Beat 3: The Examination'); time.sleep(0.5)
    print('scene', page.evaluate("Fort.state.scene"), 'beat', page.evaluate("Fort.state.beat"), 'has mirror', page.evaluate("Fort.has('mirror')"), 'marked', flag(page,'marked'))
    page.evaluate("() => { Fort.restart(3); }"); time.sleep(0.5); print('restart(3) beat', page.evaluate("Fort.state.beat"))
    page.reload(); time.sleep(1.5); print('title buttons', page.evaluate("Array.from(document.querySelectorAll('#overlay button')).map(b=>b.textContent)"))
    print('ERRORS', errors or 'none'); b.close()
