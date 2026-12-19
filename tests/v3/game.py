"""Run with python tests/game.py (install Playwright and set HANWICK_BROWSER to a local Chromium binary)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import json

game=Path(os.environ['HANWICK_GAME']).resolve().as_uri() if 'HANWICK_GAME' in os.environ else (Path(__file__).resolve().parents[2]/'dist/Hanwick-V3.html').as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('HANWICK_BROWSER') or None)
 q=b.new_page(offline=True,viewport={'width':1280,'height':800},has_touch=True)
 q.set_default_timeout(8500)
 errors=[]
 q.on('pageerror',lambda e:errors.append(str(e)))
 q.on('requestfailed',lambda r:errors.append(r.url))
 q.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 q.on('console',lambda c:errors.append(c.text) if c.type=='error' else None)
 q.goto(game)
 js=q.evaluate
 def do(code):
  return js('()=>{'+code+'}')
 def click(sel):
  q.locator(sel).first.click()
 def action(t):
  click('#inside button:has-text("'+t+'")')
 try:
  assert js('ac===undefined')
  click('#sound');q.wait_for_timeout(300);assert js('soundOn')
  click('#sound')
  # V1 storage fixture and independent slots.
  do("""localStorage.removeItem(key);localStorage.setItem(legacy,JSON.stringify({page:8,at:9,visited:[4],ends:['home'],oil:67,sight:12,note:'旧信',cards:[{id:'c0',site:4,title:'石刻',text:'石刻',date:'10.18',x:2,y:13}]}))""")
  q.reload()
  assert js("state.san===100&&state.oil===67&&state.note==='旧信'&&state.seen['4-0']&&state.ends.includes('home')")
  click('#gear');action('存档与读档')
  for x in ['01','02','03']:action('存入 '+x)
  do("state.oil=3;save()")
  action('读取 02');action('确认读取')
  assert js("state.oil===67&&state.ends.length===1")
  click('#gear');q.check('#reduce');action('重新开始');action('确认重新开始')
  assert js("state.at===0&&state.ends.includes('home')&&state.reduce")
  print('Audio, migration, slots and reset OK')
  click('#mark');action('见字如面')
  assert js('state.cards.length===1')
  for n in range(1,10):
   click('#next')
   if q.is_visible('#dlg'):click('#close')
  print('Letters 1–10 OK')
  def visit(i):
   click('#sites');click('[data-site="'+str(i)+'"]')
   click('#mapActs .primary')
   q.wait_for_selector('#observe')
   click('#observe')
   if i==1:
    click('#choices button');assert '弗雷德' in q.inner_text('#inside')
    click('#close')
   click('[data-pin="0"]');action('回到信桌')
   assert js('state.visited.includes('+str(i)+')')
  for i in [0,1,3,2,5,9]:
   visit(i)
   if js('state.at')<14:click('#next')
  visit(8)
  print('Map, 7 physical clues and dialogue OK',js('[state.oil,state.san,state.sight]'))
  for i,j in [(1,5),(3,8),(2,9)]:
   a,d=js(f'[{i},{j}].map(i=>state.cards.find(c=>c.site===i).id)')
   click('#'+a);q.select_option('#other',d);action('对照并批注')
   q.fill('#annotation','test');action('保存连线');action('返回线索板')
  assert js('[0,1,2].every(ready)')
  snapshot=js('state')
  q.reload()
  assert js('state')==snapshot
  click('#next');action('启程');deadline=js('state.until');q.reload()
  assert js('state.until')==deadline
  action('焚骨殖');action('护住原契')
  click('#close');click('#next');action('合两族');click('#close')
  click('#next');click('#next');action('趁正午')
  assert js('state.ending')=='still'
  click('#endActions button:has-text("结局收藏馆")')
  click('[data-ending="0"]');click('#endActions button')
  print('Full walkthrough to still and gallery OK')
  # Replay alternative routes at the last decision with deterministic evidence.
  for route,index,ending,inventory in [('burn',1,'ash',[]),('police',1,'false',[]),('police',0,'law',[4,7]),('police',0,'lost',[]),('help',0,'boat',[]),('help',1,'bell',[]),('flee',0,'home',[]),('flee',1,'road',[])]:
   do(f"""state={{...fresh(),reduce:true,at:14,visited:{inventory}}};ritual();choose('{route}');inside.querySelectorAll('button')[{index}].click()""")
   assert js('state.ending')==ending,(ending,js('state'))
  do("state=fresh();go(15);burn();inside.querySelector('button').click()")
  assert js("state.ending==='debt'")
  do("state=fresh();go(17);purify();inside.querySelectorAll('button')[1].click()")
  assert js("state.ending==='echo'")
  do("state=fresh();go(14);settle(100,100,100)")
  assert js("state.ending==='eyes'&&!state.phase")
  print('12 ending triggers OK')
  do("state=fresh();go(12);state.oil=20;settle(100)")
  assert js("state.phase==='sanity'&&state.san===25&&state.oil===0")
  action('查看提灯');assert js("state.phase==='night'")
  action('划亮火柴')
  assert js("state.oil===10&&!state.phase&&!state.matchOil")
  do('settle(25)')
  assert js('state.san===20&&state.sight===5&&state.oil===0&&state.matchOil===5')
  action('查看提灯');action('划亮火柴')
  assert js('state.oil===5&&!state.phase')
  do("settle(20);inside.querySelector('button').click();state.until=1;save()")
  assert js("state.breaks===3&&state.san===15&&state.phase==='night'") or js("state.phase==='restart'")
  q.reload();assert js("state.phase==='restart'&&state.at===9")
  action('重返第二幕');click('#close')
  do("go(12);state.san=60;family();familyItem(0)")
  action('理智 +10')
  assert js("state.san===70&&!recover(daily('photo'),10)")
  do("state.san=22;state.oil=60;desk();settle(37,0,0,'ritual')")
  action('稳住呼吸');assert js('state.phase==="choice"')
  do('state.until=1;tick()');assert js("state.ending==='bell'")
  print('Sanity, simultaneous depletion, daily caps and timers OK')
  do("state=fresh();go(14);state.reduce=true")
  for i in range(11):
   do(f"enterScene({i});investigate({i},0);shut();investigate({i},1);shut()")
  assert js("state.cards.length===22&&state.visited.length===11")
  do("let paths=[];for(let a=0;a<12;a++)for(let b=0;b<11;b++)paths.push(routeTo(a,b))")
  for w,h in [(1024,700),(1366,768),(1440,900),(1920,1080),(390,844),(844,390)]:
   q.set_viewport_size({'width':w,'height':h})
   do("desk();state.position=11;state.reduce=true")
   assert js('document.body.scrollWidth<=innerWidth')
   q.tap('#sites')
   if w==1024:
    before=js('state.oil')
    q.tap('#mapActs .primary')
    assert q.is_visible('#memo') and js('state.oil')==before
    click('#close');click('#sites')
   q.tap('#mapActs button:has-text("地点索引")')
   action('玫瑰丛')
   q.tap('#mapActs .primary')
   q.wait_for_selector('#observe')
   q.tap('#observe');q.tap('[data-pin="0"]')
   assert q.is_visible('#dlg')
   action('回到信桌')
   print(w,h,'OK')
  assert not errors,errors
 finally:
  if errors: print(errors)
  print(js('[state.screen,state.phase,state.at,inside.innerText.slice(0,80)]'))
