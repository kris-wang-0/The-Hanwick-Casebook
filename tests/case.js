// Run the actual story and rules without a browser. Check every reachable edit state.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const ctx = vm.createContext({
  structuredClone,
  matchMedia: () => ({ matches: true }),
  localStorage: {
    setItem() {},
    getItem() {
      return null;
    },
  },
  assert,
  console,
});
for (const f of ['data/story.js', 'data/reading.js', 'js/logic.js'])
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
vm.runInContext(
  `
function playToEnd(){
 s=fresh();
 for(let p=5;p<=18;p++){
 s.page=p;s.last=p;
 if(hearings[p]){s.helped[p]=true;assert.equal(answer(p,hearings[p].answer),8)}
 if(p===9)identify('nine',6);
 if(p===14){s.autopsy=true;gift('autopsy',12);truth()}
 if([5,8,14].includes(p))assert(rewrite(p,1));
 if(p===16){
 s.page=13;
 assert.equal(rewrite(13,1),false);
 s.pen=1;
 assert(rewrite(13,1));
 identify('order',1);
 s.page=16;
 }
 if(p===17){s.pen=2;assert(rewrite(17,1));}
 if(p===18){assert(rewrite(18,1));identify('lake18',6)}
 }
}
playToEnd();
assert(isDeep());assert(caseReady());assert(rescued());
const full=structuredClone(s);
const ids=new Set();
for(let r=0;r<3;r++)for(let c=0;c<4;c++){
 s=structuredClone(full);
 if(!r)delete s.edits[14];
 seal(r,c);
 ids.add(s.ends[0]);
 assert.equal(s.ending.c,c);assert.equal(s.ending.r,r);
}
assert.equal(ids.size,12);
for(let mask=0;mask<64;mask++){
 s=structuredClone(full);s.edits={};s.ghosts={};
 Object.keys(changes).forEach((key,i)=>{if(mask&(1<<i))s.edits[key]=true});
 const all=letters.slice(1).map((_,i)=>read(i+1).lines.join(' '));
 assert(all[9].includes('里昂·格雷死在湖边'));
 assert(all[9].includes('袖边竟全是一样的'));
 assert(hearings[11].choices[0][1].includes('十月三日'));
 assert(all[11].includes('洋地黄叶毛'));
 if(s.edits[5]){
 assert(all[5].includes('在书房'));
 assert(!all[5].includes('我在四日晚的宴会上'));
 }
 assert.equal(all[14].includes('一个不少'),rescued());
}
s=structuredClone(full);s.page=14;s.ghosts[14]=true;assert(!rescued());
assert(read(15).lines.at(-1).includes('正门'));
identify('lake14',6);assert(rescued());
const before=s.ink;identify('lake14',6);assert.equal(s.ink,before);
s=fresh();s.page=13;s.pen=1;assert(!rewrite(13));s.page=17;s.pen=2;assert(!rewrite(17));
s=fresh();assert(rewrite(5,1));assert.equal(s.ink,15);assert(!rewrite(5,1));s.last=s.page=6;
assert.equal(answer(6,0),-5);assert.equal(s.errors[6],1);
assert.equal(answer(6,0),undefined);assert.equal(s.ink,10);
assert.equal(answer(6,1),13);assert.equal(s.ink,23);answer(6,1);assert.equal(s.ink,23);
assert(!remembers(13));
s=fresh();s.page=6;
answer(6,0);answer(6,2);assert.equal(s.ink,10);
assert.equal(answer(6,1),13);assert.equal(s.ink,23); // Recover the most recent error only.
s=fresh();s.page=6;answer(6,0);wetInk=null;
assert.equal(answer(6,1),8);assert.equal(s.ink,23);
s=fresh();s.page=6;s.ink=98;assert.equal(answer(6,1),2);assert(remembers(13));
s=fresh();s.page=9;assert.equal(identify('nine',0),false);
assert.equal(identify('nine',4),false);assert.equal(identify('nine',6),8);
assert.equal(s.ink,28);assert.equal(identify('nine',6),undefined);
for (const method of ['sample','signed','caught']) {
 for(const roll of [0,1]){
  s=fresh();rewrite(5,1);s.last=14;s.page=8;rewrite(8,1);
  if(method==='sample'){s.page=9;identify('nine',6)}
  s.page=14;
  if(method==='signed')answer(14,2);
  const prev=s.ink;
  rewrite(14,roll);
  assert.equal(diverted(),method==='caught');
  if(diverted()){
    assert(!rescued());assert.equal(s.ink,prev-5);
    assert.equal(identify('lake14',6),10);
  }
  assert(rescued());assert.equal(s.ink,prev+5);assert.equal(s.gifts.lake14,true);
  assert.equal(identify('lake14',6),undefined);assert.equal(s.ink,prev+5);
  const narration=read(14).lines.join('');
  assert(narration.indexOf('汤姆') < narration.indexOf('灰灰绕着'));
  s.page=18;seal(1,0);assert.equal(s.ending.seal,method);
 }
}
// All dispatch/guide/seal combinations must have a finite, non-farming path back from XV.
for (const sent of [false,true]) for (const map of [false,true]) for (const guide of [false,true]) {
 for (const protection of ['sample','signed','none']){
  s=fresh();s.last=15;s.ink=60;
  if(map)s.edits[8]=true;
  if(guide)s.heard[11]=1;
  if(protection==='sample')s.verified.nine=true;
  if(protection==='signed')s.heard[14]=2;
  if(sent){s.page=14;assert(rewrite(14,1))}
  s.page=15;s.pen=1;
  const original=rescued();
  assert.equal(original,sent && (map||guide) && protection!=='none');
  assert.equal(read(17).lines[1].includes('找不到一条缝'),!original);
  assert(witnessVigil());assert(!witnessVigil());
  let steps=0;
  while (rescueGap()){
   const gap=rescueGap();assert(++steps<=3);
   assert(signPast(gap));assert(!signPast(gap));
   assert.equal(s.page,15);assert.equal(s.pen,1);
   assert.equal(witnessVigil(),rescued());assert(!witnessVigil());
  }
  assert(rescued());assert.equal(s.rescueChanged,!original);
  assert(read(17).lines[1].includes('只划去了里昂'));
  assert.equal(s.ink,60-5+(map||guide?0:-5)+10);
 }
}
s=fresh();s.ink=5;assert(!rewrite(5));assert(s.ending.dry);assert(!s.edits[5]);
s=fresh();s.ink=4;assert(!rewrite(5));assert.equal(s.ink,4);assert(!s.ending);
console.log('OK · 64 edit sets, 24 rescue paths, 12 verdicts, stable facts, ordinary route, intercepted mail, rally, ink limits, seals, handwriting costs, pen locks and dry ink');
`,
  ctx,
);
