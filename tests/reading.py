"""V6.2 regression. Take the long way round, hear Ned and use his testimony instead of the bone pen."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

def run(path,browser):
    t=browser.new_page(offline=True,viewport={'width':1280,'height':720},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text[:130]) if m.type=='error' else None)
    t.on('request',lambda req:errors.append(req.url[:120]) if req.url.startswith('http') else None)
    t.set_default_timeout(5500)
    t.goto(path.resolve().as_uri())
    js=t.evaluate
    def snap(label):
        if os.getenv('SHOTS'):
            folder=Path(os.environ['SHOTS'])
            folder.mkdir(exist_ok=True,parents=True)
            t.screenshot(path=str(folder/(label+'.jpg')),quality=91)
    def act(label):
        root='#sheet ' if t.is_visible('#sheet') else '#book '
        t.locator(root+'[data-do="'+label+'"]:visible').first.click()
    def next_page():
        t.click('#next')
    def check_lamps(live,playing):
        assert js("document.querySelector('.vigil').classList.contains('lit')")==live
        assert js("!!document.querySelector('.vigil.kindle')")==playing
        if playing:
            js("""()=>Promise.all(document.getAnimations().filter(a=>a.animationName==='kindle').map(a=>a.finished)).then(()=>true)""")
        else:
            assert js("document.getAnimations().every(a=>a.animationName!=='kindle')")
        assert js("""Array.from(document.querySelectorAll('#watch i'),el=>Number(getComputedStyle(el,':after').opacity))""")==[int(live)]*12
    act('point');act('edit');act('write')
    t.wait_for_selector('#book:not(.inMotion)')
    next_page()
    assert '对读' in t.inner_text('#next')
    next_page()
    act('consult:6')
    assert js('s.helped[6] && s.ink===15')
    t.reload()
    act('ask');assert not t.locator('[data-do="consult:6"]').count()
    act('recite:6-1')
    assert js('s.heard[6]===1 && s.ink===23')
    act('go:7')
    for n in range(8,16):
        next_page()
        if n==8:assert t.locator('.notches i').count()==12
    check_lamps(False,True)
    t.click('#prev');next_page()
    check_lamps(False,False)
    t.reload();check_lamps(False,False)
    snap('lost')
    act('vigil');act('recite:send-0')
    assert not js('s.edits[14]')
    act('recite:send-1')
    assert js('s.ink===18 && diverted() && s.page===15')
    act('close');check_lamps(False,False)
    act('vigil');act('recite:lie-1')
    assert js('!diverted()&&!rescued()&&s.ink===28')
    snap('repair')
    act('recite:road-0')
    assert js('s.ink===23 && s.rescueChanged && s.edits[8] && s.verified.lake14')
    check_lamps(True,True)
    t.click('#prev');next_page()
    check_lamps(True,False)
    t.reload();check_lamps(True,False)
    snap('saved')
    act('vigil');snap('ticket');act('close')
    assert js('s.ned && !s.edits[17] && s.ink===23')
    check_lamps(True,False)
    next_page();next_page();next_page()
    act('follow:nine')
    act('hand:nine');act('match:nine-6');act('go:18')
    before=js('s.ink')
    act('lure');act('recite:lure-2')
    assert js('!s.edits[18] && !s.ghosts[18]') and js('s.ink')==before
    act('recite:lure-1')
    t.wait_for_selector('#book:not(.inMotion)')
    act('hand:lake18');act('match:lake18-6')
    assert js('isDeep() && s.sight<100 && !s.edits[17]')
    act('secret');act('close')
    next_page()
    assert '玛丽授意' not in t.inner_text('#sheet')
    act('follow:order')
    assert '伊芙琳' in t.inner_text('#guide') and js('s.page===13')
    act('edit');act('pen:1');act('write')
    t.wait_for_selector('#book:not(.inMotion)')
    act('hand:order');act('match:order-1');act('go:18')
    next_page();act('follow:11');act('ask');act('recite:11-0')
    act('go:18');next_page();act('follow:12');act('ask');act('recite:12-2')
    act('go:18');next_page();act('follow:13');act('ask');act('recite:13-1')
    act('go:18');next_page();act('follow:autopsy');act('ask');act('recite:14-2')
    act('autopsy');act('go:18')
    next_page();act('verdict:3')
    act('strike:2')
    assert not js('s.checkedDraft')
    act('readDraft');snap('draft')
    act('strike:1');t.wait_for_timeout(900);snap('signed')
    t.reload();next_page();act('verdict:3')
    assert js('s.checkedDraft')
    act('settle:3');act('end:2-3')
    t.wait_for_selector('#subtitle:not(:empty)')
    assert '内德' in t.inner_text('#subtitle')
    t.click('#leaveFilm')
    assert js('s.reels[11].rescueChanged && s.reels[11].named && s.reels[11].hidden')
    act('rewind');act('return14')
    assert js('!s.ned && !s.checkedDraft && s.lastVigil===null && !s.rescueChanged && s.ends.includes(11)')
    # A V6.1 save has no record of a screening. Loading it must not invent another change.
    js("""()=>{s.page=s.last=15;delete s.lastVigil;delete s.ruledOut;delete s.helped;save()}""")
    t.reload();check_lamps(False,False)
    # A visitor on the last five drops can still earn a statement before sending the bird.
    js('()=>{s.ink=5;save()}')
    t.reload();act('vigil');act('recite:send-1')
    assert t.is_visible('[data-do="lastDrop:send"]') and js('!s.ending')
    act('follow:11');act('ask');act('recite:11-0');act('go:15')
    assert js('s.ink===25 && !s.ending')
    assert not errors,errors
    print(path,'OK · candle continuity, reverse correction, Ned, delayed clock, dossier, proof, bookmark, migration, low ink')
    t.close()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('HANWICK_BROWSER') or None)
    for name in sys.argv[1:] or ['index.html','dist/Hanwick-V6.html']:
        run(Path(name),browser)
    browser.close()
