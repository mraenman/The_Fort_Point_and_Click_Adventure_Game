import time
from playwright.sync_api import sync_playwright
_n=open('b2_new.py').read(); exec(_n[:_n.rindex('with sync_playwright() as p:')])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    page.evaluate("() => Fort.give('nail', true)")
    act(page, 'use', 'coffin7', 'nail'); drain(page); settle(page)
    print(page.evaluate("[!!Fort.ui.dialogue, Fort.ui.talking, Fort.ui.busy, document.querySelector('#dialogue').className, Fort.state.log.slice(-3).map(e=>e.who+': '+(e.text||'').slice(0,50))]"))
