import sys
from playwright.sync_api import sync_playwright
A='file:///home/claude/fort/assets/'
html = """<html><body style="margin:0;background:#333">
<div style="position:relative;width:960px;height:540px"><img src="%sbg/%s.svg" style="position:absolute"><img src="%sfg/%s.svg" style="position:absolute"></div>
</body></html>"""
sprites = ['hobb','pike','soldier','dunmore','shegra','cart','board_notice','board_verse','lamp4_lit','lamp4_dark']
sheet = '<html><body style="margin:0;background:#444;display:flex;flex-wrap:wrap;gap:10px;padding:10px;align-items:flex-end">' + ''.join('<img src="%ssprites/%s.svg" style="height:%dpx;background:#2a2f38">' % (A, s, 340 if s!='cart' else 300) for s in sprites) + '</body></html>'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':960,'height':540})
    for scr in ['gate','lampline']:
        open('/home/claude/tests/art/%s.html'%scr,'w').write(html % (A,scr,A,scr))
        pg.goto('file:///home/claude/tests/art/%s.html'%scr); pg.wait_for_timeout(300); pg.screenshot(path='/home/claude/tests/art/%s.png'%scr)
    open('/home/claude/tests/art/sheet.html','w').write(sheet)
    pg.set_viewport_size({'width':1400,'height':800}); pg.goto('file:///home/claude/tests/art/sheet.html'); pg.wait_for_timeout(300); pg.screenshot(path='/home/claude/tests/art/sheet.png', full_page=True)
    b.close()
