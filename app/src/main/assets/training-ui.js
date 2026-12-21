(function(){
'use strict';
const D=TrainingData,M=TrainingModel,by=id=>document.getElementById(id);
const key='truck-trainer-v02-progress';
let progress={learned:[],drive:{},driveHistory:[],inspection:null,walk:null,walkHistory:[],air:null,brake:null,terms:null,couple:null,uncouple:null,quiz:null};
try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved)progress={...progress,...saved};}catch(e){}
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch(e){}}
function speak(text){
 try{if(window.TruckSpeech)return !!window.TruckSpeech.speak(text);}catch(e){return false;}
 try{if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.88;speechSynthesis.speak(u);return true;}}catch(e){}
 return false;
}
const groupOf=id=>D.groups.find(v=>v[0]===id)||D.groups[0];
const parts=id=>D.items.filter(x=>x.group===id);
const percent=(a,b)=>Math.round(a/Math.max(1,b)*100);
const meter=(a,b)=>'<div class="progress"><div style="width:'+percent(a,b)+'%"></div></div>';
const action=(id,label,style='')=>'<button class="action '+style+'" id="'+id+'">'+label+'</button>';
const source='<div class="source-note">学习参考：PennDOT Commercial Driver’s Manual（PUB 223），Sections 5, 6, 10M, 11M。此为原创简化游戏，英语句型不是官方逐字答案；实车程序和评分以考试机构、车辆制造商及合格教练为准。</div>';
function header(title,sub,buttons){return '<div class="module-top"><div><h2>'+title+'</h2><p>'+sub+'</p></div><div class="seg">'+buttons+'</div></div>';}
function bind(root,sel,fn){root.querySelectorAll(sel).forEach(el=>el.addEventListener('click',()=>fn(el)));}
let iGroup='cab',iPart='air',iMode='learn',iSession=null;
function inspectionStart(mode){iMode=mode;const missed=progress.inspection?.missed||[];const pool=mode==='retry'?D.items.filter(x=>missed.includes(x.id)):D.items;iSession={queue:M.shuffle(pool).slice(0,mode==='practice'?12:pool.length),index:0,phase:'location',rows:[],loc:false,locChoice:null,condition:null};renderInspection();}
let termSession=null;
function newTerms(){iMode='terms';termSession={queue:M.shuffle(D.items).slice(0,12),index:0,points:0,choice:null,options:null,wrong:[]};renderInspection();}
function renderTerms(root,top){
 const t=termSession;
 if(t.index>=t.queue.length){progress.terms={points:t.points,total:t.queue.length,time:Date.now()};save();root.innerHTML=top+'<div class="result-card"><h3>术语练习 '+t.points+' / '+t.queue.length+'</h3><p>建议反复朗读不熟悉的部件名称。</p></div><div class="panel-card">'+t.wrong.map(x=>'<div class="rowline"><b>'+x.en+'</b><span>'+x.zh+'</span></div>').join('')+action('termAgain','再练一组','primary')+'</div>';by('termAgain').onclick=newTerms;return;}
 const x=t.queue[t.index];if(!t.options)t.options=M.shuffle([x,...M.shuffle(D.items.filter(v=>v.id!==x.id)).slice(0,3)]);
 root.innerHTML=top+'<div class="qbar"><span>术语听辨 · '+(t.index+1)+' / '+t.queue.length+'</span><span>正确 '+t.points+'</span></div>'+meter(t.index,t.queue.length)+'<div class="two-grid"><div class="panel-card"><h3>听英文，选择中文部件</h3><div class="question-en">'+(t.choice===null?'Listen and identify':x.en)+'</div>'+action('termSpeak','▶ 播放英文','primary')+'<div class="actions">'+action('termShow','显示英文')+'</div><div class="tstatus" id="termStatus"></div></div><div class="panel-card"><div class="choice-list">'+t.options.map(v=>'<button class="choice '+(t.choice!==null?(x.id===v.id?'correct':v.id===t.choice?'incorrect':''):'')+'" data-term="'+v.id+'" '+(t.choice!==null?'disabled':'')+'>'+v.zh+'</button>').join('')+'</div>'+(t.choice!==null?'<p>'+x.en+' · '+x.zh+'</p>'+action('termNext','下一项','primary'):'')+'</div></div>';
 by('termSpeak').onclick=()=>{by('termStatus').textContent=speak(x.en)?'正在播放英文部件名称':'语音不可用，请显示英文。';};by('termShow').onclick=()=>{root.querySelector('.question-en').textContent=x.en;};
 bind(root,'[data-term]',el=>{t.choice=el.dataset.term;if(t.choice===x.id)t.points++;else t.wrong.push(x);renderInspection();});if(by('termNext'))by('termNext').onclick=()=>{t.index++;t.choice=null;t.options=null;renderInspection();};
}
function diagramHtml(items,selected,exam=false){
 return '<div class="diagram"><canvas class="partCanvas" width="900" height="420"></canvas>'+items.map((x,i)=>'<button aria-label="'+(exam?'位置 '+(i+1):x.zh)+'" class="hotspot '+(x.id===selected?'sel':'')+'" style="left:'+x.pos[0]+'%;top:'+x.pos[1]+'%" data-part="'+x.id+'">'+(i+1)+'</button>').join('')+'</div>';
}
function bindInspectionTabs(){by('iLearn').onclick=()=>{iMode='learn';renderInspection();};by('iPractice').onclick=()=>inspectionStart('practice');by('iExam').onclick=()=>inspectionStart('exam');by('iRetry').disabled=!(progress.inspection?.missed||[]).length;by('iRetry').onclick=()=>inspectionStart('retry');by('iTerms').onclick=newTerms;by('iWalk').onclick=()=>{iMode='walk';renderInspection();};}
function saveWalk(entry){CourseHub.finish('walk',entry,entry.seed);progress.walk=entry;progress.walkHistory=[...(progress.walkHistory||[]),entry].slice(-30);save();}
function renderInspection(){
 const root=by('inspection');
 let top=header('行前车辆检查','Pre-trip inspection · Class A 牵引车半挂组合',action('iLearn','学习',iMode==='learn'?'primary':'')+action('iPractice','随机练习',iMode==='practice'?'primary':'')+action('iExam','全项模拟考试',iMode==='exam'?'primary':''));
 top=top.replace(/<\/div><\/div>$/,action('iRetry','错项复练',iMode==='retry'?'primary':'')+action('iTerms','术语听辨',iMode==='terms'?'primary':'')+action('iWalk','绕车检查',iMode==='walk'?'primary':'')+'</div></div>');
 if(iMode==='walk'){WalkUI.render(root,top,{speak,save:saveWalk,bindTabs:bindInspectionTabs});return;}
 if(iMode==='terms'){renderTerms(root,top);}
 else if(iMode==='learn'){
  const list=parts(iGroup);if(!list.find(x=>x.id===iPart))iPart=list[0].id;const p=list.find(x=>x.id===iPart);
  root.innerHTML=top+'<div class="module-grid"><div class="panel-card"><h3>检查区域</h3><div class="section-list">'+D.groups.map(g=>'<button data-group="'+g[0]+'" class="'+(iGroup===g[0]?'sel':'')+'">'+g[1]+'<span>'+g[2]+' · '+parts(g[0]).filter(x=>progress.learned.includes(x.id)).length+'/'+parts(g[0]).length+'</span></button>').join('')+'</div>'+meter(progress.learned.length,D.items.length)+'<small>已学习 '+progress.learned.length+' / '+D.items.length+'</small></div><div class="panel-card"><h3>'+groupOf(iGroup)[1]+' · 示意图</h3>'+diagramHtml(list,iPart)+'<div class="diagram-caption"><span>点击示意图部件</span><span>'+list.length+' 项</span></div><div class="partlist">'+list.map((x,i)=>'<button data-part="'+x.id+'" class="'+(iPart===x.id?'sel':'')+'"><span>'+(i+1)+'</span>'+x.zh+(progress.learned.includes(x.id)?' ✓':'')+'</button>').join('')+'</div></div><div class="panel-card"><div class="part-en">'+p.en+'</div><div class="part-cn">'+p.zh+'</div><p><b>检查要点</b></p><p class="check-text">'+p.check+'</p><p><b>英文表达</b></p><div class="phrase">'+p.phrase+'</div><p class="defect">异常示例：'+p.bad+'</p><div class="actions">'+action('pSpeak','▶ 英文朗读')+action('pMark',progress.learned.includes(p.id)?'✓ 已掌握':'标记已学习','primary')+(p.id==='air'?action('pAir','进入气刹模拟'):'')+'</div><div class="tstatus" id="iVoice"></div></div></div>'+source;
  TrainingDiagram.draw(root.querySelector('canvas'),iGroup);
  bind(root,'[data-group]',el=>{iGroup=el.dataset.group;iPart=parts(iGroup)[0].id;renderInspection();});
  bind(root,'[data-part]',el=>{iPart=el.dataset.part;renderInspection();});
  by('pSpeak').onclick=()=>{by('iVoice').textContent=speak(p.phrase)?'正在使用英语语音朗读。':'设备英语语音不可用，可阅读上方英文。';};
  by('pMark').onclick=()=>{if(!progress.learned.includes(p.id)){progress.learned.push(p.id);save();}renderInspection();};
  if(by('pAir'))by('pAir').onclick=()=>go('air');
 }else if(iSession.index>=iSession.queue.length){
  const points=iSession.rows.reduce((n,r)=>n+(r.loc?1:0)+(r.check?1:0),0),total=iSession.rows.length*2;
  const attempted=new Set(iSession.rows.map(r=>r.item.id)),missed=[...(progress.inspection?.missed||[]).filter(id=>!attempted.has(id)),...iSession.rows.filter(r=>!r.loc||!r.check).map(r=>r.item.id)];progress.inspection={points,total,time:Date.now(),mode:iMode,missed:[...new Set(missed)]};save();
  root.innerHTML=top+'<div class="result-card"><h3>'+percent(points,total)+'% · 检查训练完成</h3><p>'+points+' / '+total+' 分（位置识别及检查要点分别计分，不代表官方考试成绩）</p></div><div class="panel-card" style="margin-top:10px"><h3>逐项复盘</h3>'+iSession.rows.map(r=>'<div class="rowline"><div><b>'+r.item.zh+'</b><br><small>'+r.item.en+' · '+r.item.check+'</small></div><span class="'+(r.loc&&r.check?'good':'bad')+'">'+(r.loc?'定位✓':'定位✗')+' / '+(r.check?'要点✓':'要点✗')+'</span></div>').join('')+'</div>'+source;
 }else{
  const row=iSession.queue[iSession.index],list=parts(row.group),locDone=iSession.phase!=='location',review=iSession.phase==='review';
  root.innerHTML=top+'<div class="qbar"><span>'+ (iMode==='exam'?'全项模拟':'随机练习')+' · '+(iSession.index+1)+' / '+iSession.queue.length+'</span><span>第一步定位，第二步选择检查要点</span></div>'+meter(iSession.index,iSession.queue.length)+'<div class="two-grid"><div class="panel-card"><h3>'+groupOf(row.group)[1]+' · 定位示意</h3><div class="question-en">'+row.en+'</div><div class="question-cn">'+row.zh+'</div>'+diagramHtml(list,locDone?iSession.locChoice:null,true)+'<p class="subtle">'+(locDone?'部件位置已记录。':'请点击你认为正确的部件位置。')+'</p>'+(!locDone?'':iMode!=='exam'?'<p class="tstatus '+(iSession.loc?'':'bad')+'">'+(iSession.loc?'定位正确。':'正确位置为 '+(list.indexOf(row)+1)+' 号。')+'</p>':'')+'</div><div class="panel-card"><h3>检查要点</h3>'+(locDone?'<div class="question-cn">Which condition should you check?</div><div class="choice-list">'+iSession.condition.map((v,i)=>'<button class="choice" data-condition="'+i+'">'+v+'</button>').join('')+'</div>':'<p>先在左侧完成部件定位，然后选择正确的检查内容。</p>')+'</div></div>'+source;
  TrainingDiagram.draw(root.querySelector('canvas'),row.group);
  if(!locDone)bind(root,'[data-part]',el=>{iSession.locChoice=el.dataset.part;iSession.loc=iSession.locChoice===row.id;iSession.phase='check';iSession.condition=M.inspectionOptions(row);renderInspection();});
  const next=()=>{iSession.index++;iSession.phase='location';iSession.condition=null;iSession.locChoice=null;renderInspection();};
  if(locDone&&!review)bind(root,'[data-condition]',el=>{const chosen=iSession.condition[Number(el.dataset.condition)],correct=chosen===row.check;iSession.rows.push({item:row,loc:iSession.loc,check:correct,chosen});if(iMode==='exam')next();else{iSession.phase='review';renderInspection();}});
  if(review){const answer=iSession.rows[iSession.rows.length-1];root.querySelectorAll('[data-condition]').forEach((el,i)=>{el.disabled=true;const v=iSession.condition[i];if(v===row.check)el.classList.add('correct');else if(v===answer.chosen)el.classList.add('incorrect');});const panel=root.querySelector('.two-grid .panel-card:last-child');panel.insertAdjacentHTML('beforeend','<div class="tstatus '+(answer.check?'':'bad')+'">'+(answer.check?'检查要点选择正确。':'正确要点已标绿，请记住。')+'</div><div class="phrase">'+row.phrase+'</div><div class="actions">'+action('iReviewSpeak','▶ 英文朗读')+action('iNext','下一项','primary')+'</div>');by('iNext').onclick=next;by('iReviewSpeak').onclick=()=>speak(row.phrase);}

 }
 bindInspectionTabs();
}
let air=M.newAir(),airExam=false,airWasSaved=false,airMode='pressure',brake=M.newBrake(),brakeSaved=false;
function newAir(exam=false){SoundDesk.cue('air');airMode='pressure';airExam=exam;const faults=['normal','cutout','leak','warning','emergency'];air=M.newAir(exam?faults[Math.floor(Math.random()*faults.length)]:'normal');airWasSaved=false;renderAir();}
function gauge(id,label){return '<div class="gauge"><div class="needle" id="needle'+id+'"></div><div class="hub"></div><div class="gvalue" id="psi'+id+'">95</div><div class="glabel">'+label+' · psi</div></div>';}
function renderAir(){
 if(airMode==='functional'){renderBrake();return;}
 const root=by('air');
 const top=header('气压刹车检查','Air brake simulator · 双回路教学仪表',action('airLearn','正常系统练习',airExam?'':'primary')+action('airExam','随机故障考试',airExam?'primary':''));
 const functional=action('airFunctional','驻车 / 行车制动');
 if(air.done){
  const n=air.verdicts.filter(x=>x.correct).length;
  if(!airWasSaved){progress.air={points:n,total:4,errors:air.wrongActions,mode:airExam?'exam':'practice',time:Date.now()};save();airWasSaved=true;CourseHub.finish('air',progress.air,air);}
  root.innerHTML=top+'<div class="result-card"><h3>'+n+' / 4 项判断正确</h3><p>模拟操作错误 '+air.wrongActions+' 次 · '+(air.verdicts.every(x=>x.normal)?'模拟系统正常':'模拟系统存在故障，应停止并报告')+'</p></div><div class="panel-card" style="margin-top:10px">'+air.verdicts.map((x,i)=>'<div class="rowline"><div><b>'+D.air[i].title+'</b><br><small>'+x.observed+' · 实际 '+(x.normal?'正常':'异常')+'</small></div><span class="'+(x.correct?'good':'bad')+'">'+(x.correct?'判断正确':'判断错误')+'</span></div>').join('')+'</div>'+source;
 }else{
  const phase=D.air[air.phase];
  root.innerHTML=top+'<div class="step-strip">'+D.air.map((x,i)=>'<div class="'+(i===air.phase?'current':i<air.phase?'done':'')+'">'+(i<air.phase?'✓ ':i===air.phase?'● ':'')+x.title+'<br><small>'+x.en+'</small></div>').join('')+'</div><div class="air-grid"><div class="panel-card"><h3>模拟仪表与控制</h3><div class="gauge-row">'+gauge('A','PRIMARY')+gauge('B','SECONDARY')+'</div><div class="dash-status"><span id="aKey"></span><span id="aChock"></span><span id="aWarning"></span><span id="aTimer"></span></div><div class="control-grid"><button data-air="chock">放置轮挡<br><small>Chock</small></button><button data-air="start">启动发动机<br><small>Start</small></button><button data-air="off">熄火保留电源<br><small>Key ON</small></button><button data-air="park" class="valve-yellow" id="airYellow">黄色 · 驻车</button><button data-air="trailer" class="valve-red" id="airRed">红色 · 挂车</button><button data-air="hold">持续踩刹车<br><small>60秒模拟</small></button><button data-air="fan">踩下/松开刹车<br><small>Fan brakes</small></button></div></div><div class="panel-card"><div class="part-en">'+phase.en+'</div><div class="part-cn">'+phase.title+'</div><p>'+ (airExam?'根据模拟仪表和实际测量，判断此阶段是否合格。':phase.hint)+'</p>'+(!airExam?'<div class="phrase">'+phase.phrase+'</div>'+action('airSpeak','▶ 英文朗读'):'')+'<div class="tstatus" id="airMessage"></div><div class="dash-status"><span id="airMeasured">测量中</span></div><div class="choice-list"><button class="choice" id="airPass">正常 / PASS</button><button class="choice" id="airFail">异常 / DEFECT</button></div><p class="tiny">模拟车型参考值；不同车型由制造商规定。游戏不控制真实车辆。</p></div></div>'+source;
  bind(root,'[data-air]',el=>{M.airAction(air,el.dataset.air);updateAir();});
  by('airPass').onclick=()=>{M.airJudge(air,true);renderAir();};by('airFail').onclick=()=>{M.airJudge(air,false);renderAir();};
  if(by('airSpeak'))by('airSpeak').onclick=()=>speak(phase.phrase);
  updateAir();
 }
 root.querySelector('.module-top .seg').insertAdjacentHTML('beforeend',functional);
 root.querySelector('.module-top .seg').insertAdjacentHTML('beforeend',action('toDiag','故障排查'));
 by('toDiag').onclick=()=>lab('air');
 by('airLearn').onclick=()=>newAir(false);by('airExam').onclick=()=>newAir(true);by('airFunctional').onclick=()=>newBrake(false);
}
function newBrake(exam){SoundDesk.cue('brake');airMode='functional';const types=['normal','tractor','trailer','service'];brake=M.newBrake(exam?types[Math.floor(Math.random()*types.length)]:'normal',exam);brakeSaved=false;renderBrake();}
function renderBrake(){
 const root=by('air'),b=brake;
 const top=header('制动功能检查','Parking & service brake · 模拟观察及故障判断',action('airBack','气压系统')+action('bLearn','功能练习',b.exam?'':'primary')+action('bExam','随机故障',b.exam?'primary':''));
 if(b.done){const n=b.rows.filter(x=>x.correct).length;if(!brakeSaved){progress.brake={points:n,total:b.rows.length,errors:b.errors,time:Date.now(),mode:b.exam?'exam':'practice'};save();brakeSaved=true;CourseHub.finish('brake',progress.brake,b);}root.innerHTML=top+'<div class="result-card"><h3>'+n+' / 3 判断正确</h3><p>阀门配置错误 '+b.errors+' 次 · '+(b.rows.every(x=>x.normal)?'模拟功能正常':'发现模拟制动故障，不应继续驾驶')+'</p></div><div class="panel-card">'+b.rows.map(x=>'<div class="rowline"><div><b>'+x.stage.title+'</b><br><small>'+x.observed+'</small></div><span class="'+(x.correct?'good':'bad')+'">'+(x.correct?'判断正确':'判断错误')+'</span></div>').join('')+'</div>'+source;}
 else{const st=M.brakeStages[b.phase];root.innerHTML=top+'<div class="step-strip">'+M.brakeStages.map((x,i)=>'<div class="'+(i===b.phase?'current':i<b.phase?'done':'')+'">'+x.title+'<br><small>'+x.en+'</small></div>').join('')+'</div><div class="two-grid"><div class="panel-card"><h3>模拟制动阀</h3><div class="control-grid"><button class="valve-yellow" data-brake="park" '+(b.observed?'disabled':'')+'>黄 · 牵引车<br>'+(b.park?'拉出 · 制动':'推入 · 释放')+'</button><button class="valve-red" data-brake="trailer" '+(b.observed?'disabled':'')+'>红 · 挂车<br>'+(b.trailer?'拉出 · 制动':'推入 · 释放')+'</button></div><div class="brake-visual"><div class="brake-trailer">挂车 '+(b.trailer?'锁止':'释放')+'</div><div class="brake-cab">车头 '+(b.park?'锁止':'释放')+'</div></div><div class="actions">'+action('bTest',st.id==='service'?'模拟行车制动':'模拟轻拉测试','primary')+'</div><div class="tstatus">'+(b.msg||'车辆位于封闭练习场。')+'</div></div><div class="panel-card"><div class="part-en">'+st.en+'</div><div class="part-cn">'+st.title+'</div><p>'+(b.exam?'设置合适的制动阀状态，进行模拟测试。':'本阶段参考状态：牵引车 '+(st.park?'驻车':'释放')+'、挂车 '+(st.trailer?'驻车':'释放')+'。')+'</p><div class="phrase">'+(b.observed||'等待测试结果')+'</div><div class="choice-list"><button class="choice" id="bPass" '+(!b.observed?'disabled':'')+'>正常 / PASS</button><button class="choice" id="bFail" '+(!b.observed?'disabled':'')+'>故障 / DEFECT</button></div><p class="tiny">仅模拟检测与判断；真实试车须由教练指导并遵守场地安全程序。</p></div></div>'+source;by('bTest').disabled=!!b.observed;by('bTest').onclick=()=>{M.brakeAction(b,'test');renderBrake();};bind(root,'[data-brake]',el=>{M.brakeAction(b,el.dataset.brake);renderBrake();});by('bPass').onclick=()=>{M.brakeJudge(b,true);renderBrake();};by('bFail').onclick=()=>{M.brakeJudge(b,false);renderBrake();};}
 by('airBack').onclick=()=>newAir(false);by('bLearn').onclick=()=>newBrake(false);by('bExam').onclick=()=>newBrake(true);
}
function updateAir(){
 if(air.done||!by('psiA'))return;
 by('psiA').textContent=air.psi1.toFixed(air.phase===1?1:0);by('psiB').textContent=air.psi2.toFixed(air.phase===1?1:0);
 by('needleA').style.transform='rotate('+(-135+Math.min(160,air.psi1)*270/160)+'deg)';by('needleB').style.transform='rotate('+(-135+Math.min(160,air.psi2)*270/160)+'deg)';
 by('aKey').textContent='电源 '+air.key.toUpperCase();by('aChock').textContent=air.chock?'轮挡 ✓':'轮挡未放置';by('aWarning').textContent=air.warningAt!==null?'● LOW AIR':'LOW AIR —';by('aWarning').classList.toggle('lit',air.warningAt!==null);
 by('aTimer').textContent=air.leakTime>0?Math.round(air.leakTime)+' / 60 sec':'计时 —';by('airYellow').textContent='黄 · '+(air.park?'拉出':'推入');by('airRed').textContent='红 · '+(air.trailer?'拉出':'推入');
 by('airMessage').textContent=air.msg;
 let observed=air.phase===0&&air.ready?'切出 '+air.cutout+' psi':air.phase===1&&air.leakLoss!==null?'稳定后压降 '+air.leakLoss.toFixed(1)+' psi':air.phase===2&&air.warningAt!==null?'报警 '+air.warningAt+' psi':air.phase===3?'挂车 '+(air.trailerAt??'—')+' / 牵引车 '+(air.tractorAt??'—')+' psi':'等待完成测量';
 by('airMeasured').textContent=observed;by('airPass').disabled=!air.ready;by('airFail').disabled=!air.ready;
}
setInterval(()=>{if(airMode==='pressure'&&!by('air').hidden&&!air.done){M.airTick(air,.1);updateAir();}},100);
let cSession=M.newCouple(),cSaved=false;
function newCouple(mode,exam){SoundDesk.cue(mode);cSession=M.newCouple(mode,exam);cSaved=false;renderCouple();}
function renderCouple(){
 const r=by('couple'),c=cSession,kind=c.mode==='couple'?'挂接':'分离';
 const top=header('挂车挂接与分离','Coupling & uncoupling · 顺序及检查训练',action('cAttach','挂接学习',c.mode==='couple'&&!c.exam?'primary':'')+action('cDetach','分离学习',c.mode==='uncouple'&&!c.exam?'primary':'')+action('cTest','挂接考试',c.mode==='couple'&&c.exam?'primary':'')+action('cTestDetach','分离考试',c.mode==='uncouple'&&c.exam?'primary':''));
 if(c.done){
  if(!cSaved){progress[c.mode]={steps:c.list.length,errors:c.errors,mode:c.exam?'exam':'practice',time:Date.now()};save();cSaved=true;CourseHub.finish(c.mode,progress[c.mode],c);}
  r.innerHTML=top+'<div class="result-card"><h3>'+kind+'流程完成</h3><p>完成 '+c.list.length+' 项 · 顺序错误 '+c.errors+' 次。请以实车培训、设备操作要求为准。</p></div><div class="panel-card" style="margin-top:10px"><h3>顺序回顾</h3>'+c.list.map((x,i)=>'<div class="rowline"><div>'+ (i+1)+'. '+x.cn+'<br><small>'+x.en+' · '+x.desc+'</small></div><span class="good">✓</span></div>').join('')+'</div>'+source;
 }else{
  const next=c.list[c.index],options=M.coupleOptions(c);
  const status=kind+' · '+(c.index+1)+' / '+c.list.length;
  r.innerHTML=top+'<div class="qbar"><span>'+status+'</span><span>顺序错误 '+c.errors+'</span></div>'+meter(c.index,c.list.length)+'<div class="two-grid"><div class="panel-card"><h3>车辆状态</h3><div class="diagram"><canvas class="partCanvas" width="900" height="420"></canvas></div><p class="subtle">下方状态是简化的示意，不代表真实尺寸或执行机构。</p><div class="dash-status">'+c.completed.slice(-4).map(st=>'<span>✓ '+c.list.find(x=>x.state===st).cn+'</span>').join('')+'</div><p class="tstatus">'+c.last+'</p></div><div class="panel-card"><h3>选择下一步操作</h3>'+(!c.exam?'<div class="phrase">'+next.en+'</div><p>'+next.desc+'</p>'+action('cSpeak','▶ 英文朗读'):'<p>不显示步骤提示，根据当前状态选择正确操作。</p>')+'<div class="choice-list">'+options.map(x=>'<button class="choice" data-operation="'+x.state+'">'+x.cn+'<br><small>'+x.en+'</small></button>').join('')+'</div></div></div>'+source;
  TrainingDiagram.draw(r.querySelector('canvas'),'coupling',c);
  bind(r,'[data-operation]',el=>{M.coupleAction(c,el.dataset.operation);renderCouple();});if(by('cSpeak'))by('cSpeak').onclick=()=>speak(next.en);
 }
 r.querySelector('.module-top .seg').insertAdjacentHTML('afterbegin',action('toRig','2D 实操','primary'));
 by('toRig').onclick=()=>lab(c.mode==='couple'?'attach':'detach');
 by('cAttach').onclick=()=>newCouple('couple',false);by('cDetach').onclick=()=>newCouple('uncouple',false);by('cTest').onclick=()=>newCouple('couple',true);by('cTestDetach').onclick=()=>newCouple('uncouple',true);
}
let qSession=null;
function newQuiz(category='mixed',exam=false){SoundDesk.cue('quiz');const questions=M.makeQuiz(category,exam?25:12);qSession={category,exam,questions,index:0,rows:[],answer:null,finished:false,saved:false};renderQuiz();}
function scoreText(r){if(!r)return '未练习';if(r.points!==undefined)return r.points+'/'+r.total+' 分';return r.steps+' 项 · '+r.errors+' 次错误';}
function examLink(title,sub,mode){return '<button data-go="'+mode+'">'+title+'<small>'+sub+'</small></button>';}
function renderQuiz(){
 const r=by('quiz'),top=header('模拟考试与学习记录','Knowledge & skills practice · 本地保存训练成绩',action('qHome','考试中心')+(qSession&&!qSession.finished?action('qRestart','重新开始'):''));
 if(!qSession){
  const driven=Object.values(progress.drive),doneExam=driven.filter(x=>x.exam).length;
  r.innerHTML=top+'<div class="two-grid"><div class="panel-card"><h3>CDL 知识题练习</h3><p>原创题库 '+D.quiz.length+' 题 · 中英文、随机顺序与错题解析。</p><div class="category-grid"><button data-quiz="mixed" data-exam="1">综合模拟<small>随机 25 题</small></button><button data-quiz="mixed" data-exam="0">快速练习<small>随机 12 题</small></button>'+['车辆检查','挂接','气刹','驾驶'].map(x=>'<button data-quiz="'+x+'" data-exam="0">'+x+'专项<small>题库内随机练习</small></button>').join('')+'</div><p class="tiny">结果仅供个人复习，题库与正式 CDL 题库不同。</p></div><div class="panel-card"><h3>实操模拟入口</h3><div class="category-grid">'+examLink('车辆检查','全项定位与检查判断','inspection')+examLink('绕车检查','49 个检查点与随机故障','walk')+examLink('四段气刹','随机故障判断','air')+examLink('挂接顺序','挂接与分离','couple')+examLink('车辆控制','十个训练场、无轨迹提示','drive')+'</div><p class="tiny">真实道路考试和口述由人工考官评估，游戏不能代替实车考试。</p></div></div><div class="panel-card" style="margin-top:10px"><h3>本地训练记录</h3><div class="rowline"><span>车辆检查学习</span><b>'+progress.learned.length+'/'+D.items.length+'</b></div><div class="rowline"><span>检查模拟</span><b>'+scoreText(progress.inspection)+'</b></div><div class="rowline"><span>气压制动</span><b>'+scoreText(progress.air)+'</b></div><div class="rowline"><span>挂接 / 分离</span><b>'+scoreText(progress.couple)+' / '+scoreText(progress.uncouple)+'</b></div><div class="rowline"><span>驾驶完成关卡 / 考试模式</span><b>'+driven.length+' / '+doneExam+'</b></div><div class="rowline"><span>知识题最后成绩</span><b>'+scoreText(progress.quiz)+'</b></div></div>'+source;
  r.querySelector('.module-top .seg').insertAdjacentHTML('afterbegin',action('toPlan','全流程模拟','primary'));
  by('toPlan').onclick=()=>{page('course');CourseHub.show('run');};
  const history=progress.driveHistory||[];
  if(progress.labHistory?.length)r.querySelector('.two-grid + .panel-card').insertAdjacentHTML('beforeend','<h3>操作台 · 最近五次</h3>'+progress.labHistory.slice(0,5).map(x=>'<div class="rowline"><span>'+x.name+' · '+new Date(x.time).toLocaleDateString()+'</span><b>'+x.points+'/'+x.total+' · 偏差 '+x.errors+' 次</b></div>').join(''));
  r.querySelector('.two-grid + .panel-card').insertAdjacentHTML('beforeend','<div class="rowline"><span>制动功能</span><b>'+scoreText(progress.brake)+'</b></div><div class="rowline"><span>英文术语</span><b>'+scoreText(progress.terms)+'</b></div><div class="rowline"><span>最近完成 · 随机场 / 双镜考试</span><b>'+history.filter(x=>x.variantSeed).length+' / '+history.filter(x=>x.mirrorExam).length+'</b></div><div class="rowline"><span>最近训练镜面时间</span><b>'+Math.round(history.reduce((sum,x)=>sum+(x.mirrorTime||0),0)/60)+' 分钟</b></div><div class="rowline"><span>绕车检查最近成绩 / 总次数</span><b>'+scoreText(progress.walk)+' / '+(progress.walkHistory||[]).length+' 次</b></div><div class="rowline"><span>最近绕车缺陷发现 / 误报</span><b>'+(progress.walk?progress.walk.found+'/'+progress.walk.defects+' / '+progress.walk.falseFlags:'—')+'</b></div>');
  bind(r,'[data-quiz]',el=>newQuiz(el.dataset.quiz,el.dataset.exam==='1'));bind(r,'[data-go]',el=>{
   const to=el.dataset.go;if(to==='walk'){iMode='walk';WalkUI.openExam();go('inspection');SoundDesk.cue('walk');return;}go(to);
   if(to==='inspection')inspectionStart('exam');if(to==='air')newAir(true);if(to==='couple')newCouple('couple',true);if(to==='drive'){if(!examDrive)by('driveExam').click();}
  });
 }else if(qSession.finished){
  const n=qSession.rows.filter(x=>x.correct).length,num=qSession.questions.length;
  if(!qSession.saved){progress.quiz={points:n,total:num,time:Date.now(),mode:qSession.exam?'exam':'practice'};const missed=new Set(progress.errorsBank||[]);
   for(const row of qSession.rows){const i=D.quiz.findIndex(q=>q.en===row.q.en);if(i>=0){if(row.correct)missed.delete(i);else missed.add(i);}}
   progress.errorsBank=[...missed];save();qSession.saved=true;CourseHub.finish('quiz',progress.quiz,qSession);}
  r.innerHTML=top+'<div class="result-card"><h3>'+n+' / '+num+' · '+percent(n,num)+'%</h3><p>'+(percent(n,num)>=80?'达到游戏练习目标。':'建议复习下面的错题。')+' 这不是官方考试成绩。</p></div><div class="panel-card" style="margin-top:10px"><h3>答题复盘</h3>'+qSession.rows.map((x,i)=>'<div class="rowline"><div><b>'+(i+1)+'. '+x.q.zh+'</b><br><small>正确答案：'+x.q.answer+' · '+x.q.why+'</small>'+(x.correct?'':'<br><small>你的答案：'+x.chosen+'</small>')+'</div><span class="'+(x.correct?'good':'bad')+'">'+(x.correct?'✓':'✗')+'</span></div>').join('')+'</div>'+source;
 }else{
  const q=qSession.questions[qSession.index],answer=qSession.answer;
  r.innerHTML=top+'<div class="qbar"><span>'+q.category+' · '+(qSession.exam?'模拟考试':'练习')+'</span><span>'+(qSession.index+1)+' / '+qSession.questions.length+'</span></div>'+meter(qSession.index,qSession.questions.length)+'<div class="panel-card"><div class="question-en">'+q.en+'</div><div class="question-cn">'+q.zh+'</div>'+action('qSpeak','▶ 英文朗读')+'<div class="choice-list">'+q.options.map((v,i)=>'<button class="choice '+(!qSession.exam&&answer!==null?(v===q.answer?'correct':v===answer?'incorrect':''):'')+'" data-answer="'+i+'" '+(answer!==null?'disabled':'')+'>'+v+'</button>').join('')+'</div>'+(answer!==null?'<p>'+ (qSession.exam?'答案已记录。':q.why)+'</p>'+action('qNext','下一题','primary'):'')+'</div>'+source;
  by('qSpeak').onclick=()=>speak(q.en);bind(r,'[data-answer]',el=>{qSession.answer=q.options[Number(el.dataset.answer)];qSession.rows.push({q,chosen:qSession.answer,correct:qSession.answer===q.answer});renderQuiz();});
  if(by('qNext'))by('qNext').onclick=()=>{qSession.answer=null;qSession.index++;if(qSession.index>=qSession.questions.length)qSession.finished=true;renderQuiz();};
 }
 by('qHome').onclick=()=>{qSession=null;renderQuiz();};if(by('qRestart'))by('qRestart').onclick=()=>newQuiz(qSession.category,qSession.exam);
}
function lab(tab){
 page('lab');
 LabUI.open({speak,record(entry){progress.labHistory=[entry,...(progress.labHistory||[])].slice(0,30);save();}},tab);
}
function open(name){if(name==='course')CourseHub.show();else if(name==='lab')lab();else if(name==='inspection')renderInspection();else if(name==='air')renderAir();else if(name==='couple')renderCouple();else if(name==='quiz')renderQuiz();}
function go(name){page(name);open(name);}
function recordDrive(id,exam,state){const entry={id,exam,feet:Truck.D.feet,slider:Truck.D.slider,contacts:state.contacts,adjustments:state.adjustments,looks:state.looks,duration:state.elapsed,maxArt:state.maxArt,maxSpeed:state.maxSpeed,mode:exam?'exam':'practice',variantSeed:state.variantSeed||0,mirrorTime:state.mirrorTime||0,mirrorExam:!!state.mirrorExam,time:Date.now()};progress.drive[id]=entry;progress.driveHistory=[...(progress.driveHistory||[]),entry].slice(-100);save();CourseHub.finish(id,entry,state);}
function launchCourse(k,kind){
 const exam=kind==='exam'||kind==='level';
 if(kind==='learn'){
  const item=D.items.find(x=>x.id===k);if(!item)return;
  iPart=item.id;iGroup=item.group;iMode='learn';go('inspection');return;
 }
 if(k==='quiz'){
  page('quiz');
  if(exam)newQuiz('mixed',true);
  else{
   const questions=M.makeQuiz('mixed',D.quiz.length).filter(q=>progress.errorsBank.some(i=>D.quiz[i]?.en===q.en));
   if(!questions.length)newQuiz('mixed',false);
   else {qSession={category:'mixed',exam:false,questions,index:0,rows:[],answer:null,finished:false,saved:false};renderQuiz();}
  }
  by('quiz').scrollTop=0;return qSession;
 }
 if(k==='walk'){iMode='walk';const seed=WalkUI.openExam();go('inspection');SoundDesk.cue('walk');by('inspection').scrollTop=0;return seed;}
 if(k==='air'||k==='brake'){
  page('air');if(k==='air')newAir(true);else newBrake(true);by('air').scrollTop=0;return k==='air'?air:brake;
 }
 if(k==='couple'){page('couple');newCouple('couple',exam);by('couple').scrollTop=0;return cSession;}
 if(Truck.settings[k]){
  page('drive');if(examDrive!==exam)by('driveExam').click();
  reset(k,0);return s;
 }
}
CourseHub.init(progress,save,launchCourse);
window.TrainingUI={open,recordDrive};
const requested=new URLSearchParams(location.search).get('screen');if(['course','lab','inspection','air','couple','quiz','guide'].includes(requested))go(requested);
})();
