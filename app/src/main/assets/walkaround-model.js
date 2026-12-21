(function(root,factory){const v=factory(typeof module==='object'&&module.exports?require('./training-data.js'):root.TrainingData);if(typeof module==='object'&&module.exports)module.exports=v;else root.WalkModel=v;})(typeof globalThis==='undefined'?this:globalThis,function(D){
'use strict';
// Original simulated observations, not a diagnostic or official scoring system.
const stations=[
 {id:'cab',zh:'驾驶室',en:'Cab',pos:[21,50],parts:['air','park','service','indicators','emergency','windshield','wipers','heater','horn']},
 {id:'front',zh:'车头',en:'Front',pos:[5,50],parts:['headlights','lensesFront']},
 {id:'engine',zh:'发动机舱',en:'Engine',pos:[12,22],parts:['fluids','leaks','steering']},
 {id:'leftSteer',zh:'左转向轴',en:'Left steer axle',pos:[27,86],parts:['tires','rims','lug','suspension','brakeHose','contam']},
 {id:'leftSide',zh:'牵引车左侧',en:'Tractor left',pos:[39,86],parts:['reflectorsSide','mirrors','battery','fuel','frame']},
 {id:'coupling',zh:'牵引连接',en:'Coupling',pos:[47,50],parts:['airElectric','fifth','kingpin','locks']},
 {id:'leftTrailer',zh:'挂车左侧',en:'Trailer left',pos:[69,86],parts:['sideLights','landing','tape','trailerTires']},
 {id:'rear',zh:'挂车尾部',en:'Rear',pos:[95,50],parts:['tailLight','rear']},
 {id:'rightTrailer',zh:'挂车右侧',en:'Trailer right',pos:[69,14],parts:['sideLights','landing','tape','trailerTires']},
 {id:'rightSide',zh:'牵引车右侧',en:'Tractor right',pos:[39,14],parts:['reflectorsSide','mirrors','fuel','frame']},
 {id:'rightSteer',zh:'右转向轴',en:'Right steer axle',pos:[27,14],parts:['tires','rims','lug','suspension','brakeHose','contam']}
];
const obs=(code,cn,en)=>({code,cn,en});
const detail=(kind,action,normalCn,normalEn,...faults)=>({kind,action,normal:obs('normal',normalCn,normalEn),faults:faults.map(f=>obs(...f))});
const specs={
 air:detail('gauges','模拟仪表及警示检查','两只气压表有响应，模拟警示灯与蜂鸣器均启动。','Both gauges respond; warning lamp and buzzer activate.',['noWarning','模拟低压检查中，气压已下降，警示灯与蜂鸣器无响应。','Low-pressure test: warning lamp and buzzer do not respond.']),
 park:detail('brake','模拟驻车功能测试','分别测试两套驻车功能时，模拟车组均保持静止。','Both parking-brake checks hold the rig.',['roll','挂车驻车功能测试时，模拟车组发生移动。','The rig moves during the trailer parking-brake check.']),
 service:detail('brake','模拟行车制动测试','模拟车辆减速并沿直线停车。','The rig stops straight and under control.',['pull','模拟车辆制动后向一侧偏移。','The rig pulls to one side during braking.']),
 indicators:detail('indicator','切换仪表指示灯','左右转向、双闪及远光指示响应相应控制。','Turn, hazard and high-beam indicators respond.',['indicatorOff','右转向已选中，右转向指示灯仍未亮。','Right turn selected; its indicator remains dark.']),
 emergency:detail('equipment','打开应急设备储物区','示意灭火器固定，警示三角架齐全。','Extinguisher is secured; warning triangles are present.',['missingExt','灭火器位置为空。','The extinguisher mount is empty.'],['missingTriangle','只发现两个警示三角架。','Only two warning triangles are present.']),
 windshield:detail('glass','观察玻璃和视野','玻璃视野清晰，镜体及支架固定。','View is clear; mirrors and mounts are secure.',['crackGlass','驾驶员主要视野中有明显裂纹。','A crack crosses the driver’s primary view.']),
 wipers:detail('glass','模拟雨刷运行','雨刷片完整，示意清扫区域干净。','Blades are intact; swept area is clear.',['blade','右侧刮片缺失，留下未清扫区域。','Right wiper blade is missing; an unswept area remains.']),
 heater:detail('glass','模拟除雾功能','模拟除雾后，挡风玻璃清晰。','Windshield clears during the simulated defrost test.',['fog','模拟除雾后，玻璃仍有大片雾气。','Large fogged areas remain after the simulated defrost test.']),
 horn:detail('horn','模拟按下喇叭','喇叭发出可检测的声音。','Horn produces an audible signal.',['silent','按下后未检测到声音。','No audible signal is detected.']),
 headlights:detail('lights','模拟前灯开关','两侧示意前灯均点亮，灯罩完整。','Both illustrated front lamps light; lenses are intact.',['oneDark','开关已打开，但右侧灯未亮。','Switch is on; the right lamp remains dark.']),
 sideLights:detail('marker','模拟侧灯开关','选中侧面的标志灯均亮，固定牢靠。','All illustrated side markers illuminate and are secure.',['markerDark','选中侧面中部标志灯未亮。','Center side marker remains dark.']),
 tailLight:detail('lights','模拟后灯与制动灯','选中后部制动灯两侧均亮。','Both rear stop lamps illuminate.',['oneDark','制动灯模拟开关已操作，右侧灯未亮。','Stop lamps selected; the right lamp remains dark.']),
 lensesFront:detail('lights','观察前灯灯罩','两侧灯罩完整、固定。','Front lenses are intact and secured.',['lensCrack','右侧灯罩有明显裂纹和缺口。','Right lens has a visible crack and missing section.']),
 fluids:detail('fluid','模拟液位检查','示意冷态储液壶液面在 MIN 与 MAX 之间。','Illustrated cold reservoir level is between MIN and MAX.',['low','示意冷态储液壶液面低于 MIN 标记。','Illustrated cold reservoir level is below MIN.']),
 leaks:detail('leak','检查管路与地面','管路外部及车辆下方无新鲜液迹。','No fresh fluid traces on lines or beneath the rig.',['puddle','车辆下方有新鲜液迹，且有液滴。','Fresh fluid and drips are visible beneath the rig.']),
 steering:detail('linkage','检查转向连杆及销','球节及锁销在位，连接处牢固。','Joint and retaining pin are in place.',['pin','连杆连接处的锁销缺失。','Retaining pin is missing from a steering joint.']),
 tires:detail('tire','模拟胎纹深度和胎壁检查','示意转向轮胎纹 6/32 in，胎壁无鼓包。','Steering tire tread: 6/32 in; sidewall has no bulge.',['tread','示意转向轮胎纹 3/32 in。','Steering tire tread: 3/32 in.'],['bulge','胎壁出现明显鼓包。','A bulge is visible on the sidewall.']),
 rims:detail('wheel','观察轮辋','示意轮辋完整，未见裂纹。','Illustrated rim is intact with no visible cracks.',['rimCrack','轮辋边缘出现放射状裂纹。','Radial crack is visible at the rim edge.']),
 lug:detail('wheel','检查螺母和螺柱','示意螺母全部在位，未见松动迹象。','All illustrated lug nuts are present with no movement signs.',['missingLug','一个螺柱上没有螺母。','One wheel stud has no lug nut.']),
 suspension:detail('suspension','观察悬挂支架及空气弹簧','示意空气弹簧与支架完好、连接牢固。','Air spring and bracket appear intact and secure.',['airbag','空气弹簧外壁有明显裂损。','Air spring has visible damage.']),
 brakeHose:detail('hose','观察制动软管','软管完整、走向牢靠，无磨损或漏气迹象。','Hose is intact, secured and shows no abrasion or leak signs.',['hoseWear','软管摩擦位置出现破损。','Hose shows abrasion damage at a contact point.']),
 contam:detail('brakeDisc','观察可见制动摩擦面','示意摩擦面干燥，未见油液。','Illustrated friction surface is dry.',['oil','示意摩擦面上有明显油污。','Oil contamination is visible on the friction surface.']),
 reflectorsSide:detail('marker','观察侧反光装置','反光装置在位、表面完好。','Side reflectors are present and intact.',['missingMarker','示意侧反光装置中间一块缺失。','One side reflector is missing.']),
 mirrors:detail('mirror','检查镜体和支架','镜体和支架在位、连接牢固。','Mirror and bracket are securely attached.',['looseMirror','镜架连接处出现明显分离。','Mirror bracket has a visible gap at its mount.']),
 battery:detail('battery','检查电池箱与固定带','箱盖和固定带齐备、连接牢固。','Battery cover and restraint are secured.',['strap','电池固定带未扣合。','Battery restraint is unfastened.']),
 fuel:detail('tank','检查箱体和盖子','箱体、支架和盖子在位，未见液迹。','Tank, supports and cap are secure; no fluid trace.',['cap','箱盖未正确关闭。','Tank cap is not properly closed.'],['tankLeak','箱体下方可见新鲜液滴。','Fresh fluid drips are visible beneath the tank.']),
 frame:detail('frame','观察车架与锁定机构','示意车架完整，锁销在位。','Illustrated frame is intact and the lock pin is seated.',['frameCrack','车架横梁有裂纹。','Crossmember has a visible crack.'],['framePin','锁销未进入对应锁孔。','Lock pin is not seated in its hole.']),
 airElectric:detail('hoses','检查连接头及线路','红蓝气路及电缆均连接，走向固定。','Red and blue air lines and electrical cable are connected and supported.',['airLoose','红色气路连接头分离。','Red air-line connector is separated.'],['cableLoose','电缆连接头未插入。','Electrical connector is not seated.']),
 fifth:detail('fifth','观察第五轮牵引座','牵引座与底部安装连接完整固定。','Fifth-wheel plate and mount appear secure.',['fifthCrack','牵引座边缘有可见裂纹。','Visible crack at the fifth-wheel plate edge.']),
 kingpin:detail('kingpin','观察牵引座与挂车底板','挂车底板与牵引座贴合。','Trailer apron sits flush on the fifth wheel.',['gap','挂车底板与牵引座之间有明显间隙。','A visible gap separates apron and fifth wheel.']),
 locks:detail('locks','观察锁爪与锁定状态','锁爪围住主销杆部，示意释放装置锁定。','Jaws surround the kingpin shank; release is locked.',['openJaws','锁爪没有围住主销杆部。','Jaws do not surround the kingpin shank.']),
 landing:detail('landing','检查支腿和摇柄','支腿完全收起，摇柄固定。','Landing gear is fully raised; handle is secured.',['legsDown','支腿仍向下伸出。','Landing gear remains extended.']),
 tape:detail('tape','观察反光条','示意反光条连续、牢固。','Illustrated reflective tape is intact and secured.',['tapeGap','中段反光条大块缺失。','A large section of reflective tape is missing.']),
 rear:detail('lights','观察后部灯罩反光片','尾部灯罩及反光装置完整。','Rear lenses and reflectors are intact.',['lensCrack','右侧尾灯灯罩破裂。','Right rear lens is cracked.']),
 trailerTires:detail('tire','模拟胎纹和胎壁检查','示意挂车轮胎胎纹 5/32 in，胎壁无鼓包。','Trailer tire tread: 5/32 in; sidewall has no bulge.',['tread','示意挂车轮胎胎纹 1/32 in。','Trailer tire tread: 1/32 in.'],['bulge','挂车轮胎胎壁有明显鼓包。','A trailer tire sidewall has a visible bulge.'])
};
const items=Object.fromEntries(D.items.map(x=>[x.id,x]));
const entries=stations.flatMap(st=>st.parts.map(item=>({id:st.id+'_'+item,station:st.id,item,zh:items[item].zh,en:items[item].en,spec:specs[item]})));
const byId=Object.fromEntries(entries.map(e=>[e.id,e]));
const stationOf=id=>stations.find(s=>s.id===id);
function rng(seed){let x=(seed>>>0)||1;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[a[i],a[k]]=[a[k],a[i]];}return a;}
const safeguards=['park','neutral','chock'];
function newSession(mode='practice',seed=1,clean=false){
 const rand=rng(seed),count=clean?0:5+Math.floor(rand()*6),faults={};
 // A fault in a shared physical assembly appears from both sides if that assembly
 // is represented by two inspection points (landing gear). Other side points are independent.
 for(const e of shuffle(entries,rand).slice(0,count)){const list=e.spec.faults;faults[e.id]=list[Math.floor(rand()*list.length)].code;}
 if(faults.leftTrailer_landing||faults.rightTrailer_landing){const a=faults.leftTrailer_landing||faults.rightTrailer_landing;faults.leftTrailer_landing=a;faults.rightTrailer_landing=a;}
 return {mode,seed:seed>>>0,clean,faults,setup:{park:false,neutral:false,chock:false},observed:{},answers:{},decision:null,done:false,summary:null};
}
const secured=s=>safeguards.every(k=>s.setup[k]);
function secure(s,k){if(s.done||!safeguards.includes(k)||secured(s))return false;s.setup[k]=true;return true;}
function evidence(s,id){const e=byId[id];if(!e)return null;return e.spec.faults.find(f=>f.code===s.faults[id])||e.spec.normal;}
function inspect(s,id){if(s.done||!secured(s)||!byId[id])return false;s.observed[id]=true;return true;}
function judge(s,id,choice){if(s.done||!secured(s)||!s.observed[id]||!byId[id]||!['normal','defect'].includes(choice))return false;if(s.mode==='practice'&&s.answers[id])return false;s.answers[id]=choice;return true;}
function stationProgress(s,id){const all=entries.filter(e=>e.station===id);return {done:all.filter(e=>s.answers[e.id]).length,total:all.length};}
function progress(s){return {inspected:entries.filter(e=>s.observed[e.id]).length,answered:entries.filter(e=>s.answers[e.id]).length,total:entries.length};}
function score(s,decision){
 const rows=entries.map(e=>{const ev=evidence(s,e.id),actual=ev.code==='normal'?'normal':'defect',answer=s.answers[e.id]||null;return {id:e.id,item:e.item,station:e.station,actual,answer,observed:!!s.observed[e.id],correct:answer===actual,evidence:ev};});
 const defects=rows.filter(r=>r.actual==='defect').length,found=rows.filter(r=>r.actual==='defect'&&r.answer==='defect').length,falseFlags=rows.filter(r=>r.actual==='normal'&&r.answer==='defect').length,unanswered=rows.filter(r=>!r.answer).length,correct=rows.filter(r=>r.correct).length;
 return {total:rows.length,correct,defects,found,falseFlags,unanswered,missed:defects-found,decision,decisionCorrect:decision===(defects?'report':'clear'),rows,percent:Math.round(100*correct/rows.length)};
}
function submit(s,decision){if(s.done||!secured(s)||!['report','clear'].includes(decision))return null;s.decision=decision;s.summary=score(s,decision);s.done=true;return s.summary;}
return {stations,entries,byId,items,specs,stationOf,safeguards,newSession,secured,secure,evidence,inspect,judge,stationProgress,progress,score,submit};
});
