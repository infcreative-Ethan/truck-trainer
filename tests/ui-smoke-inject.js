// Inject only into a temporary copy of index.html after all app scripts.
// This tests the rendered controls in an isolated headless browser profile.
(async function(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
 const click=(selector)=>{const el=document.querySelector(selector);assert(!!el,'missing '+selector);el.click();EnglishUI.scan(document.body);};
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 try{
  click('#cnHelp');assert(EnglishUI.paused()&&document.querySelector('#cnRows').textContent.includes('驾驶'),'Chinese help');
  click('#closeCn');assert(!EnglishUI.paused()&&document.querySelector('#navDrive').textContent==='Drive','return to English');
  const renderedSounds=Promise.all(['engine','reverse','low','air','horn','tick'].map(async sound=>{
    const offline=new OfflineAudioContext(1,24000,24000),bus=TruckAudio.mixer(offline);
    bus.volume(.5);if(sound==='engine')bus.rpm(1250);else bus.play(sound);
    const rendered=await offline.startRendering(),channel=rendered.getChannelData(0);
    const peak=channel.reduce((n,x)=>Math.max(n,Math.abs(x)),0);
    assert(peak>.005&&peak<1,'audio waveform '+sound+' '+peak);
      return peak;
  }));
  click('#navInspection');assert(!document.getElementById('inspection').hidden,'inspection visible');
  click('#inspection [data-group="axle"]');click('#inspection [data-part="tires"]');assert(document.querySelector('#inspection .part-en').textContent==='Tires','tire detail');
  click('#pMark');assert(document.getElementById('pMark').textContent.includes('Learned'),'learn mark');
  click('#iPractice');click('#inspection .hotspot');click('#inspection [data-condition]');assert(document.querySelector('#inspection .choice.correct'),'inspection feedback');click('#iNext');assert(document.querySelector('#inspection .qbar').textContent.includes('2 / 12'),'next inspection');
  for(let i=1;i<12;i++){click('#inspection .hotspot');click('#inspection [data-condition]');click('#iNext');}
  assert(document.querySelector('#inspection .result-card'),'inspection result');if(!document.getElementById('iRetry').disabled){click('#iRetry');assert(document.querySelector('#inspection .hotspot'),'retry wrong items');}
  click('#iTerms');click('#termShow');assert(document.querySelector('#inspection .question-en').textContent!=='Listen and identify','show English term');for(let i=0;i<12;i++){click('#inspection [data-term]');click('#termNext');}assert(document.querySelector('#inspection .result-card'),'term result');
  click('#iWalk');assert(document.getElementById('wHomeMap'),'walkaround home');click('#wClean');assert(document.getElementById('wSubmit').disabled,'secure gate');for(const k of WalkModel.safeguards)click('[data-secure="'+k+'"]');assert(document.getElementById('wNormal').disabled,'inspection gate');click('#wInspect');assert(!document.getElementById('wNormal').disabled,'evidence revealed');click('#wNormal');assert(document.querySelector('.walk-feedback.good'),'immediate practice feedback');click('#wNext');assert(document.getElementById('wInspect'),'next point');click('#wSubmit');assert(document.getElementById('wReturn'),'partial report confirmation');click('#wReturn');click('#wNew');click('#wExam');for(const k of WalkModel.safeguards)click('[data-secure="'+k+'"]');
  for(const st of WalkModel.stations){click('[data-station="'+st.id+'"]');for(const item of st.parts){click('[data-wpart="'+st.id+'_'+item+'"]');click('#wInspect');click('#wNormal');assert(!document.querySelector('.walk-feedback'),'exam feedback hidden');}}
  assert(document.querySelector('.walk-top').textContent.includes('49/49'),'all walkaround points judged');click('#wSubmit');click('#wReport');assert(document.querySelector('.walk-result')&&document.querySelector('.walk-result-stats'),'walkaround result');click('[data-wreview]');assert(document.getElementById('wResultCanvas'),'defect review graphics');
  // Every defined visual fault must render differently from the normal component.
  for(const [id,spec] of Object.entries(WalkModel.specs)){const e=WalkModel.entries.find(v=>v.item===id),cn=document.createElement('canvas');cn.width=720;cn.height=340;WalkGraphics.draw(cn,e,spec.normal);const normal=cn.toDataURL();for(const fault of spec.faults){WalkGraphics.draw(cn,e,fault);assert(cn.toDataURL()!==normal,'visual fault '+id+' '+fault.code);}}
  click('#navCouple');click('#cTest');for(const step of TrainingData.coupling)click('#couple [data-operation="'+step.state+'"]');assert(document.querySelector('#couple .result-card'),'coupling result');
  click('#cDetach');for(const step of TrainingData.uncoupling)click('#couple [data-operation="'+step.state+'"]');assert(document.querySelector('#couple .result-card'),'uncoupling result');
  click('#navQuiz');click('#quiz [data-quiz="mixed"][data-exam="0"]');
  for(const q of TrainingData.quiz){
   for(const v of [q.answer,...q.wrong])assert(!/[一-龥]/.test(EnglishUI.en(v)),'option '+v);
  }
  const prompt=document.querySelector('#quiz .question-en').textContent;
  const qShown=TrainingData.quiz.find(q=>q.en===prompt);
  click('#cnHelp');
  const glossary=document.querySelector('#cnRows').textContent;
  assert(glossary.includes(qShown.zh)&&!glossary.includes(qShown.why),'translate prompt without solution');
  for(const v of [qShown.answer,...qShown.wrong])assert(glossary.includes(v.split(' / ').pop()),'meaning '+v);
  click('#closeCn');
  assert(document.querySelector('#quiz .question-en').textContent===prompt,'preserve question');
  for(let i=0;i<12;i++){click('#quiz [data-answer]');click('#qNext');}
  assert(document.querySelector('#quiz .result-card'),'quiz result');
  click('#navAir');click('#airLearn');click('#air [data-air="chock"]');click('#air [data-air="start"]');
  await wait(3000);assert(!document.getElementById('airPass').disabled,'air governor ready');click('#airPass');
  click('#air [data-air="off"]');click('#air [data-air="park"]');click('#air [data-air="trailer"]');click('#air [data-air="hold"]');
  await wait(6500);assert(!document.getElementById('airPass').disabled,'air leakage ready');click('#airPass');
  for(let i=0;i<40&&document.getElementById('airPass').disabled;i++)click('#air [data-air="fan"]');assert(!document.getElementById('airPass').disabled,'warning ready');click('#airPass');
  for(let i=0;i<40&&document.getElementById('airPass').disabled;i++)click('#air [data-air="fan"]');assert(!document.getElementById('airPass').disabled,'emergency ready');click('#airPass');assert(document.querySelector('#air .result-card').textContent.includes('4 / 4'),'air score');
  click('#airFunctional');click('#air [data-brake="trailer"]');click('#bTest');click('#bPass');click('#air [data-brake="park"]');click('#bTest');click('#bPass');click('#air [data-brake="park"]');click('#air [data-brake="trailer"]');click('#bTest');click('#bPass');assert(document.querySelector('#air .result-card').textContent.includes('3 / 3'),'functional result');
  click('#navDrive');click('.tab[data-id="roadRight"]');click('#coachBtn');await wait(200);assert(!document.getElementById('coachCard').hidden,'coach visible');click('#demoBtn');await wait(200);assert(!document.getElementById('replayBar').hidden,'demo playing');click('#replayRate');const seek=document.getElementById('replaySeek');seek.value=900;seek.dispatchEvent(new Event('input'));await wait(200);click('#replayExit');click('#zoomBtn');click('#crawlBtn');await wait(200);assert(document.getElementById('zoomBtn').textContent.includes('1.5'),'zoom');
  click('.tab[data-id="angled"]');click('#randomBtn');assert(sc.variant&&variantSeed>0,'randomized course');const seed=variantSeed;click('#reset');assert(variantSeed===seed,'repeat same variant');click('#standardBtn');assert(!sc.variant,'standard course');
  click('#viewBtn');assert(document.getElementById('workspace').classList.contains('mirror-mode'),'mirror view');assert(document.getElementById('path').disabled&&document.getElementById('coachBtn').disabled,'mirror hides global aids');click('#zoomBtn');assert(document.getElementById('zoomBtn').textContent.includes('Wide'),'mirror wide');
  const p=mirrorPanels[0],bounds=document.getElementById('canvas').getBoundingClientRect();document.getElementById('canvas').dispatchEvent(new PointerEvent('pointerup',{clientX:bounds.left+p.x+p.w/2,clientY:bounds.top+p.y+p.h/2}));assert(mirrorFocus==='left','mirror focus');
  click('#driveExam');assert(document.getElementById('path').disabled&&document.getElementById('demoBtn').disabled&&document.getElementById('viewBtn').disabled,'mirror exam locked');assert(document.getElementById('angleMetric').hidden&&document.getElementById('clearMetric').hidden,'numeric mirror exam aids off');
  click('.gear[data-g="N"]');click('#park');click('#look');await wait(100);assert(lookMode&&s.looks===1&&!document.getElementById('workspace').classList.contains('mirror-mode'),'secure simulated look');click('#look');await wait(100);assert(!lookMode&&document.getElementById('workspace').classList.contains('mirror-mode'),'returned to mirror');
  click('#driveExam');click('#viewBtn');assert(!document.getElementById('workspace').classList.contains('mirror-mode'),'back to yard');assert(!document.getElementById('workspace').hidden,'driving visible');
  click('#navLab');
  const use=k=>click('#lab [data-lab="'+k+'"]');
  for(const [k] of LabModel.tasks)use(k);
  assert(document.querySelector('#lab [data-lab=again]'),'cab tasks');
  click('#navCouple');click('#toRig');use('attach');use('reset');
  for(const dir of ['attach','detach']){
   use(dir);use('reset');
   for(let i=0;i<50;i++){
    const key=document.querySelector('#lab .lab-keys .sel');
    if(!key)break;
    key.click();
   }
   assert(document.querySelector('#lab [data-lab=again]'),'rig '+dir);
  }
  use('air');use('reset');
  for(let i=0;i<5;i++){
   assert(document.querySelector('#lab [data-lab=answernormal]').disabled,'diagnosis gate');
   for(let j=0;j<4;j++)use('read'+j);
   use('answernormal');
  }
  assert(document.querySelector('#lab .result-card').textContent.includes('1 / 5'),'diagnosis review');
  click('#navQuiz');click('#qHome');assert(document.querySelector('#quiz').textContent.includes('Lab · Last five'),'lab history');
  click('#navDrive');
  click('.tab[data-id="depot"]');click('#rigBtn');
  document.querySelector('#rigLength').value='40';document.querySelector('#rigAxle').value='1';
  click('#applyRig');assert(T.D.feet===40&&T.D.slider===1&&lesson,'short rig');
  click('#dashBtn');click('#runleft');click('#runbeam');assert(s.indicator==='left'&&s.beam,'live lamps');
  click('#runengine');assert(s.engine,'ignition interlock');
  click('.gear[data-g="N"]');click('#park');click('#runengine');assert(!s.engine,'engine stop');
  click('#runengine');assert(s.engine,'engine restart');
  click('#dashBtn');click('.tab[data-id="plaza"]');assert(lesson&&sc.obstacles.length===4,'parking bay');
  click('#rigBtn');document.querySelector('#rigLength').value='53';document.querySelector('#rigAxle').value='0';click('#applyRig');
  click('.tab[data-id="straight"]');
  click('#compareBtn');setSteer(.4);update();EnglishUI.scan(document.body);
  assert(!document.querySelector('#coachCard').hidden&&document.querySelector('#coachDetail').textContent.includes('Tail shift'),'reverse coach');
  click('#skyBtn');const sky=document.querySelector('#skyMode');sky.value='storm';sky.onchange();
  const yaw=document.querySelector('#leftYaw');yaw.value='7';yaw.oninput();click('#closeSky');
  assert(Review.settings().sky==='storm'&&Review.settings().left===7,'weather and yaw');
  click('#viewBtn');draw();click('#driveExam');assert(document.querySelector('#compareBtn').disabled&&document.querySelector('#coachCard').hidden,'no exam assist');
  click('#driveExam');click('#viewBtn');
  recording=[{...s,v:-1,elapsed:0},{...s,v:-1,elapsed:4,contacts:1},{...s,elapsed:7,contacts:1}];
  update();click('#replayBtn');const marks=document.querySelector('#reviewSelect');assert(marks.options.length>=2,'review entries');
  marks.value='0';marks.onchange();assert(playback.time===1&&playback.until===5.5,'clip bounds');
  click('#replayExit');click('#skyBtn');sky.value='day';sky.onchange();click('#normalMirrors');click('#closeSky');
  const plan=v=>click('[data-course="'+v+'"]');
  const advance=()=>{click('#navCourse');plan('next');};
  click('#navCourse');plan('begin');
  for(let i=0;i<25;i++){click('#quiz [data-answer]');click('#qNext');}
  advance();for(const k of WalkModel.safeguards)click('[data-secure="'+k+'"]');
  click('#wSubmit');click('#wReport');
  advance();click('#air [data-air="chock"]');click('#air [data-air="start"]');
  await wait(4200);assert(!document.getElementById('airPass').disabled,'air governor ready');click('#airPass');
  click('#air [data-air="off"]');click('#air [data-air="park"]');click('#air [data-air="trailer"]');click('#air [data-air="hold"]');
  await wait(6500);assert(!document.getElementById('airPass').disabled,'air leakage ready');click('#airPass');
  for(let i=0;i<40&&document.getElementById('airPass').disabled;i++)click('#air [data-air="fan"]');assert(!document.getElementById('airPass').disabled,'warning ready');click('#airPass');
  for(let i=0;i<40&&document.getElementById('airPass').disabled;i++)click('#air [data-air="fan"]');assert(!document.getElementById('airPass').disabled,'emergency ready');click('#airPass');
  advance();click('#air [data-brake="trailer"]');click('#bTest');click('#bPass');click('#air [data-brake="park"]');click('#bTest');click('#bPass');click('#air [data-brake="park"]');click('#air [data-brake="trailer"]');click('#bTest');click('#bPass');

  advance();for(const step of TrainingData.coupling)click('#couple [data-operation="'+step.state+'"]');
  for(const id of Course.stages.slice(5)){
   advance();assert(current===id&&examDrive&&lesson,'drive launch '+id);
   const pose=lesson.samples[lesson.samples.length-1];
   Object.assign(s,{x:pose.x,y:pose.y,theta:pose.theta,phi:pose.phi,gear:'N',v:0,park:true});
   click('#signal');assert(s.signaled,'drive submit '+id);
   for(let j=0;j<45;j++)T.step(s,1/60,{},sc);update();assert(s.complete,'drive completion '+id);
  }
  click('#navCourse');assert(document.querySelector('#course .plan-lead').textContent.includes('Average'),'exam report');
  plan('past');assert(document.querySelector('#course details'),'saved report');
  plan('levels');plan('level-straight');const end=lesson.samples[lesson.samples.length-1];
  Object.assign(s,{x:end.x,y:end.y,theta:end.theta,phi:end.phi,gear:'N',v:0,park:true});
  click('#signal');for(let j=0;j<45;j++)T.step(s,1/60,{},sc);update();click('#navCourse');
  assert(document.querySelector('[data-course="level-offset"]'),'next level unlocked');
  plan('weak');assert(document.querySelector('[data-course="weak-walk"]'),'weak area');
  click('#navDrive');click('#driveExam');click('#dashBtn');click('#leakDemo');
  assert(s.leakDrill,'drill started');for(let i=0;i<750;i++)DriveConsole.tick(1/60);
  assert(s.airLock&&s.park,'pressure interlock');click('#park');assert(s.park,'cannot release at low pressure');
  click('#leakDemo');assert(!s.airLock&&s.park,'reset drill');
  click('#navSound');assert(!document.getElementById('soundPanel').hidden,'audio desk');
  const said=[];window.TruckSpeech={speak(text){said.push(text);return true;},stop(){}};
  if(!document.getElementById('soundVoice').checked)click('#soundVoice');
  click('#audioRepeat');assert(said.length&&said.at(-1).includes('straight'),'spoken exercise');
  click('#audioClose');click('.tab[data-id="depot"]');
  assert(said.at(-1).includes('dock number two')&&!document.getElementById('examCaption').hidden,'examiner caption');
  click('#examCaption');click('#navSound');click('#soundVoice');click('#audioClose');
  document.body.dataset.audioPeaks=(await renderedSounds).map(v=>v.toFixed(4)).join(',');
  assert(!EnglishUI.missed.size,JSON.stringify([...EnglishUI.missed].slice(0,6)));document.body.dataset.uiResult='UI_TEST_PASS';
 }catch(e){document.body.dataset.uiResult='UI_TEST_FAIL: '+e.message;console.error(e);}
})();
