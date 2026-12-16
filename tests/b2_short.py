import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
_src = open('b2_play.py').read(); exec(_src[_src.index('def inv_look'):_src.rindex('with sync_playwright() as p:')])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    start(page)
    act(page, 'talk', 'wicker'); print('options:', page.locator('#dialogue .choices button').all_inner_texts())
    choose(page, 'Tell me about ghouls'); choose(page, 'Never mind')
    act(page, 'use', 'coffin6', 'knife'); time.sleep(1.5); settle(page)
    print('scratched', flag(page,'scratched'), 'away', flag(page,'diggersAway'), 'rota', has(page,'rota'), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    page.evaluate('() => Fort.endDialogue()'); drain(page); act(page, 'talk', 'tully'); print('digger options:', page.locator('#dialogue .choices button').all_inner_texts(), page.evaluate('() => [document.querySelector("#dialogue").className, Fort.state.log.slice(-3).map(e => e.who + ": " + (e.text||"").slice(0,50))]'))
    print('ERRORS', errors or 'none')
