import time
from playwright.sync_api import sync_playwright
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R = '/home/claude/review/tl_'
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    page.screenshot(path=R + '0_gate.png')
    ex(page, 'Down the road'); print('road ->', sc(page)); ex(page, 'Treeline'); time.sleep(1); quiet(page); print('->', sc(page), lastlog(page, 3))
    time.sleep(1); page.screenshot(path=R + '1_treeline.png')
    for h in ['wolf', 'tracks', 'path', 'fort']: print('look', h, act(page, 'look', h))
    print('voice wolf', act(page, 'voice', 'wolf'), page.evaluate("!!Fort.state.flags.voiceUsed"))
    print('talk wolf', act(page, 'talk', 'wolf'))
    print('pines 1', act(page, 'use', 'pines'))
    page.evaluate("Fort.setVerb('use'); Fort.click('path')"); print('path 2 ->', wait_card(page, 200))
    page.locator('#overlay button').first.click(); time.sleep(1); quiet(page); print('retry ->', sc(page))
    ex(page, 'The road'); print('->', sc(page), page.evaluate("[Math.round(Fort.state.edgar.x), Math.round(Fort.state.edgar.y)]"))
    ex(page, 'The gate'); print('->', sc(page), 'exits', page.locator('#exits button').all_text_contents())
    page.evaluate("Fort.flag('isSentry', true); Fort.render()"); quiet(page)
    ex(page, 'Down the road'); print('sentry 1:', sc(page), lastlog(page, 2))
    page.locator('#exits button', has_text='Down the road').first.click(); print('sentry 2 (road) ->', wait_card(page, 200))
    print('ERRORS', errors); b.close()
