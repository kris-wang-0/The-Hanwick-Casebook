"""Verify persisted layers, local art, real-time movement and mobile touch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

url = Path(os.environ.get('HANWICK_GAME', Path(__file__).resolve().parents[2] / 'dist/Hanwick-V3.html')).resolve().as_uri()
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
    assert not page.locator('[data-pin]').count()
    assert page.locator('#frame .mapart').count()==1
    page.reload()
    assert js('state.oil===100 && state.screen==="PREVIEW"')
    assert not page.locator('[data-pin]').count()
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

    # Earlier V2 saves include copies of evidence and excerpts, plus independent user notes.
    js("""() => {
      const cards = [
        {object:'3-0', site:3, title:'桃木真火', text:'桃木真火'},
        {object:'8-0', site:8, title:'镇魂玉', text:'土地庙'},
        {object:'8-1', title:'铜炉', text:'旧绢'},
        {object:'8-3', title:'重影 · 土地庙', text:'真火'},
        {page:16, text:'桃木真火穿过契纸，族长的骨殖烧成了白灰。'},
        {page:17, text:'墨玉'}
      ].map((c,i)=>({id:'c'+i, x:2, y:13+108*i, date:'10.27', ...c}));
      localStorage.removeItem(key);
      storage.write(previous, {...fresh(), version:2, at:17, page:17, cards, visited:[3,8],
        links:{'c0:c1':'保留批注', 'c4:c5':''}, note:'旧卷宗里的墨玉', ends:['echo']});
    }""")
    page.reload()
    assert js("state.cards[0].title==='紫杉木圣火' && state.cards[1].title==='守湖者的黑曜石圣遗物'")
    assert js("state.cards[2].title==='守湖旧册' && state.cards[3].title==='重影 · 废弃的守湖礼拜堂'")
    assert js("state.cards[2].y===229 && state.links['c0:c1']==='保留批注' && state.note==='旧卷宗里的墨玉'")
    assert js("state.ends.includes('echo') && ready(2) && linked()[0]===2 && linked()[1]===-1")
    assert js("state.version===3 && storage.read(previous).version===2 && storage.read(key).version===3")
    assert page.inner_text('#letter mark') == '黑曜石'
    migrated = js('state')
    page.reload()
    assert js('state') == migrated
    print('Chapel, relic, yew, excerpts and links restored from earlier V2 OK')
    assert not errors, errors
