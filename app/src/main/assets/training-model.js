(function(root,factory){const v=factory(typeof module==='object'&&module.exports?require('./training-data.js'):root.TrainingData);if(typeof module==='object'&&module.exports)module.exports=v;else root.TrainingModel=v;})(typeof globalThis==='undefined'?this:globalThis,function(Data){
'use strict';
function shuffle(values,rng=Math.random){const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function newAir(fault='normal'){
 return {fault,phase:0,psi1:95,psi2:95,key:'off',chock:false,park:true,trailer:true,cutout:fault==='cutout'?151:130,leakRate:fault==='leak'?7:2.5,warningPressure:fault==='warning'?49:60,trailerThreshold:fault==='emergency'?16:40,tractorThreshold:fault==='emergency'?12:30,warningAt:null,trailerAt:null,tractorAt:null,leakTime:0,leaking:false,leakStart:null,leakLoss:null,verdicts:[],wrongActions:0,ready:false,done:false,msg:'准备模拟车辆并固定轮挡。'};
}
function airTick(a,dt){
 if(a.done)return;
 dt=Math.min(.25,Math.max(0,dt));
 if(a.key==='run'){
  a.psi1=Math.min(a.cutout,a.psi1+dt*16);
  a.psi2=Math.min(a.cutout,a.psi2+dt*16);
  if(a.phase===0&&a.psi1>=a.cutout-.01&&a.psi2>=a.cutout-.01){a.ready=true;a.msg='压力已稳定，判断调压器切出结果。';}
 }
 if(a.leaking){
  const time=Math.min(60-a.leakTime,dt*10);
  a.leakTime+=time;a.psi1=Math.max(0,a.psi1-a.leakRate*time/60);a.psi2=Math.max(0,a.psi2-a.leakRate*time/60);
  if(a.leakTime>=59.999){a.leaking=false;a.leakLoss=a.leakStart-Math.min(a.psi1,a.psi2);a.ready=true;a.msg='模拟一分钟结束，读取稳定后压降并判断。';}
 }
}
function airAction(a,action){
 if(a.done)return;
 const bad=msg=>{a.wrongActions++;a.msg=msg;return false;};
 if(action==='chock'){
  if(a.phase!==0||a.key==='run')return bad('先在静止且已驻车的模拟车辆上完成轮挡准备。');
  a.chock=true;a.msg='轮挡已经就位。';return true;
 }
 if(action==='start'){
  if(a.phase!==0||!a.chock||!a.park||!a.trailer)return bad('此阶段需要先固定车辆，然后才启动模拟发动机。');
  a.key='run';a.ready=false;a.msg='发动机运行，气压正在升高。';return true;
 }
 if(action==='off'){
  if(a.phase!==1||a.key!=='run')return bad('应在调压器检查完成后进入施压漏气阶段，再熄火并保留仪表电源。');
  a.key='on';a.msg='发动机已停止，仪表电源保持接通。';return true;
 }
 if(action==='park'||action==='trailer'){
  if(a.phase!==1||a.key!=='on'||!a.chock||a.leaking||a.leakStart!==null)return bad('在模拟漏气测试准备阶段，车辆可靠固定、发动机熄火且保留电源后操作。');
  a[action]=!a[action];a.msg=(!a.park&&!a.trailer)?'两个制动旋钮均已释放。':'已操作制动旋钮。';return true;
 }
 if(action==='hold'){
  if(a.phase!==1||a.key!=='on'||!a.chock||a.park||a.trailer||a.leaking||a.leakStart!==null)return bad('先完成模拟准备：轮挡、电源、两阀状态，再开始计时。');
  a.psi1-=4;a.psi2-=4;a.leakStart=Math.min(a.psi1,a.psi2);a.leakTime=0;a.leaking=true;a.ready=false;a.msg='初始压降已稳定，模拟持续施压中（10倍速）。';return true;
 }
 if(action==='fan'){
  if(![2,3].includes(a.phase)||a.key!=='on'||!a.chock||a.leaking||a.ready)return bad('先完成前一阶段判断，再降低气压。');
  const before=Math.min(a.psi1,a.psi2);
  a.psi1=Math.max(0,a.psi1-5);a.psi2=Math.max(0,a.psi2-5);
  const now=Math.min(a.psi1,a.psi2);
  if(a.warningAt===null&&before>=a.warningPressure&&now<=a.warningPressure){a.warningAt=a.warningPressure;a.psi1=a.psi2=a.warningPressure;a.msg='低压报警已触发。';if(a.phase===2)a.ready=true;}
  if(a.phase===3&&a.trailerAt===null&&now<=a.trailerThreshold){a.trailerAt=a.trailerThreshold;a.trailer=true;a.msg='挂车阀已自动动作。';}
  if(a.phase===3&&a.tractorAt===null&&now<=a.tractorThreshold){a.tractorAt=a.tractorThreshold;a.park=true;a.msg='牵引车阀已自动动作。';}
  if(a.phase===3&&a.trailerAt!==null&&a.tractorAt!==null){a.ready=true;a.msg='两个紧急制动阀都已动作，判断压力和顺序。';}
  return true;
 }
 return false;
}
function airJudge(a,normal){
 if(!a.ready||a.done){a.wrongActions++;a.msg='先完成这一阶段的测量。';return false;}
 const values=[
  a.cutout>=120&&a.cutout<=140,
  a.leakLoss!==null&&a.leakLoss<=4.00001,
  a.warningAt!==null&&a.warningAt>=55,
  a.trailerAt!==null&&a.tractorAt!==null&&a.trailerAt>=20&&a.trailerAt<=45&&a.tractorAt>=20&&a.tractorAt<=45&&a.trailerAt>=a.tractorAt
 ];
 const observed=[a.cutout.toFixed(0)+' psi',a.leakLoss===null?'—':a.leakLoss.toFixed(1)+' psi/min',a.warningAt===null?'—':a.warningAt+' psi',a.trailerAt===null||a.tractorAt===null?'—':'Trailer '+a.trailerAt+' / Tractor '+a.tractorAt+' psi'];
 const actual=values[a.phase]===true;
 a.verdicts.push({id:Data.air[a.phase].id,correct:normal===actual,normal:actual,chosen:normal,observed:observed[a.phase]});
 a.phase++;a.ready=false;
 if(a.phase>=4){a.done=true;a.msg='模拟气压制动检查结束。';}else a.msg=a.phase===1?'下一阶段：准备漏气测量。':a.phase===2?'下一阶段：观察低气压报警。':'下一阶段：继续降低气压，观察两个阀。';
 return normal===actual;
}
function newCouple(mode='couple',exam=false){
 return {mode,exam,index:0,errors:0,done:false,completed:[],last:'',list:mode==='couple'?Data.coupling:Data.uncoupling};
}
function coupleOptions(c,rng=Math.random){
 if(c.done)return [];
 const correct=c.list[c.index];
 return shuffle([correct,...shuffle(c.list.slice(c.index+1),rng).slice(0,2)],rng);
}
function coupleAction(c,state){
 if(c.done)return false;
 const next=c.list[c.index];
 if(next.state!==state){c.errors++;c.last='顺序不正确。'+(c.exam?'重新选择下一项。':'下一项：'+next.cn);return false;}
 c.completed.push(state);c.index++;c.last=c.exam?'已记录。':next.desc;
 if(c.index===c.list.length)c.done=true;
 return true;
}
function makeQuiz(mode='mixed',count=20,rng=Math.random){
 const bank=mode==='mixed'?Data.quiz:Data.quiz.filter(q=>q.category===mode);
 return shuffle(bank,rng).slice(0,count).map(q=>({...q,options:shuffle([q.answer,...q.wrong],rng)}));
}
function inspectionOptions(item,rng=Math.random){
 const related=Data.items.filter(x=>x.group===item.group&&x.id!==item.id);
 const other=Data.items.filter(x=>x.group!==item.group);
 return shuffle([item.check,...shuffle(related,rng).slice(0,2).map(x=>x.check),...shuffle(other,rng).slice(0,Math.max(0,2-related.length)).map(x=>x.check)],rng);
}
// Independent functional brake checks; observed outcomes are simulated, not measured on a vehicle.
const brakeStages=[
 {id:'tractor',title:'牵引车驻车制动',en:'Tractor parking brake',park:true,trailer:false,normal:'轻拉时车辆保持静止',defect:'轻拉时车辆移动'},
 {id:'trailer',title:'挂车驻车制动',en:'Trailer parking brake',park:false,trailer:true,normal:'轻拉时车辆保持静止',defect:'轻拉时车辆移动'},
 {id:'service',title:'行车制动',en:'Service brake',park:false,trailer:false,normal:'模拟约 5 mph 行驶后平稳直线停车',defect:'模拟约 5 mph 行驶后制动时明显跑偏'}
];
function newBrake(fault='normal',exam=false){return {fault,exam,phase:0,park:true,trailer:true,observed:null,rows:[],errors:0,done:false,msg:''};}
function brakeAction(b,action){
 if(b.done||b.observed)return false;
 const stage=brakeStages[b.phase];
 if(action==='park'||action==='trailer'){b[action]=!b[action];b.msg='';return true;}
 if(action!=='test')return false;
 if(b.park!==stage.park||b.trailer!==stage.trailer){b.errors++;b.msg='制动阀状态不匹配，尚不能测试。';return false;}
 b.observed=b.fault===stage.id?stage.defect:stage.normal;b.msg='观察结果并判断是否有故障。';return true;
}
function brakeJudge(b,normal){
 if(b.done||!b.observed)return false;
 const stage=brakeStages[b.phase],actual=b.fault!==stage.id;
 b.rows.push({stage,normal:actual,correct:normal===actual,observed:b.observed});
 b.phase++;b.park=true;b.trailer=true;b.observed=null;b.msg='';b.done=b.phase===brakeStages.length;return normal===actual;
}
return {shuffle,newAir,airTick,airAction,airJudge,newCouple,coupleOptions,coupleAction,makeQuiz,inspectionOptions,brakeStages,newBrake,brakeAction,brakeJudge};
});
