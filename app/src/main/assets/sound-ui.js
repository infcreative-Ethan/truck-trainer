window.SoundDesk=(()=>{
'use strict';
const A=TruckAudio,by=id=>document.getElementById(id),panel=by('soundPanel');
let ctx=null,mix=null,prior=null,words=A.command('straight'),timer=0,active=false,blocked=false,duck=0,lastTick=-1;
let config={effects:false,examiner:false,volume:36};
try{
 const v=JSON.parse(localStorage.getItem('trainer-audio-v1'));
 if(v)config={effects:v.effects===true,examiner:v.examiner===true,volume:Math.min(100,Math.max(0,Number(v.volume)||0))};
}catch(e){}
function info(str){by('audioStatus').textContent=str;}
function volume(){return config.volume/100*(performance.now()<duck ? .28 : 1);}
function sync(){
 by('soundEffects').checked=config.effects;by('soundVoice').checked=config.examiner;
 by('soundLevel').value=config.volume;by('levelText').textContent=config.volume+'%';
 by('navSound').classList.toggle('sound-on',config.effects||config.examiner);
 try{localStorage.setItem('trainer-audio-v1',JSON.stringify(config));}catch(e){}
}
function unlock(){
 if(!config.effects||blocked)return;
 try{
  if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;ctx=new Audio();mix=A.mixer(ctx);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>info('无法播放，请检查设备声音设置。'));
 }catch(e){info('此设备无法初始化音效，仍可使用字幕。');}
}
function quiet(){
 active=false;prior=null;lastTick=-1;
 if(mix){mix.volume(0);mix.rpm(0);}
}
function cancel(){
 clearTimeout(timer);by('examCaption').hidden=true;
 try{if(window.TruckSpeech?.stop)window.TruckSpeech.stop();else window.speechSynthesis?.cancel();}catch(e){}
}
function say(){
 let ok=false;
 try{
  if(window.TruckSpeech)ok=window.TruckSpeech.speak(words[0]);
  else if(window.speechSynthesis){
   const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));
   if(voice){
    const u=new SpeechSynthesisUtterance(words[0]);u.lang=voice.lang;u.voice=voice;u.rate=.86;
    speechSynthesis.cancel();speechSynthesis.speak(u);ok=true;
   }
  }
 }catch(e){}
 info(ok?'正在朗读英文指令。':'未检测到可用的离线英语语音，请查看字幕。');
 duck=performance.now()+Math.min(11000,words[0].length*76);
 return ok;
}
function cue(k,scenario,exam=false,auto=true){
 words=A.command(k,scenario,exam);
 by('spokenEn').textContent=words[0];by('spokenCn').textContent=words[1];
 if(!auto||!config.examiner||blocked||!panel.hidden)return;
 cancel();
 const ok=say();
 by('capEn').textContent=words[0];by('capCn').textContent=words[1]+(ok?'':'（仅字幕）');
 by('examCaption').hidden=false;
 timer=setTimeout(()=>by('examCaption').hidden=true,Math.max(5200,words[0].length*80));
}
function show(){
 input.gas=input.brake=left=right=false;wheelPointer=null;
 quiet();cancel();panel.hidden=false;
 if(activePage==='drive')cue(current,sc,examDrive,false);
 info('英语朗读使用设备上的离线语音。自动朗读和驾驶音效可分别开关。');sync();
}
function close(){panel.hidden=true;cancel();quiet();}
function init(){
 sync();by('navSound').onclick=show;by('audioClose').onclick=close;
 by('examCaption').onclick=()=>{by('examCaption').hidden=true;};
 by('soundEffects').onchange=e=>{
  config.effects=e.target.checked;sync();
  if(config.effects){unlock();if(mix){mix.volume(volume());mix.play('air');info('音效已开启。');}}
  else{quiet();info('驾驶音效已关闭。');}
 };
 by('soundVoice').onchange=e=>{
  config.examiner=e.target.checked;sync();if(config.examiner)say();else{cancel();info('自动朗读已关闭。');}
 };
 by('soundLevel').oninput=e=>{config.volume=Number(e.target.value);sync();if(mix)mix.volume(volume());};
 by('audioRepeat').onclick=say;
 by('sampleHorn').onclick=()=>{if(!config.effects){info('请先开启驾驶音效。');return;}unlock();if(mix){mix.volume(volume());mix.play('horn');}};
 document.addEventListener('pointerdown',unlock,{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close();else unlock();});
 window.addEventListener('blur',()=>{blocked=true;quiet();cancel();});
 window.addEventListener('focus',()=>{blocked=false;});
 document.addEventListener('visibilitychange',()=>{blocked=document.hidden;if(blocked){quiet();cancel();}});
}
function tick(t){
 if(EnglishUI.paused()||!mix||!config.effects||!panel.hidden)return;
 if(blocked||activePage!=='drive'||playback||lookMode||DriveConsole.paused()||Review.paused()||s.complete){
  if(active)quiet();return;
 }
 if(t-lastTick<45&&active)return;
 lastTick=t;active=true;
 mix.volume(volume());mix.rpm(s.engine?s.rpm:0);
 prior=A.events(prior,{...s,park:s.park,gear:s.gear==='R'&&!input.gas&&Math.abs(s.v)<.02?'N':s.gear},t/1000);
 for(const sound of prior.out)mix.play(sound);
}
function pageChange(name){
 quiet();cancel();
 const key={drive:current,inspection:'walk',air:'air',couple:'couple',quiz:'quiz'}[name];
 if(key)cue(key,name==='drive'?sc:null,name==='drive'&&examDrive,false);
 else{words=['Select an exercise to hear its instructions.','进入训练项目后可重听英文指令。'];by('spokenEn').textContent=words[0];by('spokenCn').textContent=words[1];}
}
return {init,tick,quiet,cue,pageChange,paused:()=>!panel.hidden,reset(){prior=null;},horn(){if(mix&&config.effects){mix.volume(volume());mix.play('horn');}}};
})();
