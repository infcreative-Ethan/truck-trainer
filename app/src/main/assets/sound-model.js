(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.TruckAudio=factory();
})(globalThis,function(){
'use strict';
const calls={
 straight:['Back straight into the marked lane and stop.','沿直线倒入标线内并停车。'],
 depot:['Back into dock number two. Stop with the rear of the trailer in the yellow band.','倒入二号月台，车尾停在黄色带内。'],
 plaza:['Back into the open space between the parked trailers.','倒入停放的挂车之间的空位。'],
 offset:['Back into the marked lane to your {side}.','倒入{side}侧标记车道。'],
 angled:['Back into the angled space and straighten the trailer.','倒入斜车位并摆正挂车。'],
 alley:['Back into the dock at a ninety degree angle.','完成九十度倒库。'],
 parallel:['Parallel park the trailer inside the marked space.','将挂车平行停入标线内。'],
 forwardStop:['Pull forward and stop with the front bumper inside the box.','向前开，让前保险杠停在框内。'],
 forwardOffset:['Drive forward through the offset and stop in the marked box.','向前通过偏移路段，在标记框内停车。'],
 roadRight:['Make a right turn and stop at the marked position.','路口右转，停在标记位置。'],
 roadLeft:['Make a left turn and stop at the marked position.','路口左转，停在标记位置。'],
 free:['Practice moving forward and backing up at low speed.','自由练习低速前进与倒车。'],
 quiz:['Choose the best answer for each question.','请为每道题选择最佳答案。'],
 walk:['Inspect the vehicle and report any defects you find.','检查车辆并报告发现的缺陷。'],
 air:['Perform the air pressure checks and evaluate each reading.','完成气压检查，判断各项读数。'],
 brake:['Check the parking brakes and the service brake.','检查驻车制动和行车制动。'],
 couple:['Complete the coupling procedure in order.','按顺序完成挂接。'],
 uncouple:['Complete the uncoupling procedure in order.','按顺序完成分离。'],
 finish:['Exercise complete. Review your results.','练习完成，请查看成绩。']
};
function command(id,sc,exam=false){
 const right=sc?.goal&&sc.goal.y+sc.goal.h/2>sc.start.y;
 const [en,cn]=calls[id]||calls.free;
 const submit=exam&&sc?.goal&&id!=='finish';
 return [en.replace('{side}',right?'right':'left')+(submit?' Secure the vehicle and sound the horn when finished.':''),
 cn.replace('{side}',right?'右':'左')+(submit?' 完成后固定车辆并鸣笛提交。':'')];
}
// Interpret state edges independently of frame rate. No warning during a replay.
function events(prev,s,t){
 const p=prev||{},out=[];
 const reverse=s.engine!==false&&s.gear==='R'&&!s.park&&!s.complete;
 if(reverse&&(!p.reverse||t>=p.beepAt))out.push('reverse');
 if(s.lowAir&&(!p.low||t>=p.warnAt))out.push('low');
 if(p.braking&&!s.brakeLight||prev&&p.park!==s.park)out.push('air');
 if(s.indicator&&(!p.indicator||t>=p.clickAt))out.push('tick');
 if(s.signaled&&!p.signaled)out.push('horn');
 return {out,reverse,low:s.lowAir,braking:s.brakeLight,park:s.park,indicator:s.indicator,signaled:s.signaled,
 beepAt:out.includes('reverse')?t+1.16:p.beepAt,warnAt:out.includes('low')?t+1.9:p.warnAt,clickAt:out.includes('tick')?t+.46:p.clickAt};
}
function mixer(ctx){
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const engine=ctx.createGain();engine.gain.value=0;engine.connect(master);
 const tones=[1,2,3,5].map((m,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=i===0?'triangle':'sine';g.gain.value=[.52,.25,.13,.08][i];
  o.connect(g);g.connect(engine);o.start();return {o,m};
 });
 const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.45),ctx.sampleRate),pcm=noise.getChannelData(0);
 for(let i=0;i<pcm.length;i++)pcm[i]=Math.random()*2-1;
 function play(sound){
  const t=ctx.currentTime;
  if(sound==='air'){
   const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),g=ctx.createGain();
   source.buffer=noise;band.type='bandpass';band.frequency.value=2300;band.Q.value=.55;
   source.connect(band);band.connect(g);g.connect(master);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.34,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.41);
   source.start(t);source.stop(t+.44);return;
  }
  const tone=(hz,len,level,delay=0)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),at=t+delay;
   o.type=sound==='horn'?'triangle':'sine';o.frequency.value=hz;o.connect(g);g.connect(master);
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.006);
   g.gain.setValueAtTime(level,at+len*.65);g.gain.exponentialRampToValueAtTime(.0001,at+len);
   o.start(at);o.stop(at+len+.01);
  };
  if(sound==='horn'){tone(196,.46,.39);tone(247,.45,.32);}
  if(sound==='reverse')tone(960,.31,.17);
  if(sound==='low'){tone(680,.2,.2);tone(680,.2,.2,.27);}
  if(sound==='tick')tone(1430,.032,.09);
 }
 function volume(level){master.gain.setTargetAtTime(level,ctx.currentTime,.024);}
 function rpm(value){
  const t=ctx.currentTime;
  for(const {o,m} of tones)o.frequency.setTargetAtTime(Math.max(33,value/20)*m,t,.055);
  engine.gain.setTargetAtTime(value>0 ? .23+Math.min(.16,value/11000):0,t,.055);
 }
 return {play,rpm,volume};
}
function arc(last,next){
 if(!last||!next)return 0;
 const angle=Math.atan2(last.x*next.y-last.y*next.x,last.x*next.x+last.y*next.y);
 return Math.abs(angle)>Math.PI*.69?0:angle;
}
return {command,calls,events,mixer,arc};
});
