import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
_src = open('b2_play.py').read(); exec(_src[_src.index('def inv_look'):_src.rindex('with sync_playwright() as p:')])

def ending(page):
    for i in range(40):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): return page.locator('#overlay h1').inner_text()
        time.sleep(0.2)
    return None

def to_rite(page, nail=False):
    """From the start of Beat 2 to the Breath Rite menu."""
    start(page)
    page.evaluate("() => { Fort.give('coffinsInside', true); Fort.give('rota', true); Fort.give('catechism', true); Fort.give('mirror', true); Fort.state.flags.diggersAway = true; Fort.state.flags.scratched = true; Fort.render(); }")
    settle(page)
    act(page, 'use', 'wicker', 'mirror'); drain(page)

def choices(page):
    return page.locator('#dialogue .choices button').all_inner_texts()

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)

    # B. The search: "Say something" ends the game, and the retry goes back to the search.
    to_rite(page)
    choose(page, 'Climb into coffin seven'); settle(page); drain(page)
    choose(page, 'Take the glass'); drain(page)
    print('B search choices:', choices(page))
    choose(page, 'Say something')
    print('B ending:', ending(page))
    page.click('text=Return to before the search'); time.sleep(0.3); drain(page)
    print('B back at:', choices(page))
    choose(page, 'Hold the lid shut'); drain(page)
    print('B on pyre:', flag(page, 'onPyre'), choices(page)[:1])

    # C. Second kneel, then three tries: the dawn branch.
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    print('C riteOver', flag(page, 'riteOver'), 'pyreLit', flag(page, 'pyreLit'), 'diggers on cart', page.evaluate("!Fort.state.flags.diggersAway || Fort.state.flags.diggersBack"), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    act(page, 'use', 'coffin6', 'knife'); drain(page)
    act(page, 'use', 'coffin6', 'knife'); drain(page)
    print('C tries', flag(page, 'tries'))
    act(page, 'talk', 'tully'); choose(page, 'Mind sitting somewhere else'); drain(page)
    t = None
    for i in range(40):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): break
        time.sleep(0.2)
    print('C end card:', page.locator('#overlay h1').inner_text(), '|', page.locator('#overlay button').first.inner_text(), '| dawn', flag(page, 'dawnBranch'))
    page.evaluate("() => Fort.hideOverlay()")

    # D. Second kneel, then Way 1 (the Last Word), climb in, the late search, the embers, climb out.
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    act(page, 'talk', 'tully'); choose(page, 'Cold night'); choose(page, 'Never mind')
    act(page, 'talk', 'wicker'); choose(page, 'Last Word'); drain(page); settle(page)
    print('D window:', choices(page), 'diggers at fence', page.evaluate("Fort.state.flags.diggersAway && !Fort.state.flags.diggersBack"))
    choose(page, 'Climb into coffin seven'); settle(page); drain(page)
    print('D scene', page.evaluate("Fort.state.scene"), 'search:', choices(page))
    choose(page, 'Lie still'); drain(page)
    print('D on pyre', flag(page, 'onPyre'), 'embers', flag(page, 'embers'))
    choose(page, 'Climb out'); time.sleep(0.4)
    for i in range(40):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): break
        time.sleep(0.2)
    print('D end card:', page.locator('#overlay h1').inner_text())
    page.evaluate("() => Fort.hideOverlay()")

    # E. The old graves: the sleeve trick gives the nail; the nail on coffin six empties the cart.
    start(page)
    exit_(page, 'left:not(.upper)'); drain(page); settle(page)
    print('E scene', page.evaluate("Fort.state.scene"))
    act(page, 'look', 'plot9'); drain(page)
    act(page, 'use', 'plot9', 'uniform'); drain(page)
    print('E nail', has(page, 'nail'), 'sleeveTorn', flag(page, 'sleeveTorn'))
    exit_(page, 'right'); drain(page); settle(page)
    print('E back', page.evaluate("Fort.state.scene"), 'sleeve seen', flag(page, 'sleeveSeen'))
    act(page, 'use', 'coffin6', 'nail'); drain(page); settle(page)
    print('E nailedSix', flag(page, 'nailedSix'), 'diggersAway', flag(page, 'diggersAway'), 'rota', has(page, 'rota'))
    act(page, 'talk', 'wicker'); print('E wicker options:', choices(page)); choose(page, 'Never mind')

    # F. Way 2: the nail into coffin seven after the second kneel, the glass, the late search.
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    page.evaluate("() => Fort.give('nail', true)")
    act(page, 'use', 'coffin7', 'nail'); drain(page); settle(page)
    print('F window:', choices(page))
    choose(page, 'Climb into coffin seven'); settle(page); drain(page)
    print('F glass:', choices(page))
    choose(page, 'Take the glass'); drain(page)
    print('F search:', choices(page))
    choose(page, 'Hold the lid shut'); drain(page)
    print('F on pyre', flag(page, 'onPyre'), 'mirror', has(page, 'mirror'))

    # G. The old graves: death and retry, the knife, the voice.
    start(page)
    exit_(page, 'left:not(.upper)'); drain(page); settle(page)
    act(page, 'take', 'plot9'); print('G ending:', ending(page))
    page.click('text=Return to the old graves'); time.sleep(0.3); drain(page)
    act(page, 'use', 'plot9', 'knife'); drain(page)
    print('G knife: nail', has(page, 'nail'), 'exposed', flag(page, 'exposed'))
    start(page)
    exit_(page, 'left:not(.upper)'); drain(page); settle(page)
    ch0 = page.evaluate("Fort.state.change")
    act(page, 'voice', 'plot9'); drain(page)
    print('G voice: still', flag(page, 'ghoulStill'), 'nail', has(page, 'nail'), 'change +', page.evaluate("Fort.state.change") - ch0)
    page.locator('#stage').screenshot(path='graves_voice.png')
    print('done list:', page.evaluate("Fort.notebook.done(Fort.state)"))
    print('ERRORS:', errors or 'none')
