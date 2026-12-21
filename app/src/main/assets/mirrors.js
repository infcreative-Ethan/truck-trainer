(function(root,factory){const m=factory(typeof module==='object'&&module.exports?require('./physics.js'):root.Truck);if(typeof module==='object'&&module.exports)module.exports=m;else root.TruckMirrors=m;})(typeof globalThis==='undefined'?this:globalThis,function(T){
'use strict';
// A 2D ground-plane rearward display. It uses screen-space shapes and approximate
// distance scaling, not a 3D engine, ray-traced mirrors or measured optics.
const NEAR=.65, FAR=75, EYE=2.65;
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const dot=(a,b)=>a.x*b.x+a.y*b.y;
const add=(p,a,u,b,v)=>({x:p.x+a.x*u+b.x*v,y:p.y+a.y*u+b.y*v});
function camera(s,side,wide=false,adjust=0){
 const forward=T.vec(s.theta),right=T.vec(s.theta+Math.PI/2),sign=side==='left'?-1:side==='right'?1:0;
 if(!sign)return {origin:add(s,forward,T.D.tractorFront+.10,right,0),dir:forward,horizontal:right,half:T.rad(43),eye:2.35,kind:side};
 const yaw=T.rad((wide?20:11)+T.clamp(adjust,-10,10)),dir={x:-forward.x*Math.cos(yaw)+sign*right.x*Math.sin(yaw),y:-forward.y*Math.cos(yaw)+sign*right.y*Math.sin(yaw)};
 return {origin:add(s,forward,3.9,right,sign*1.78),dir,horizontal:{x:dir.y,y:-dir.x},half:T.rad(wide?47:31),eye:EYE,kind:side};
}
function local(c,p){const a={x:p.x-c.origin.x,y:p.y-c.origin.y};return {depth:dot(a,c.dir),lateral:dot(a,c.horizontal)};}
function project(c,p,z=0){const q=local(c,p);if(q.depth<NEAR-1e-6||q.depth>FAR)return null;const d=Math.max(NEAR,q.depth);return {x:.5+q.lateral/(2*d*Math.tan(c.half)),height:(c.eye-z)/d,depth:d};}
function segment(c,a,b){
 const u=local(c,a).depth,v=local(c,b).depth,delta=v-u;let lo=0,hi=1;
 if(Math.abs(delta)<1e-9){if(u<NEAR||u>FAR)return null;}else{const t1=(NEAR-u)/delta,t2=(FAR-u)/delta;lo=Math.max(0,Math.min(t1,t2));hi=Math.min(1,Math.max(t1,t2));if(lo>hi)return null;}
 return [mix(a,b,lo),mix(a,b,hi)];
}
function blockedBy(origin,p,b){
 const c=Math.cos(b.a),s=Math.sin(b.a),loc=q=>{const dx=q.x-b.x,dy=q.y-b.y;return {x:dx*c+dy*s,y:-dx*s+dy*c};};
 const a=loc(origin),z=loc(p);let lo=0,hi=1;
 for(const [base,d,min,max] of [[a.x,z.x-a.x,b.rear,b.front],[a.y,z.y-a.y,-b.half,b.half]]){
  if(Math.abs(d)<1e-9){if(base<min||base>max)return false;continue;}
  const t1=(min-base)/d,t2=(max-base)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;
 }
 return hi>.001&&lo<.985;
}
function visible(c,p,s){const q=project(c,p);return !!q&&q.x>=0&&q.x<=1&&!T.bodies(s).some(b=>blockedBy(c.origin,p,b));}
function goalCorners(g){if(!g)return [];if(g.type==='angled'){const a=T.vec(g.angle),b=T.vec(g.angle+Math.PI/2);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>add(g,a,u*g.w/2,b,v*g.h/2));}return [{x:g.x,y:g.y},{x:g.x+g.w,y:g.y},{x:g.x+g.w,y:g.y+g.h},{x:g.x,y:g.y+g.h}];}
function panels(w,h,focus=null,replay=false){
 const pad=7,gap=5,top=51,bottom=replay?57:34,room=Math.max(30,h-top-bottom),avail=Math.max(90,w-pad*2-gap*2),ids=['left','front','right'];
 const widths=focus?ids.map(id=>avail*(id===focus ? .64 : .18)):[avail*.34,avail*.32,avail*.34];let x=pad;
 return ids.map((id,i)=>{const r={id,x,y:top,w:widths[i],h:room};x+=widths[i]+gap;return r;});
}
function hitPanel(layout,x,y){return layout.find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)?.id||null;}
function polygon(ctx,pts,fill,stroke,width=1){if(pts.length<2)return;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function renderView(ctx,r,s,sc,wide,focused,yaw){
 const c=camera(s,r.id,wide,yaw),header=Math.min(18,r.h*.2),x=r.x+2,y=r.y+header,w=r.w-4,h=Math.max(8,r.h-header-2),horizon=y+h*.31,f=w/(2*Math.tan(c.half));
 const pos=(p,z=0)=>{const q=project(c,p,z);return q&&{x:x+w*q.x,y:horizon+f*q.height,depth:q.depth};};
 const line=(a,b,color,width=1,z=0)=>{const seg=segment(c,a,b);if(!seg)return;const p=pos(seg[0],z),q=pos(seg[1],z);if(!p||!q)return;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();};
 const loop=(pts,color,width,z=0)=>{for(let i=0;i<pts.length;i++)line(pts[i],pts[(i+1)%pts.length],color,width,z);};
 const face=(a,b,zt,zb,fill,stroke)=>{const q=segment(c,a,b);if(!q)return;const pts=[pos(q[0],zt),pos(q[1],zt),pos(q[1],zb),pos(q[0],zb)];if(pts.every(Boolean))polygon(ctx,pts,fill,stroke,.65);};
 ctx.fillStyle=focused?'#356f65':'#0b1720';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeStyle=focused?'#91f1c9':'#64818f';ctx.lineWidth=1;ctx.strokeRect(r.x+.5,r.y+.5,r.w-1,r.h-1);
 const label={left:'Left · L',right:'Right · R',front:'Front · F'}[r.id];ctx.fillStyle=focused?'#e6fff1':'#d9e6eb';ctx.font=`700 ${Math.min(11,Math.max(8,r.w/9))}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,r.x+r.w/2,r.y+header/2);
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 const sky=ctx.createLinearGradient(0,y,0,horizon);sky.addColorStop(0,'#87a6b6');sky.addColorStop(1,'#d1dfe0');ctx.fillStyle=sky;ctx.fillRect(x,y,w,horizon-y);
 const ground=ctx.createLinearGradient(0,horizon,0,y+h);ground.addColorStop(0,'#657879');ground.addColorStop(1,'#34474c');ctx.fillStyle=ground;ctx.fillRect(x,horizon,w,y+h-horizon);
 // Perspective grid and physical painted markings; no hidden target arrows/trajectory.
 const world=sc.world||T.WORLD;for(let gx=0;gx<=world.w;gx+=5)line({x:gx,y:0},{x:gx,y:world.h},'#84918d50',.6);for(let gy=0;gy<=world.h;gy+=5)line({x:0,y:gy},{x:world.w,y:gy},'#84918d50',.6);
 loop([{x:.3,y:.3},{x:world.w-.3,y:.3},{x:world.w-.3,y:world.h-.3},{x:.3,y:world.h-.3}],'#e2c887',1.2);
 if(sc.goal?.dock)line({x:4.1,y:sc.goal.y},{x:4.1,y:sc.goal.y+sc.goal.h},'#ffcd6e',3);
 const gc=goalCorners(sc.goal);if(gc.length){loop(gc,'#90f2b6',1.8);const mid1=mix(gc[0],gc[3],.5),mid2=mix(gc[1],gc[2],.5);ctx.setLineDash([4,4]);line(mid1,mid2,'#a9e9bcaa',1);ctx.setLineDash([]);}
 for(const o of sc.obstacles||[]){const pts=[{x:o.x,y:o.y},{x:o.x+o.w,y:o.y},{x:o.x+o.w,y:o.y+o.h},{x:o.x,y:o.y+o.h}];loop(pts,'#d5dfc7',1.5);for(let i=0;i<4;i++)face(pts[i],pts[(i+1)%4],o.kind?4:.35,0,o.kind?'#718796':'#314f40',o.kind?'#dce1db':'#688674');}
 // Far objects first. Cones whose sight line is covered by a trailer or tractor are omitted.
 for(const o of sc.cones.slice().sort((a,b)=>local(c,b).depth-local(c,a).depth)){
  if(!visible(c,o,s))continue;const p=pos(o),top=pos(o,.72);if(!p||!top)continue;const rw=Math.max(1.3,f*o.r/p.depth);polygon(ctx,[{x:p.x-rw,y:p.y},{x:p.x+rw,y:p.y},{x:top.x,y:top.y}],'#f59842','#bf6733',.6);const yy=top.y+(p.y-top.y)*.57;ctx.strokeStyle='#fff0cd';ctx.lineWidth=Math.max(.7,rw*.42);ctx.beginPath();ctx.moveTo(p.x-rw*.55,yy);ctx.lineTo(p.x+rw*.55,yy);ctx.stroke();
 }
 if(r.id!=='front'){
  const b=T.bodies(s)[1],pts=T.corners(b),e=T.vec(b.a),n=T.vec(b.a+Math.PI/2),faces=pts.map((a,i)=>({i,a,b:pts[(i+1)%4],d:local(c,mix(a,pts[(i+1)%4],.5)).depth})).sort((a,b)=>b.d-a.d);
  // Trailer tires and long rigid side, drawn from the same articulated physics state.
  for(const side of [-1,1])for(const ax of [-T.D.axle+.65,-T.D.axle-.65]){const p=add(b,e,ax,n,side*1.3),q=pos(p,.48);if(!q)continue;const rr=Math.max(1,f*.45/q.depth);ctx.fillStyle='#17272c';ctx.beginPath();ctx.ellipse(q.x,q.y,rr*.7,rr,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#748990';ctx.lineWidth=.7;ctx.stroke();ctx.beginPath();ctx.ellipse(q.x,q.y,rr*.35,rr*.54,0,0,Math.PI*2);ctx.fillStyle='#93b2bc';ctx.fill();}
  for(const a of faces){const end=a.i===1||a.i===3;face(a.a,a.b,3.9,.8,end?'#7e969d':'#b4c9cd','#40595f');if(!end)for(let t=.12;t<.95;t+=.13){const p=mix(a.a,a.b,t),q=pos(p,3.85),z=pos(p,.82);if(q&&z){ctx.strokeStyle='#839ba0';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(z.x,z.y);ctx.stroke();}}line(a.a,a.b,'#dbe9e7',1.2,.9);
   if(!end)for(let i=0;i<20;i++)line(mix(a.a,a.b,i/20),mix(a.a,a.b,(i+.85)/20),i%2?'#ff7669':'#faf3cc',1.8,1);
   if(a.i===3)for(const t of [.1,.9])line(mix(a.a,a.b,t-.045),mix(a.a,a.b,t+.045),s.brakeLight?'#ff3425':'#c04c42',3,1.18);}
 }else{
  // Stylized hood edge: not a view of the vehicle/world from above.
  polygon(ctx,[{x:x+w*.14,y:y+h},{x:x+w*.31,y:y+h*.86},{x:x+w*.69,y:y+h*.86},{x:x+w*.86,y:y+h}],'#408a7e','#9cc5b5',1);
 }
 ctx.restore();ctx.strokeStyle='#8ba6af';ctx.lineWidth=.7;ctx.strokeRect(x+.2,y+.2,w-.4,h-.4);
}
function render(ctx,w,h,s,sc,opts={}){const layout=panels(w,h,opts.focus,opts.replay);ctx.fillStyle='#13232c';ctx.fillRect(0,0,w,h);for(const r of layout)renderView(ctx,r,s,sc,opts.wide,opts.focus===r.id,opts.yaw?.[r.id]||0);return layout;}
return {camera,local,project,segment,blockedBy,visible,goalCorners,panels,hitPanel,render};
});
