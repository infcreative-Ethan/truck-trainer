const assert=require('node:assert/strict'),T=require('../app/src/main/assets/physics'),A=require('../app/src/main/assets/sound-model');
for(const k of Object.keys(T.settings)){
 assert(A.calls[k]);
 const [en,zh]=A.command(k,T.scenario(k),true);
 assert(en.length>10&&zh.length>3&&!en.includes('{side}'));
 assert.equal(en.includes('horn'),k!=='free');
}
for(let i=1;i<80;i++){
 const sc=T.variantScenario('offset',i),words=A.command('offset',sc);
 assert(words[0].includes(sc.goal.y+sc.goal.h/2>sc.start.y?'right':'left'));
}
for(const turns of [4,5,6]){
 for(const dir of [-1,1]){
  let a=0,last={x:1,y:0};
  for(let i=1;i<=turns*36;i++){
   const th=dir*i*Math.PI/36,q={x:Math.cos(th),y:Math.sin(th)};
   a+=A.arc(last,q);last=q;
  }
  assert(Math.abs(T.roadFromWheel(a,turns)-dir*T.MAX_STEER)<1e-8);
 }
}
assert.equal(A.arc({x:0,y:1},{x:0,y:-1}),0);
assert.equal(A.arc(null,{x:0,y:1}),0);
const s={gear:'R',engine:true,park:false};
let p=A.events(null,s,0);assert.deepEqual(p.out,['reverse']);
p=A.events(p,s,.5);assert.deepEqual(p.out,[]);
p=A.events(p,s,1.2);assert.deepEqual(p.out,['reverse']);
p=A.events(p,{...s,lowAir:true,indicator:'left',brakeLight:true},1.3);assert.deepEqual(p.out,['low','tick']);
p=A.events(p,{...s,gear:'N',park:true,signaled:true},1.4);assert.deepEqual(p.out,['air','horn']);
assert.deepEqual(A.events(p,{...s,gear:'N',park:true,signaled:true},3).out,[]);
console.log('Examiner commands, left/right variants, multi-turn wheel gestures and audio event transitions passed.');
