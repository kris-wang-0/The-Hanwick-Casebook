from playwright.sync_api import sync_playwright
from pathlib import Path
import os
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('HANWICK_BROWSER') or None)
q=b.new_page(offline=True,has_touch=True,viewport={'width':1366,'height':800})
q.set_default_timeout(8000)
errors=[]
q.on('pageerror',lambda e:(errors.append(e),print('ERROR',e)))
q.on('console',lambda m:errors.append(m.text[:150]) if m.type=='error' else None)
entry=Path(os.getenv('HANWICK_GAME','index.html')).resolve()
q.on('request',lambda r:errors.append(r.url[:80]) if r.url.startswith('http') else None)
q.goto(entry.as_uri())
js=q.evaluate
c=q.click
def act(t):q.locator('#inside button').filter(has_text=t).first.click()
def snap(t,w=0,h=0):
 if w:q.set_viewport_size(dict(width=w,height=h))
 if os.getenv('HANWICK_SHOTS'):
  q.wait_for_timeout(500);q.screenshot(path=str(Path(os.environ['HANWICK_SHOTS'])/(t+'.jpg')),quality=89)
def close():
 if q.is_visible('#dlg') and q.is_visible('#close'):c('#close')
