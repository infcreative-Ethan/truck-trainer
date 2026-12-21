const assert=require('node:assert/strict');
const T=require('../app/src/main/assets/physics');
let total=0;
for(const feet of [40,48,53]){
 let last=0;
 for(const pos of [-1,0,1]){
  const d=T.configure(feet,pos);
  assert(Math.abs((d.trailerFront-d.trailerRear)/.3048-feet)<.02);
  assert(d.axle>last&&d.axle+1.2<-d.trailerRear);last=d.axle;
  for(const id of Object.keys(T.settings)){
   const sc=T.scenario(id),s=T.initial(id,sc);
   assert(!T.collision(s,sc)&&!T.fits(s,sc.goal),id);
   if(id==='free')continue;
   const demo=T.demo(id,sc);assert(demo,feet+' '+pos+' '+id);
   const end=demo.samples.at(-1);
   assert(T.fits(end,sc.goal));
   if(id==='depot'){
    assert(Math.abs(T.hitch(end).x+d.trailerRear-4.1)<.001);
    assert(!T.fits({...end,x:end.x+.5},sc.goal));
   }
   if(sc.obstacles.length&& !sc.road)assert(T.collision({...end,y:sc.obstacles.at(-1).y+1},sc));
   total++;
  }
  for(const id of T.variantIds){
   const v=T.variantScenario(id,2171);
   assert(T.demo(id,v));
  }
  const s=T.initial('straight');s.engine=false;T.step(s,.05,{gas:1},T.scenario('straight'));assert.equal(s.v,0);
  const p=T.predict(s,T.scenario('straight'))[0];assert(Math.abs(p.hx-p.ax-d.axle)<.001);
 }
}
for(const turns of [4,5,6]){
 const a=T.rad(20);
 assert(Math.abs(T.unwind(a,turns,-1,.1,false,true)-a)<1e-9);
 assert(T.unwind(a,turns,2,.1,false,true)<a);
 assert(T.unwind(-a,turns,0,.1,true,false)>-a);
 assert.equal(Math.abs(T.unwind(a,turns,0,4,true,false)),0);
}
assert.throws(()=>T.configure(65,9));T.configure();
console.log(total+' vehicle/course pairs verified, plus 45 variants and steering/ignition checks.');
