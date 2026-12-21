const assert=require('node:assert/strict');
const T=require('../app/src/main/assets/physics');
const M=require('../app/src/main/assets/mirrors');
const s=T.initial('straight'),l=M.camera(s,'left'),r=M.camera(s,'right'),f=M.camera(s,'front');
assert(l.origin.y<s.y&&r.origin.y>s.y);
assert(l.dir.x<0&&r.dir.x<0&&f.dir.x>0);
const center={x:s.x-18,y:s.y},a=M.project(l,center),b=M.project(r,center);
assert(a.x>.5&&b.x<.5);assert(Math.abs(a.x+b.x-1)<1e-10,'mirror inboard edges correspond');
assert(M.project(f,center)===null,'rear is not visible through windshield');
assert(M.project(l,{x:s.x+20,y:s.y})===null,'ahead of rear mirror');
assert(M.camera(s,'left',true).half>l.half);
const rotated={...s,theta:T.rad(90),phi:T.rad(90)};
const lr=M.camera(rotated,'left');assert(lr.origin.x>s.x&&lr.dir.y<0);
const hit=M.blockedBy({x:30,y:10},{x:15,y:22},T.bodies(s)[1]);
assert(hit,'ray across trailer footprint is obscured');
assert(!M.blockedBy({x:30,y:10},{x:15,y:10},T.bodies(s)[1]),'unobstructed side ray');
const segment=M.segment(l,{x:50,y:16},{x:10,y:16});assert(segment&&segment.every(p=>M.project(l,p)));
for(const p of M.panels(500,220,'left')){assert(p.w>0&&p.h>0);assert.equal(M.hitPanel(M.panels(500,220,'left'),p.x+p.w/2,p.y+p.h/2),p.id);}
assert(M.panels(500,220,'left')[0].w>M.panels(500,220,'left')[1].w);
for(const id of T.variantIds){
 const positions=new Set();let mirrored=0,angled=0,widths=new Set();
 for(let n=1;n<=80;n++){
  const seed=n*1000019,sc=T.variantScenario(id,seed),again=T.variantScenario(id,seed),pose=T.initial(id,sc),demo=T.demo(id,sc);
  assert(sc.variant&&sc.seed===seed,`${id} generated variation`);assert.deepEqual(sc,again,'seed reproducible');
  assert(!T.collision(pose,sc)&&!T.fits(pose,sc.goal));assert(demo&&demo.samples.length>2);
  for(const q of demo.samples){assert(!T.collision(q,sc));}
  assert(T.fits(demo.samples.at(-1),sc.goal));
  positions.add([pose.x,pose.y,pose.theta].map(x=>x.toFixed(3)).join(','));mirrored+=sc.mirrored?1:0;widths.add(sc.widthDelta);angled+=Math.abs(pose.theta)>.02?1:0;
 }
 assert(positions.size>30&&mirrored>0&&mirrored<80&&widths.size>1,`${id} varied positions, side and widths`);if(id!=='straight')assert(angled>0,`${id} varied approach angle`);
 console.log(id+': 80 deterministic random variants validated, '+positions.size+' unique starts, '+mirrored+' mirrored');
}
const risk=T.coachingRisk({...s,phi:T.rad(60)},T.scenario('free'));assert.equal(risk.kind,'articulation');
console.log('Mirror model tests passed: left/right orientation, camera visibility, ray occlusion, clipped segments, panel focus, 400 random-course demonstrations and coaching risk.');
