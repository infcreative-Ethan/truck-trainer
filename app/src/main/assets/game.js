'use strict';
const T=Truck,$=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d');
let current='straight',sc=T.scenario(current),s=T.initial(current),input={gas:false,brake:false},left=false,right=false;
let pathOn=true,trailOn=true,trace=[],lastTrace=null,noticeOverride='',noticeUntil=0,activePage='drive',wheelPointer=null,wheelAngle=0,turns=5,examDrive=false;
let coachOn=false,lesson=null,recording=[],recordAt=0,playback=null,zoom=1,creep=false,lookMode=false,priorZoom=1,completionRecorded=false;
let viewMode='yard',variantSeed=0,mirrorLock=false,mirrorWide=false,mirrorFocus=null,mirrorPanels=[];
const fmtTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const gearNames={D:'前进挡 D',N:'空挡 N',R:'倒挡 R'};
for(const key of ['straight','depot','plaza',...Object.keys(T.settings).filter(k=>!['straight','depot','plaza'].includes(k))]){
 const cfg=T.settings[key];
 const button=document.createElement('button');button.className='tab'+(key===current?' active':'');button.innerHTML='<b>'+cfg.name+'</b><small>'+cfg.en+'</small>';button.dataset.id=key;button.onclick=()=>reset(key,0);$('tabs').append(button);
}
function reset(id=current,seed=id===current?variantSeed:0){
 exitPlayback(false);lookMode=false;$('workspace').classList.remove('look-mode');
 mirrorLock=examDrive&&viewMode==='mirrors';
 const oldState=s;current=id;sc=seed?T.variantScenario(id,seed):T.scenario(id);variantSeed=sc.seed||0;s=T.initial(id,sc);s.requireSecure=examDrive;s.signaled=false;s.variantSeed=variantSeed;s.mirrorTime=0;s.mirrorExam=mirrorLock;trace=[];lastTrace=null;noticeOverride='';noticeUntil=0;input={gas:false,brake:false};left=right=false;wheelPointer=null;
 if(window.CourseHub)CourseHub.resetDrive(oldState,s,id,examDrive);
 steeringHold=lastDirection=0;DriveConsole.prepare();lesson=T.demo(id,sc);recording=[Review.record()];recordAt=0;completionRecorded=false;zoom=1;mirrorFocus=null;
 document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
 document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.id===id));
 $('overlay').hidden=true;resize();update();SoundDesk.reset();if(activePage==='drive')SoundDesk.cue(id,sc,examDrive,started);
}
function setGear(g){
 if(playback||lookMode)return;
 if(!T.gear(s,g)){noticeOverride='请先停车，再切换挡位。';noticeUntil=performance.now()+1800;}
 update();
}
function setSteer(a){if(!playback&&!lookMode)s.steer=T.clamp(a,-T.MAX_STEER,T.MAX_STEER);}
function changeWheel(amount){DriveConsole.cancel();setSteer(T.roadFromWheel(T.wheelFromRoad(s.steer,turns)+amount,turns));}
$('steerRatio').onchange=()=>{turns=Number($('steerRatio').value);try{localStorage.setItem('truck-turns-07',String(turns));}catch(e){}};
function bindHold(id,handler){
 const b=$(id),pointers=new Set();
 window.addEventListener('trainerpause',()=>{input.gas=input.brake=left=right=false;wheelPointer=null;SoundDesk.quiet();});
window.addEventListener('blur',()=>{pointers.clear();handler(false);});
 b.addEventListener('pointerdown',e=>{e.preventDefault();pointers.add(e.pointerId);b.setPointerCapture(e.pointerId);b.classList.add('pressed');if(pointers.size===1&&!playback&&!lookMode&&!s.complete&&wheelPointer===null)changeWheel(T.rad(id==='left'?-4:4));handler(true);});
 const off=e=>{pointers.delete(e.pointerId);if(!pointers.size){b.classList.remove('pressed');handler(false);}};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,off);
}
function bindPedal(id,key){
 const el=$(id);let pointer=null;
 window.addEventListener('trainerpause',()=>{input.gas=input.brake=left=right=false;wheelPointer=null;SoundDesk.quiet();});
window.addEventListener('blur',()=>{pointer=null;input[key]=false;});
 const position=e=>{const r=el.getBoundingClientRect();return T.clamp(1-(e.clientY-r.top)/Math.max(1,r.height),.15,1);};
 el.addEventListener('pointerdown',e=>{if(playback||lookMode)return;e.preventDefault();if(pointer!==null)return;pointer=e.pointerId;el.setPointerCapture(pointer);input[key]=position(e);el.classList.add('pressed');});
 el.addEventListener('pointermove',e=>{if(e.pointerId===pointer)input[key]=position(e);});
 const release=e=>{if(e.pointerId!==pointer)return;pointer=null;input[key]=false;el.classList.remove('pressed');};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,release);
}
bindPedal('gas','gas');bindPedal('brake','brake');bindHold('left',v=>left=v);bindHold('right',v=>right=v);
$('center').onclick=()=>DriveConsole.center();
document.querySelectorAll('.gear').forEach(b=>b.onclick=()=>setGear(b.dataset.g));
const wheel=$('wheel');
let steeringHold=0,lastDirection=0;
function gripAngle(e){
 const r=wheel.getBoundingClientRect();
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 return Math.hypot(x,y)<r.width*.16?null:{x,y};
}
wheel.addEventListener('pointerdown',e=>{
 if(wheelPointer!==null||playback||lookMode||s.complete)return;
 e.preventDefault();DriveConsole.cancel();wheelPointer=e.pointerId;wheelAngle=gripAngle(e);wheel.setPointerCapture(e.pointerId);
});
wheel.addEventListener('pointermove',e=>{
 if(e.pointerId!==wheelPointer)return;
 const batch=e.getCoalescedEvents?.()||[];
 for(const sample of batch.length?batch:[e]){
  const a=gripAngle(sample),delta=TruckAudio.arc(wheelAngle,a);
  if(delta)changeWheel(delta);
  wheelAngle=a;
 }
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(type,e=>{if(e.pointerId===wheelPointer)wheelPointer=null;});
const controls=['ArrowLeft','ArrowRight','ArrowDown',' ','c','C','1','2','3','p','P'];
window.addEventListener('keydown',e=>{if(EnglishUI.paused()||SoundDesk.paused()||DriveConsole.paused()||Review.paused()||activePage!=='drive'||playback||lookMode||!controls.includes(e.key))return;e.preventDefault();
 if(e.key==='ArrowLeft')left=true;if(e.key==='ArrowRight')right=true;if(e.key===' ')input.gas=true;if(e.key==='ArrowDown')input.brake=true;
 if(e.key.toLowerCase()==='c')DriveConsole.center();if(e.key.toLowerCase()==='p'&&!e.repeat)reset();if(e.key==='1')setGear('D');if(e.key==='2')setGear('N');if(e.key==='3')setGear('R');
});
window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')left=false;if(e.key==='ArrowRight')right=false;if(e.key===' ')input.gas=false;if(e.key==='ArrowDown')input.brake=false;});
window.addEventListener('trainerpause',()=>{input.gas=input.brake=left=right=false;wheelPointer=null;SoundDesk.quiet();});
window.addEventListener('blur',()=>{input.gas=false;input.brake=false;left=right=false;wheelPointer=null;
 document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));});
$('reset').onclick=()=>reset();$('again').onclick=()=>reset();
$('viewBtn').onclick=()=>{if(lookMode||mirrorLock&&!s.complete&&!playback)return;viewMode=viewMode==='yard'?'mirrors':'yard';mirrorFocus=null;if(examDrive&&viewMode==='mirrors'){mirrorLock=true;s.mirrorExam=true;}draw();update();};
$('randomBtn').onclick=()=>{if(!T.variantIds.includes(current)||lookMode||playback)return;let next=0,variant=null;for(let k=0;k<8;k++){next=(Math.floor(Math.random()*4294967295)+1)>>>0;if(next!==variantSeed){variant=T.variantScenario(current,next);if(variant.variant)break;}}if(variant?.variant)reset(current,next);else{noticeOverride='未找到新的有效场景，请再试一次。';noticeUntil=performance.now()+2000;update();}};
$('standardBtn').onclick=()=>{if(!lookMode&&!playback)reset(current,0);};
canvas.addEventListener('pointerup',e=>{if(viewMode!=='mirrors'||lookMode)return;const r=canvas.getBoundingClientRect(),id=TruckMirrors.hitPanel(mirrorPanels,e.clientX-r.left,e.clientY-r.top);if(id){mirrorFocus=mirrorFocus===id?null:id;draw();update();}});
$('path').onclick=()=>{pathOn=!pathOn;$('path').classList.toggle('on',pathOn);$('path').textContent=(pathOn?'✓ ':'')+'预测轨迹';};
$('trail').onclick=()=>{trailOn=!trailOn;$('trail').classList.toggle('on',trailOn);$('trail').textContent=(trailOn?'✓ ':'')+'行驶轨迹';};
$('park').onclick=()=>{if(s.airLock||playback||lookMode)return;if(Math.abs(s.v)>.15){noticeOverride='请先停车。';noticeUntil=performance.now()+1600;return;}s.park=!s.park;if(!s.park)s.signaled=false;};
$('look').onclick=()=>{if(playback)return;if(lookMode){lookMode=false;zoom=priorZoom;$('workspace').classList.remove('look-mode');noticeOverride='返回驾驶位。';noticeUntil=performance.now()+1500;draw();update();return;}
 if(Math.abs(s.v)>.15||!s.park||s.gear!=='N'){noticeOverride='停车、挂空挡并拉驻车制动后才能查看。';noticeUntil=performance.now()+2200;return;}
 s.looks++;lookMode=true;priorZoom=zoom;zoom=2;$('workspace').classList.add('look-mode');input.gas=false;input.brake=false;draw();update();
};
$('driveExam').onclick=()=>{examDrive=!examDrive;mirrorLock=examDrive&&viewMode==='mirrors';$('driveExam').textContent=examDrive?'考试练习':'练习模式';$('driveExam').classList.toggle('on',examDrive);coachOn=false;reset();};
$('signal').onclick=()=>{if(s.park&&s.gear==='N'&&Math.abs(s.v)<.12&&T.fits(s,sc.goal)){s.signaled=true;noticeOverride='已鸣笛提交。';}else noticeOverride='请进入目标位置，停车、挂 N 并拉驻车制动。';noticeUntil=performance.now()+2000;};
function page(name){
 if(name!=='drive'){exitPlayback(false);lookMode=false;$('workspace').classList.remove('look-mode');}
 SoundDesk.pageChange(name);DriveConsole.page(name);activePage=name;input.gas=false;input.brake=true;left=right=false;
 $('workspace').style.display=name==='drive'?'grid':'none';$('tabs').style.display=name==='drive'?'flex':'none';$('footer').style.display=name==='drive'?'flex':'none';$('guide').style.display=name==='guide'?'block':'none';
 $('navDrive').classList.toggle('active',name==='drive');$('navGuide').classList.toggle('active',name==='guide');
 for(const [key,id] of [['course','navCourse'],['lab','navLab'],['inspection','navInspection'],['air','navAir'],['couple','navCouple'],['quiz','navQuiz']]){$(key).hidden=name!==key;$(id).classList.toggle('active',name===key);}
 if(name==='drive'){input.brake=false;resize();}
}
$('navDrive').onclick=()=>page('drive');$('navGuide').onclick=()=>page('guide');
for(const [key,id] of [['course','navCourse'],['lab','navLab'],['inspection','navInspection'],['air','navAir'],['couple','navCouple'],['quiz','navQuiz']])$(id).onclick=()=>{page(key);if(window.TrainingUI)window.TrainingUI.open(key);};
let scale=1,ox=0,oy=0,vw=0,vh=0,dpr=1;
function resize(){
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 dpr=Math.min(2,window.devicePixelRatio||1);vw=r.width;vh=r.height;canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);
 camera();
}
function camera(){
 const w=sc.world||T.WORLD;
 const usableH=Math.max(40,vh-(playback?58:32));
 scale=Math.min(vw/w.w,usableH/w.h)*zoom;
 if(zoom===1){ox=(vw-w.w*scale)/2;oy=(usableH-w.h*scale)/2;return;}
 const h=T.hitch(s),rear={x:h.x+T.D.trailerRear*Math.cos(s.phi),y:h.y+T.D.trailerRear*Math.sin(s.phi)};
 const center=lookMode?rear:{x:(s.x+rear.x)/2,y:(s.y+rear.y)/2};
 ox=w.w*scale<=vw?(vw-w.w*scale)/2:T.clamp(vw/2-center.x*scale,vw-w.w*scale,0);
 oy=w.h*scale<=usableH?(usableH-w.h*scale)/2:T.clamp(usableH/2-center.y*scale,usableH-w.h*scale,0);
}
window.addEventListener('resize',resize);new ResizeObserver(resize).observe($('board'));resize();
function rect(x,y,w,h,color,stroke,line=.08){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.strokeRect(x,y,w,h);}}
function line(x,y,x2,y2,color,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();}
function circle(x,y,r,c,b){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(b){ctx.strokeStyle=b;ctx.lineWidth=.07;ctx.stroke();}}
function label(str,x,y,color='#c7d7dc',size=.75,align='center'){ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='600 '+size+'px system-ui, sans-serif';ctx.fillStyle=color;ctx.fillText(str,x,y);}
function drawYard(){
 const world=sc.world||T.WORLD,w=world.w,h=world.h;
 const asphalt=ctx.createLinearGradient(0,0,w*.45,h);
 asphalt.addColorStop(0,'#35474e');asphalt.addColorStop(.55,'#47585d');asphalt.addColorStop(1,'#35474d');
 rect(0,0,w,h,asphalt);
 if(!sc.road){
  for(let x=0;x<w;x+=6.5)line(x,0,x,h,'#20323977',.052);
  for(let y=0;y<h;y+=5.7)line(0,y,w,y,'#20323977',.052);
  for(const y of [4.3,h-4.6])for(const x of [1.5,w-2]){
   rect(x,y,.57,1.2,'#25373e','#809296',.04);
   for(let k=0;k<6;k++)line(x+.09,y+.1+k*.18,x+.48,y+.1+k*.18,'#10262d',.075);
  }
  for(let x=2;x<w-2;x+=4.7){
   rect(x,h-.53,2.25,.22,'#f0d6a9');rect(x+2.25,h-.53,2.25,.22,'#96584e');
  }
 }
 for(let i=0;i<(sc.road?320:200);i++){let x=(i*17.371)%w,y=(i*9.317)%h;circle(x,y,.023+(i%3)*.009,'#647172');}
 rect(.2,.2,w-.4,h-.4,'#00000000','#8b9da1',.1);
 for(let x=1;x<w-1;x+=1.2){line(x,.55,x+.6,.55,'#dbc185',.12);line(x,h-.55,x+.6,h-.55,'#dbc185',.12);}
 if(sc.road){
  for(const o of sc.obstacles){
   rect(o.x,o.y,o.w,o.h,'#2d5244','#cad0bc',.22);
   for(let x=o.x+2;x<o.x+o.w-1.6;x+=5)for(let y=o.y+2;y<o.y+o.h-1.6;y+=5){
    const size=1.06+.28*Math.sin(x*y);
    circle(x+.42,y+.5,size*1.15,'#172e30a8');
    circle(x,y,size,'#1a4036');circle(x-.26,y-.21,size*.87,'#37705a');
    circle(x-.43,y-.42,size*.57,'#528363');circle(x+.38,y-.18,size*.4,'#40775f');
   }
  }
  const upper=current==='roadRight',y=upper?16:44;
  ctx.save();ctx.setLineDash([1,.8]);line(2,y,30,y,'#f1d48c',.09);line(43,upper?28:32,43,upper?53:7,'#f1d48c',.09);ctx.restore();
  label(upper?'RIGHT TURN':'LEFT TURN',20,y-4,'#e3e9e5',1.1);
 }
 if(!sc.road)for(const o of sc.obstacles){
  rect(o.x+.28,o.y+.32,o.w,o.h,'#111e2859');
  rect(o.x,o.y,o.w,o.h,o.kind==='van'?'#84939d':'#253341','#c6d0d4',.11);
  if(o.kind==='van'){
   for(let i=.4;i<o.w;i+=.7)line(o.x+i,o.y+.1,o.x+i,o.y+o.h-.1,'#73838b',.06);
   rect(o.x+.08,o.y+.08,.24,o.h-.16,'#d9a560');label('PARKED',o.x+o.w/2,o.y+o.h/2,'#324551',.68);
  }else for(const [i,y] of [11.5,16.6,21.7].entries()){
   rect(2.72,y-1.6,.76,3.2,'#101d27');
   for(let t=-1.45;t<1.55;t+=.5)line(2.76,y+t,3.4,y+t+.21,'#ffcd69',.18);
   for(const side of [-1,1])rect(3.18,y+side*1.32-.17,.3,.34,'#162026');
   label('0'+(i+1),1.7,y,'#e7eee8',.78);
  }
 }
 if(sc.goal){
  const g=sc.goal;
  if(g.type==='angled'){
    ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.angle);rect(-g.w/2,-g.h/2,g.w,g.h,'#254f47','#85e1ac',.14);ctx.setLineDash([.45,.38]);line(-g.w/2,0,g.w/2,0,'#9bd1b6',.055);ctx.restore();label('45° TARGET',g.x,g.y-g.h,'#baffcc',.78);
  }else{
  rect(g.x,g.y,g.w,g.h,'#254f47','#85e1ac',.14);
  for(const u of [-1,1])for(const v of [-1,1]){
   const x=g.x+(u===1?g.w:0),y=g.y+(v===1?g.h:0);
   line(x,y,x-u*Math.min(g.w*.22,1),y,'#c0ffda',.18);
   line(x,y,x,y-v*Math.min(g.h*.22,1),'#c0ffda',.18);
  }
  if(g.dock)rect(3.74,g.y,.72,g.h,'#ecb94d');
  ctx.save();ctx.setLineDash([.45,.38]);const hor=g.w>g.h;
  if(hor)line(g.x,g.y+g.h/2,g.x+g.w,g.y+g.h/2,'#9bd1b6',.055);else line(g.x+g.w/2,g.y,g.x+g.w/2,g.y+g.h,'#9bd1b6',.055);
  ctx.restore();label(g.type==='nose'?'STOP':'TARGET',g.x+g.w/2,g.y-.9,'#baffcc',.78);
  }
  for(const o of sc.cones){
   circle(o.x+.08,o.y+.1,o.r+.07,'#19262b88');circle(o.x,o.y,o.r+.04,'#262c2f');circle(o.x,o.y,o.r,'#f58b48');circle(o.x,o.y,o.r*.57,'#ffdfbd');circle(o.x,o.y,o.r*.3,'#df702c');
  }
 }
 if(!sc.road){ctx.save();ctx.setLineDash([.7,.5]);line(2,3.2,w-2,3.2,'#b6c2bb90',.08);ctx.restore();label(current==='depot'?'DOCK 02':current==='plaza'?'TRUCK STOP':'PRACTICE YARD',w/2,1.6,'#a6bab9',.83);}
 line(w-4.7,h-2.5,w-1.7,h-2.5,'#dae8e7',.08);line(w-4.7,h-2.75,w-4.7,h-2.25,'#dae8e7',.08);line(w-1.7,h-2.75,w-1.7,h-2.25,'#dae8e7',.08);label('3 m',w-3.2,h-3.15,'#dae8e7',.55);
}
function local(x,y,a,f){ctx.save();ctx.translate(x,y);ctx.rotate(a);f();ctx.restore();}
function wheelAt(x,y,a=0){local(x,y,a,()=>{rect(-.54,-.23,1.08,.46,'#192124','#809096',.04);line(-.33,0,.33,0,'#4b5a5c',.045);});}
function drawTrailer(){
 const h=T.hitch(s),d=T.D;
 local(h.x,h.y,s.phi,()=>{
  rect(d.trailerRear+.19,-1.02,d.trailerFront-d.trailerRear+.22,2.68,'#0c20297a');
  for(const ax of [-d.axle+.65,-d.axle-.65]){wheelAt(ax,-1.27);wheelAt(ax,1.27);}
  const g=ctx.createLinearGradient(0,-1.3,0,1.3);g.addColorStop(0,'#c2cfd0');g.addColorStop(.55,'#8eaaae');g.addColorStop(1,'#6a838c');
  rect(d.trailerRear,-1.28,d.trailerFront-d.trailerRear,2.56,g,'#d9e3e1',.08);
  for(let x=d.trailerRear+.35;x<.9;x+=.73)line(x,-1.15,x,1.15,'#8ea0a6',.055);
  for(const side of [-1,1]){
   line(d.trailerRear+.2,side*1.04,.83,side*1.04,'#768e9b',.06);
   rect(d.trailerRear+.3,side*.81-.09,.52,.18,'#344f61');
  }
  rect(d.trailerRear,-1.23,.27,2.46,'#506a76');
  for(let x=d.trailerRear+.35;x<.5;x+=.9){rect(x,-1.31,.35,.08,'#f7e6cd');rect(x+.4,-1.31,.35,.08,'#d1655a');rect(x,1.23,.35,.08,'#f7e6cd');rect(x+.4,1.23,.35,.08,'#d1655a');}
  rect(d.trailerRear-.04,-1.02,.13,.44,'#f77d70');rect(d.trailerRear-.04,.6,.13,.44,'#f77d70');
  for(const ax of [-d.axle+.65,-d.axle-.65])for(const side of [-1,1])rect(ax-.5,side*1.15-.12,1,.24,'#20323c','#c1d4da',.04);
  for(const side of [-1,1])rect(d.trailerRear-.06,side*.88-.22,.22,.44,DriveConsole.flash(side<0?'left':'right')?'#ffc03b':s.brakeLight?'#ff3935':'#bb5748');
  label(d.feet+"'  DRY VAN",(d.trailerRear+1)/2,0,'#263e47',.76);
 });
}
function drawTractor(){
 const d=T.D;local(s.x,s.y,s.theta,()=>{
  rect(1.48,-.98,3.55,2.56,'#0e202983');rect(4.87,-.67,2.06,1.92,'#0e202983');
  rect(-1.25,-.57,7.8,1.14,'#2a3437');
  for(const ax of [-.65,.65]){wheelAt(ax,-1.26);wheelAt(ax,1.26);}
  const angles=T.frontAngles(s.steer);wheelAt(d.wheelbase,-1.22,angles[0]);wheelAt(d.wheelbase,1.22,angles[1]);
  rect(-1.2,-.85,2.53,1.7,'#61717b','#9ca8a7',.06);
  circle(d.hitch,0,.52,'#303d43','#ced4d2');
  const g=ctx.createLinearGradient(0,-1.3,0,1.3);g.addColorStop(0,'#69dfb3');g.addColorStop(1,'#227c6f');
  rect(1.28,-1.27,3.4,2.54,g,'#a5ffd9',.09);
  rect(1.4,-1.15,1.1,2.3,'#2f8e7d');
  rect(4.08,-1.12,.49,2.24,'#193747','#97bdc7',.05);
  line(4.1,0,4.55,0,'#7ba4ae',.055);
  for(const side of [-1,1]){
   rect(3.12,side*1.18-.075,.9,.15,'#193842');
   line(1.38,side*.92,2.09,side*.91,'#93dbbd',.066);
   rect(1.62,side*.7-.075,.46,.15,'#195954');
  }
  rect(4.66,-.91,1.91,1.82,'#4bc5a0','#9bf0d2',.07);
  for(const side of [-1,1]){
   rect(1.5,side*1.15-.07,2.4,.14,'#165449');
   rect(4.79,side*.61-.05,1.4,.1,'#1a7364');
   rect(2.03,side*1.35-.085,1.28,.17,'#93a9af','#243942',.04);
   line(4.14,side*.92,4.43,side*.59,'#83b6be',.08);
  }
  for(const y of [-.82,-.41,0,.41,.82])circle(4.01,y,.075,'#ffc668');
  rect(6.38,-.87,.23,1.74,'#7d9ba5','#c2d8d9',.05);
  for(let i=0;i<6;i++)line(6.43,-.73+i*.27,6.57,-.73+i*.27,'#3b5459',.06);
  rect(6.45,-1,.19,.34,'#fff0ba');rect(6.45,.66,.19,.34,'#fff0ba');
  rect(3.9,-1.63,.45,.21,'#a6c5cc');rect(3.9,1.42,.45,.21,'#a6c5cc');
  for(const side of [-1,1]){
   if(s.beam){ctx.save();ctx.fillStyle='#fff5ba40';ctx.beginPath();ctx.moveTo(6.55,side*.8);ctx.lineTo(11,side*.8-1.1);ctx.lineTo(11,side*.8+1.1);ctx.fill();ctx.restore();}
   if(DriveConsole.flash(side<0?'left':'right'))circle(6.5,side*.93,.26,'#ffbb30');
  }
  rect(2.51,-.63,1.09,1.26,'#275f59','#95dabc',.055);
  for(let j=0;j<4;j++)line(2.64+j*.21,-.48,2.64+j*.21,.48,'#79baa7',.08);
  for(const side of [-1,1])line(4.8,side*.39,6.26,side*.26,'#91d9bc',.075);
 });
 const h=T.hitch(s);circle(h.x,h.y,.22,'#fff1a7','#2e4647');
}
function drawTracks(){
 if(!examDrive&&coachOn&&lesson){
  ctx.save();ctx.setLineDash([.65,.4]);ctx.beginPath();lesson.samples.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineWidth=.18;ctx.strokeStyle='#65dcffbb';ctx.stroke();ctx.restore();
 }
 if(!examDrive&&trailOn&&trace.length>1){ctx.beginPath();trace.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='#b8dde67d';ctx.lineWidth=.14;ctx.stroke();}
 if(!examDrive&&pathOn){
  const pts=T.predict(s,sc);if(pts.length){const h=T.hitch(s);ctx.save();ctx.setLineDash([.5,.34]);ctx.beginPath();ctx.moveTo(h.x+T.D.trailerRear*Math.cos(s.phi),h.y+T.D.trailerRear*Math.sin(s.phi));for(const p of pts)ctx.lineTo(p.x,p.y);ctx.strokeStyle='#ffc477';ctx.lineWidth=.12;ctx.stroke();ctx.beginPath();ctx.moveTo(h.x-T.D.axle*Math.cos(s.phi),h.y-T.D.axle*Math.sin(s.phi));for(const p of pts)ctx.lineTo(p.ax,p.ay);ctx.strokeStyle='#a1e8bd';ctx.lineWidth=.12;ctx.stroke();ctx.beginPath();ctx.moveTo(s.x+T.D.tractorFront*Math.cos(s.theta),s.y+T.D.tractorFront*Math.sin(s.theta));for(const p of pts)ctx.lineTo(p.nx,p.ny);ctx.strokeStyle='#93cefa';ctx.lineWidth=.12;ctx.stroke();ctx.restore();}
 }
}
function draw(){
 if(!vw||!vh)return;ctx.setTransform(dpr,0,0,dpr,0,0);if(viewMode==='mirrors'&&!lookMode){mirrorPanels=TruckMirrors.render(ctx,vw,vh,s,sc,{wide:mirrorWide,focus:mirrorFocus,replay:!!playback,yaw:Review.settings()});Review.atmosphere(mirrorPanels);return;}camera();ctx.fillStyle='#26353b';ctx.fillRect(0,0,vw,vh);ctx.translate(ox,oy);ctx.scale(scale,scale);drawYard();drawTracks();drawTrailer();drawTractor();
 if(s.hit){const h=T.hitch(s);circle(h.x,h.y,.45,'#f15e4a88','#ffac8b');}
 Review.atmosphere();
}
function update(){
 DriveConsole.display();
 const mirrors=viewMode==='mirrors'&&!lookMode;
 $('workspace').classList.toggle('mirror-mode',mirrors);$('viewBtn').textContent=lookMode?'查看车尾':viewMode==='mirrors'?'视角 · 双镜':'视角 · 俯视';$('viewBtn').classList.toggle('on',viewMode==='mirrors');$('viewBtn').disabled=lookMode||mirrorLock&&!s.complete&&!playback;
 $('randomBtn').textContent=sc.variant?'换随机':'随机场';$('randomBtn').disabled=!T.variantIds.includes(current)||lookMode||!!playback;$('standardBtn').hidden=!sc.variant;$('standardBtn').disabled=lookMode||!!playback;
 $('path').disabled=examDrive||mirrors;$('trail').disabled=examDrive||mirrors;$('angleMetric').hidden=mirrorLock&&!playback;
 const a=Math.round(s.steer/T.RAD),art=Math.round(T.wrap(s.theta-s.phi)/T.RAD),wheel=T.wheelFromRoad(s.steer,turns)/T.RAD;
 $('wheelSvg').style.transform='rotate('+wheel+'deg)';$('steerRead').textContent=(wheel<-.5?'左 ':wheel>.5?'右 ':'')+Math.abs(Math.round(wheel))+'°';$('steerDetail').textContent='前轮 '+Math.abs(a)+'° · '+(Math.abs(wheel)/360).toFixed(2)+' 圈';$('angle').textContent=Math.abs(art)+'°';$('angle').classList.toggle('warn',Math.abs(art)>45);
 $('park').textContent=s.park?'驻车 ON':'驻车 OFF';$('park').classList.toggle('on',s.park);$('looks').textContent=s.looks;
 $('speed').textContent=(Math.abs(s.v)*2.23694).toFixed(1);$('contacts').textContent=s.contacts;$('contacts').classList.toggle('warn',s.contacts>0);$('badge').textContent=playback?(playback.kind==='demo'?'示范播放':'训练回放'):gearNames[s.gear];
 const risk=T.coachingRisk(s,sc),gap=risk.gap;$('clearMetric').hidden=examDrive&&!playback;$('clearance').textContent=(gap>9.9?'9.9+':gap.toFixed(1))+'m';$('clearance').classList.toggle('warn',gap<.5);
 $('zoomBtn').textContent=mirrors?(mirrorWide?'镜面 · 广角':'镜面 · 标准'):'视野 '+zoom+'×';$('zoomBtn').classList.toggle('on',mirrors&&mirrorWide);$('crawlBtn').textContent=creep?'慢速':'常速';$('crawlBtn').classList.toggle('on',creep);$('coachBtn').classList.toggle('on',coachOn);$('coachBtn').disabled=examDrive||mirrors||!lesson;$('demoBtn').disabled=examDrive||mirrors||!lesson;$('replayBtn').disabled=recording.length<2||(examDrive&&!s.complete);
 $('look').textContent=lookMode?'返回驾驶':'下车查看';
 for(const [id,key,base] of [['gas','gas','THROTTLE'],['brake','brake','BRAKE']]){const n=playback?0:Math.round((Number(input[key])||0)*100);$(id).style.setProperty('--pedal-fill',n+'%');$(id+'Value').textContent=n?n+'%':base;}
 document.querySelectorAll('.gear').forEach(b=>b.classList.toggle('active',b.dataset.g===s.gear));
 $('time').textContent=fmtTime(s.elapsed);$('adjust').textContent=s.adjustments;$('distance').textContent=s.distance.toFixed(1)+'m';
 const note=$('notice');let msg=sc.tip;
 if(playback)msg=playback.kind==='demo'?'参考示范 · 青色为车头后轴路线，橙色为挂车尾部预测。':'回放模式 · 可拖动时间轴复盘。';
 else if(lookMode)msg='模拟查看：已放大挂车尾部；再次按“返回驾驶”恢复。';
 else if(s.hit)msg=s.jackknife?'夹角过大：车辆已停止，请反方向调整。':'接触边界或障碍物：车辆已停止，请调整后继续。';
 else if(performance.now()<noticeUntil)msg=noticeOverride;
 else if(s.engine===false)msg='发动机已关闭 · 停车、驻车并挂 N 挡，在仪表中启动。';
 else if(!mirrorLock&&T.fits(s,sc.goal))msg=examDrive?'位置已符合本关：停车、驻车、挂 N 再鸣笛提交。':'位置已符合本关，停车保持片刻即可完成。';
 else if(!examDrive&&risk.kind&&s.elapsed>.1){msg=risk.kind==='articulation'?'夹角较大：先停车观察车组。':risk.kind==='growing'?'夹角仍在增加：低速观察挂车和车头。':risk.kind==='tractor'?'车头接近障碍：留意外摆，先停车观察。':'挂车接近障碍：留意两侧间隙，先停车观察。';}
 else if(mirrors)msg=(mirrorLock?'双镜考试练习 · 禁止切换俯视。':'双镜练习 · 点按镜面放大，再点恢复。')+(sc.variant?' 随机场 #'+String(variantSeed).slice(-5):'');
 else if(sc.variant)msg='随机场 #'+String(variantSeed).slice(-5)+' · '+(sc.widthDelta<0?'窄位':sc.widthDelta>0?'宽位':'标准宽度')+' · '+sc.tip;
 note.classList.toggle('alert',s.hit);note.classList.toggle('caution',!s.hit&&!examDrive&&!playback&&!lookMode&&!!risk.kind&&s.elapsed>.1);note.textContent=msg;
 if(!examDrive&&!playback&&!lookMode&&!mirrors&&coachOn&&lesson){
  $('coachCard').hidden=false;const nearest=lesson.samples.reduce((best,p)=>Math.hypot(p.x-s.x,p.y-s.y)<Math.hypot(best.x-s.x,best.y-s.y)?p:best,lesson.samples[0]);const drift=Math.hypot(nearest.x-s.x,nearest.y-s.y),step=lesson.steps.find(x=>nearest.distance<x.end-.08)||lesson.steps.at(-1);const number=lesson.steps.indexOf(step)+1;
  const deg=T.wheelFromRoad(T.rad(step.steer),turns)/T.RAD;
  $('coachTitle').textContent='第 '+number+'/'+lesson.steps.length+' 段 · '+(step.gear==='R'?'倒车':'前进')+' · '+(deg<-.5?'左转 ':deg>.5?'右转 ':'回正 ')+Math.abs(Math.round(deg))+'°';
  $('coachDetail').textContent=drift>1.2?'已偏离参考路线 '+drift.toFixed(1)+'m，先停车观察。':'本段剩余约 '+Math.max(0,step.end-nearest.distance).toFixed(1)+'m · 参考转角并非实际考试要求';
 }else $('coachCard').hidden=true;
 Review.show();
 if(!playback&&!lookMode&&(s.lowAir||s.airLock)){
  note.classList.add('alert');
  note.textContent=(s.airLock?'低压保护 · 自动制动已锁定':'低气压报警 · 请停车')+' · '+Math.round(Math.min(s.air1,s.air2))+' psi'+(s.leakDrill?' · 停车后在仪表结束演练':' · 等待模拟气压恢复');
 }
 if(!playback&&s.complete&&$('overlay').hidden){const m=T.goalMetrics(s,sc.goal),score=Math.max(0,100-s.contacts*12-s.adjustments*2);$('result').textContent='游戏评分 '+score+'/100 · 耗时 '+fmtTime(s.elapsed)+' · 碰撞 '+s.contacts+' · 前进修正 '+s.adjustments+' · 最大夹角 '+Math.round(s.maxArt||0)+'°'+(m?' · 横向偏差 '+Math.abs(m.lateral).toFixed(2)+'m':'')+' · 镜面训练时间 '+Math.round(100*(s.mirrorTime||0)/Math.max(.01,s.elapsed))+'%'+(sc.variant?' · 随机场 #'+String(variantSeed).slice(-5):'')+'。仅为本游戏评分。';$('overlay').hidden=false;if(!completionRecorded&&window.TrainingUI)window.TrainingUI.recordDrive(current,examDrive,s);if(!completionRecorded)SoundDesk.cue('finish');completionRecorded=true;}
}
function exitPlayback(showResult=true){
 playback=null;$('replayBar').hidden=true;$('workspace').classList.remove('replaying');input.gas=false;input.brake=false;left=right=false;acc=0;
 if(showResult)update();
}
function startPlayback(kind){
 if(lookMode||(examDrive&&!s.complete))return;
 const samples=kind==='demo'?lesson?.samples:recording;
 if(!samples||samples.length<2)return;
 const start=samples[0].elapsed,duration=Math.max(.1,samples[samples.length-1].elapsed-start);
 playback={kind,samples:samples.slice(),start,duration,time:0,rate:1,playing:true,index:0};
 Review.prepare(playback);$('overlay').hidden=true;$('replayBar').hidden=false;$('workspace').classList.add('replaying');$('replayRate').textContent='1×';$('replayPlay').textContent='暂停';input.gas=false;input.brake=false;left=right=false;
}
$('zoomBtn').onclick=()=>{if(!lookMode){if(viewMode==='mirrors')mirrorWide=!mirrorWide;else zoom=zoom===1?1.5:zoom===1.5?2:1;draw();update();}};
$('crawlBtn').onclick=()=>{creep=!creep;update();};
$('coachBtn').onclick=()=>{if(!examDrive&&lesson){Review.off();coachOn=!coachOn;draw();update();}};
$('demoBtn').onclick=()=>{if(!examDrive){Review.off();coachOn=true;startPlayback('demo');}};
$('replayBtn').onclick=()=>startPlayback('record');$('resultReplay').onclick=()=>startPlayback('record');
$('replayExit').onclick=()=>exitPlayback();$('replayPlay').onclick=()=>{if(!playback)return;if(!playback.playing&&playback.mark)Review.clear(playback);if(playback.time>=playback.duration){playback.time=0;playback.index=0;}playback.playing=!playback.playing;$('replayPlay').textContent=playback.playing?'暂停':'播放';};
$('replayRate').onclick=()=>{if(playback){playback.rate=playback.rate===1?2:playback.rate===2?4:1;$('replayRate').textContent=playback.rate+'×';}};
$('replaySeek').oninput=()=>{if(playback){Review.clear(playback);playback.time=playback.duration*Number($('replaySeek').value)/1000;playback.index=0;playback.playing=false;$('replayPlay').textContent='播放';}};
let last=performance.now(),acc=0,started=false;
function frame(t){
 const delta=Math.min(.1,(t-last)/1000);last=t;
 SoundDesk.tick(t);
 if(EnglishUI.paused()||SoundDesk.paused()){acc=0;requestAnimationFrame(frame);return;}
 if(activePage==='drive'){
  if(DriveConsole.paused()||Review.paused()){acc=0;requestAnimationFrame(frame);return;}
  if(playback){
   const p=playback;if(p.playing)p.time=Math.min(p.duration,p.time+delta*p.rate);
   if(p.mark&&p.time>=p.until){p.time=p.until;p.playing=false;$('reviewSelect').value='';$('replayPlay').textContent='播放';}
   if(p.time>=p.duration){p.playing=false;$('replayPlay').textContent='播放';}
   while(p.index+1<p.samples.length&&p.samples[p.index+1].elapsed<=p.start+p.time+.0001)p.index++;
   $('replaySeek').value=Math.round(1000*p.time/p.duration);$('replayTime').textContent=fmtTime(p.time)+' / '+fmtTime(p.duration);
   const real=s;s=p.samples[p.index];draw();update();s=real;requestAnimationFrame(frame);return;
  }
  acc+=delta;while(acc>=1/60){
   if(!s.complete&&!lookMode){const dir=wheelPointer===null?Number(right)-Number(left):0;
    steeringHold=dir&&dir===lastDirection?steeringHold+1/60:0;lastDirection=dir;
    if(dir)changeWheel(dir*T.rad(95+265*Math.min(1,steeringHold/.48))/60);
    DriveConsole.steering(1/60);DriveConsole.tick(1/60);
    input.limit=creep ? .4 : 1;
    if(input.gas||Math.abs(s.v)>.01||s.distance>.001||T.fits(s,sc.goal)){const before=s.elapsed;T.step(s,1/60,input,sc);if(viewMode==='mirrors')s.mirrorTime+=(s.elapsed-before);}
    if(s.elapsed-recordAt>=.16||s.complete||s.contacts!==recording[recording.length-1].contacts){recording.push(Review.record());recordAt=s.elapsed;if(recording.length>7500)recording.shift();}
    const h=T.hitch(s),p={x:h.x+T.D.trailerRear*Math.cos(s.phi),y:h.y+T.D.trailerRear*Math.sin(s.phi)};
    if(!lastTrace||Math.hypot(p.x-lastTrace.x,p.y-lastTrace.y)>.18){trace.push(p);lastTrace=p;if(trace.length>2500)trace.shift();}
   }
   acc-=1/60;
  }
  draw();update();
 }else{acc=0;s.v=0;}
 requestAnimationFrame(frame);
}
try{const pref=Number(localStorage.getItem('truck-turns-07'));if([4,5,6].includes(pref)){turns=pref;$('steerRatio').value=String(pref);}}catch(e){}
DriveConsole.init();Review.init();SoundDesk.init();reset();started=true;requestAnimationFrame(frame);
