(function(root,factory){
  const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api;else root.Truck=api;
})(typeof globalThis==='undefined'?this:globalThis,function(){
  'use strict';
  const PI=Math.PI,RAD=PI/180,MAX_STEER=35*RAD,WORLD={w:52,h:34};
  const D={wheelbase:5.5,hitch:0.45,axle:11.5,tractorFront:6.7,tractorRear:-1.3,trailerFront:1.0,trailerRear:-15.15,width:2.6};
  // One active rig per yard. Changes require a fresh session and fresh replay samples.
  function configure(feet=53,slider=0){
    if(![40,48,53].includes(feet)||![-1,0,1].includes(slider))throw RangeError('Invalid trailer setup');
    D.feet=feet;D.slider=slider;
    D.trailerRear=-(15.15-(53-feet)*.3048);
    D.axle=-D.trailerRear-3.65+slider*1.15;
    return D;
  }
  configure();
  function unwind(angle,turns,speed,dt,manual,assist){
    const current=wheelFromRoad(angle,turns);
    const rate=manual?450:assist&&speed>.05?Math.min(190,85*speed):0;
    return roadFromWheel(Math.sign(current)*Math.max(0,Math.abs(current)-rad(rate)*dt),turns);
  }
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const rad=d=>d*RAD;
  const steeringRatio=turns=>turns*PI/MAX_STEER;
  const roadFromWheel=(angle,turns=5)=>clamp(angle/steeringRatio(turns),-MAX_STEER,MAX_STEER);
  const wheelFromRoad=(angle,turns=5)=>clamp(angle,-MAX_STEER,MAX_STEER)*steeringRatio(turns);
  function frontAngles(a){
    if(Math.abs(a)<1e-7)return [0,0];
    const r=D.wheelbase/Math.tan(a),track=2.35;
    return [Math.atan(D.wheelbase/(r+track/2)),Math.atan(D.wheelbase/(r-track/2))];
  }
  const vec=a=>({x:Math.cos(a),y:Math.sin(a)});
  const hitch=s=>({x:s.x+D.hitch*Math.cos(s.theta),y:s.y+D.hitch*Math.sin(s.theta)});
  const settings={
    forwardStop:{name:'前进定点停车',en:'Forward stop',gear:'D',start:{x:20,y:16.6,theta:0,phi:0},goal:{x:43,y:14.6,w:1.2,h:4,angle:0,type:'nose'},tip:'低速向前，车头保险杠停在绿色目标框内。'},
    straight:{name:'直线倒车',en:'Straight-line backing',start:{x:35,y:16.6,theta:0,phi:0},goal:{x:3.5,y:14.85,w:17.9,h:3.5,angle:0},tip:'保持车头和挂车对齐，挂入倒挡，低速直线后退。'},
    forwardOffset:{name:'前进偏移',en:'Forward offset',gear:'D',start:{x:18,y:12.5,theta:0,phi:0},goal:{x:42.8,y:14.6,w:3.3,h:5.4,angle:0,type:'nose'},tip:'前进绕开标志锥，观察挂车后轮内轮差，在终点框内停车。'},
    offset:{name:'偏移倒车',en:'Offset backing',start:{x:40.5641,y:19.2631,theta:0,phi:-.0644513},goal:{x:3.5,y:20.3,w:17.9,h:3.9,angle:0},tip:'先使挂车向目标侧偏移，再反向调整车头，让挂车重新与车道平行。'},
    alley:{name:'90° 入库',en:'Alley dock',start:{x:40.0548,y:9.1202,theta:0,phi:-.3685503},goal:{x:18,y:15.8,w:4.4,h:17.6,angle:-PI/2},tip:'车组已进入预备姿态，低速建立夹角，观察尾部轨迹，再调整车头逐渐对齐。'},
    angled:{name:'45° 入库',en:'Angled backing',start:{x:39.65299,y:15.60058,theta:0,phi:-.21319977},goal:{x:16,y:24,w:17.9,h:4.3,angle:-PI/4,type:'angled'},tip:'额外训练：向斜向车位倒车，减少夹角并让挂车与车位方向一致。'},
    parallel:{name:'平行停车',en:'Parallel parking',start:{x:40.5641,y:25.1131,theta:0,phi:-.0644513},goal:{x:3.5,y:26,w:17.9,h:4.2,angle:0},tip:'额外训练：将挂车平行移入靠边车位，观察侧向间隙。'},
    roadRight:{name:'路口右转',en:'Right turn',gear:'D',world:{w:76,h:60},road:true,start:{x:18,y:16,theta:0,phi:0},goal:{x:38,y:54,w:9,h:3.8,angle:PI/2,type:'nose'},tip:'道路模拟：前进至路口，观察挂车内轮差，右转后在停车框内停车。'},
    roadLeft:{name:'路口左转',en:'Left turn',gear:'D',world:{w:76,h:60},road:true,start:{x:18,y:44,theta:0,phi:0},goal:{x:38,y:2.2,w:9,h:3.8,angle:-PI/2,type:'nose'},tip:'道路模拟：前进至路口，观察挂车转弯轨迹，左转后在停车框内停车。'},
    depot:{name:'货运码头',en:'Loading dock',start:{x:40,y:16.6,theta:0,phi:0},goal:{x:3.5,y:14.85,w:18.2,h:3.5,angle:0,dock:true},tip:'将挂车倒入 02 号月台，车尾停在黄色带内。'},
    plaza:{name:'卡车停车场',en:'Truck stop',start:{x:40.5641,y:19.2631,theta:0,phi:-.0644513},goal:{x:3.5,y:20.3,w:17.9,h:3.9,angle:0},tip:'偏移倒入两辆停放的挂车之间，留意车尾外摆。'},
    free:{name:'自由练习',en:'Free practice',start:{x:29,y:16.6,theta:0,phi:0},goal:null,tip:'自由体验前进、倒车与挂车铰接。观察转向角和夹角。'}
  };
  function scenario(id){
    const cfg=settings[id]||settings.straight;
    const cones=[],obstacles=[];
    const world=cfg.world||WORLD;
    if(cfg.goal){
      const g=cfg.goal;
      if(id==='depot'){
        obstacles.push({x:.4,y:7,w:3.1,h:19,kind:'building'});
        for(const y of [10.2,20.4])obstacles.push({x:3.6,y,w:15.9,h:2.6,kind:'van'});
        for(const y of [14.4,18.8])for(const x of [6,12,19])cones.push({x,y,r:.2});
      }else if(id==='plaza'){
        for(const y of [8,14,25.5,30])obstacles.push({x:2.5,y,w:15.3,h:2.6,kind:'van'});
        for(const y of [19.75,24.75])cones.push({x:4,y,r:.24});
      }else if(cfg.road){
        const flip=id==='roadLeft';
        // Broad, original L-shaped practice lanes. Curbs are solid training obstacles.
        const ops=[{x:0,y:0,w:76,h:8},{x:0,y:24,w:31,h:36},{x:54,y:24,w:22,h:36},{x:61,y:8,w:15,h:16}];
        for(const o of ops)obstacles.push({...o,y:flip?world.h-o.y-o.h:o.y});
        for(const o of [{x:27,y:22.7,r:.25},{x:53,y:29,r:.3},{x:33,y:35,r:.25}])cones.push({...o,y:flip?world.h-o.y:o.y});
      }else if(id==='forwardStop'){
        for(let x=20;x<44;x+=4)cones.push({x,y:13.7,r:.22},{x,y:19.5,r:.22});
      }else if(id==='forwardOffset'){
        for(let x=5;x<23;x+=4)cones.push({x,y:8.5,r:.22});
        cones.push({x:27,y:11.0,r:.28},{x:31,y:11.0,r:.28},{x:25,y:21.5,r:.28});
        for(let x=36;x<47;x+=4)cones.push({x,y:20.5,r:.22});
      }else if(id==='angled'){
        const e=vec(g.angle),p=vec(g.angle+PI/2);
        for(let u=-g.w/2+.5;u<-1;u+=3.4)for(const side of [-1,1])cones.push({x:g.x+e.x*u+p.x*side*(g.h/2+.65),y:g.y+e.y*u+p.y*side*(g.h/2+.65),r:.22});
      }else if(id==='alley'){
        for(let y=g.y+7;y<=g.y+g.h-.2;y+=3.4){cones.push({x:g.x-.65,y,r:.22},{x:g.x+g.w+.65,y,r:.22});}
      }else{
        const end=['offset','parallel'].includes(id)?g.x+g.w-7:g.x+g.w-.2;
        for(let x=g.x+.4;x<=end;x+=3.4){cones.push({x,y:g.y-.65,r:.22},{x,y:g.y+g.h+.65,r:.22});}
      }
    }
    const sc={...cfg,world,cones,obstacles};
    if(id==='depot')sc.route=[[40+D.hitch+D.trailerRear-4.1,0]];
    if(D.slider!==0||D.feet!==53){
      if(cfg.goal&&cfg.goal.type!=='nose'&&id!=='depot'&&id!=='straight'){
        // Invert the trailer's discrete yaw update over the prescribed tractor path.
        // This keeps the same terminal heading for a different tandem location.
        const q={...cfg.start,v:-1},history=[];
        for(const [len,angle] of lessons[id]){
          q.steer=rad(angle);
          for(let d=0;d<len-1e-8;d+=.05){
            const dt=Math.min(.05,len-d),omega=q.v*Math.tan(q.steer)/D.wheelbase;
            history.push([q.theta+omega*dt*.5,omega,dt]);integrate(q,dt);
          }
        }
        let phi=cfg.goal.angle;
        for(let i=history.length-1;i>=0;i--){
          const [th,w,dt]=history[i],end=phi;
          for(let j=0;j<5;j++)phi=end-dt*(-Math.sin(th-phi)+D.hitch*w*Math.cos(th-phi))/D.axle;
        }
        sc.start={...cfg.start,phi};
      }
    }
    return sc;
  }
  function initial(id='straight',sc=scenario(id)){
    const start=sc.start;
    return {...start,v:0,steer:0,gear:sc.gear||settings[id]?.gear||'R',elapsed:0,distance:0,adjustments:0,contacts:0,contactCooldown:0,hit:false,jackknife:false,complete:false,hold:0,looks:0,park:false,maxArt:0,maxSpeed:0,gearChanges:0};
  }
  function points(x,y,a,rear,front,half){
    const c=Math.cos(a),s=Math.sin(a);
    return [[rear,-half],[front,-half],[front,half],[rear,half]].map(([u,v])=>({x:x+c*u-s*v,y:y+s*u+c*v}));
  }
  function bodies(s){
    const h=hitch(s);
    return [
      {x:s.x,y:s.y,a:s.theta,rear:D.tractorRear,front:D.tractorFront,half:D.width/2},
      {x:h.x,y:h.y,a:s.phi,rear:D.trailerRear,front:D.trailerFront,half:D.width/2}
    ];
  }
  function corners(b){return points(b.x,b.y,b.a,b.rear,b.front,b.half);}
  function hitCircle(b,o){
    const dx=o.x-b.x,dy=o.y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);
    const u=dx*c+dy*s,v=-dx*s+dy*c;
    const du=u-clamp(u,b.rear,b.front),dv=v-clamp(v,-b.half,b.half);
    return du*du+dv*dv<o.r*o.r;
  }
  function circleGap(b,o){
    const dx=o.x-b.x,dy=o.y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);
    const u=dx*c+dy*s,v=-dx*s+dy*c;
    return Math.hypot(u-clamp(u,b.rear,b.front),v-clamp(v,-b.half,b.half))-o.r;
  }
  function boxGap(b,o){
    const p=corners(b),q=[{x:o.x,y:o.y},{x:o.x+o.w,y:o.y},{x:o.x+o.w,y:o.y+o.h},{x:o.x,y:o.y+o.h}];
    let gap=-Infinity;
    for(const ax of [vec(0),vec(PI/2),vec(b.a),vec(b.a+PI/2)]){
      const a=p.map(v=>v.x*ax.x+v.y*ax.y),z=q.map(v=>v.x*ax.x+v.y*ax.y);
      gap=Math.max(gap,Math.min(...z)-Math.max(...a),Math.min(...a)-Math.max(...z));
    }
    return gap;
  }
  function collision(s,sc){
    const w=sc.world||WORLD;
    return bodies(s).some(b=>corners(b).some(p=>p.x<.3||p.x>w.w-.3||p.y<.3||p.y>w.h-.3)||sc.cones.some(o=>hitCircle(b,o))||(sc.obstacles||[]).some(o=>boxGap(b,o)<0));
  }
  function clearanceDetail(s,sc){
    const w=sc.world||WORLD;
    const gaps=bodies(s).map(b=>{
      let gap=Infinity;
      for(const p of corners(b))gap=Math.min(gap,p.x-.3,w.w-.3-p.x,p.y-.3,w.h-.3-p.y);
      for(const o of sc.cones)gap=Math.min(gap,circleGap(b,o));
      for(const o of sc.obstacles||[])gap=Math.min(gap,boxGap(b,o));
      return Math.max(0,gap);
    });
    return {tractor:gaps[0],trailer:gaps[1],gap:Math.min(...gaps),nearest:gaps[0]<gaps[1]?'tractor':'trailer'};
  }
  const clearance=(s,sc)=>clearanceDetail(s,sc).gap;
  function coachingRisk(s,sc){
    const gap=clearanceDetail(s,sc),art=Math.abs(wrap(s.theta-s.phi));
    const next={...s,v:s.gear==='R'?-1:s.gear==='D'?1:0};integrate(next,.5);
    const growing=Math.abs(wrap(next.theta-next.phi))>art+rad(.4);
    return {...gap,angle:art/RAD,growing,kind:art>rad(52)?'articulation':gap.gap<.42?gap.nearest:art>rad(32)&&growing?'growing':null};
  }
  function fits(s,g){
    if(!g)return false;
    if(g.type==='nose'){
      const nose=points(s.x,s.y,s.theta,D.tractorFront,D.tractorFront,D.width/2);
      return Math.abs(wrap(s.theta-g.angle))<rad(10)&&Math.abs(wrap(s.theta-s.phi))<rad(28)&&nose.every(p=>p.x>=g.x+.06&&p.x<=g.x+g.w-.06&&p.y>=g.y+.06&&p.y<=g.y+g.h-.06);
    }
    if(g.type==='angled'){
      const b=bodies(s)[1],c=Math.cos(g.angle),n=Math.sin(g.angle);
      return Math.abs(wrap(s.phi-g.angle))<rad(6)&&corners(b).every(p=>{const dx=p.x-g.x,dy=p.y-g.y;return Math.abs(dx*c+dy*n)<=g.w/2-.12&&Math.abs(-dx*n+dy*c)<=g.h/2-.12;});
    }
    const body=bodies(s)[1];
    if(g.dock&&Math.abs(body.x+D.trailerRear*Math.cos(s.phi)-4.1)>.36)return false;
    return Math.abs(wrap(s.phi-g.angle))<rad(6)&&corners(body).every(p=>p.x>=g.x+.12&&p.x<=g.x+g.w-.12&&p.y>=g.y+.12&&p.y<=g.y+g.h-.12);
  }
  function integrate(s,dt){
    // Kinematic bicycle rear axle, offset hitch, and trailer axle no-side-slip.
    const omega=s.v*Math.tan(s.steer)/D.wheelbase;
    const th=s.theta+omega*dt*.5;
    const vx=s.v*Math.cos(th)-D.hitch*omega*Math.sin(th);
    const vy=s.v*Math.sin(th)+D.hitch*omega*Math.cos(th);
    const q=(-vx*Math.sin(s.phi)+vy*Math.cos(s.phi))/D.axle;
    s.x+=s.v*Math.cos(th)*dt;
    s.y+=s.v*Math.sin(th)*dt;
    s.theta=wrap(s.theta+omega*dt);
    s.phi=wrap(s.phi+q*dt);
  }
  function goalMetrics(s,g){
    if(!g)return null;
    let x,y,a;
    if(g.type==='nose'){x=s.x+D.tractorFront*Math.cos(s.theta);y=s.y+D.tractorFront*Math.sin(s.theta);a=s.theta;}
    else{const h=hitch(s),mid=g.dock?D.trailerRear:(D.trailerRear+D.trailerFront)/2;x=h.x+mid*Math.cos(s.phi);y=h.y+mid*Math.sin(s.phi);a=s.phi;}
    const gx=g.dock?4.1:g.type==='angled'?g.x:g.x+g.w/2,gy=g.type==='angled'?g.y:g.y+g.h/2;
    const dx=x-gx,dy=y-gy,c=Math.cos(g.angle),n=Math.sin(g.angle);
    return {distance:Math.hypot(dx,dy),longitudinal:dx*c+dy*n,lateral:-dx*n+dy*c,angle:Math.abs(wrap(a-g.angle))/RAD};
  }
  function step(s,dt,input,sc){
    if(s.complete)return;
    dt=clamp(dt,0,.05);
    const throttle=clamp(Number(input.gas)||0,0,1),braking=clamp(Number(input.brake)||0,0,1);
    const speedScale=clamp(Number(input.limit)||1,.3,1);
    const target=braking||s.park||s.airLock||s.engine===false?0:throttle*(s.gear==='D'?3.4:s.gear==='R'?-1.9:0)*speedScale;
    const rate=s.airLock?5:braking?1.5+4.5*braking:throttle?1.45:2.3;
    s.v+=clamp(target-s.v,-rate*dt,rate*dt);
    const old={x:s.x,y:s.y,theta:s.theta,phi:s.phi};
    integrate(s,dt);
    const collided=collision(s,sc), jack=Math.abs(wrap(s.theta-s.phi))>=rad(75);
    s.contactCooldown=Math.max(0,s.contactCooldown-dt);
    if(collided||jack){
      Object.assign(s,old); s.v=0;
      if(!s.hit&&s.contactCooldown<=0)s.contacts++;
      s.contactCooldown=1;
      s.hit=true;s.jackknife=jack;
    }else{
      s.hit=false;s.jackknife=false;s.distance+=Math.abs(s.v)*dt;
    }
    s.elapsed+=dt;
    s.maxArt=Math.max(s.maxArt||0,Math.abs(wrap(s.theta-s.phi))/RAD);
    s.maxSpeed=Math.max(s.maxSpeed||0,Math.abs(s.v)*3.6);
    if(fits(s,sc.goal)&&Math.abs(s.v)<.12&&!s.hit&&(!s.requireSecure||(s.park&&s.gear==='N'&&s.signaled))){
      s.hold+=dt;if(s.hold>=.65)s.complete=true;
    }else{s.hold=0;}
  }
  function gear(s,next){
    if(!['D','R','N'].includes(next)||Math.abs(s.v)>.15)return false;
    if(s.gear!==next){if(next==='D'&&s.distance>.5)s.adjustments++;s.gear=next;s.gearChanges=(s.gearChanges||0)+1;}
    return true;
  }
  function predict(s,sc,seconds=7){
    const q={...s,v:s.gear==='D'?2.2:-1.55};
    if(s.gear==='N')return [];
    const result=[];
    for(let t=0;t<seconds;t+=.1){
      integrate(q,.1);
      if(collision(q,sc)||Math.abs(wrap(q.theta-q.phi))>rad(75))break;
      const h=hitch(q);
      result.push({x:h.x+D.trailerRear*Math.cos(q.phi),y:h.y+D.trailerRear*Math.sin(q.phi),hx:h.x,hy:h.y,ax:h.x-D.axle*Math.cos(q.phi),ay:h.y-D.axle*Math.sin(q.phi),nx:q.x+D.tractorFront*Math.cos(q.theta),ny:q.y+D.tractorFront*Math.sin(q.theta)});
    }
    return result;
  }
  const lessons={
    plaza:[[10,0],[6,25],[6,-25]],forwardStop:[[16.9,0]],straight:[[15.8,0]],forwardOffset:[[7,30],[7,-30],[7,0]],
    offset:[[10,0],[6,25],[6,-25]],alley:[[12,0],[PI/2*D.wheelbase/Math.tan(rad(35)),35],[1,0]],
    angled:[[12,0],[PI/4*D.wheelbase/Math.tan(rad(35)),35],[2,0]],parallel:[[10,0],[6,25],[6,-25]],
    roadRight:[[14,0],[PI/2*D.wheelbase/Math.tan(rad(28)),28],[22,0]],
    roadLeft:[[14,0],[PI/2*D.wheelbase/Math.tan(rad(28)),-28],[22,0]]
  };
  function demo(id,sc=scenario(id)){
    const route=sc.route||lessons[id];if(!route)return null;
    const q=initial(id,sc),dir=q.gear==='D'?1:-1,samples=[{...q}],steps=[],stepDistance=.05;
    q.v=dir*1.35;
    let distance=0;
    for(const [len,steer] of route){
      steps.push({start:distance,end:distance+len,steer,gear:q.gear});
      q.steer=rad(steer);
      for(let d=0;d<len-1e-8;d+=stepDistance){
        const travel=Math.min(stepDistance,len-d);integrate(q,travel/Math.abs(q.v));distance+=travel;q.distance=distance;q.elapsed=distance/Math.abs(q.v);
        if(collision(q,sc)||Math.abs(wrap(q.theta-q.phi))>rad(75))return null;
        samples.push({...q});
      }
    }
    if(!fits(q,sc.goal))return null;
    samples[samples.length-1]={...q,v:0,complete:true};
    return {samples,steps,length:distance,duration:q.elapsed};
  }
  const variantIds=['straight','offset','alley','angled','parallel'];
  // Deterministic, validated practice variations: shift the start along a known route,
  // mirror the entire course and alter the lane width. Never generate an unchecked course.
  function variantScenario(id,seed){
    const base=scenario(id);if(!variantIds.includes(id)||!seed)return base;
    let n=(Number(seed)>>>0)||1;const rnd=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    const mirror=rnd()<.5,route=lessons[id].map(x=>[...x]);
    let prefix=route[0][0]*(.12+.62*rnd());
    if(route.length>1&&rnd()<.36)prefix=route[0][0]+route[1][0]*(.12+.28*rnd());
    const q=initial(id,base);q.v=-1.35;
    let remaining=prefix;
    while(remaining>1e-7&&route.length){const len=Math.min(remaining,route[0][0]);q.steer=rad(route[0][1]);for(let d=0;d<len-1e-8;d+=.05)integrate(q,Math.min(.05,len-d)/1.35);remaining-=len;route[0][0]-=len;if(route[0][0]<1e-7)route.shift();}
    const start={x:q.x,y:q.y,theta:q.theta,phi:q.phi},g={...base.goal},cones=base.cones.map(o=>({...o}));
    const widthDelta=[-.28,0,.34][Math.floor(rnd()*3)];
    if(g.type==='angled'){
      const p=vec(g.angle+PI/2);for(const o of cones){const k=Math.sign((o.x-g.x)*p.x+(o.y-g.y)*p.y);o.x+=p.x*k*widthDelta/2;o.y+=p.y*k*widthDelta/2;}g.h+=widthDelta;
    }else if(id==='alley'){
      const center=g.x+g.w/2;for(const o of cones)o.x+=Math.sign(o.x-center)*widthDelta/2;g.x-=widthDelta/2;g.w+=widthDelta;
    }else{
      const center=g.y+g.h/2;for(const o of cones)o.y+=Math.sign(o.y-center)*widthDelta/2;g.y-=widthDelta/2;g.h+=widthDelta;
    }
    if(mirror){start.y=base.world.h-start.y;start.theta=-start.theta;start.phi=-start.phi;g.y=base.world.h-g.y-(g.type==='angled'?0:g.h);g.angle=-g.angle;for(const o of cones)o.y=base.world.h-o.y;for(const step of route)step[1]=-step[1];}
    const variant={...base,start,goal:g,cones,route,seed:Number(seed)>>>0,mirrored:mirror,widthDelta,variant:true};
    if(!collision(initial(id,variant),variant)&&!fits(initial(id,variant),variant.goal)&&demo(id,variant))return variant;
    // A fixed-width fallback still has a different validated start, never an blocked course.
    if(widthDelta!==0){const fixed={...variant,goal:{...base.goal},cones:base.cones.map(o=>({...o})),widthDelta:0};if(mirror){fixed.goal.y=base.world.h-fixed.goal.y-(fixed.goal.type==='angled'?0:fixed.goal.h);fixed.goal.angle=-fixed.goal.angle;for(const o of fixed.cones)o.y=base.world.h-o.y;}if(!collision(initial(id,fixed),fixed)&&!fits(initial(id,fixed),fixed.goal)&&demo(id,fixed))return fixed;}
    return base;
  }
  return {configure,unwind,RAD,D,WORLD,MAX_STEER,clamp,wrap,rad,vec,hitch,scenario,initial,bodies,corners,collision,clearance,clearanceDetail,coachingRisk,fits,goalMetrics,step,gear,predict,integrate,settings,steeringRatio,roadFromWheel,wheelFromRoad,frontAngles,lessons,demo,variantIds,variantScenario};
});
