import time
from playwright.sync_api import sync_playwright
_n=open('b2_new.py').read(); exec(_n[:_n.rindex('with sync_playwright() as p:')])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    # The Last Word window: kneeling costs a try and puts the diggers back on the cart.
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    act(page, 'talk', 'tully'); choose(page, 'Cold night'); choose(page, 'Never mind')
    act(page, 'talk', 'wicker'); choose(page, 'Last Word'); drain(page)
    choose(page, 'Kneel with the others'); time.sleep(0.5); drain(page); time.sleep(0.3)
    print('window kneel: tries', flag(page, 'tries'), 'window', flag(page, 'kneelWindow'), 'diggers back', flag(page, 'diggersBack'))
    # Way 2, leaving the glass: the breath ending, and the retry back to the glass.
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    page.evaluate("() => Fort.give('nail', true)")
    act(page, 'use', 'tully', 'nail'); drain(page); settle(page)
    choose(page, 'Climb into coffin seven'); settle(page); drain(page)
    choose(page, 'Leave it'); drain(page)
    choose(page, 'Lie still'); print('leave glass ending:', ending(page))
    page.click('text=Return to before the glass'); time.sleep(0.3); drain(page)
    print('back at:', choices(page))
    page.evaluate("() => Fort.hideOverlay()")
    print('ERRORS:', errors or 'none')
