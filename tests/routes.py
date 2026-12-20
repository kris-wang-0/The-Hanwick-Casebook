"""Endings through the rendered choices. Use checkpoints for optional and failure paths."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('HANWICK_BROWSER') or None)
    for game in sys.argv[1:] or ['index.html','dist/Hanwick-V6.html']:
        q=browser.new_page(offline=True, viewport={'width':1024,'height':700})
        errors=[]
        q.on('pageerror',lambda e:errors.append(str(e)))
        q.on('console',lambda m:errors.append(m.text[:96]) if m.type=='error' else None)
        q.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
        q.goto(Path(game).resolve().as_uri())
        q.set_default_timeout(4800)
        js=q.evaluate
        def run(code):
            return js('()=>{'+code+'}')
        def act(key):
            q.locator('[data-do="'+key+'"]:visible').last.click()
        # No case evidence, no rescue. Rescue with no investigation. Full case without rescue.
        seen=set()
        for rescue in range(3):
            for case in range(4):
                run('closeSheet();s={...fresh(),reduce:true};rewrite(5,1);s.last=18;s.page=8')
                if rescue:
                    run("rewrite(8,1);s.page=9;identify('nine',6);s.page=14;rewrite(14,1)")
                if case in (2,3):
                    run("s.page=14;answer(14,2);commands.autopsy();closeSheet()")
                if case==3:
                    run("""for (const i of [11,12,13]){s.page=i;answer(i,hearings[i].answer)}
                    s.pen=1;rewrite(13,1);identify('order',1);""")
                run("s.page=18;render()")
                q.click('#next')
                assert q.is_enabled('[data-do="verdict:3"]') == (case==3)
                act('verdict:'+str(case))
                if case==3:
                    act('strike:1');act('settle:3')
                act(f'end:{rescue}-{case}')
                assert js('s.ends[0]')==rescue*4+case
                seen.add(q.inner_text('h1'))
        assert len(seen)==12
        run("""s={...fresh(),reduce:true};rewrite(5,1);s.last=15;s.page=8;rewrite(8,1);
        s.page=14;rewrite(14,0);go(15);""")
        assert '正门等了我' in q.inner_text('article')
        assert q.locator('.vigil.out i').count()==12
        act('follow:lie');act('hand:lake14');act('match:lake14-6')
        q.click('#sheet .x')
        q.click('#next')
        assert '一个不少' in q.inner_text('article')
        q.reload()
        assert js('rescued()')
        run("""s={...fresh(),reduce:true};rewrite(5,1);go(6)""")
        act('ask');act('recite:6-0');act('recite:6-2')
        q.click('#sheet .x')
        run('s.last=11;go(11)')
        act('ask');act('recite:11-1')
        assert js('s.ink===0 && s.ending.dry')
        q.reload()
        assert '墨已尽' in q.inner_text('#recto')
        act('film:dry')
        q.wait_for_selector('#subtitle:not(:empty)')
        q.click('#hold')
        assert '最后一滴墨' in q.inner_text('#filmTitle')
        q.click('#leaveFilm')
        assert not errors,errors
        print(game,'OK · 12 distinct ending spreads, low ink failure and corrected dispatch')
        q.close()
    browser.close()
