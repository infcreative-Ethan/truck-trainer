const assert=require('node:assert/strict'),T=require('../app/src/main/assets/physics'),B=require('../app/src/main/assets/backing'),M=require('../app/src/main/assets/mirrors');
for(const f of [40,48,53])for(const a of [-1,0,1]){
 T.configure(f,a);
 const sc=T.scenario('straight'),s=T.initial('straight',sc);s.steer=.45;
 const before=JSON.stringify(s),r=B.compare(s,sc);
 assert.equal(JSON.stringify(s),before);
 assert.equal(r.travel,3);assert.equal(r.center,0);assert(r.future>r.now);
 const other=B.compare({...s,steer:-s.steer},sc);
 assert(Math.abs(other.hold+r.hold)<1e-6);
 const near={...s,x:-T.D.trailerRear+.25,steer:0};
 assert(B.compare(near,T.scenario('free')).travel<.5);
 for(const k of ['left','right']){
  const normal=M.camera(s,k),outer=M.camera(s,k,false,10);
  assert(Math.abs(outer.dir.y)>Math.abs(normal.dir.y));
  assert.deepEqual(outer,M.camera(s,k,false,18));
 }
}
T.configure();
const s=T.initial('straight');
const events=B.markers([0,1,2,3,4,5].map(i=>({...s,elapsed:i+10,contacts:i>2?1:0,clearance:i<1?1:.2,closest:'trailer',gear:i<2?'R':'D',v:i<2?-1:1,phi:i>2?1:0})));
assert.deepEqual(events.map(e=>e.title),['挂车近障','前进修正','碰撞','大夹角','最大夹角']);
assert.equal(events[2].time,3);assert.deepEqual(B.markers([]),[]);
console.log('Reverse response, cutoff, event grouping and independent mirror adjustment passed.');
