import time, json
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
def flag(page, k): return page.evaluate("k => Fort.flag(k)", k)
def wait_card(page, n=80):
    for i in range(n):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): return page.locator('#overlay h1').inner_text()
        time.sleep(0.2)
    return None
def start(page, extra=''):
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat3(null); %s }" % extra)
    for i in range(60):
        drain(page)
        if page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    drain(page)
def use(page, item, hs):
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.evaluate("id => Fort.clickInventory(id)", item)
    act(page, 'use', hs) if False else page.evaluate("h => Fort.click(h)", hs)
    for i in range(40):
        if not page.evaluate("Fort.Actor.isWalking()"): break
        time.sleep(0.15)
    drain(page)
def letter(page):
    act(page, 'talk', 'hobb'); choose(page, "How's the hand"); choose(page, 'I could write'); choose(page, 'warm and well'); choose(page, 'incident on patrol'); choose(page, 'only three days'); drain(page)
    page.evaluate("Fort.endDialogue()")
def ring(page):
    act(page, 'take', 'bell')
    return wait_card(page)
