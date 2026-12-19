"""V5.0.1 regression. Controlled checkpoints, real cards, dialogs and witness controls."""
from browser import q, js, c, act, close, snap, errors, b, p

def run(code):
    return js('() => {' + code + '}')

def scene(i, at=11):
    run(f"""shut();state={{...fresh(),reduce:true}};go(9);go({at});shut();
        state.moon=5;enterScene({i});""")

def pin(i):
    c('#observe')
    c(f'.hot[data-pin="{i}"]')

def show(label):
    q.locator('[data-show]').filter(has_text=label).first.click()

def status():
    return js('[state.oil,state.san,state.sight,state.exposed]')

def text():
    return q.inner_text('#inside')

# Even the brightest moon and high sight cannot manufacture a fourth item.
scene(1, 14)
assert run("""state.sight=74; state.moon=7;
  for(let i=0;i<11;i++) {
    enterScene(i);
    const before=JSON.stringify(state);
    investigate(i,3);
    if(before!==JSON.stringify(state) || document.querySelector('#silhouette') ||
        document.querySelectorAll('.hot').length!==3 ||
        document.querySelector('[data-pin="3"]') || $('sentence').textContent.includes('重影')) return false;
  }
  enterScene(11);
  return document.querySelectorAll('.hot').length===4;""")
run('enterScene(1)')
c('#observe')
snap('study')
q.locator('#choices button').filter(has_text='调查清单').click()
assert '重影' not in text() and q.locator('#inside button').count()==3
act('壁炉')
assert js('state.san===60') and '木束' not in text()
print('11 sites, study list, home and invalid pins OK')

scene(4)
pin(2)
assert '看水里' not in text()
run('shut();state.changes[7]=0;state.moon=2;investigate(4,2)')
assert '看水里' not in text()
run('shut();state.moon=5;investigate(4,2)')
assert '看水里' in text()
before=status()
act('看水里')
snap('thread-risk',390,844)
act('移开目光')
assert status()==before and not js('held("waterThread")')
run('state.oil=3;investigate(4,2)')
act('看水里')
assert q.locator('#inside button').filter(has_text='掷骰').is_disabled()
run('shut();state.oil=100;state.san=7;investigate(4,2)')
act('看水里');act('掷骰');act('取消')
assert not js('held("waterThread")') and status()[1]==7
run('state.san=60;Math.random=()=>0;investigate(4,2)')
act('看水里');act('掷骰')
assert status()==[97,53,36,30] and '两针短' in text()
q.reload()
assert q.locator('.stitches').count()==1 and '两针短' in text() and not js("proof('waterThread')")
snap('thread-private')
act('问女仆')
assert '两短一长' in text() and js("held('mender')&&!held('maid')")
assert '水里的针脚' not in text()
q.set_viewport_size({'width':1024,'height':700})
run("shut();investigate(4,2)")
assert '看水里' not in text() and status()==[97,53,36,30]
run("shut();caseLedger(1)")
assert '水里的针脚' not in text()
for kind, name in [('who','两家'),('what','共用袖纹'),('proofs','黑布'),('proofs','袖边纸样')]:
    q.locator(f'[data-slot="{kind}"]').filter(has_text=name).first.click()
act('核验并签字')
assert js("confirmed(1)&&!held(4)")
run("shut();investigate(4,0);shut()")
assert not js("recordValid(1,{who:'两家',what:'共用袖纹',proofs:['4','mender']})")
assert js("recordValid(1,{who:'两家',what:'共用袖纹',proofs:['4','cloth']})")
print('Optional roll, costs, cancel, danger, archive, reload, witness and physical evidence OK')

scene(4)
run("state.changes[9]=1;readCard('cloth')")
act('问女仆')
assert js("held('mender')&&!held('waterThread')")
scene(4)
pin(1)
assert js("state.san===60")
run("question('drug')")
show('紫花')
assert '深斑' in text() and js('trustOf("drug")===50')

for first in (0,2):
    scene(7)
    pin(first)
    assert '核对杯盒' not in text()
    close();pin(2-first)
    assert '核对杯盒' in text() and js('state.san===60')
    snap('pharmacy')
    act('核对杯盒')
    assert js("held('sealNote')&&!held('maid')&&!held('autopsy')")
    assert '签名' in text() and '核对杯盒' not in text()
    act('换人质询');act('送酒女仆');show('收件簿核签');show('收件簿核签')
    assert '七号矮脚杯' in text() and js("trustOf('maid')===50&&held('maid')")
    assert not js("recordValid(0,{who:'玛丽夫人',what:'递酒',proofs:['maid','sealNote']})")
    assert not js("recordValid(0,{who:'玛丽夫人',what:'递酒',proofs:['window','sealNote']})")
print('No-roll seam route, violet flower and receipt in both orders OK')
scene(4)
run("state.ink=45;state.changes[7]=0;showPage(7);renderText()")
assert js("!document.querySelector('.whisper') && document.querySelector('#wetMemo')!==null")
run("chant(['三重螺旋','湖底','洋地黄'])")
assert js("held(sleeveVoice) && !proof(sleeveVoice)")
act('问女仆')
assert js("held('mender')")
print('Chant leads to the right question, no repeated whisper OK')

for first in (0,1):
    scene(8,12)
    pin(first)
    assert not js('held("bell")')
    close();pin(1-first)
    assert '水下刚敲' in text()
    q.reload()
    assert '水下刚敲' in text() and js('!proof("bell")&&state.cards.filter(c=>c.id==="bell").length===1')

scene(1)
run("""for (let i=0;i<11;i++){
  addFact(i+'-3','重影 · '+sites[i][1],'问管家木束的用处。',[],'d100');
  state.seen[i+'-3']=true;
}
state.seen['7-2']=true;
addFact('7-2','白帘','艾拉');
state.trust.fred=20;state.rolls['1-3']={pass:true};
state.layer={kind:'CARD',id:'1-3'};save()""")
q.reload()
assert '私记' in text() and '木束' not in text() and '质询' not in text()
act('返回证物簿')
assert q.locator('[data-private]').count()==12
run("question('fred')")
assert '重影' not in text() and js("!proof('1-3')&&trustOf('fred')===20&&state.rolls['1-3'].pass")
q.reload()
assert js("state.cards.filter(c=>c.private).length===12&&held('cloth')")
run("shut();enterScene(7);investigate(7,2)")
assert '收件存根' in text()
print('Abbey anomaly in both orders, V5.0.0 archive and restored dialogs OK')
assert not errors, errors
b.close()
p.stop()
