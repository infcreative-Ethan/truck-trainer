const assert=require('node:assert/strict');
const W=require('../app/src/main/assets/walkaround-model');
const D=require('../app/src/main/assets/training-data');
assert.equal(W.stations.length,11);assert.equal(W.entries.length,49);assert.equal(new Set(W.entries.map(e=>e.id)).size,49);assert.equal(Object.keys(W.specs).length,35);
assert.deepEqual(new Set(W.entries.map(e=>e.item)),new Set(D.items.map(i=>i.id)));
assert(W.stations.find(st=>st.id==='leftSteer').pos[1]>W.stations.find(st=>st.id==='rightSteer').pos[1],'left correct relative to west-facing truck');
for(const e of W.entries){assert(e.spec.normal.cn&&e.spec.normal.en);assert(e.spec.faults.length>0);for(const f of e.spec.faults)assert(f.code!=='normal'&&f.cn&&f.en);}
function ready(s){for(const k of W.safeguards)assert(W.secure(s,k));assert(W.secured(s));}
const p=W.newSession('practice',12);assert(!W.inspect(p,W.entries[0].id));assert(!W.judge(p,W.entries[0].id,'normal'));assert(!W.submit(p,'clear'));ready(p);assert(!W.judge(p,W.entries[0].id,'normal'));assert(W.inspect(p,W.entries[0].id));assert(W.judge(p,W.entries[0].id,'normal'));assert(!W.judge(p,W.entries[0].id,'defect'),'practice locked after feedback');
const observedFaults=new Map();
for(let i=1;i<=500;i++){
 const seed=i*1000019,s=W.newSession('exam',seed),same=W.newSession('exam',seed);
 assert.deepEqual(s.faults,same.faults);assert(Object.keys(s.faults).length>=5&&Object.keys(s.faults).length<=11);
 assert.equal(s.faults.leftTrailer_landing,s.faults.rightTrailer_landing,'same landing gear from both sides');ready(s);
 for(const e of W.entries){let ev=W.evidence(s,e.id);assert(ev&&ev.cn);assert(W.inspect(s,e.id));let choice=ev.code==='normal'?'normal':'defect';if(ev.code!=='normal'){if(!observedFaults.has(e.item))observedFaults.set(e.item,new Set());observedFaults.get(e.item).add(ev.code);}assert(W.judge(s,e.id,choice==='normal'?'defect':'normal'));assert(W.judge(s,e.id,choice),'exam may revise before submission');}
 assert.equal(W.progress(s).answered,49);assert(W.stations.every(st=>W.stationProgress(s,st.id).done===st.parts.length));const r=W.submit(s,'report');assert(r.decisionCorrect&&r.correct===49&&r.found===r.defects&&r.missed===0&&r.falseFlags===0&&r.unanswered===0);assert(!W.inspect(s,W.entries[0].id));assert.equal(W.submit(s,'report'),null);
}
for(const [id,spec] of Object.entries(W.specs)){assert(observedFaults.has(id),id+' generated at least one defect');for(const f of spec.faults)assert(observedFaults.get(id).has(f.code),id+' '+f.code+' generated');}
const clean=W.newSession('practice',55,true);ready(clean);assert.equal(Object.keys(clean.faults).length,0);for(const e of W.entries){W.inspect(clean,e.id);W.judge(clean,e.id,'normal');}let res=W.submit(clean,'clear');assert(res.decisionCorrect&&res.correct===49&&res.defects===0);
const partial=W.newSession('exam',42);ready(partial);const bad=W.entries.find(e=>W.evidence(partial,e.id).code!=='normal'),ok=W.entries.find(e=>W.evidence(partial,e.id).code==='normal');W.inspect(partial,bad.id);W.judge(partial,bad.id,'normal');W.inspect(partial,ok.id);W.judge(partial,ok.id,'defect');res=W.submit(partial,'clear');assert.equal(res.unanswered,47);assert.equal(res.falseFlags,1);assert.equal(res.found,0);assert.equal(res.missed,res.defects);assert(!res.decisionCorrect);
console.log('Walkaround model passed: 11 stations, 49 points, 35 component types, 41 fault types; 500 seeded exam sessions and secure/clean/partial/revision/scoring tests.');
