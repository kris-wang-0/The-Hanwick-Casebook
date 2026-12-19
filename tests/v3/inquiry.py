"""Offline UI regressions for the investigator's first submission and the case register.
Run from the project root with the same browser settings as tests/game.py.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
game = Path(os.environ.get('HANWICK_GAME', root / 'dist/Hanwick-V3.html')).resolve().as_uri()
output = os.getenv('HANWICK_SHOTS')


def run(page):
    js = page.evaluate
    click = page.click
    read = lambda: page.inner_text('#inside')

    def shot(name):
        if output:
            page.screenshot(path=str(Path(output) / (name + '.jpg')), quality=92)

    def action(text):
        page.locator('#inside button').filter(has_text=text).first.click()

    def close():
        if page.is_visible('#dlg'):
            click('#close')

    def load(snapshot):
        js('s=>storage.write(key,s)', snapshot)
        page.reload()
        assert js('state.at') == snapshot['at']

    def advance():
        before = js('state.at')
        click('#next')
        close()
        assert js('state.at') == before + 1

    def open_site(site):
        click('#sites')
        click(f'[data-site="{site}"]')
        click('#mapActs .primary')
        page.wait_for_selector('#observe')
        click('#observe')

    def take(site, pin=0):
        click(f'[data-pin="{pin}"]')
        assert js(f"state.seen['{site}-{pin}']")
        text = read()
        close()
        return text

    def mark(quote):
        click('#mark')
        action(quote)

    def pair(a,b):
        click('#' + a)
        page.select_option('#other', b)
        action('对照并批注')
        page.fill('#annotation', '维尔的推测，等另一份证言。')
        action('保存连线')
        return read()

    click('#gear')
    page.check('#reduce')
    action('回到游戏')
    for _ in range(4):
        advance()
    assert js('state.at===4 && state.cards.length===0')
    shot('letter-5')
    click('#ledger')
    assert '欢迎宴' not in read() and '三年' not in read()
    click('.record')
    assert js('state.page===4')
    five = js('state')
    click('#skipPair')
    mark('那副手套')
    mark('亲自来回帖')
    feedback = pair('c0','c1')
    assert '事实成立' in feedback and '三年' not in feedback and '日期吻合' not in feedback, feedback
    assert not js("document.querySelector('.lit')!==null")
    shot('pair-a')
    close()
    page.reload()
    assert js("state.links['c0:c1'].startsWith('维尔') && !document.querySelector('#tryPair')")
    load(five)
    click('#tryPair')
    action('圈出两句')
    action('保存连线')
    feedback = read()
    assert '佐证' in feedback and '信' in feedback and '三年' not in feedback, feedback
    shot('pair-b')
    close()
    for _ in range(5):
        advance()
    ten = js('state')
    assert ten['at']==9
    print('AC-01 · safe same-letter feedback, partial corroboration and optional tutorial OK')

    for order in [(0,10),(10,0)]:
        load(ten)
        for site in order:
            open_site(site)
            if site==10:
                click('#choices button')
                assert '未寄' in read() and '附言' not in read().split('翻到背面')[0],read()
                action('翻到背面')
                assert '致捡到' in read()
                close()
                ticket=take(site,1)
                assert '车票' in ticket and '掌心' in ticket and '十八日' in ticket
            text=take(site)
            if site==0:
                assert '里昂的回信' in text and '红蜡' in text and '手套' not in text
            else:
                assert '伊芙琳的来信' in text and '三年' not in text and '折痕' in text
            click('#backDesk')
            page.reload()
            assert not js('state.cards.some(c=>c.text.includes("三年"))')
            advance()
        assert js("state.at===11 && state.cards.filter(c=>c.text.includes('三年')).length===1")
        page.reload()
        assert js("state.cards.find(c=>c.site===10).text.includes('三年')")
    click('#ledger')
    assert '十七日晚' in read() and '欢迎宴' in read()
    shot('chronology')
    click('.ledger-tabs button:nth-child(2)')
    page.reload()
    assert '里昂的回信' in read() and '双人车票' in read()
    click('.record')
    assert '掌心' in read() or '回信' in read() or '折痕' in read()
    close()
    twelve=js('state')
    print('AC-02 · both orders, fold, draft, ticket, ledger, reload OK')

    for first,other in [(4,7),(7,4)]:
        load(twelve)
        for site in (first,other):
            open_site(site)
            take(site)
            click('#choices button')
            action('提交物证')
            name=js(f'sites[{site}][5]')
            if not js(f'state.submitted.includes({site})'):
                action(name)
            assert js(f'state.submitted.includes({site})'),read()
            if site==first:
                assert ('医馆' if other==7 else '湖岸') in read(),read()
                shot('receipt-'+str(site))
            else:
                assert js("state.submitted.includes(4)&&state.submitted.includes(7)")
                shot('both-submitted')
            close()
            click('#backDesk')
            page.reload()
        click('#ledger')
        assert '已收' in read() and '检单' in read() and '青石' in read()
        close()
    print('AC-06 · first handover, both orders and persistent receipts OK')


if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('HANWICK_BROWSER') or None)
        page=browser.new_page(offline=True,viewport={'width':1366,'height':820})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('requestfailed',lambda r: errors.append(r.url[:80]))
        page.on('request',lambda r: errors.append(r.url[:80]) if r.url.startswith('http') else None)
        page.on('console',lambda c: errors.append(c.text[:180]) if c.type=='error' else None)
        page.set_default_timeout(8500)
        try:
            page.goto(game)
            run(page)
            assert not errors,errors
        except Exception:
            print(errors,page.inner_text('#inside')[:500])
            if output:
                page.screenshot(path=str(Path(output) / 'failure.jpg'))
            raise
        finally:
            browser.close()
