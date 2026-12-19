"""Controlled state for testing large changes, stale leads and touch gestures."""
from browser import q,c,close,errors,js,b,p,act,snap
def run(t):return js('()=>{'+t+'}')
run("state.reduce=true;go(6);showPage(4);rewrite(4,1)")
q.set_viewport_size(dict(width=390,height=844))
q.tap('.carbon')
assert '我回了帖' in q.inner_text('#inside')
act('看第 07')
assert '一早' in q.inner_text('#inside') and '灯灭前' in q.inner_text('#inside')
act('翻到现稿')
q.tap('#sub')
assert js("state.layer.kind==='THREAD'")
snap('mobile-pair')
assert js("inside.scrollWidth<=inside.clientWidth+1"),js("[inside.scrollWidth,inside.clientWidth]")
q.tap('[data-read="0-1"]');q.tap('[data-read="1-0"]');q.tap('.compareNow')
assert js("threadStatus('bell')==='compared' && !held('v5-bell')")
close()
run("""go(9);go(10);go(11);go(12);go(13);go(14);
for(const id of forkIds){let f=forks[id];addFact(f.site,'现场','');}
for (let i of [11,12]){showPage(i);rewrite(i,0);rewrite(i,1)}
for (const [id,f] of Object.entries(forks)) {
 state.threads[id].pick=f.key.slice();openThread(id);compareHistory(id);attestThread(id);shut();
}
state.signed[0]={who:'玛丽夫人',what:'递酒',proofs:['window','v5-cup']};
sendWarning()""")
act('交给灰灰');close()
assert run("advanceTime();return watchReady() && confirmed(0) && haveRope()")
run('showPage(4);rewrite(4,0)')
assert js("!watchReady() && !state.replies.some(m=>m.watch) && threadStatus('bell')==='stale' && confirmed(0) && haveRope()")
run("state.ink=0;showPage(12);rewrite(12,0);showPage(11);rewrite(11,0)")
assert js("!haveRope() && !confirmed(0) && !held('v5-cup') && !held('v5-bell') && !held('v5-lock')")
q.reload()
assert js("forkIds.every(id=>threadStatus(id)==='stale')")
run("openThread('cup')")
act('请女仆')
c('[data-depose="serve"]');c('[data-depose="seal"]');c('[data-depose="attest"]')
assert js("held('v5-cup') && !confirmed(0)")
close()
run("state.ink=65;showPage(8);tab(2)")
q.tap('#wetMemo')
act('取第二处');act('比对 · 湖底');close()
assert js("knowsWetInk()")
assert '湖底的笔迹' in q.text_content('#wetMemo')
assert not errors,errors
print('Touch, revision archive, stale histories, rescinded rescue orders, re-attestation, handwriting OK')
b.close();p.stop()
