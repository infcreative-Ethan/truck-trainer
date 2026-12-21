const assert=require('node:assert/strict');
const L=require('../app/src/main/assets/lab-model');
const cab=L.cab();
assert(!L.switchCab(cab,'engine'));
L.switchCab(cab,'power');L.switchCab(cab,'engine');
assert(!L.switchCab(cab,'power'));
L.tick(cab,10);assert.equal(cab.psi,130);assert.equal(cab.rpm,680);
for(const [k] of L.tasks.slice(2))assert(L.switchCab(cab,k));
assert(cab.done&&!cab.engine&&!cab.power&&!cab.wipe&&!cab.signal);
for(const detach of [false,true])for(const side of [-1,1]){
 const r=L.rig(detach,side);
 assert(!L.act(r,detach?'release':'back'));
 let count=0;
 while(!r.done&&count++<50){
  const next=L.hint(r);
  if(next==='support'){assert.equal(r.x,5);assert(!L.act(r,'forward'));}
  if(next==='blue')assert(!L.act(r,'red'));
  if(next==='release')assert(r.chocked&&r.legs===4&&!r.red&&!r.blue&&!r.electric);
  assert(L.act(r,next));
 }
 assert(r.done);assert.equal(r.index,detach?8:14);assert.equal(r.legs,detach?4:0);
 assert.equal(r.x,detach?0:8);assert.equal(r.y,0);assert.equal(r.chocked,detach);
 for(const k of ['locked','red','blue','electric'])assert.equal(r[k],!detach);
 assert(!L.act(r,'forward'));
}
for(const fault of L.faults){
 const a=L.sample(fault);assert.equal(a.length,4);
 assert.deepEqual(a.filter(v=>!v.normal).map(v=>v.id),fault==='normal'?[]:[fault]);
}
const c=L.cases();assert.equal(new Set(c.deck).size,5);
for(const k of c.deck){assert(!L.diagnose(c,k));c.seen=[0,1,2,3];assert(L.diagnose(c,k));}
assert(c.done&&c.rows.every(r=>r.actual===r.chosen));
console.log('Lab passed: 12 cab prompts, bilateral alignment, 14/8 steps, interlocks, five diagnostic cases.');
