'use strict';
window.EnglishUI=(()=>{
 const words=window.TrainerWords,by=id=>document.getElementById(id);
 Object.assign(words,{
 '转向轴':'Steering axle','仅字幕':'Captions only','驾驶室':'Cab','重听指令':'Repeat prompt',
 '车头夹角':'Angle','车头':'Tractor','模拟考试':'Tests','挂接':'Hitch','操作台':'Lab',
 '黄':'Yellow','红':'Red','气刹':'Air','驾驶':'Drive','分段复盘':'Review',
 '方向盘 · STEERING':'STEERING','挡位 · GEAR':'GEAR','观察结果 / Observation':'Observation',
 '正常 / OK':'OK','正常 / PASS':'Pass','异常 / DEFECT':'Defect','故障 / DEFECT':'Defect','报告异常 / DEFECT':'Defect',
 '3/32 in 或侧壁鼓包':'3/32 in or a bulging sidewall','圈（默认）':'turns (default)',
 '仪表':'Dash','左镜':'Left mirror','右镜':'Right mirror','已掌握':'Learned','听英文，选择中文部件':'Listen and choose the matching part',
 '预设':'Preset','播放英文':'Listen','车组':'Rig','鸣笛提交':'Horn','返回关卡':'Courses','声音':'Sound',
 '直线倒车 / Straight-line backing':'Straight-line backing','偏移倒车 / Offset backing':'Offset backing',
 '多圈方向盘 / Steering wheel':'Steering wheel','铰接角 / Articulation':'Articulation',
 '双镜驾驶 / Mirror practice':'Mirror practice','绕车检查 / Walkaround inspection':'Walkaround inspection','随机训练场 / Varied courses':'Varied courses',
 '档':'gear','倒车陪练':'Coach','天气':'Weather','全流程模拟':'Full test','倒车闯关':'Challenges',
 '低气压报警':'Low air','车头停车框  /  STOP':'STOP','目标车位  /  TARGET':'TARGET',
 '前进定点停车':'Forward stop','货运码头':'Dock','卡车停车场':'Truck stop','偏移倒车':'Offset','直线倒车':'Straight',
 '前进偏移':'Fwd offset','90° 入库':'90° dock','45° 入库':'45° dock','平行停车':'Parallel',
 '模拟车辆固定':'Secure the rig','绕车检查':'Walkaround','挂车挂接与分离':'Coupling','气压刹车检查':'Air brakes',
 '训练计划':'Plan','车辆检查':'Inspection','侧标志灯':'Side markers','挂入空挡':'Select neutral',
 '打开近光灯':'Low beams','英语朗读使用设备上的离线语音。自动朗读和驾驶音效可分别开关':'Speech uses an offline English voice. Effects and spoken prompts have separate switches'
 });
 const han=/[\u3400-\u9fff]/,pairs=new WeakMap(),missed=new Set();
 const quote=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp(Object.keys(words).sort((a,b)=>b.length-a.length).map(quote).join('|'),'g');
 const exact=new Map(),cache=new Map();
 for(const [cn,en] of Object.entries(words)){
  if(!exact.has(en))exact.set(en,cn.includes(' / ')?cn.split(' / ').pop():cn);
 }
 for(const [en,cn] of [['Gas','油门'],['Brake','刹车'],['Reverse','倒车'],['Drive','驾驶'],['Neutral','空挡'],['Steering','方向盘'],['D','前进挡'],['R','倒挡'],['N','空挡'],['RPM','发动机每分钟转数'],['MPH','英里每小时'],['PSI','磅力每平方英寸'],['Horn','鸣笛'],['OK','正常'],['Defect','缺陷'],['Pass','合格'],['View','视角'],['Center','回正'],['Cab','驾驶室'],['Tires','轮胎'],['Truck Trainer','北美卡车训练场']])exact.set(en,cn);
 const clean=x=>x.replace(/\s+/g,' ').trim();
 function en(input){
  if(!han.test(input))return input;
  if(cache.has(input))return cache.get(input);
  const raw=input.trim();
  let s=Object.prototype.hasOwnProperty.call(words,raw)?words[raw]:raw.replace(pattern,(_,index)=>' '+words[_]+' ');
  s=clean(s.replace(/，|、/g,', ').replace(/。/g,'. ').replace(/；/g,'. ').replace(/：/g,': ').replace(/？/g,'?').replace(/！/g,'!').replace(/（/g,'(').replace(/）/g,')').replace(/[「」“”]/g,'"'))
   .replace(/ +([,.!?):%])/g,'$1').replace(/\( +/g,'(').replace(/\.{2,}/g,'.').replace(/\b(\d+) turns \(default\)/g,'$1 turns').replace(/\b1 times\b/g,'1 time');
  if(han.test(s))missed.add(raw);
  if(cache.size>2000)cache.clear();
  const result=(/^\s/.test(input)?' ':'')+s+(/\s$/.test(input)?' ':'');
  cache.set(input,result);return result;
 }
 function translate(node){
  if(node.nodeType!==3||!node.parentElement||!han.test(node.data)||node.parentElement.closest('[data-bilingual],script,style'))return;
  const raw=node.data,english=en(raw);
  pairs.set(node,[clean(english),clean(raw)]);
  if(raw!==english)node.data=english;
 }
 function scan(node){
  if(node.nodeType===3){translate(node);return;}
  if(node.nodeType!==1||node.closest('[data-bilingual],script,style'))return;
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let x;
  while((x=walker.nextNode()))translate(x);
  for(const el of [node,...node.querySelectorAll('[title],[aria-label],[placeholder]')]){
   for(const key of ['title','aria-label','placeholder']){
    const value=el.getAttribute(key);if(value&&han.test(value))el.setAttribute(key,en(value));
   }
  }
 }
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='characterData')translate(r.target);
   else if(r.type==='attributes')scan(r.target);
   else for(const x of r.addedNodes)if(x.isConnected)scan(x);
  }
 });
 function observe(){
  scan(document.documentElement);
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']});
 }
 const drawer=by('cnDrawer'),list=by('cnRows');
 let restore=null;
 function close(){
  drawer.hidden=true;list.replaceChildren();if(restore?.isConnected)restore.focus({preventScroll:true});restore=null;
 }
 function show(){
  if(!drawer.hidden){close();return;}
  restore=document.activeElement;
  for(const item of window.TrainingData?.items||[]){
   exact.set(item.en,item.zh);
   exact.set(item.phrase,item.check);
  }
  scan(document.body);
  for(const q of window.TrainingData?.quiz||[])exact.set(q.en,q.zh);
  for(const phase of window.TrainingData?.air||[]){
   exact.set(phase.en,phase.title);
   exact.set(phase.phrase,phase.hint);
  }
  const seen=new Set(),out=[];
  const add=(en,cn)=>{
   if(!en||!cn||!han.test(cn)||seen.has(en))return;
   seen.add(en);
   if(cn.includes(' / ')&&!han.test(cn.split(' / ')[0]))cn=cn.split(' / ').slice(1).join(' / ');
   out.push([en,cn]);
  };
  const modal=['soundPanel','rigOptions','conditions','overlay'].map(by).find(x=>x&&!x.hidden&&x.getClientRects().length);
  const main=modal||document.body,walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
  const groups=[[],[],[]];let node;
  while((node=walker.nextNode())){
   const el=node.parentElement;
   if(!el||el.closest('script,style,[data-bilingual], [hidden]'))continue;
   const text=clean(node.data);if(!text)continue;
   const pair=pairs.get(node);
   const companion=el.id==='capEn'?by('capCn'):el.id==='spokenEn'?by('spokenCn'):null;
   const cn=pairs.get(companion?.firstChild)?.[1]||(pair?.[0]===text?pair[1]:exact.get(text));
   if(!cn)continue;
   const box=el.tagName==='OPTION'?el.parentElement:el;
   if(!box.getClientRects().length)continue;
   const r=box.getBoundingClientRect(),off=r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth;
   const nav=el.closest('header,.module-top,.tabs');
   groups[nav?2:off?1:0].push([text,cn]);
  }
  for(const g of groups)for(const row of g)add(...row);
  if(!modal&&by('workspace').style.display!=='none'&&by('workspace').getClientRects().length){
   for(const key of ['STEERING','GEAR','D','N','R','RPM','PSI','MPH','Left mirror','Right mirror','Windshield','PARKED','TARGET','STOP','DRY VAN'])add(key,exact.get(key)||({PARKED:'已停放的车辆',TARGET:'目标车位',STOP:'停车框','DRY VAN':'厢式干货挂车'})[key]);
  }
  list.replaceChildren();
  for(const [english,chinese] of out){
   const row=document.createElement('div'),term=document.createElement('b'),meaning=document.createElement('span');
   term.textContent=english;meaning.textContent=chinese;row.append(term,meaning);list.append(row);
  }
  drawer.hidden=false;list.scrollTop=0;by('closeCn').focus({preventScroll:true});
  window.dispatchEvent(new Event('trainerpause'));
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-open-cn]'))show();});
 by('closeCn').onclick=close;
 drawer.onclick=e=>{if(e.target===drawer)close();};
 document.addEventListener('keydown',e=>{if(!drawer.hidden){e.stopImmediatePropagation();if(e.key==='Escape')close();if(e.key==='Tab'){e.preventDefault();by('closeCn').focus();}}},true);
 observe();
 return {en,scan,show,close,missed,paused:()=>!drawer.hidden};
})();
