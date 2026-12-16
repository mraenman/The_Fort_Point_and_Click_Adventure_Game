import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.click('#notebook-btn')
    for i in range(2):
        page.locator('#overlay button', has_text='Think it through').click(); time.sleep(0.1)
    btn = page.locator('#overlay button', has_text='Not enough pages')
    print('pages:', page.evaluate("Fort.state.pages"), '| blocked button:', btn.inner_text(), 'disabled:', btn.is_disabled())
    page.screenshot(path=OUT+'p1_notebook.png')
    page.locator('#overlay button', has_text='Close').click()
    act(page, 'look', 'gate'); act(page, 'look', 'gate')
    page.evaluate("Fort.ui.tab='items'"); page.evaluate("Fort.setVerb('look')")
    page.locator('#invlist li', has_text='Stolen uniform').click(); drain(page)
    print('pages after finds:', page.evaluate("Fort.state.pages"), 'found:', page.evaluate("Fort.pagesFoundCount()"), 'of', page.evaluate("Fort.pageTotal()"))
    page.click('#notebook-btn'); page.screenshot(path=OUT+'p2_notebook.png')
    b.close()
print('ERRORS:', errors or 'none')
