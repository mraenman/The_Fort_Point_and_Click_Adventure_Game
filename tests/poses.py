import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
shots = []
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    clip = {'x': 21, 'y': 52, 'width': 958, 'height': 538}
    # Walking: catch a frame mid-walk.
    page.evaluate("Fort.Actor.walkTo(700, 470, null)"); time.sleep(0.5)
    page.screenshot(path='pose_walk.png', clip=clip)
    print('mid-walk frame:', page.evaluate("document.querySelector('#edgar g[display=inline] image').getAttribute('href')"))
    time.sleep(4.5)
    print('after walk:', page.evaluate("document.querySelector('#edgar g[display=inline] image').getAttribute('href')"))
    for name in ['look', 'pickup', 'point', 'horror_a', 'impatient']:
        page.evaluate("n => Fort.Actor.react(n, 3000)", name); time.sleep(0.15)
        print(name, '->', page.evaluate("document.querySelector('#edgar g[display=inline] image').getAttribute('href')"))
    page.evaluate("Fort.Actor.react('pickup', 3000)"); time.sleep(0.1); page.screenshot(path='pose_pickup.png', clip=clip)
    page.evaluate("Fort.Actor.react('idle', 10)"); time.sleep(0.1)
    page.evaluate("Fort.say('Could you remind me?', 'Edgar')"); time.sleep(0.2)
    print('speaking ->', page.evaluate("document.querySelector('#edgar g[display=inline] image').getAttribute('href')"))
    page.screenshot(path='pose_talk.png', clip=clip)
    drain(page); time.sleep(0.1)
    print('after speech ->', page.evaluate("document.querySelector('#edgar g[display=inline] image').getAttribute('href')"))
    page.evaluate("Fort.Actor.pose('kneel')"); time.sleep(0.1)
    print('kneel ->', page.evaluate("document.querySelector('#edgar g[display=inline] image').getAttribute('href')"))
    page.screenshot(path='pose_kneel.png', clip=clip)
    page.evaluate("Fort.Actor.pose(null)")
    # Facing left.
    page.evaluate("Fort.Actor.walkTo(200, 500, null)"); time.sleep(4.5)
    page.screenshot(path='pose_left.png', clip=clip)
    b.close()
print('ERRORS:', errors or 'none')
