import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
def toasts(page): return page.evaluate("Fort.state.log.filter(e => e.who === 'sys').map(e => e.text)")
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.evaluate("Fort.meta.procSeen = {}; Fort.saveMeta && Fort.saveMeta()")
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    print('fact present:', page.evaluate("Fort.has('procedure')"))
    act(page, 'voice', 'sentry')
    for i in range(100):
        if page.evaluate("!!Fort.flag('procWindow')"): break
        time.sleep(0.2)
    time.sleep(0.5)
    print('cue toast:', [t for t in toasts(page) if 'dark' in t][-1:])
    print('use button cue:', page.evaluate("document.querySelector('.verb-use').className"))
    page.locator('#stage').screenshot(path='/home/claude/review/proc_cue.png')
    time.sleep(12)
    print('window still open after 12s:', page.evaluate("!!Fort.flag('procWindow')"), '| nudge:', [t for t in toasts(page) if 'Choose Use' in t][-1:])
    page.evaluate("Fort.setVerb('use')")
    print('cue gone after choosing use:', 'cue' not in page.evaluate("document.querySelector('.verb-use').className"))
    page.locator('#scene [data-hs="darkgap"]').click(force=True); time.sleep(0.4)
    print('escaped:', page.evaluate("Fort.flag('marked')"))
    # repeat: timed, death
    page.evaluate("Fort.restart()"); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    act(page, 'voice', 'sentry')
    for i in range(300):
        if page.locator('#overlay:not(.hidden) h1').count(): break
        drain(page); time.sleep(0.2)
    print('repeat, no action:', page.locator('#overlay h1').inner_text())
    print('ERRORS', errors or 'none')
    b.close()
