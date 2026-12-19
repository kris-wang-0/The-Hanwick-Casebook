"""Allow both real countdowns to expire without advancing the game clock."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
url = Path(os.environ.get('HANWICK_GAME', root / 'dist/Hanwick-V3.html')).resolve().as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('HANWICK_BROWSER') or None)
    page = browser.new_page(offline=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:100]))
    page.on('request', lambda r: errors.append(r.url[:100]) if r.url.startswith('http') else None)
    page.goto(url)
    js = page.evaluate
    js('()=>{state={...fresh(),reduce:true};go(9);shut();settle(0,0,100)}')
    assert 7000 < js('state.until-Date.now()') <= 8000
    page.wait_for_timeout(9000)
    assert js("state.phase==='restart'") and not errors, errors
    print('8s timeout OK')
    js('()=>{state={...fresh(),reduce:true};go(14);ritual()}')
    assert 29000 < js('state.until-Date.now()') <= 30000
    page.wait_for_timeout(31500)
    assert js("state.ending==='bell'")
    assert '拿定主意' in page.inner_text('.narration') and not errors, errors
    print('30s timeout OK')
    browser.close()
