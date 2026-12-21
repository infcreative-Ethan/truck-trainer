const assert=require('node:assert/strict');
const T=require('../app/src/main/assets/physics.js');
// Each tuple is [meters, front-wheel steering degrees]. Reverse through a
// collision-checked route and verify every intermediate pose is valid.
const routes={
  forwardStop:[[16.9,0]],
  forwardOffset:[[7,30],[7,-30],[7,0]],
  offset:[[10,0],[6,25],[6,-25]],
  alley:[[12,0],[Math.PI/2*T.D.wheelbase/Math.tan(T.rad(35)),35],[1,0]],
  angled:[[12,0],[Math.PI/4*T.D.wheelbase/Math.tan(T.rad(35)),35],[2,0]],
  parallel:[[10,0],[6,25],[6,-25]]
};
for(const [id,route] of Object.entries(routes)){
 const sc=T.scenario(id),s=T.initial(id);s.v=id.startsWith('forward')?1:-1;
 for(const [distance,steer] of route){
  s.steer=T.rad(steer);
  for(let t=0;t<distance;t+=.02){
   T.integrate(s,Math.min(.02,distance-t));
   assert(!T.collision(s,sc),id+' route has clearance');
   assert(Math.abs(T.wrap(s.theta-s.phi))<T.rad(75),id+' route has articulation clearance');
  }
 }
 assert(T.fits(s,sc.goal),id+' route can park');
 s.v=0;
 for(let i=0;i<60;i++)T.step(s,1/60,{brake:true},sc);
 assert(s.complete,id+' completes after stop');
 console.log(id+': collision-free route reaches parked state.');
}
