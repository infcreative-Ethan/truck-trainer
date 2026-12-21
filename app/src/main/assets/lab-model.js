(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./training-data'),require('./training-model'));
 else root.LabModel=factory(root.TrainingData,root.TrainingModel);
})(globalThis,function(D,M){
'use strict';
const controls={power:'仪表电源',engine:'启动 / 熄火',left:'左转灯',right:'右转灯',hazard:'双闪',beam:'近光灯',high:'远光灯',wipe:'雨刷',wash:'清洗',horn:'喇叭'};
const tasks=[
 ['power','接通仪表电源','Switch on the ignition'],
 ['engine','启动发动机','Start the engine'],
 ['left','打开左转向灯','Left turn signal'],
 ['right','切换至右转向灯','Right turn signal'],
 ['hazard','开启危险警示灯','Four-way flashers'],
 ['beam','打开近光灯','Low beams'],
 ['high','切换远光灯','High beams'],
 ['wipe','开启雨刷','Windshield wipers'],
 ['wash','喷洒清洗液','Windshield washer'],
 ['horn','按响喇叭','Horn'],
 ['engine','关闭发动机，保留电源','Stop the engine'],
 ['power','关闭电源','Power off']
];
function cab(){return {power:false,engine:false,signal:'',beam:false,high:false,wipe:false,wash:0,horn:0,psi:95,rpm:0,index:0,errors:0,msg:'空挡 N · 驻车制动已设定',done:false};}
function tick(c,dt){
 c.wash=Math.max(0,c.wash-dt);c.horn=Math.max(0,c.horn-dt);
 c.rpm+=(c.engine?680-c.rpm:-c.rpm)*Math.min(1,dt*6);
 if(c.engine)c.psi=Math.min(130,c.psi+dt*7);
}
function switchCab(c,k){
 if(!Object.hasOwnProperty.call(controls,k))return false;
 const reject=m=>{if(!c.done)c.errors++;c.msg=m;return false;};
 if(k!=='power'&&!c.power)return reject('本模拟台需要先接通仪表电源。');
 if(k==='power'){
  if(c.engine)return reject('请先关闭发动机。');
  c.power=!c.power;
  if(!c.power)Object.assign(c,{signal:'',beam:false,high:false,wipe:false,wash:0,horn:0});
 }else if(['left','right','hazard'].includes(k))c.signal=c.signal===k?'':k;
 else if(k==='high'&&!c.beam)return reject('请先打开前照灯。');
 else if(k==='wash'||k==='horn')c[k]=k==='wash'?1.6:.5;
 else {c[k]=!c[k];if(!c.beam)c.high=false;}
 const active=c.signal===k||!!c[k];
 c.msg=controls[k]+' · '+(active?'开启':'关闭');
 if(!c.done&&k===tasks[c.index][0]&&active===(c.index<10)){
  c.index++;c.done=c.index===tasks.length;
 }else if(!c.done)c.errors++;
 return true;
}
const actions={inspect:'检查鞍座',secure:'固定车辆',left:'向左调整',right:'向右调整',back:'倒车 −',height:'核对高度',red:'红 · 供气',blue:'蓝 · 控制',charge:'供气检查',trailerBrake:'挂车制动',tug:'拉动检查',lock:'目视锁爪',electric:'电缆',raise:'摇柄 ↑',finish:'最终复查',position:'场地对正',chock:'放轮挡',lower:'摇柄 ↓',release:'解锁鞍座',forward:'前进 +',support:'检查支腿'};
function rig(detach=false,side=Math.random()<.5?-1:1){
 return {detach,list:detach?D.uncoupling:D.coupling,index:0,errors:0,done:false,x:detach?8:0,y:detach?0:side*2,legs:detach?0:4,red:detach,blue:detach,electric:detach,locked:detach,chocked:false,msg:'选择下方操作，观察车辆状态。'};
}
function act(r,k){
 if(r.done)return false;
 const step=r.list[r.index],a=step.state;
 const fail=()=>{r.errors++;r.msg='操作已拦截 · '+step.cn;return false;};
 let complete=true;
 if(a==='align'){
  if(!['left','right'].includes(k))return fail();
  r.y=Math.max(-3,Math.min(3,r.y+(k==='left'?-1:1)));complete=r.y===0;
 }else if(a==='approach'||a==='engage'){
  if(k!=='back')return fail();
  complete=++r.x===(a==='approach'?5:8);
  if(complete&&a==='engage')r.locked=true;
 }else if(a==='airlines'||a==='disconnect'){
  if(!(a==='airlines'?['red','blue']:['red','blue','electric']).includes(k)||r[k]!==r.detach)return fail();
  r[k]=!r.detach;complete=a==='airlines'?r.red&&r.blue:!r.red&&!r.blue&&!r.electric;
 }else if(a==='raise'||a==='lower'){
  if(k!==a)return fail();
  r.legs+=a==='raise'?-1:1;complete=r.legs===(a==='raise'?0:4);
 }else if(a==='partial'||(a==='finish'&&r.detach)){
  if(a==='partial'&&r.x===5){if(k!=='support')return fail();}
  else{if(k!=='forward'||r.locked||r.legs!==4||r.red||r.blue||r.electric)return fail();r.x--;complete=r.x===0;}
 }else{
  if(a!==k)return fail();
  if(a==='electric')r.electric=true;
  if(a==='chock'||(a==='secure'&&!r.detach))r.chocked=true;
  if(a==='release')r.locked=false;
  if(a==='finish')r.chocked=false;
 }
 if(complete){r.index++;r.done=r.index===r.list.length;}
 r.msg=complete?'已完成 · '+step.cn:'已操作 · '+actions[k];
 return true;
}
function hint(r){
 if(r.done)return '';
 const a=r.list[r.index].state;
 if(a==='align')return r.y>0?'left':'right';
 if(a==='approach'||a==='engage')return 'back';
 if(a==='airlines')return r.red?'blue':'red';
 if(a==='disconnect')return ['red','blue','electric'].find(k=>r[k]);
 if(a==='partial')return r.x===5?'support':'forward';
 if(a==='finish'&&r.detach)return 'forward';
 return a;
}
const faults=['normal',...D.air.map(a=>a.id)];
// Reuse the four simulated tests and collect readings without displaying verdicts.
function sample(fault){
 const a=M.newAir(fault),doIt=k=>M.airAction(a,k);
 doIt('chock');doIt('start');
 for(let i=0;i<50&&!a.ready;i++)M.airTick(a,.25);
 M.airJudge(a,true);
 for(const k of ['off','park','trailer','hold'])doIt(k);
 for(let i=0;i<30&&!a.ready;i++)M.airTick(a,.25);
 M.airJudge(a,true);
 for(let j=0;j<2;j++){
  for(let i=0;i<45&&!a.ready;i++)doIt('fan');
  M.airJudge(a,true);
 }
 if(!a.done)throw Error('Incomplete simulated test');
 return a.verdicts;
}
function cases(){return {deck:M.shuffle(faults),index:0,rows:[],seen:[],done:false};}
function diagnose(c,k){
 if(c.done||!faults.includes(k)||c.seen.length!==4)return false;
 c.rows.push({actual:c.deck[c.index],chosen:k});c.index++;c.seen=[];c.done=c.index===c.deck.length;return true;
}
return {controls,tasks,cab,tick,switchCab,actions,rig,act,hint,faults,sample,cases,diagnose};
});
