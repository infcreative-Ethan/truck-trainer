'use strict';
const Review=(()=>{
 const by=id=>document.getElementById(id),panel=by('conditions');
 const defaults={sky:'day',left:0,right:0,wipe:true},modes={day:'晴天',rain:'雨天',night:'夜间',storm:'夜雨'};
 let pref={...defaults},on=false,cache='',hint=null,stamp=0;
 try{
  const r=JSON.parse(localStorage.getItem('road-weather-08'));
  if(r&&Object.keys(modes).includes(r.sky)&&[r.left,r.right].every(v=>Number.isFinite(v)&&Math.abs(v)<=10))pref={...r,wipe:!!r.wipe};
 }catch(e){}

 function sync(){
  by('skyBtn').textContent=modes[pref.sky]+' · 调镜';
  for(const k of ['left','right']){
   by(k+'Yaw').value=pref[k];by(k+'Value').textContent=pref[k]===0?'标准':(pref[k]>0?'外调':'内调')+Math.abs(pref[k])+'°';
  }
  by('skyMode').value=pref.sky;by('autoWipe').checked=pref.wipe;
  try{localStorage.setItem('road-weather-08',JSON.stringify(pref));}catch(e){}
 }
 function init(){
  sync();
  by('skyBtn').onclick=()=>{
   if(playback||lookMode)return;
   input.gas=input.brake=left=right=false;wheelPointer=null;panel.hidden=false;
   by('skyMode').focus();
  };
  for(const k of ['left','right'])by(k+'Yaw').oninput=()=>{pref[k]=Number(by(k+'Yaw').value);sync();draw();};
  by('skyMode').onchange=()=>{pref.sky=by('skyMode').value;sync();draw();};
  by('autoWipe').onchange=()=>{pref.wipe=by('autoWipe').checked;sync();};
  by('normalMirrors').onclick=()=>{pref.left=pref.right=0;sync();draw();};
  by('closeSky').onclick=()=>{panel.hidden=true;draw();};
  by('compareBtn').onclick=()=>{
   if(examDrive||playback||lookMode)return;
   on=!on;if(on)coachOn=false;cache='';update();
  };
  by('reviewSelect').onchange=()=>{
   if(!playback)return;
   const m=playback.marks[Number(by('reviewSelect').value)];
   if(!m||by('reviewSelect').value==='')return;
   playback.time=Math.max(0,m.time-3);playback.index=0;playback.playing=true;
   playback.mark=m;playback.until=Math.min(playback.duration,m.time+1.5);
   by('replayPlay').textContent='暂停';
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.hidden=true;});
 }
 function prepare(p){
  const select=by('reviewSelect');select.hidden=p.kind!=='record';
  select.replaceChildren(new Option('分段复盘',''));
  p.marks=p.kind==='record'?Backing.markers(p.samples):[];
  p.marks.forEach((v,i)=>select.add(new Option(fmtTime(v.time)+' '+v.title,String(i))));
 }
 function clear(p){p.mark=null;p.until=null;by('reviewSelect').value='';}
 function record(){
  const r=T.clearanceDetail(s,sc);
  return {...s,closest:r.nearest,clearance:r.gap,sky:pref.sky};
 }
 function show(){
  const btn=by('compareBtn');btn.disabled=examDrive||!!playback||lookMode;
  by('skyBtn').disabled=!!playback||lookMode;
  btn.classList.toggle('on',on&&!btn.disabled);btn.textContent=on&&!btn.disabled?'关闭陪练':'倒车陪练';
  if(playback?.mark){
   by('notice').textContent=fmtTime(playback.mark.time)+' · '+playback.mark.title+'　'+playback.mark.detail;
   return;
  }
  if(!on||btn.disabled||s.complete)return;
  if(s.gear!=='R'){
   if(!s.hit&&performance.now()>=noticeUntil&&s.engine!==false)by('notice').textContent='倒车陪练 · 挂入 R 挡后显示车尾横移对照。';
   return;
  }
  const key=[s.x,s.y,s.theta,s.phi,s.steer,turns,current,T.D.axle,T.D.feet,variantSeed].map(x=>typeof x==='number'?x.toFixed(3):x).join('/');
  if(key!==cache&&(!cache||performance.now()-stamp>=75||Math.abs(s.v)<.01)){hint=Backing.coach(s,sc,turns);cache=key;stamp=performance.now();}
  if(viewMode==='mirrors'){
   if(!s.hit&&performance.now()>=noticeUntil&&s.engine!==false&&!T.fits(s,sc.goal)&&!by('notice').classList.contains('caution'))
    by('notice').textContent=hint.title+' · '+hint.detail;
  }else{
   by('coachCard').hidden=false;by('coachTitle').textContent=hint.title;by('coachDetail').textContent=hint.detail;
  }
 }
 function atmosphere(panels){
  const mode=s.sky||pref.sky,wet=mode==='rain'||mode==='storm',dark=mode==='night'||mode==='storm';
  if(!wet&&!dark)return;
  const time=playback?playback.time:performance.now()/1000;
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  const views=panels||[{id:'yard',x:0,y:0,w:vw,h:vh}];
  for(const r of views){
   const front=r.id==='front',yard=r.id==='yard',top=yard?0:Math.min(18,r.h*.2);
   ctx.save();ctx.translate(r.x,r.y+top);const w=r.w,h=r.h-top;
   ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
   if(dark){
    ctx.fillStyle=yard?'#050d2a82':'#03102d9c';ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='screen';
    if(front&&s.beam){
     const g=ctx.createRadialGradient(w*.5,h*.72,0,w*.5,h*.72,w*.52);
     g.addColorStop(0,'#fffbc068');g.addColorStop(1,'#ffdfaa00');ctx.fillStyle=g;ctx.fillRect(0,h*.32,w,h*.68);
    }
    if(yard){
     ctx.translate(ox+s.x*scale,oy+s.y*scale);ctx.rotate(s.theta);
     if(s.beam){
      const g=ctx.createLinearGradient(6*scale,0,17*scale,0);g.addColorStop(0,'#fff1ab89');g.addColorStop(1,'#fada8900');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(6*scale,-scale);ctx.lineTo(17*scale,-5*scale);ctx.lineTo(17*scale,5*scale);ctx.lineTo(6*scale,scale);ctx.fill();
     }
     ctx.rotate(-s.theta);ctx.translate(-ox-s.x*scale,-oy-s.y*scale);
    }
    ctx.globalCompositeOperation='source-over';
   }
   if(wet){
    ctx.fillStyle='#7699b01e';ctx.fillRect(0,0,w,h);
    ctx.lineWidth=.9;ctx.strokeStyle='#d1f3ff70';ctx.beginPath();
    const wiped=front&&pref.wipe;
    for(let i=0;i<Math.round(w*h/(yard?990:360));i++){
     const x=(i*79.37+time*19)%w,y=(i*47.13+time*(yard?90:38))%h;
     if(wiped&&y>h*.16&&x>w*.07&&x<w*.93)continue;
     ctx.moveTo(x,y);ctx.lineTo(x-1.5,y+(yard?7:4));
    }
    ctx.stroke();
    if(wiped){
     const a=.12+1.22*(.5-.5*Math.cos(time*4));
     ctx.lineWidth=2.4;ctx.strokeStyle='#17232d';
     for(const x of [.06,.48]){
      const tx=x*w+w*.34*Math.cos(a),ty=h-h*.76*Math.sin(a);
      ctx.beginPath();ctx.moveTo(x*w,h);ctx.lineTo(tx,ty);ctx.stroke();
      ctx.beginPath();ctx.moveTo(tx-w*.11,ty+1);ctx.lineTo(tx+w*.12,ty-2);ctx.stroke();
     }
    }
   }
   ctx.restore();
  }
  ctx.restore();
 }
 return {init,record,show,prepare,clear,atmosphere,settings:()=>pref,off(){on=false;},paused:()=>!panel.hidden};
})();
