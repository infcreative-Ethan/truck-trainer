const assert=require('node:assert/strict');
const D=require('../app/src/main/assets/training-data');
const M=require('../app/src/main/assets/training-model');
assert.equal(D.items.length,new Set(D.items.map(x=>x.id)).size);
assert(D.items.length>=30&&D.quiz.length>=30);
for(const i of D.items){assert(i.zh&&i.en&&i.phrase&&i.check&&i.bad);assert.equal(i.pos.length,2);assert(M.inspectionOptions(i).includes(i.check));assert.equal(new Set(M.inspectionOptions(i)).size,3);}
for(const fault of ['normal','cutout','leak','warning','emergency']){
 const a=M.newAir(fault);
 assert(!M.airAction(a,'start'),'cannot start prior to chock');
 assert(M.airAction(a,'chock'));assert(M.airAction(a,'start'));
 for(let i=0;i<100;i++)M.airTick(a,.1);
 assert(a.ready);assert(M.airJudge(a,fault!=='cutout'));
 assert(M.airAction(a,'off'));assert(M.airAction(a,'park'));assert(M.airAction(a,'trailer'));assert(M.airAction(a,'hold'));
 for(let i=0;i<61;i++)M.airTick(a,.1);
 assert(a.ready);assert(M.airJudge(a,fault!=='leak'));
 for(let i=0;i<50&&!a.ready;i++)M.airAction(a,'fan');
 assert(a.ready);assert(M.airJudge(a,fault!=='warning'));
 for(let i=0;i<50&&!a.ready;i++)M.airAction(a,'fan');
 assert(a.ready);assert(M.airJudge(a,fault!=='emergency'));assert(a.done);
 assert.equal(a.verdicts.filter(x=>x.correct).length,4);
}
for(const mode of ['couple','uncouple']){
 const c=M.newCouple(mode,true);assert(!M.coupleAction(c,c.list[1].state));assert.equal(c.errors,1);
 for(const item of c.list){assert(M.coupleOptions(c).some(x=>x.state===item.state));assert(M.coupleAction(c,item.state));}assert(c.done);
}
const quiz=M.makeQuiz('mixed',25);assert.equal(quiz.length,25);for(const q of quiz){assert(q.options.includes(q.answer));assert.equal(new Set(q.options).size,3);}
for(const fault of ['normal','tractor','trailer','service']){
 const b=M.newBrake(fault,true);
 assert(!M.brakeAction(b,'test'));assert.equal(b.errors,1);
 for(const stage of M.brakeStages){if(b.park!==stage.park)assert(M.brakeAction(b,'park'));if(b.trailer!==stage.trailer)assert(M.brakeAction(b,'trailer'));assert(M.brakeAction(b,'test'));assert(b.observed);assert(M.brakeJudge(b,fault!==stage.id));}
 assert(b.done&&b.rows.every(x=>x.correct));
}
console.log('Training model passed: all five air-brake fault cases and four functional brake cases, 22 coupling/uncoupling actions, '+D.items.length+' inspection items and '+D.quiz.length+' knowledge questions.');
