# Erase save data: the title menu card, erase the saved game, erase everything.
import time, json
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/index.html'
errors = []
def btns(p): return p.eval_on_selector_all('#overlay button', 'bs => bs.map(b => b.textContent + (b.disabled ? " [off]" : ""))')
def click(p, t): p.locator('#overlay button', has_text=t).first.click(); time.sleep(0.3)
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': 1000, 'height': 900}, device_scale_factor=1.5)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL); p.wait_for_selector('text=New game', timeout=60000); time.sleep(3)
    print('fresh title', btns(p))
    # Make progress and a save by hand, then reload.
    p.evaluate("""() => { Fort.meta.endings['bayoneted'] = 1; Fort.meta.beat1Done = true; Fort.meta.sound = {music:false, sfx:true}; Fort.meta.relaxed = true; Fort.saveMeta();
      localStorage.setItem('fort-save', JSON.stringify({v:1, at:Date.now(), beat:1, place:'The Gate', state: Fort.snapshot()})); }""")
    p.reload(); p.wait_for_selector('text=New game', timeout=60000); time.sleep(3)
    print('title with data', btns(p))
    click(p, 'Erase save data'); print('erase card', btns(p))
    p.screenshot(path='/home/claude/manual/15_erase.png')
    click(p, 'Erase the saved game'); print('confirm', p.inner_text('#overlay h2') if p.query_selector('#overlay h2') else '', btns(p))
    click(p, 'Cancel'); print('after cancel', btns(p))
    click(p, 'Erase the saved game'); click(p, 'Erase')
    print('after erase save', btns(p), 'save', p.evaluate("localStorage.getItem('fort-save')"), 'endings', p.evaluate("Object.keys(Fort.meta.endings)"))
    click(p, 'Erase save data'); click(p, 'Erase everything'); click(p, 'Erase')
    print('after erase all', btns(p), p.evaluate("localStorage.getItem('fort-meta')"))
    p.reload(); p.wait_for_selector('text=New game', timeout=60000); time.sleep(3)
    print('after reload', btns(p))
    b.close()
print('ERRORS', errors)
