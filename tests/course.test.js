const assert=require('node:assert/strict'),T=require('../app/src/main/assets/physics'),C=require('../app/src/main/assets/course');
const run=C.round(),e={mode:'exam',exam:true,points:25,total:25,missed:0,unanswered:0,decisionCorrect:true,errors:0,contacts:0,adjustments:0,duration:20};
assert(!C.add(run,'walk',e));assert(!C.add(run,'quiz',{...e,mode:'practice'}));
for(const k of C.stages){
 assert(C.add(run,k,e));assert(!C.add(run,k,e));
}
assert(run.finished&&run.passed&&run.average===100);
for(const [k,override] of [['walk',{missed:1}],['walk',{unanswered:1}],['walk',{decisionCorrect:false}],['air',{errors:1}],['brake',{points:2,total:3}],['straight',{contacts:1}],['quiz',{points:19}]]){
 assert(!C.score(k,{...e,...override}).pass);
}
const best={};
assert(!C.earn(best,'offset',e));assert(!C.earn(best,'straight',{...e,adjustments:4}));
assert(!C.earn(best,'straight',{...e,contacts:1}));assert(!C.earn(best,'straight',{...e,exam:false}));
for(const k of C.levels)assert(C.earn(best,k,e));
assert.equal(Object.keys(best).length,7);
assert.equal(C.weak({driveHistory:[{...e,id:'straight',contacts:3}]}).at(0).k,'straight');
const s={...T.initial(),air1:119,air2:117,engine:true,heldBrake:0,leakDrill:true,v:-1.5};
for(let i=0;i<600;i++)C.airTick(s,0,1/60);
assert(s.lowAir&&!s.airLock);for(let i=0;i<120;i++)C.airTick(s,0,1/60);
assert(s.park&&s.airLock);for(let i=0;i<60;i++)T.step(s,1/60,{gas:true},T.scenario('straight'));
assert.equal(s.v,0);s.leakDrill=false;
for(let i=0;i<2500;i++)C.airTick(s,0,1/60);
assert(!s.lowAir&&!s.airLock&&s.park);
console.log('Course passed: stage order, scores, critical errors, all seven unlocks, weak areas, pressure stop and recovery.');
