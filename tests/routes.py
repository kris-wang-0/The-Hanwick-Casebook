"""Check branch cutoffs, ink invariants and all endings offline (controlled checkpoints)."""
from browser import q,js,c,act,close,snap,errors,b,p
def run(s):
 return js('()=>{'+s+'}')
def new(n=14):
 run(f'shut();state={{...fresh(),reduce:true}};go({n});shut()')
def log(title):
 print(title,js('[state.oil,state.san,state.sight,state.ink,state.exposed,state.ending]'))
def expect(key):
 assert js('state.ending')==key,(key,q.inner_text('body')[-260:])
 assert len(q.locator('.outcomes div').all())==2
def stage(route,detail,expected=None):
 run('begin()');act('启程');act(route);act(detail)
 if expected:expect(expected)
def collect(i,j=0):
 run(f'const i={i},cost=fare(i); if(!state.trips.includes(i))state.trips.push(i);enterScene(i,false,cost);investigate(i,{j});shut();desk()')
def visit_all(ids):
 for i in ids:collect(i)
for r,d,e in [('逃镇','乘驿车','home'),('逃镇','徒步','road'),('报案','弗雷德','false'),('报案','玛丽','lost'),('救人','登船','boat'),('救人','经柴房','bell'),('焚骨','先烧掉','ash')]:
 new();stage(r,d,e)
new();collect(4);collect(7);stage('报案','玛丽','law');log('police')
new();collect(3);stage('救人','经柴房','bell')
new();collect(3,2);stage('救人','经柴房')
assert js('state.rescued&&state.at===15')
run('go(17);burn()');act('尝试');expect('debt');log('rescue only')
for target in ['still','echo','ash','debt']:
 new();visit_all([6,1,3,2,5,9,8]);stage('焚骨','护住');run('go(17);burn()')
 if target=='ash':act('只烧原契')
 elif target=='debt':act('改用')
 else:act('以两家');act('用约翰' if target=='still' else '喘口气')
 expect(target)
 if target=='still':log('ritual only')
new();run('state.sight=97;enterScene(2);investigate(2,0)');act('取消');assert not js('held(2)')
run('investigate(2,0)');act('确认继续');expect('eyes')
new();run('state.san=11;begin()');act('启程');act('确认继续');expect('eyes')
new();run("state.phase='choice';state.until=1;tick()");expect('bell')
print('All twelve endings and warnings OK')
new(0)
for i in range(18):
 run(f'go({i});shut();state.oil=99;state.san=90;state.ink=0;state.exposed=0;')
 if i==14:collect(2)
 for j in range(js(f'margins[{i}].length-2')):
  if i==4 and j==0:
   run('rewrite(4,0)')
   assert js('!state.ink && choice(5)==null')
   continue
  run(f'rewrite({i},{j});shut()')
  assert js(f"choice({i+1})==={j}&&letterBody({i}).includes(edited({i+1})[1])"),(i,j)
  assert js("keyWords[state.at].every(w=>letterBody(state.at).some(t=>t.includes(w)))"),(i,j,js("keyWords[state.at].filter(w=>!letterBody(state.at).some(t=>t.includes(w)))"))
  assert '{' not in q.inner_text('#letter')
  if i>=9:assert js("letterBody(9).join('').includes('布上三道弯线')")
print('All annotations, hard facts and word anchors OK')
new(9);run("state.ink=90;rewrite(9,1)")
assert js("state.knock");q.reload();act('关灯');assert not js('state.knock')
new(9);run("dispatchBird(0);");act('小黑');assert js('state.post.length===1&&state.exposed===30')
run("advanceTime()");assert js('state.replies.length===1')
new(11);run("state.moon=5;state.ink=38;state.words=['洋地黄','三重螺旋','湖底'];chant(state.words)")
assert js("state.ink===48&&state.cards[0].text.includes('袖口')")
new(9);run("state.changes[7]=0;state.moon=5;enterScene(4);Math.random=()=>0.99;investigate(4,2)");act('看水里');act('掷骰')
assert js("!state.rolls.waterThread.pass&&card('waterThread').text.includes('断线')&&!proof('waterThread')")
q.reload();assert js("state.sight===36")
new(9);run("go(14);state.changes[7]=0;state.moon=7;enterScene(4);Math.random=()=>0.001;investigate(4,2)");act('看水里');act('掷骰')
assert js("state.rolls.waterThread.pass && state.knock");q.reload();act('隔门听完')
assert js("!state.knock && state.layer?.id==='waterThread' && !state.knockNote")
new(9);run('state.oil=1;enterScene(4,false,6)');act('休息');assert js("state.oil===40&&state.screen==='DESK'")
new(11);run("addFact('window','x','x');rewrite(11,0);state.signed[0]={who:'玛丽夫人',what:'递酒',proofs:['window','m11']}")
assert js('confirmed(0)')
run('rewrite(11,1)');assert not js('confirmed(0)')
assert not js("recordValid(0,{who:'玛丽夫人',what:'递酒',proofs:['window','window']})")
new(11);run('state.moon=4;save()')
c('#gear');act('存档');act('存入 01');act('读取 01');act('确认读取')
assert js('state.moon===3')
q.reload();assert js('state.moon===3')
assert not errors,errors
print('Ink, exposure, dice, failure leads, source independence, load OK')
b.close();p.stop()
