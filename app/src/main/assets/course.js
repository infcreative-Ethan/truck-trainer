(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./physics'));
 else root.Course=factory(root.Truck);
})(globalThis,function(T){
'use strict';
const stages=['quiz','walk','air','brake','couple','forwardStop','straight','forwardOffset','offset','roadRight','roadLeft'];
const levels=['straight','offset','angled','alley','parallel','depot','plaza'];
const names={quiz:'综合知识',walk:'绕车检查',air:'气压检查',brake:'制动功能',couple:'挂车连接'};
const name=k=>names[k]||T.settings[k]?.name||'练习';
const round=()=>({started:Date.now(),rows:[]});
function score(k,e){
 let points,detail,pass;
 if(T.settings[k]){
  points=Math.max(0,100-12*e.contacts-2*e.adjustments);
  pass=!e.contacts&&points>=80;
  detail='碰撞 '+e.contacts+' 次 · 前进修正 '+e.adjustments+' 次 · '+Math.round(e.duration)+' 秒';
 }else if(k==='couple'){
  points=Math.max(0,100-10*e.errors);pass=points>=80;detail='顺序错误 '+e.errors+' 次';
 }else{
  points=Math.round(e.points*100/e.total);pass=points>=80;detail=e.points+' / '+e.total+' 项正确';
  if(k==='walk'){
   pass=pass&&e.decisionCorrect&&!e.missed&&!e.unanswered;
   detail+=' · 漏报 '+e.missed+' · 未答 '+e.unanswered+(e.decisionCorrect?'':' · 总结论错误');
  }
  if(k==='air'||k==='brake'){
   pass=points===100&&e.errors===0;
   detail+=' · 操作错误 '+e.errors+' 次';
  }
 }
 return {k,points,detail,pass};
}
function add(run,k,e){
 if(!run||stages[run.rows.length]!==k||e.mode!=='exam')return false;
 run.rows.push(score(k,e));
 if(run.rows.length===stages.length){
  run.finished=Date.now();run.average=Math.round(run.rows.reduce((sum,x)=>sum+x.points,0)/stages.length);
  run.passed=run.rows.every(x=>x.pass);
 }
 return true;
}
function earn(best,k,e){
 if(!levels.includes(k)||!e.exam||e.contacts||e.adjustments>3)return false;
 if(levels.indexOf(k)>0&&!best[levels[levels.indexOf(k)-1]])return false;
 best[k]=Math.max(best[k]||0,score(k,e).points);return true;
}
function weak(p){
 const result=[],groups={};
 for(const e of (p.driveHistory||[]).slice(-30)){
  if(!T.settings[e.id]||e.id==='free')continue;
  const group=groups[e.id]||(groups[e.id]={count:0,contacts:0,adjust:0});
  group.count++;group.contacts+=e.contacts;group.adjust+=e.adjustments;
 }
 for(const [k,g] of Object.entries(groups)){
  if(g.contacts||g.adjust>g.count*3)result.push({k,weight:(g.contacts*10+g.adjust)/g.count,detail:g.count+' 轮 · 碰撞 '+g.contacts+' 次 · 平均修正 '+(g.adjust/g.count).toFixed(1)+' 次'});
 }
 for(const k of ['air','brake','couple','walk']){
  const e=p[k];if(!e)continue;
  const v=score(k,e);
  if(!v.pass||v.points<100)result.push({k,weight:1+(100-v.points)/5,detail:v.detail});
 }
 if(p.errorsBank?.length)result.push({k:'quiz',weight:5+p.errorsBank.length,detail:p.errorsBank.length+' 道待复习错题'});
 return result.sort((a,b)=>b.weight-a.weight);
}
// Illustrative game interlock. An optional leak is confined to a separate drill.
function airTick(s,b,dt){
 const used=Math.max(0,b-s.heldBrake);s.heldBrake=b;
 for(const [key,n] of [['air1',1],['air2',.93]]){
  const supply=s.engine?2.1*n:0,loss=s.leakDrill?(key==='air1'?9:7):0;
  s[key]=T.clamp(s[key]-used*3*n+dt*(supply-loss),0,130);
 }
 const psi=Math.min(s.air1,s.air2);
 s.lowAir=psi<=60;
 if(psi<=40){s.airLock=true;s.park=true;s.signaled=false;}
 if(s.airLock&&psi>=95&&!s.leakDrill)s.airLock=false;
 s.brakeLight=b>0||!!s.airLock;
}
return {stages,levels,name,round,score,add,earn,weak,airTick};
});
