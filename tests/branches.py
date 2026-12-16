import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])

def setup(page):
    page.evaluate("Fort.restart()"); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.2); drain(page)
    page.evaluate("() => { Object.assign(Fort.state.flags, {isSentry:true, seenLamp4:true, cartArrived:true, noticeTaken:true, metSentry:true}); Fort.give('gateOrders', true); Fort.give('lantern', true); Fort.render(); }")
    settle(page)
    act(page, 'talk', 'driver')

def pick(page, t):
    drain(page)
    page.locator('#dialogue .choices button', has_text=t).first.click()

with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)

    # 1. Rayman, then the smudge.
    setup(page); pick(page,'Sign the manifest'); pick(page,'Edgar Rayman'); pick(page,'common name'); pick(page,'not an R')
    drain(page); print('1 smudge:', page.evaluate("[Fort.flag('smudged'), Fort.flag('signed'), Fort.has('manifest')]"))

    # 2. Rayman, three failed bluffs: caught.
    setup(page); pick(page,'Sign the manifest'); pick(page,'Edgar Rayman'); pick(page,'common name'); pick(page,'cousin'); pick(page,'behalf')
    drain(page); time.sleep(0.2)
    print('2 caught:', page.locator('#overlay h1').inner_text())
    page.screenshot(path='v4_caught.png')
    page.click('text=Return to before the signature'); time.sleep(0.2)
    print('  restored signed =', page.evaluate("Fort.flag('signed')"), 'overlay hidden =', page.locator('#overlay.hidden').count())

    # 3. The sentry's name, three excuses, then Morrow.
    setup(page); pick(page,'Sign the manifest'); pick(page,'Pte. Hobb'); pick(page,'two Hobbs'); pick(page,'condition'); pick(page,'tribute')
    drain(page); print('3 options after strike:', page.locator('#dialogue .choices button').all_inner_texts())
    pick(page,'Pte. Morrow'); drain(page); print('  struck, signed:', page.evaluate("[Fort.flag('struckHobb'), Fort.flag('signed')]"))

    # 4. "I am Hobb", then the truth.
    setup(page); pick(page,'Sign the manifest'); pick(page,'Pte. Hobb'); pick(page,'I am Hobb'); pick(page,'Edgar Rayman')
    drain(page); time.sleep(0.2); print('4 caught:', page.locator('#overlay h1').inner_text())

    # 5. The seventh coffin.
    setup(page); pick(page,'Why seven'); pick(page,'the seventh'); drain(page)
    print('5', page.evaluate("Fort.state.log.slice(-2).map(e => e.text)"))

    # 6. Nobody vanishes while speaking: the sergeant stays through the final conversation.
    page.evaluate("Fort.restart()"); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    page.evaluate("() => { Object.assign(Fort.state.flags, {isSentry:true, seenLamp4:true, cartArrived:true, signed:true, lamp4Lit:true, shegraGone:true, pikeHere:true, noticeTaken:true}); Fort.render(); }")
    settle(page)
    act(page, 'talk', 'sergeant'); pick(page, "Vinson's courier")
    gone_early = False
    for i in range(30):
        talking = page.evaluate("Fort.ui.talking")
        if not talking: break
        present = page.locator('#scene [data-hs="sergeant"]').count()
        last = page.evaluate("document.querySelector('#caption').textContent + document.querySelector('#speech').textContent")
        if not present and 'moves off east' not in last and 'creak east' not in last:
            gone_early = True; print('  vanished during:', last[:60])
        page.evaluate("Fort.skipLine()"); time.sleep(0.05)
    print('6 sergeant vanished early:', gone_early)

    # 7. Hobb stays until he goes through the gate.
    page.evaluate("Fort.restart()"); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    page.evaluate("() => { Fort.give('verse', true); Fort.flag('noticeTaken', true); Fort.render(); }")
    act(page, 'talk', 'sentry'); pick(page, 'lamp that is tended')
    early = False
    for i in range(30):
        if not page.evaluate("Fort.ui.talking"): break
        present = page.locator('#scene [data-hs="sentry"]').count()
        last = page.evaluate("document.querySelector('#caption').textContent + document.querySelector('#speech').textContent")
        if not present and 'knocks twice' not in last and 'Two knocks' not in last and 'stands in the mud' not in last and 'promoted' not in last and 'going in' not in last and 'orders' not in last:
            early = True; print('  hobb vanished during:', last[:60])
        page.evaluate("Fort.skipLine()"); time.sleep(0.05)
    print('7 hobb vanished early:', early)
    b.close()
print('ERRORS:', errors or 'none')
