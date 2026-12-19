"""Reproduce the report's alternate outcomes with controlled checkpoints in Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
URL = Path(os.environ.get('HANWICK_GAME', ROOT / 'dist/Hanwick-V3.html')).resolve().as_uri()
shots = os.environ.get('HANWICK_SHOTS')


def run(q):
    js = q.evaluate
    click = q.click
    def act(text):
        q.locator('#inside button').filter(has_text=text).first.click()

    def capture(name):
        if shots:
            q.wait_for_timeout(200)
            q.screenshot(path=str(Path(shots)/(name+'.jpg')),quality=92)

    def desk():
        js('desk()')

    def replay(checkpoint):
        js('s=>{state=migrate(s);restore()}',checkpoint)

    def obs(i,j):
        js('([i,j])=>{enterScene(i);investigate(i,j)}',[i,j])
        assert js(f"state.seen['{i}-{j}']")
        desk()

    def scene(i):
        js('i=>{enterScene(i);converse(i)}',i)

    def text():
        return q.inner_text('#inside')

    def route(label,option):
        click('#next')
        act('启程')
        act(label)
        act(option)

    def ending(key):
        assert js('state.ending')==key,(key,js('state.ending'),text())
        line=js('state.variant')
        assert line and js('state.variants[state.ending]')==line
        return line

    def collect(order):
        js('()=>{state={...fresh(),reduce:true,calm:true};go(14);board()}')
        for i in order:
            obs(i,0)
        return js('state')

    js("()=>{state={...fresh(),reduce:true};go(9);shut();locations()}")
    start=q.inner_text('#mapInfo')
    assert '4 处' in start and '1 件' in start and '0 / 11' in start,start
    six=collect([0,10,7,4,1,6])
    click('#sites')
    summary=q.inner_text('#mapInfo')
    assert all(x in summary for x in ['6 / 11','可赴约','5 处','0 / 3']),summary
    capture('map-six')
    desk()
    scene(3)
    assert '拿去吧' not in text()
    desk()
    scene(3)
    assert not js('state.promise') and '拿去吧' not in text()
    desk()
    obs(3,0)
    click('#next')
    assert '还没探过' in text()
    act('启程');act('救人');act('引众人')
    door=ending('bell')
    assert '门' in door
    replay(six)
    obs(3,2)
    route('救人','引众人')
    assert js("state.rescued && state.at===15 && !state.promise && !state.visited.includes(3)")
    assert '十二' in q.inner_text('#letter')
    click('#close');click('#next')
    assert '缺物' in text() and '弗雷德托起' not in text()
    capture('missing')
    act('尝试焚骨')
    shortage=ending('debt')
    assert '十二' in shortage
    replay(six)
    scene(0);act('查看名册')
    assert js("hasWitness('register')")
    q.reload()
    assert 'L. G.' in text()
    act('追问名册')
    assert js("hasWitness('motive')")
    desk()
    scene(3);act('出示名册')
    assert js("state.promise&&!state.seen['3-2']")
    desk()
    route('救人','引众人')
    assert js("state.rescued && state.at===15")
    assert '亚瑟' in q.inner_text('#letter')
    print('AC-03 · wood alone fails, door alone and promise alone rescue twelve.')
    seven=collect([6,1,3,2,5,9,8])
    click('#next')
    assert '不能再取证' in text() and '0 / 3' in text() and '待连线' in text()
    capture('warning')
    act('启程');act('焚骨殖');act('护住原契');click('#close');click('#next')
    assert '0 / 3' in text()
    act('返回书桌')
    assert js('!sites.some((_,i)=>canVisit(i))')
    at_altar=js('state')
    for i,j in [(1,5),(2,9),(3,8)]:
        a,b=js(f'[{i},{j}].map(i=>state.cards.find(c=>c.site===i).id)')
        click('#'+a)
        q.select_option('#other',b)
        act('对照并批注')
        act('保存连线')
        act('返回线索板')
    click('#next')
    assert '3 / 3' in text()
    act('合两族')
    assert js('state.at===16')
    replay(at_altar)
    click('#next');act('尝试焚骨')
    unlinked=ending('debt')
    replay(at_altar)
    click('#next');act('以守秘人')
    blood=ending('debt')
    assert len({shortage,unlinked,blood})==3
    print('AC-04 · missing equipment, pending comparisons, late deductions and wrong blood.')
    replay(at_altar)
    click('#next');act('只焚血契')
    contract=ending('ash')
    assert js("state.endDate==='11.05'") and '手稿被火吞没' not in contract
    q.reload()
    assert js('state.variant')==contract
    replay(seven)
    route('焚骨殖','先烧掉')
    assert ending('ash')!=contract and js("state.endDate==='10.30'")
    replay(six)
    route('逃镇','丢下')
    road=ending('road')
    assert '叫他下车' not in road and '皮箱' in road
    for exhibit,missing in [(4,'检单'),(7,'拓')]:
        replay(seven)
        obs(exhibit,0)
        route('报案','指认玛丽')
        report=ending('lost')
        assert missing in report and '尚无物证' not in report,report
    print('AC-05 · separate ashes, walk on foot, two single-item police outcomes.')
    replay(six)
    js("()=>{enterScene(4);investigate(4,3)}")
    act('举灯凑近')
    desk()
    scene(7);act('查看女仆')
    assert '十七日' in text()
    act('追问湖边')
    assert js("hasWitness('followup') && hasWitness('maid')")
    desk()
    route('报案','指认玛丽')
    testimony=ending('law')
    replay(six)
    route('报案','指认玛丽')
    assert ending('law')!=testimony
    replay(six)
    for i in (2,5,8):
        scene(i)
        assert js('i=>inside.textContent.includes(places[i].line)',i),text()
        desk()
    print('AC-06 · witness follow-up adds independent evidence and outcome, first conversations preserved.')
    replay(six)
    js('()=>{state.sight=97;enterScene(4);investigate(4,3)}')
    assert '100' in text() and '不可逆' in text()
    capture('risk')
    act('移开目光')
    assert js('state.sight===97 && !state.ending')
    js('investigate(4,3)')
    act('举灯凑近')
    ending('eyes')
    replay(six)
    js('()=>{state.oil=23;state.san=26;begin()}')
    act('启程');act('查看提灯')
    q.reload()
    act('划亮火柴')
    assert js("state.oil===10 && state.phase==='choice' && state.san===25")
    js('()=>{state.until=1;tick()}')
    assert ending('bell')!=door
    print('AC-07 · irreversible risk, cancellation, lamp recovery and distinct timeout.')
    # Letter 12 cannot reveal a fold on a retained copy after the lamp timeout.
    js('()=>{state={...fresh(),reduce:true};go(9);shut();board()}')
    obs(10,0)
    assert not js("state.cards[0].text.includes('三年')")
    js("()=>{settle(0,0,100);state.until=1;tick()}")
    act('重返第二幕');click('#close')
    for site in (0,4):
        obs(site,0)
        click('#next')
    q.reload()
    assert js("state.at===11 && !state.cards[0].text.includes('三年') && !cardHeld(state.cards[0])")
    obs(10,0)
    assert js("state.cards.length===3 && state.cards[0].text.includes('三年') && cardHeld(state.cards[0])")

    # Extinguished while looking at an apparition. Reading it after relighting is free.
    replay(six)
    js('()=>{state.san=44;state.sight=83;state.oil=3;enterScene(4);investigate(4,3)}')
    act('举灯凑近')
    q.reload()
    act('划亮火柴')
    assert '女仆' in text(),text()
    assert js("state.san===29 && state.sight===90 && state.oil===2 && state.cards.filter(c=>c.object==='4-3').length===1")
    assert q.locator('[data-pin="3"].done').count()==1
    # On October 29 the same sight cap can also be reached *after* travelling to the ritual.
    for mode in ('travel','accuse','field'):
        replay(six)
        js("()=>{state.san=45;state.sight=95;state.breaks=1}")
        if mode=='field':
            js('settle(0,5)')
        elif mode=='travel':
            js('state.san=36')
            click('#next')
            assert '不可逆' in text()
            act('启程')
        else:
            route('报案','指认德鲁伊')
        ending('eyes')
        assert js('state.endDate')==('10.29' if mode=='field' else '10.30')
    print('AC-08 · restart, interrupted deep inspection, October 29 vs 30 sight-cap timestamps.')
    # Check 32 cards, all 496 combinations and reversed ordering.
    js("""()=>{
      state={...fresh(),reduce:true,calm:true};go(14);
      for(let i=0;i<11;i++){
        enterScene(i);
        for(let j=0;j<3;j++){investigate(i,j);shut()}
      }
      desk()
    }""")
    assert js('state.cards.length===32 && state.sight===83')
    comparisons=js("""()=>{
      const set=new Set();let checked=0;
      for (const a of state.cards) for (const b of state.cards){
        if(a.id>=b.id)continue;
        const result=compareCards(a,b);
        if(result.length!==3||!result.every(Boolean)||JSON.stringify(result)!==JSON.stringify(compareCards(b,a)))throw Error([a.id,b.id,result]);
        if(kind(a,b)>=0&&kind(a,b)<3)set.add(kind(a,b));
        checked++;
      }
      return [checked,set.size];
    }""")
    assert comparisons==[496,3],comparisons
    print('All 496 physical/observation pairs are symmetric and give feedback.')

    # Include original excerpts, statements and the lake vision in the rule audit.
    reached=js("""()=>{
      for(const [page,para,text] of excerptFacts){
        if(!letters[page][para].includes(text))throw Error(text);
        addCard({page,text,date:letters[page][0]});
      }
      for(const [id,text] of Object.entries(caseTestimony))
        recordWitness(id,witnessTitles[id],text,'10.24');
      state.seen['4-3']=true;
      addCard({object:'4-3',date:'10.18',...clueAt(4,3)});
      const held=new Map(state.cards.map(c=>[pairSource(c),c]));
      state.san=30;
      for(const [i,[first,second]] of pairs.entries()){
        const a=held.get(first),b=held.get(second);
        if(kind(a,b)!==i||kind(b,a)!==i)throw Error('Cannot match '+first+' / '+second);
        recover('pair'+i,6);
      }
      return [pairs.length,state.san];
    }""")
    assert reached==[28,48],reached
    print('28 rule pairs can be matched from their sources. Sanity recovery capped at 18.')


if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('HANWICK_BROWSER') or None)
        q=b.new_page(offline=True,viewport={'width':1366,'height':820})
        q.set_default_timeout(8500)
        errors=[]
        q.on('pageerror',lambda e: errors.append(str(e)))
        q.on('requestfailed',lambda r:errors.append(r.url[:100]))
        q.on('request',lambda r:errors.append(r.url[:80]) if r.url.startswith('http') else None)
        q.on('console',lambda msg:errors.append(msg.text[:200]) if msg.type=='error' else None)
        try:
            q.goto(URL)
            run(q)
            assert not errors,errors
        except Exception:
            print(errors,q.inner_text('#inside')[:480])
            raise
        finally:
            b.close()
