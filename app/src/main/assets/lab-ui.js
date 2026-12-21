(function(){
'use strict';
const L=LabModel,D=TrainingData,root=document.getElementById('lab');
const labels={cab:'驾驶室',attach:'挂接实操',detach:'分离实操',air:'气刹排查'};
const group={cab:L.cab(),attach:L.rig(),detach:L.rig(true),air:L.cases()};
let mode='cab',guided=true,api,clock=0;
const button=(k,name,on=false,disabled=false)=>'<button data-lab="'+k+'" class="'+(on?'sel':'')+'" '+(disabled?'disabled':'')+'>'+name+'</button>';
const tip='<div class="source-note">独立 2D 练习台 · 车辆固定与停车步骤有简化，读数及评分仅用于游戏。实车操作请遵循教练及车型要求。</div>';
function record(s){
 if(!s.done||s.saved)return;
 s.saved=true;
 const air=mode==='air',total=air?s.rows.length:s.index;
 const points=air?s.rows.filter(r=>r.actual===r.chosen).length:total;
 api.record({name:labels[mode],points,total,errors:air?total-points:s.errors,time:Date.now()});
}
function render(){
 const s=group[mode],cab=mode==='cab',air=mode==='air';
 record(s);
 const title='<div class="module-top"><h2>操作台</h2><div class="seg">'+Object.keys(labels).map(k=>button(k,labels[k],k===mode)).join('')+
 (!air&&!cab?button('guide',guided?'提示开':'提示关',guided):'')+button('reset','重练')+'</div></div>';
 if(air){root.innerHTML=title+diagnostic(s)+tip;return;}
 const step=cab?L.tasks[s.index]:s.list[s.index];
 const next=cab?step?.[0]:L.hint(s);
 const names=cab?L.controls:L.actions;
 const keys=cab?Object.keys(names):s.detach?['position','secure','chock','lower','red','blue','electric','release','forward','support']:
 ['inspect','secure','left','right','back','height','red','blue','charge','trailerBrake','tug','lock','electric','raise','finish'];
 const total=cab?L.tasks.length:s.list.length;
 const cn=cab?step?.[1]:step?.cn,en=cab?step?.[2]:step?.en;
 const detail=cab?'依次完成任务，也可自由试用开关。':guided&&!s.done?(step.state==='partial'&&s.x===5?'已部分驶出，请复查支腿。':step.desc):'';
 const keysHtml=keys.map(k=>button(k,names[k],cab?(k!=='wash'&&k!=='horn'&&(!!s[k]||s.signal===k)):(!s.done&&guided&&next===k),!cab&&s.done)).join('');
 const status=cab?['N · 驻车',s.power?'电源开':'电源关',s.engine?'发动机运转':'发动机停机',s.signal?names[s.signal]:'转向灯关']:[s.locked?'已锁止':'未锁止',...['red','blue','electric'].map(k=>names[k]+(s[k]?' ✓':' —'))];
 root.innerHTML=title+'<div class="bench"><div><canvas width="800" height="333" id="labCanvas"></canvas><div class="lab-strip">'+status.map(t=>'<span>'+t+'</span>').join('')+'</div></div><div class="panel-card"><div class="lab-count"><b>'+labels[mode]+'　'+s.index+' / '+total+'</b><span>偏离任务 '+s.errors+' 次</span></div>'+
 (s.done?'<h3>本轮完成 · 成绩已记录</h3>'+button('again',cab?'重新练习':s.detach?'练习挂接':'练习分离',true):
 '<div class="lab-task"><div><b>'+cn+'</b><small>'+en+'</small></div>'+button('voice','▶ 英文')+'</div>')+
 '<div class="lab-keys '+(cab?'cab-keys':'')+'">'+keysHtml+'</div><div class="lab-msg">'+s.msg+'</div><small>'+detail+'</small></div></div>'+tip;
 LabArt(root.querySelector('canvas'),s,cab,clock);
}
function diagnosis(k){return D.air.find(a=>a.id===k)?.title||'全部正常';}
function reason(r){
 const key=r.actual==='normal'?r.chosen:r.actual;
 const i=D.air.findIndex(a=>a.id===key);
 if(i<0)return '这辆模拟车的四项读数都在设定范围内。';
 return D.air[i].title+' · '+L.sample(r.actual)[i].observed+'。'+D.air[i].hint;
}
function diagnostic(s){
 if(s.done)return '<div class="result-card"><h3>诊断正确 '+s.rows.filter(r=>r.actual===r.chosen).length+' / 5</h3>'+s.rows.map((r,i)=>'<div class="rowline"><span>车辆 '+(i+1)+' · 你选了'+diagnosis(r.chosen)+'</span><b class="'+(r.actual===r.chosen?'good':'bad')+'">'+(r.actual===r.chosen?'✓ ':'应选 ')+diagnosis(r.actual)+'</b></div><p>'+reason(r)+'</p>').join('')+button('reset','再来一轮',true)+'</div>';
 const reports=L.sample(s.deck[s.index]),prev=s.rows[s.rows.length-1];
 return '<div class="two-grid"><div class="panel-card"><h3>车辆 '+(s.index+1)+' / 5 · 调取四项仪表记录</h3>'+D.air.map((a,i)=>button('read'+i,'<span>'+a.title+'</span><b>'+(s.seen.includes(i)?reports[i].observed:'查看 ›')+'</b>',s.seen.includes(i))).join('')+'</div><div class="panel-card"><h3>哪一项存在异常？</h3><div class="lab-diag">'+L.faults.map(k=>button('answer'+k,diagnosis(k),false,s.seen.length!==4)).join('')+'</div>'+
 (prev?'<div class="lab-msg">上辆车 · '+(prev.actual===prev.chosen?'判断正确':'判断错误，应选'+diagnosis(prev.actual))+'</div><small>'+reason(prev)+'</small>':'')+
 '<details><summary>模拟车型参考值</summary>'+D.air.map(a=>'<p>'+a.hint+'</p>').join('')+'</details></div></div>';
}
function reset(){
 group[mode]=mode==='air'?L.cases():mode==='cab'?L.cab():L.rig(mode==='detach');
}
root.addEventListener('click',e=>{
 const el=e.target.closest('[data-lab]');if(!el)return;
 const k=el.dataset.lab,s=group[mode];
 if(k in labels)mode=k;
 else if(k==='reset')reset();
 else if(k==='again'){if(mode!=='cab')mode=mode==='attach'?'detach':'attach';reset();}
 else if(k==='voice'){api.speak(mode==='cab'?L.tasks[s.index][2]:s.list[s.index].en);return;}
 else if(k==='guide')guided=!guided;
 else if(mode==='cab'){if(L.switchCab(s,k)&&k==='horn'&&s.power)SoundDesk.horn();}
 else if(mode==='air'){
  if(k.startsWith('read')){const i=Number(k.slice(4));if(!s.seen.includes(i))s.seen.push(i);}
  if(k.startsWith('answer'))L.diagnose(s,k.slice(6));
 }else L.act(s,k);
 render();
});
setInterval(()=>{
 if(EnglishUI.paused()||root.hidden||mode!=='cab'||document.hidden)return;
 clock+=.05;L.tick(group.cab,.05);
 const cv=root.querySelector('canvas');if(cv)LabArt(cv,group.cab,true,clock);
},50);
window.LabUI={open(callbacks,tab){api=callbacks;if(tab)mode=tab;render();}};
})();
