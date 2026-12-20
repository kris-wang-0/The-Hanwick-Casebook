"""A full file:// playthrough using visible controls. Playwright is only for tests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys

def run(path, browser):
    page = browser.new_page(offline=True, has_touch=True, viewport={'width': 1366,'height':768})
    page.set_default_timeout(4800)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request',lambda req:errors.append(req.url[:90]) if req.url.startswith('http') else None)
    page.on('console',lambda m:errors.append(m.text[:140]) if m.type=='error' else None)
    page.goto(path.resolve().as_uri())
    js, click = page.evaluate, page.click
    def act(key):
        scope = '#sheet ' if page.is_visible('#sheet') else '#book '
        click(scope+'[data-do="'+key+'"]:visible')
    def next_page():
        click('#next')
    def shot(key):
        if os.getenv('SHOTS'):
            p=Path(os.environ['SHOTS'])
            p.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=str(p/(key+'.jpg')),quality=87)
    def back():
        click('#sheet .x')
    def reveal(k):
        act('hand:'+k)
        if k=='nine':
            act('match:nine-0')
            assert not js('s.verified.nine')
        act('match:'+k+'-'+str({'nine':6,'order':1,'note':5}.get(k,6)))
        back()
    def testify(answer, skip=False):
        act('ask')
        act('recite:'+str(js('s.page'))+'-'+str(answer))
        if not skip:back()
    def rewrite(pen=0):
        act('edit')
        if pen:
            assert not page.is_enabled('[data-do="write"]')
            act('pen:'+str(pen))
        act('write')
        page.wait_for_selector('#book:not(.inMotion)')
    assert js('ctx===undefined && s.page===5 && s.ink===20')
    page.wait_for_timeout(500)
    print(path,'paint',js("performance.getEntriesByType('paint').map(t=>t.startTime)"))
    shot('start')
    act('point');act('edit');act('write')
    page.wait_for_timeout(1560)
    shot('writing')
    page.wait_for_selector('#book:not(.inMotion)')
    assert js("s.ink===15 && s.edits[5] && read(5).img===1")
    next_page()
    act('ask')
    act('recite:6-0')
    assert js('s.ink===10 && wetInk===6 && s.errors[6]===1')
    page.focus('[data-do="recite:6-1"]')
    page.keyboard.press('Enter')
    assert js('s.heard[6]===1 && s.ink===23 && wetInk===null')
    shot('recovered')
    back()
    click('#gear');page.check('#motion');back()
    next_page();reveal('note')
    next_page();rewrite()
    next_page();reveal('nine')
    next_page();act('fred');back()
    next_page();testify(0)
    next_page();testify(2)
    next_page();testify(1)
    next_page();testify(2,True)
    act('autopsy');back();rewrite()
    if js('s.ghosts[14]'):reveal('lake14')
    next_page()
    assert js("rescued() && read(15).img===7 && s.sealMethod==='sample'")
    assert page.locator('.vigil.lit i').count()==12
    next_page();act('follow:order')
    rewrite(1);reveal('order')
    assert js('caseReady()')
    assert '玛丽亲笔' in page.inner_text('.slip')
    act('go:16');next_page()
    rewrite(2)
    next_page();act('lure');act('recite:lure-1')
    assert js('s.ghosts[18]')
    page.reload()
    reveal('lake18')
    act('secret');shot('hidden');back()
    assert js('s.hidden && s.sight===100')
    next_page();act('verdict:3');act('strike:0')
    assert not js('s.checkedDraft')
    act('strike:1');act('settle:3');act('end:2-3')
    assert js('s.ends.includes(11)')
    page.reload()
    assert '天光入室' in page.inner_text('#recto')
    shot('ending')
    act('film:11')
    page.wait_for_selector('#subtitle:not(:empty)')
    for _ in range(3): click('#hold')
    assert '伯母' in page.inner_text('#subtitle')
    click('#leaveFilm')
    act('browse');click('#letters');act('go:1')
    assert js('s.page===1')
    act('result');act('reset');act('close')
    assert js('s.ending!=null')
    act('reset');act('clear')
    assert js("s.page===5 && s.ends.length===1 && s.ink===20")
    for w,h in ((1024,700),(1920,1080),(844,390),(390,844),(320,640)):
        page.set_viewport_size(dict(width=w,height=h))
        assert js('document.documentElement.scrollWidth<=innerWidth'), w
        assert page.is_visible('#next')
        shot('phone'+str(w))
    page.set_viewport_size(dict(width=390,height=844))
    page.tap('.start');page.tap('.quick');act('write');next_page()
    act('ask');act('consult:6')
    page.wait_for_timeout(2100)
    act('recite:6-1')
    assert js("s.heard[6]===1 && s.ink===23")
    back()
    click('#guide');back();click('#records');back()
    click('#sound');click('#sound')
    assert not errors, errors
    print('OK · first rewrite, wrong evidence, unhurried reading, witnesses, handwriting, three pens, trap, secret, ending, save, reset and touch')
    page.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('HANWICK_BROWSER') or None)
    for f in sys.argv[1:] or ['index.html','dist/Hanwick-V6.html']:
        run(Path(f),b)
    b.close()
