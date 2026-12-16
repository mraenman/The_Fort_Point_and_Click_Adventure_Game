import time
from playwright.sync_api import sync_playwright
exec(open('dawn.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); time.sleep(1.5)
    after_fire(page)
    act(page, 'talk', 'dunmore'); choose(page, 'stand vigil until dawn'); quiet(page); time.sleep(0.5); quiet(page)
    exit_(page, 'right'); quiet(page); time.sleep(3)
    act(page, 'talk', 'wren'); time.sleep(0.8)
    page.screenshot(path='/home/claude/review/dawn_2_gate.png')
    print(page.evaluate("Fort.state.edgar"))
    b.close()
