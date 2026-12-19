from browser import q,c,close,errors,js,b,p,act
def run(t): return js('()=>{'+t+'}')
run("""state.reduce=true; go(9);go(10);go(11);shut();
 addFact('register','集会名册','', ['改誓词','玛丽夫人']);addFact('motive','伊芙琳 · 誓词','');addFact('autopsy','复验书',''); addFact(7,'洋地黄检单','');rewrite(11,0);shut();
 const t=letterBody(11).find(x=>x.includes('亲眼看见玛丽将矮脚杯递给里昂'));
 clipText(t);shut();caseLedger()""")
def fill(i,who,what,*proof):
 c('[data-rec="'+str(i)+'"]')
 for kind,text in [('who',who),('what',what)]+[('proofs',v) for v in proof]:
  q.locator(f'[data-slot="{kind}"]').filter(has_text=text).first.click()
 act('核验并签字')
 assert js('confirmed('+str(i)+')'),q.inner_text('#inside')
print('black cloth cards filtered',q.locator('[data-slot="proofs"]').count(),js('available().length'))
c('#expandProofs')
assert q.locator('[data-slot="proofs"]').count()==js('available().length')
fill(0,'玛丽夫人','递酒','窗外证词','摘句')
fill(3,'玛丽夫人','改誓词','集会名册','伊芙琳 · 誓词')
act('质询室');act('霍夫曼');act('签署指控')
assert js('state.charge && held("charge")')
close();run('rewrite(11,1);shut()')
assert js('!confirmed(0) && confirmed(3) && !state.charge && !held("charge") && state.pendingCharge')
q.reload()
assert js('state.pendingCharge && !state.charge && !held("charge") && state.drafts[0].proofs.join()==="window"')
run('rewrite(11,0);shut()')
assert js('!confirmed(0)&&!state.charge&&state.pendingCharge')
run('question("maid")');act('追问');close();run('caseLedger(0)')
q.locator('[data-slot="proofs"]').filter(has_text='女仆口供').first.click(); act('核验并签字')
assert js('confirmed(0)&&!state.charge&&state.pendingCharge')
act('找霍夫曼重新递交');act('重新签署指控')
assert js('held("charge")&&state.charge&&!state.pendingCharge')
close();run('rewrite(11,1);shut()')
assert js('held("charge")&&confirmed(0)&&state.charge&&!state.pendingCharge')
print('resubmission, non-affected ledger OK')
assert run("""
addFact('v5-cup','补证','')
const d={who:'玛丽夫人',what:'递酒',proofs:['maid','v5-cup']}
if(recordValid(0,d)) return false
d.proofs=['window','v5-cup']; state.signed[0]=d;
if(!confirmed(0))return false
card('v5-cup').retired=true;
if(!reconcileCharge()||state.charge||!state.pendingCharge||confirmed(0))return false
state.cards.find(c=>c.id==='v5-cup').retired=false
return !confirmed(0)
""")
print('v5-cup OK')
assert run("""
state.at=17;state.page=17;state.changes[17]=0
const d={who:'玛丽夫人',what:'改誓词',proofs:['register','m17']}
state.signed[3]=d;if(!confirmed(3))return false;
state.changes[17]=1;reconcileCharge();if(confirmed(3))return false
state.changes[17]=0;return !confirmed(3)
""")
print('m17 OK')
assert not errors,errors
print('OK')
b.close();p.stop()
