(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./physics'));
 else root.Backing=factory(root.Truck);
})(globalThis,function(T){
'use strict';
const gap=s=>Math.abs(T.wrap(s.theta-s.phi))/T.RAD;
function tail(s){
 const h=T.hitch(s);
 return {x:h.x+T.D.trailerRear*Math.cos(s.phi),y:h.y+T.D.trailerRear*Math.sin(s.phi)};
}
// Measure both paths in the trailer's initial local frame at equal travel distances.
function compare(s,sc){
 const start=tail(s),a={...s,v:-1},b={...a,steer:0},now=gap(s);
 const offset=q=>{const p=tail(q);return (p.y-start.y)*Math.cos(s.phi)-(p.x-start.x)*Math.sin(s.phi);};
 let steps=0,stop='';
 while(steps<30){
  const aa={...a},bb={...b};T.integrate(aa,.1);T.integrate(bb,.1);
  const blocked=q=>gap(q)>=75||T.collision(q,sc);
  const x=blocked(aa),y=blocked(bb);
  if(x||y){stop=x&&y?'两条轨迹':x?'保持转角':'前轮归零';break;}
  Object.assign(a,aa);Object.assign(b,bb);steps++;
 }
 return {travel:steps/10,stop,hold:offset(a),center:offset(b),now,future:gap(a),straight:gap(b)};
}
function side(value){
 const cm=Math.round(Math.abs(value)*100);
 return cm<1?'约 0 cm':(value<0?'左':'右')+cm+' cm';
}
function coach(s,sc,turns){
 const r=compare(s,sc),wheel=Math.round(T.wheelFromRoad(s.steer,turns)/T.RAD);
 const dir=wheel===0?'居中':(wheel<0?'左':'右')+Math.abs(wheel)+'°';
 let hint=r.future>r.now+.6?'夹角增大':r.future<r.now-.6?'夹角收小':'夹角稳定';
 if(r.stop)hint=r.stop+'接近模拟边界';
 else if(r.future-r.straight>3)hint+=' · 归零可减缓';
 else if(r.straight-r.future>3)hint+=' · 当前比归零更小';
 return {title:'方向盘'+dir+' · '+hint,detail:'倒车 '+r.travel.toFixed(1)+' m，车尾横移　保持 '+side(r.hold)+' / 前轮归零 '+side(r.center),r};
}
function markers(samples){
 if(!samples.length)return [];
 const start=samples[0].elapsed,result=[];
 let near=false,large=false,gear=null,peak=-1,peakAt=0;
 const push=(s,title,detail)=>result.push({time:s.elapsed-start,title,detail});
 for(let i=0;i<samples.length;i++){
  const s=samples[i],p=samples[i-1],angle=gap(s);
  if(angle>peak){peak=angle;peakAt=i;}
  if(p&&s.contacts>p.contacts)push(s,s.jackknife?'折叠保护':'碰撞','回看接触前的方向盘和车尾位置');
  if(s.gear!=='N'&&Math.abs(s.v)>.05){
   if(gear&&s.gear!==gear)push(s,s.gear==='D'?'前进修正':'重新倒车','观察换向前后的车头与挂车夹角');
   gear=s.gear;
  }
  if(s.clearance<.45&&!near){near=true;push(s,s.closest==='tractor'?'车头近障':'挂车近障','间隙约 '+s.clearance.toFixed(2)+' m，观察两侧空间');}
  if(s.clearance>.8)near=false;
  if(angle>45&&!large){large=true;push(s,'大夹角','夹角超过 45°，回看形成过程');}
  if(angle<36)large=false;
 }
 if(peak>5)push(samples[peakAt],'最大夹角',peak.toFixed(1)+'° · 留意挂车转动的滞后');
 if(!result.length)push(samples[Math.floor(samples.length/2)],'中段复盘','本段未记录碰撞、近障或大角度事件');
 return result.sort((a,b)=>a.time-b.time);
}
return {compare,coach,markers,side};
});
