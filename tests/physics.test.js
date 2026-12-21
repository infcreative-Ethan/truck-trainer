const assert=require('node:assert/strict');
const T=require('../app/src/main/assets/physics.js');
const dt=1/60;
for(const turns of [4,5,6]){
  assert(Math.abs(T.roadFromWheel(turns*Math.PI,turns)-T.MAX_STEER)<1e-12);
  assert(Math.abs(T.wheelFromRoad(T.MAX_STEER,turns)-turns*Math.PI)<1e-12);
  assert(Math.abs(T.roadFromWheel(T.rad(360),turns)/T.RAD-70/turns)<1e-9);
  assert(T.roadFromWheel(999,turns)===T.MAX_STEER);
}
{
 const [outer,inner]=T.frontAngles(T.rad(25));assert(inner>outer&&outer>0);
 const [inside,outside]=T.frontAngles(-T.rad(25));assert(Math.abs(inside)>Math.abs(outside));
}
function ticks(s,sc,n,gas=true,brake=false){for(let i=0;i<n;i++)T.step(s,dt,{gas,brake},sc);}
for(const id of Object.keys(T.settings)){
  const s=T.initial(id),sc=T.scenario(id);
  assert(!T.collision(s,sc),id+' starts in clearance');
  assert(!T.fits(s,sc.goal),id+' does not begin completed');
}
{
 const sc=T.scenario('straight'),s=T.initial('straight');
 ticks(s,sc,530);
 ticks(s,sc,90,false,true);
 assert(s.complete,'straight backing can finish');
 assert(s.contacts===0,'straight backing has no collisions');
 assert(T.fits(s,sc.goal));
}
{
 const sc=T.scenario('free'),s=T.initial('free'),x=s.x;
 ticks(s,sc,120);
 assert(s.x<x&&Math.abs(s.theta)<1e-9&&Math.abs(s.phi)<1e-9,'straight reverse');
 assert(!T.gear(s,'D'),'reject moving shift');
 ticks(s,sc,90,false,true);assert(T.gear(s,'D'));assert.equal(s.adjustments,1);
 const x2=s.x;ticks(s,sc,90);assert(s.x>x2,'forward shift');
}
{
 const sc=T.scenario('free'),s=T.initial('free');s.steer=T.rad(25);
 ticks(s,sc,120);assert(s.theta<0,'reverse right steering rotates tractor counterclockwise');
 assert(Math.abs(T.wrap(s.theta-s.phi))>T.rad(5),'trailer articulates');
 const h=T.hitch(s),b=T.bodies(s)[1];assert.equal(b.x,h.x);assert.equal(b.y,h.y);
}
{
 const sc=T.scenario('free'),s=T.initial('free');
 ticks(s,sc,2500);assert(s.contacts>0,'boundary collision registered');
 assert(Math.abs(s.v)<.001,'boundary stops movement');assert(!T.collision(s,sc),'no penetration');
}
{
 const sc=T.scenario('free'),s=T.initial('free');s.steer=T.MAX_STEER;
 ticks(s,sc,5000);assert(Math.abs(T.wrap(s.theta-s.phi))<T.rad(75.001),'articulation limiter');
}
{
 const s=T.initial('straight'),sc=T.scenario('straight'),copy=JSON.stringify(s);
 assert(T.predict(s,sc).length>10,'predict path');assert.equal(JSON.stringify(s),copy,'prediction side-effect free');
}
{
 const sc=T.scenario('free'),fast=T.initial('free'),slow=T.initial('free');
 for(let i=0;i<120;i++){T.step(fast,dt,{gas:1},sc);T.step(slow,dt,{gas:.35,limit:.4},sc);}
 assert(Math.abs(fast.v)>Math.abs(slow.v));assert(fast.distance>slow.distance);
 assert(T.clearance(fast,sc)>=0);assert(T.clearance(slow,sc)>=0);
}
for(const id of Object.keys(T.settings).filter(x=>x!=='free')){
 const sc=T.scenario(id),lesson=T.demo(id);assert(lesson&&lesson.samples.length>1,id+' demonstration');
 for(const p of lesson.samples){assert(!T.collision(p,sc),id+' collision-free demo sample');assert(Math.abs(T.wrap(p.theta-p.phi))<T.rad(75));}
 assert(T.fits(lesson.samples[lesson.samples.length-1],sc.goal),id+' demo reaches goal');
}
console.log('All physics tests passed: initial safety, steering, proportional pedals, collision, all target demonstrations and prediction.');
