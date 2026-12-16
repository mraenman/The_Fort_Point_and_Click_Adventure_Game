import time
from playwright.sync_api import sync_playwright
URL = 'file:///home/claude/fort/index.html'
def drain(page):
    page.evaluate("() => { let n = 0; while (Fort.ui.talking && n < 300) { Fort.skipLine(); n++; } }")
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900})
    page.on('console', lambda m: m.type=='error' and errs.append(m.text)); page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.screenshot(path='m_title.png')
    print('title', page.locator('#overlay .buttons button').all_inner_texts())
    page.click('#overlay button:has-text("Endings")'); time.sleep(0.2); page.screenshot(path='m_endings0.png')
    print('endings sub', page.locator('#overlay h2').inner_text(), '| items', page.locator('#overlay li').count())
    page.click('#overlay button:has-text("Back")'); page.click('#overlay button:has-text("New game")'); time.sleep(0.3)
    texts=[]
    for i in range(8):
        texts.append(page.locator('.slide-count').inner_text())
        if i==1: page.screenshot(path='m_slide2.png')
        page.locator('#slides').click(position={'x':500,'y':200}); time.sleep(0.35)
    print('slides', texts, '| gone', page.locator('#slides').count()==0)
    time.sleep(0.5); drain(page)
    print('scene', page.evaluate('Fort.state.scene'), 'overlay hidden', page.evaluate("document.getElementById('overlay').classList.contains('hidden')"))
    page.evaluate("Fort.flag('testmark', 42)"); page.evaluate("Fort.state.edgar.x = 300")
    page.click('#save-btn'); time.sleep(0.3)
    print('save stored', page.evaluate("!!localStorage.getItem('fort-save')"))
    page.click('#menu-btn'); time.sleep(0.2); page.click('#overlay button:has-text("Endings")'); time.sleep(0.2); page.screenshot(path='m_endings_mid.png'); page.click('#overlay button:has-text("Back")'); page.click('#overlay button:has-text("Resume")')
    # lose the state, then reload the page and continue
    page.reload(); page.wait_for_selector('#overlay button:has-text("Continue"):not([disabled])', timeout=60000)
    print('continue label', page.locator('#overlay button', has_text='Continue').inner_text())
    page.locator('#overlay button', has_text='Continue').click(); time.sleep(0.4)
    print('restored flag', page.evaluate("Fort.flag('testmark')"), 'x', page.evaluate('Fort.state.edgar.x'), 'scene', page.evaluate('Fort.state.scene'))
    # save refuses mid-line
    page.evaluate("Fort.lines([[null,'one'],[null,'two']])")
    before=page.evaluate("localStorage.getItem('fort-save')"); page.click('#save-btn')
    print('refused mid-line', page.evaluate("localStorage.getItem('fort-save')")==before)
    drain(page)
    # escape key skips slides
    page.reload(); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000); page.click('#overlay button:has-text("New game")'); time.sleep(0.3)
    page.keyboard.press('Escape'); time.sleep(0.6); print('esc skip', page.locator('#slides').count()==0)
    page.set_viewport_size({'width':1000,'height':760}); time.sleep(0.2); drain(page); page.screenshot(path='m_topbar.png', clip={'x':0,'y':0,'width':1000,'height':60})
    print('ERRORS', errs or 'none')
