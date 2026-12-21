window.CourseHub=(()=>{
'use strict';
const C=Course,root=document.getElementById('course'),nav=document.getElementById('navCourse');
let p,save,start,tab='run',ticket=null,confirm=false;
const btn=(key,label,cls='')=>'<button class="action '+cls+'" data-course="'+key+'">'+label+'</button>';
function navLabel(ready=false){
 nav.classList.toggle('ready',ready);if(ready)nav.scrollIntoView({block:'nearest',inline:'nearest'});
 nav.textContent=ready?(p.run?.finished?'看报告':'下一项'):p.run&&!p.run.finished?'进度 '+p.run.rows.length+'/11':'训练计划';
}
function init(progress,persist,launch){
 p=progress;save=persist;start=launch;p.bestLevels=p.bestLevels||{};p.reports=p.reports||[];p.errorsBank=p.errorsBank||[];
 navLabel();
}
function launch(k,kind){
 ticket=null;
 const identity=start(k,kind);
 ticket={k,kind,identity};navLabel();
}
function finish(k,e,identity){
 const a=ticket;if(!a||a.k!==k||a.identity!==identity)return;
 ticket=null;
 if(a.kind==='exam'){
  if(!C.add(p.run,k,e))return;
  if(p.run.finished)p.reports=[p.run,...p.reports].slice(0,10);
  tab='run';navLabel(true);
 }else if(a.kind==='level'){
  const success=C.earn(p.bestLevels,k,e);
  p.lastLevel={k,success,detail:C.score(k,e).detail};tab='levels';
  navLabel();nav.textContent=success?'闯关成功':'再练一轮';nav.classList.add('ready');
 }else{tab='weak';navLabel();nav.textContent='复练报告';nav.classList.add('ready');}
 save();
}
function rows(run){
 return C.stages.map((k,i)=>{
  const r=run?.rows[i],current=i===(run?.rows.length||0);
  return '<div class="plan-row '+(current?'now':'')+'"><div><b>'+C.name(k)+'</b><small>'+(r?r.detail:current?'当前项目':'待完成')+'</small></div>'+
   (r?'<strong class="'+(r.pass?'good':'bad')+'">'+r.points+' 分 · '+(r.pass?'达标':'复练')+'</strong>':'<span>'+(i+1)+' / 11</span>')+'</div>';
 }).join('');
}
function runView(){
 const r=p.run,n=r?.rows.length||0,k=C.stages[n],last=r?.rows[n-1];
 let head=r?.finished?'本轮均分 '+r.average+' · '+(r.passed?'全部达标':'有项目需复练'):r?'下一项 · '+C.name(k):'CDL 全流程模拟';
 const note=r?.finished?'完成 '+n+' 项，其中 '+r.rows.filter(x=>x.pass).length+' 项达标。':r?'完成本项后点顶栏「下一项」。退出应用后从当前项目重新开始。驾驶项目须停车、驻车、挂 N 挡并鸣笛提交。':'知识题、车辆检查、制动、挂接、场地操控和路口转弯。每项结束后可查看反馈。';
 const next=!r||r.finished?btn('begin',r?'再考一轮':'开始模拟','primary'):btn('next',ticket?.kind==='exam'&&ticket.k===k?'重新开始本项':'进入'+C.name(k),'primary');
 return '<div class="plan-grid"><div class="panel-card plan-lead"><h3>'+head+'</h3><div class="progress"><div style="width:'+n/11*100+'%"></div></div><p>'+note+'</p>'+
 (last?'<p class="'+(last.pass?'good':'bad')+'">'+C.name(last.k)+' · '+last.points+' 分 · '+last.detail+'</p>':'')+
 '<div class="actions">'+next+(r&&!r.finished?btn('restart',confirm?'确认重开本轮':'重开本轮'):'')+'</div>'+
 '<details><summary>游戏评分规则</summary><p>每项至少 80 分，11 项都达标才算通过。绕车须全部作答、无漏报、总判断正确。两项制动须判断全对且无操作错误。挂接每错一步扣 10 分。驾驶须无碰撞，每次前进修正扣 2 分。</p><p>各项使用独立模拟车辆。仅为学习评分，不代表官方考试或上路资格。</p></details></div><div class="panel-card">'+rows(r)+'</div></div>';
}
function levelsView(){
 const last=p.lastLevel;
 return '<div class="panel-card"><h3>倒车闯关 · '+Object.keys(p.bestLevels).length+' / 7</h3><p>从这里进入挑战。无碰撞、前进修正不超过 3 次并完成考试停车即可解锁下一关。普通驾驶仍可自由选关。</p>'+
 (last?'<p class="'+(last.success?'good':'bad')+'">'+C.name(last.k)+' · '+(last.success?'挑战成功':'未达标')+' · '+last.detail+'</p>':'')+
 '<div class="levels">'+C.levels.map((k,i)=>{
  const unlocked=!i||p.bestLevels[C.levels[i-1]];
  return '<button '+(unlocked?'data-course="level-'+k+'"':'disabled')+'><b>'+C.name(k)+'</b><small>'+(p.bestLevels[k]?'最佳 '+p.bestLevels[k]+' 分 · 再挑战':unlocked?'开始挑战':'先通过'+C.name(C.levels[i-1]))+'</small></button>';
 }).join('')+'</div></div>';
}
function weakView(){
 const w=C.weak(p);
 const missed=(p.walk?.missedIds||[]).map(id=>WalkModel.byId[id]).filter(Boolean);
 return '<div class="panel-card"><h3>优先复练</h3><p>根据最近 30 次完成的驾驶、各项最近成绩和未订正知识题排序。复练不改变已交卷的成绩。</p>'+
 (w.length?w.map(x=>'<div class="plan-row"><div><b>'+C.name(x.k)+'</b><small>'+x.detail+'</small></div>'+btn('weak-'+x.k,x.k==='quiz'?'重做错题':'专项复练','primary')+'</div>').join(''):'<p>暂时没有待复练项。完成一轮模拟可获得针对性建议。</p>'+btn('run','查看模拟'))+
 (missed.length?'<h3>绕车错项 · 点击学习</h3><div class="actions">'+missed.map(x=>btn('learn-'+x.item,WalkModel.stationOf(x.station).zh+' · '+x.zh)).join('')+'</div>':'')+'</div>';
}
function show(next=tab){
 tab=next;navLabel();
 const tabs=[['run','全流程模拟'],['levels','倒车闯关'],['weak','弱项复练'],['past','历史报告']];
 root.innerHTML='<div class="module-top"><h2>训练计划</h2><div class="seg">'+tabs.map(([v,label])=>btn(v,label,v===tab?'sel':'')).join('')+'</div></div>'+
 (tab==='run'?runView():tab==='levels'?levelsView():tab==='weak'?weakView():'<div class="panel-card"><h3>最近十轮</h3>'+(p.reports.map(r=>'<details><summary>'+new Date(r.finished).toLocaleString('en-US')+' · 均分 '+r.average+' · '+(r.passed?'全部达标':'需复练')+'</summary>'+rows(r)+'</details>').join('')||'<p>完成全部 11 项后，这里会保存本轮报告。</p>')+'</div>');
 root.scrollTop=0;
}
root.addEventListener('click',e=>{
 const el=e.target.closest('[data-course]');if(!el)return;
 const v=el.dataset.course;
 if(v==='restart'&&!confirm){confirm=true;show();return;}
 confirm=false;
 if(v==='begin'||v==='restart'){p.run=C.round();save();launch('quiz','exam');}
 else if(v==='next')launch(C.stages[p.run.rows.length],'exam');
 else if(v.includes('-')){const [kind,k]=v.split('-');launch(k,kind);}
 else show(v);
});
function resetDrive(oldState,nextState,key,exam){
 if(!ticket||ticket.identity!==oldState)return;
 if(ticket.k===key&&exam===(ticket.kind!=='weak')&&!nextState.variantSeed)ticket.identity=nextState;
 else{ticket=null;navLabel();}
}
return {init,show,finish,resetDrive};
})();
