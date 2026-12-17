"""Verify persisted layers, local art, real-time movement and mobile touch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

url = Path(os.environ.get('HANWICK_GAME', Path(__file__).resolve().parents[1] / 'index.html')).resolve().as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('HANWICK_BROWSER') or None)
    page = browser.new_page(offline=True, viewport={'width': 1366, 'height': 768}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:100]))
    page.on('request', lambda r: errors.append(r.url[:100]) if r.url.startswith('http') else None)
    page.goto(url)
    js = page.evaluate
    page.set_default_timeout(8000)
    count = js("""async () => {
      const names = ['map/john','map/town'];
      for (const [folder,n] of [['endings',12],['portraits',24],['scenes',16]])
        for(let i=0;i<n;i++) names.push(folder+'/'+i);
      await Promise.all(names.map(name=>{let img = new Image();img.src=asset(name);return img.decode()}));
      return names.length;
    }""")
    assert count == 54
    print('54 local images decoded')
    page.click('#sites')
    page.click('[data-site="1"]')
    page.click('#mapActs .primary')
    page.wait_for_selector('#observe')
    assert js('state.oil===100 && state.screen==="PREVIEW"')
    page.click('#backDesk')
    js("()=>{go(12);locations()}")
    page.click('[data-site="5"]')
    page.click('#mapActs .primary')
    page.wait_for_selector('#observe')
    assert js('state.position===5 && state.oil===91')
    page.reload()
    assert js('state.position===5 && state.oil===91 && state.screen==="SCENE"')
    for selector in ['#choices button','[data-pin="0"]']:
        page.click(selector)
        saved = js('[state.san,state.oil,state.sight,state.talk,state.cards.length,state.layer.kind]')
        page.reload()
        assert page.is_visible('#dlg')
        assert saved == js('[state.san,state.oil,state.sight,state.talk,state.cards.length,state.layer.kind]')
        page.click('#close')
    page.tap('#backDesk')
    page.click('#notes')
    page.fill('#memo', '窗外有两道影子')
    page.reload()
    assert page.input_value('#memo') == '窗外有两道影子'
    page.click('#close')
    page.set_viewport_size({'width':390, 'height':844})
    page.tap('#sites')
    page.tap('#minus')
    page.tap('.pin[data-site="5"]')
    assert js('state.selected===5')
    page.tap('#mapActs .primary')
    page.wait_for_selector('#observe')
    page.tap('#observe')
    page.tap('#backDesk')
    page.tap('#gallery')
    page.reload()
    assert page.is_visible('.collection')
    print('Walk, ferry, reload, family archives, gallery, touch OK')
    assert not errors, errors
