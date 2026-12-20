"""Project each film in offline Chromium. Advance only the film clock, never the story clock."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(path, browser):
    tab = browser.new_page(offline=True, viewport={'width': 1280, 'height': 720})
    errors = []
    tab.set_default_timeout(5000)
    tab.on('console', lambda m: errors.append(m.text[:120]) if m.type == 'error' else None)
    tab.on('pageerror', lambda e: errors.append(str(e)))
    tab.on('request', lambda r: errors.append(r.url[:120]) if r.url.startswith('http') else None)
    tab.goto(path.resolve().as_uri())
    js = tab.evaluate
    click = tab.click
    def until(expression):
        for attempt in range(100):
            if js(expression):
                return
            tab.wait_for_timeout(50)
        raise AssertionError((expression, errors))
    def action(key):
        click('[data-do="'+key+'"]:visible')
    def snap(file):
        if os.getenv('SHOTS'):
            directory = Path(os.environ['SHOTS'])
            directory.mkdir(parents=True, exist_ok=True)
            tab.screenshot(path=str(directory/(file+'.jpg')),quality=91)
    # Start from a legacy save with all twelve endings, earned before the projection room.
    js("""() => {
       s.ends=codas.map((_,i)=>i);
       delete s.reels; delete s.rejected; delete s.bookmark;
       save();
    }""")
    tab.reload()
    assert js('s.ends.length===12 && !!s.reels && !!s.rejected && !s.bookmark')
    click('#gear')
    action('gallery')
    snap('album')
    snapshot = js('JSON.stringify(s)')
    # Replace the single film RAF callback, not Playwright's own readiness clock.
    js("""() => {
       const raf=requestAnimationFrame.bind(window);
       window.requestAnimationFrame = fn => {
         if(fn.name!=='advance') return raf(fn);
         window.nextFrame=fn; return -1;
       };
       window.step=(n)=>{
         for(let j=0;j<n;j++){
           const tick=window.nextFrame;
           window.nextFrame=null;
           window.clockTime+=100;
           tick(window.clockTime);
         }
       };
       window.clockTime=10;
    }""")
    titles=set()
    for i in range(12):
        action('film:'+str(i))
        until('!!window.nextFrame')
        js('step(20)')
        assert js('cinema.open && !filmTitle.textContent && subtitle.textContent.length>0')
        first=js('subtitle.textContent')
        js('step(40)')
        assert first!=js('subtitle.textContent')
        js('step(30)')
        a=tab.screenshot(type="jpeg",quality=85,clip=dict(x=60,y=90,width=1160,height=520))
        js('step(18)')
        assert js('filmTitle.textContent===titleFor('+str(i)+')')
        titles.add(js('filmTitle.textContent'))
        assert tab.screenshot(type="jpeg",quality=85,clip=dict(x=60,y=90,width=1160,height=520))!=a
        snap('film'+str(i))
        js('step(34)')
        assert not js('cinema.open')
    assert len(titles)==12 and js('JSON.stringify(s)')==snapshot and js('!ctx')
    assert js('Array.from(document.images).every(im=>im.naturalWidth>0)')
    tab.reload()
    # Wrong answer, leaving and returning should not turn dry ink into a refund.
    js("()=>{s.reduce=true;rewrite(5,1);go(6)}")
    action('ask'); action('select:0'); action('submit')
    assert js("wetInk===6 && s.ink===10")
    snap('lost')
    tab.keyboard.press('Escape')
    assert js('wetInk===null')
    action('ask');action('select:1')
    tab.wait_for_selector('#spoken.pause')
    tab.keyboard.press('Enter')
    assert js('s.ink===30')
    click('#sheet .x')
    # Play to a bookmark, then change fate. The reel must survive rollback.
    js("""()=>{s.ends=[];s.last=s.page=13;s.reduce=false;go(14);s.page=s.last=18;render()}""")
    click('#next');action('verdict:0');action('end:0-0')
    assert js('s.ending.first && cinema.open && s.reels[0].route==="held"')
    until('!!subtitle.textContent')
    click('#hold')
    assert tab.inner_text('#hold')=='继续'
    pos = js('filmMeter.style.transform')
    tab.wait_for_timeout(300)
    assert js('filmMeter.style.transform')==pos
    click('#filmSound')
    assert js('volume.gain.value===1')
    click('#hold')
    tab.wait_for_timeout(400)
    assert js('filmMeter.style.transform')!=pos
    tab.keyboard.press('Escape')
    assert js('!cinema.open && !document.body.classList.contains("projecting")')
    tab.reload()
    assert js('!!s.ending && !cinema.open')
    action('rewind');action('return14')
    assert js('s.page===14 && s.last===14 && !s.ending && s.ends[0]===0 && s.ink===30')
    action('ask');action('select:0')
    tab.wait_for_selector('#spoken.pause')
    tab.keyboard.press('Enter')
    click('#sheet .x')
    assert js("s.heard[14]===2 && sealMethod()==='signed'")
    js("()=>{s.reduce=true;rewrite(14,0);go(8);rewrite(8);go(14);go(15)}")
    assert js("rescued() && s.sealMethod==='signed'")
    js('()=>{s.page=s.last=18;render()}')
    click('#next');action('verdict:0');action('end:2-0')
    assert js('!cinema.open && s.ends.length===2')
    for w,h in [(1024,700),(1920,1080),(320,568),(390,844),(844,390)]:
        tab.set_viewport_size({'width':w,'height':h})
        snap('end'+str(w))
        assert js('document.documentElement.scrollWidth<=innerWidth')
        action('film:8')
        until('!!subtitle.textContent')
        click('#hold');click('#hold')
        assert js("filmTitle.textContent===titleFor(8)")
        assert js("filmWords.getBoundingClientRect().bottom<document.querySelector('.filmFoot').getBoundingClientRect().top")
        assert js("cinema.scrollWidth<=innerWidth && cinema.scrollHeight<=innerHeight")
        snap('still'+str(w))
        click('#leaveFilm')
    action('rewind');action('return14')
    assert js("s.last===14 && !s.heard[14] && !s.edits[8] && !s.edits[14] && s.reduce && s.ends.length===2 && s.ink===30")
    assert not errors, errors
    print(path,'OK · animated sequences, gallery, save migration, escape, pause, replay, reduced motion, dispatch and rewind')
    tab.close()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('HANWICK_BROWSER') or None)
    for name in sys.argv[1:] or ['index.html','dist/Hanwick-V6.html']:
        check(Path(name),browser)
    browser.close()
