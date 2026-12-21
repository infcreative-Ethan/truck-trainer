'use strict';
const DriveConsole=(()=>{
 const by=id=>document.getElementById(id),T=Truck;
 let expanded=false,assist=false,centering=false,blinkAt=0;
 const options=by('rigOptions');
 const slot=n=>['靠前','居中','靠后'][n+1];
 const setup=()=>({feet:+by('rigLength').value,slider:+by('rigAxle').value});
 function preview(){
  const {feet,slider}=setup(),rear=15.15-(53-feet)*.3048,axle=rear-3.65+1.15*slider;
  by('rigMeasure').textContent='主销至轴组中心 '+axle.toFixed(2)+' m　·　后悬 '+(rear-axle).toFixed(2)+' m';
  by('boxPreview').style.width=feet/53*100+'%';
  by('axlePreview').style.left=(axle+1)/(rear+1)*100+'%';
  by('applyRig').textContent=feet===T.D.feet&&slider===T.D.slider?'保存设置':'更换挂车并重开本关';
 }
 function toggle(value){
  expanded=value;by('tabs').hidden=value;by('driveInstruments').hidden=!value||activePage!=='drive';
  by('dashBtn').classList.toggle('on',value);by('dashBtn').textContent=value?'返回关卡':'仪表';
  resize();
 }
 function info(str){noticeOverride=str;noticeUntil=performance.now()+2100;}
 function init(){
  try{
   const saved=JSON.parse(localStorage.getItem('truck-rig-07'));
   if(saved){T.configure(saved.feet,saved.slider);assist=saved.assist===true;}
  }catch(e){}
  by('leakDemo').onclick=()=>{
   if(examDrive||playback||lookMode||s.complete)return;
   if(Math.abs(s.v)>.01){info('停车后再切换演练。');return;}
   if(s.leakDrill){
    Object.assign(s,{leakDrill:false,air1:119,air2:117,lowAir:false,airLock:false,park:true});
    info('演练已结束 · 游戏气压已复位，驻车制动保持拉起。');
   }else{s.leakDrill=true;info('模拟漏气中 · 留意两路气压和低压报警。');}
   display();
  };
  by('dashBtn').onclick=()=>toggle(!expanded);
  by('rigBtn').onclick=()=>{
   if(playback||lookMode||Math.abs(s.v)>.01){info('请先停车并退出查看或回放。');return;}
   input.gas=input.brake=left=right=false;wheelPointer=null;
   by('rigLength').value=T.D.feet;by('rigAxle').value=T.D.slider;by('rigAssist').checked=assist;
   preview();options.hidden=false;by('rigLength').focus();
  };
  by('rigLength').onchange=by('rigAxle').onchange=preview;
  by('cancelRig').onclick=()=>options.hidden=true;
  by('applyRig').onclick=()=>{
   const {feet,slider}=setup(),changed=feet!==T.D.feet||slider!==T.D.slider;
   T.configure(feet,slider);assist=by('rigAssist').checked;
   try{localStorage.setItem('truck-rig-07',JSON.stringify({feet,slider,assist}));}catch(e){}
   options.hidden=true;
   if(changed)reset(current,variantSeed);
   info(feet+' 英尺 · 后桥'+slot(slider)+' · '+(assist?'前进辅助回正':'手动回正'));
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')options.hidden=true;});
  for(const k of ['left','right','hazard','beam','engine'])by('run'+k).onclick=()=>{
   if(playback||lookMode||s.complete)return;
   if(k==='engine'){
    if(s.gear!=='N'||!s.park||Math.abs(s.v)>.01){info('模拟点火开关需要停车、N 挡和驻车制动。');return;}
    s.engine=!s.engine;
   }else if(k==='beam')s.beam=!s.beam;
   else{s.indicator=s.indicator===k?'':k;blinkAt=performance.now();}
   display();
  };
 }
 function prepare(){
  centering=false;
  Object.assign(s,{engine:true,rpm:680,air1:119,air2:117,indicator:'',beam:false,brakeLight:false,heldBrake:0});
 }
 function steering(dt){
  if(left||right||wheelPointer!==null)centering=false;
  else if(centering||assist)s.steer=T.unwind(s.steer,turns,s.v,dt,centering,assist);
  if(Math.abs(s.steer)<1e-7)centering=false;
 }
 function tick(dt){
  const b=Number(input.brake)||0,gas=s.engine?Number(input.gas)||0:0;
  const target=s.engine?680+gas*510+Math.abs(s.v)*125:0;
  s.rpm+=(target-s.rpm)*Math.min(1,dt*5);
  Course.airTick(s,b,dt);
 }
 function flash(dir){return (s.indicator===dir||s.indicator==='hazard')&&(performance.now()-blinkAt)%900<450;}
 function display(){
  by('rigBtn').textContent=T.D.feet+'′ · '+slot(T.D.slider);
  by('rigBtn').disabled=!!playback||lookMode;
  by('leakDemo').disabled=examDrive||!!playback||lookMode||s.complete;
  by('leakDemo').textContent=s.leakDrill?'结束演练':'漏气演练';
  by('leakDemo').classList.toggle('warning',!!s.leakDrill);
  by('driveInstruments').classList.toggle('low-air',!!s.lowAir);
  if(!expanded)return;
  const rpm=Math.round(s.rpm??(680+Math.abs(s.v)*125));
  for(const [id,value,max] of [['rpmLive',rpm,2400],['airOne',Math.round(s.air1??119),160],['airTwo',Math.round(s.air2??117),160]]){
   by(id).textContent=value;by(id).parentElement.style.setProperty('--fill',100*value/max+'%');
  }
  by('runengine').textContent=s.engine===false?'启动':'熄火';
  by('gearLive').textContent=(s.park?'P · ':'')+s.gear+'　'+(Math.abs(s.v)*2.23694).toFixed(1)+' mph';
  by('gearLive').classList.toggle('braking',!!s.brakeLight);
  for(const k of ['left','right','hazard','beam','engine']){
   const b=by('run'+k);b.disabled=!!playback||lookMode||s.complete;
   b.classList.toggle('on',k==='beam'?!!s.beam:k==='engine'?s.engine===false:s.indicator===k);
   b.classList.toggle('blink',(k==='left'||k==='right')&&flash(k));
  }
 }
 return {init,prepare,steering,tick,display,flash,center(){if(!playback&&!lookMode)centering=true;},cancel(){centering=false;},page(name){by('driveInstruments').hidden=name!=='drive'||!expanded;},paused(){return !options.hidden;}};
})();
