(function(){
'use strict';
const P={bg:'#1b2c36',panel:'#253c47',metal:'#9bb3b8',steel:'#607e89',dark:'#15242d',line:'#bed2d5',green:'#3c8e7a',ink:'#e5efec',amber:'#f2c175',red:'#dc6a5d',blue:'#67aee1'};
function painter(canvas,w,h){const c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);const rect=(x,y,a,b,fill,edge=null,l=2)=>{c.fillStyle=fill;c.fillRect(x,y,a,b);if(edge){c.strokeStyle=edge;c.lineWidth=l;c.strokeRect(x,y,a,b);}};
 const poly=(pts,col,edge=null,l=2)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke();}};
 const line=(pts,col,l=3)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=col;c.lineWidth=l;c.lineCap='round';c.lineJoin='round';c.stroke();};
 const ellipse=(x,y,rx,ry,col,edge=null,l=2)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke();}};
 const text=(t,x,y,col=P.ink,size=19,align='center')=>{c.fillStyle=col;c.font=`600 ${size}px system-ui, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);};
 const crack=(x,y,scale=1)=>line([[x-48*scale,y-48*scale],[x-15*scale,y-15*scale],[x-24*scale,y+3*scale],[x+12*scale,y+23*scale],[x+2*scale,y+43*scale],[x+40*scale,y+62*scale]],'#1e2b31',Math.max(2,4*scale));
 return {c,rect,poly,line,ellipse,text,crack};}
function drawMap(canvas){const {rect:R,poly:Q,line:L,ellipse:E,text:S}=painter(canvas,900,180);R(0,0,900,180,'#142730');for(let x=0;x<900;x+=45)L([[x,0],[x,180]],'#2b454b',1);for(let y=0;y<180;y+=30)L([[0,y],[900,y]],'#2b454b',1);
 // Front faces left, a consistent walkaround sequence around the stopped rig.
 R(74,56,280,68,'#526772','#90a8aa');Q([[73,61],[145,61],[180,39],[285,39],[336,64],[336,116],[285,141],[180,141],[145,119],[73,119]],'#368c77','#aad4c7');R(178,53,38,74,'#153f4a');R(87,66,74,48,'#307969','#8eb8ad');R(260,65,75,50,'#627b81','#b6c9c8');
 for(const x of [145,300,332,710,756]){R(x-16,39,32,18,'#0e1a22');R(x-16,123,32,18,'#0e1a22');}
 R(364,49,474,82,'#8da9ac','#dae2df');R(368,53,466,74,'#738e95');for(let x=385;x<830;x+=29)L([[x,54],[x,126]],'#9eb0b3',1);R(833,53,5,74,'#e1e8e3');R(836,56,6,18,'#d6615c');R(836,107,6,18,'#d6615c');
 E(348,90,15,15,'#c9aa69','#f5d491');S('TRACTOR',250,90,'#d5f5e6',15);S('53′ DRY VAN',595,90,'#dce8e7',17);L([[67,90],[22,90]],'#c7d7d7',2);Q([[22,90],[35,81],[35,99]],'#c7d7d7');
}
function draw(canvas,e,ev){const {c,rect:R,poly:Q,line:L,ellipse:E,text:S,crack:X}=painter(canvas,720,340);R(0,0,720,340,P.bg);for(let x=0;x<720;x+=40)L([[x,0],[x,340]],'#233a43',1);for(let y=0;y<340;y+=40)L([[0,y],[720,y]],'#233a43',1);
 if(!ev){R(25,25,670,290,'#203843','#3c5862');E(360,132,48,48,'#2b4a56','#7a9aa8',3);L([[339,131],[354,146],[386,111]],'#a8ccc9',7);S('CLICK INSPECT',360,205,'#a9c8ca',24);S('Inspect for a reading',360,245,'#c6d9dc',20);return;}
 const kind=e.spec.kind,k=ev.code,normal=k==='normal';
 const base=(x=90,y=65,w=540,h=210)=>R(x,y,w,h,'#263942','#68858d');
 const lamp=(x,y,on,color=P.amber)=>{E(x,y,29,29,on?color:'#43565c','#97aeb1',3);E(x-8,y-8,10,10,on?'#fff0bc':'#67777d');};
 const tag=(t,x,y)=>{R(x-63,y-19,126,38,'#10242e','#62828f');S(t,x,y,P.ink,17);};
 const drop=(x,y,color='#bd9c62')=>Q([[x,y-15],[x-10,y+5],[x-7,y+14],[x+7,y+14],[x+10,y+5]],color);
 const tire=(trailer=false)=>{
  E(263,169,118,118,'#121d23','#769199',3);E(263,169,99,99,'#293d43','#516970');E(263,169,64,64,'#849da4','#bdd0d0',3);E(263,169,33,33,'#435b66','#b3c6c9');
  for(let i=0;i<10;i++){const a=i*Math.PI/5,x=263+46*Math.cos(a),y=169+46*Math.sin(a);E(x,y,9,9,k==='missingLug'&&i===1?'#16252e':'#bdced0','#566a70',1.5);if(k==='missingLug'&&i===1)E(x,y,3,3,'#c5cccc');}
  if(k==='rimCrack')X(313,214,.72);if(k==='bulge')E(374,175,23,42,'#52636a','#87999e',2);
  if(kind==='tire'){R(447,65,145,202,'#425860','#83999e');for(let x=457;x<588;x+=28)R(x,70,14,191,'#1c2d35');R(463,80,114,48,'#728e94','#a6bdc0');R(493,97,54,20,'#263d46');S(k==='tread'?(trailer?'1/32':'3/32'):(trailer?'5/32':'6/32'),520,107,'#f4ecba',18);L([[520,128],[520,244]],P.metal,5);S('TREAD GAUGE',520,295,'#b9d0d3',17);}
  else{S(kind==='wheel'&&e.item==='lug'?'LUG NUTS':'RIM',518,170,P.ink,22);}
 };
 if(kind==='gauges'){
  base();for(const x of [250,470]){E(x,152,83,83,'#14242d','#8ba5ac',5);for(let i=0;i<=8;i++){const a=(135+i*33.75)*Math.PI/180;L([[x+66*Math.cos(a),152+66*Math.sin(a)],[x+75*Math.cos(a),152+75*Math.sin(a)]],P.ink,2);}L([[x,152],[x-52,180]],P.amber,5);E(x,152,7,7,P.metal);S('psi',x,189,'#b3c8c9',20);}
  R(253,246,214,41,'#13262c','#7b969a');E(278,266,10,10,k==='noWarning'?'#425358':P.red);S('LOW AIR / BUZZER',371,267,'#d6e3df',16);
 }else if(kind==='brake'){
  base(90,47,540,235);R(135,125,145,67,P.green,P.line);R(289,112,270,93,P.steel,P.line);for(const x of [162,244,475,525]){R(x,103,22,23,P.dark);R(x,190,22,23,P.dark);}L([[115,245],[605,245]],'#dce5df',3);const end=k==='pull'?[590,220]:k==='roll'?[590,160]:[430,160];L([[315,160],end],P.amber,5);Q([[end[0],end[1]],[end[0]-14,end[1]-9],[end[0]-14,end[1]+9]],P.amber);S(e.item==='park'?'PARK / HOLD TEST':'SERVICE STOP TEST',360,77,P.ink,20);if(normal)R(432,137,8,46,'#a9c9bd');
 }else if(kind==='indicator'){
  base();for(const [x,t,on] of [[240,'◀',true],[480,'▶',k!=='indicatorOff'],[360,'◆',true]]){E(x,154,45,45,on?'#3b805f':'#374c55','#738e97',3);S(t,x,154,on?'#b2f8c7':'#6c8088',36);}S('CONTROL: RIGHT TURN',360,250,P.ink,20);
 }else if(kind==='equipment'){
  base(70,45,580,250);R(100,77,174,186,'#17252d','#7c969e');if(k!=='missingExt'){R(155,119,65,115,'#d55c51','#f7b9ac');E(188,119,32,15,'#d55c51');R(170,89,35,20,P.steel);L([[198,94],[224,98],[232,122]],'#a3b7b8',6);R(146,163,83,14,P.steel);}else R(145,167,89,12,P.steel);
  for(let i=0;i<(k==='missingTriangle'?2:3);i++){const x=326+i*101;Q([[x,230],[x+42,133],[x+83,230]],'#c95f51','#f8a388',3);Q([[x+24,218],[x+42,170],[x+60,218]],P.bg);}S('STORAGE',360,310,P.ink,17);
 }else if(kind==='glass'){
  Q([[115,52],[605,52],[657,263],[63,263]],'#6a99ab','#c8ddde',4);L([[360,52],[360,263]],'#25434e',5);R(73,219,574,42,'#3a5662');L([[240,220],[160,132]],'#203844',7);L([[470,220],[552,132]],'#203844',7);if(k!=='blade')L([[510,147],[582,119]],'#18272f',12);L([[130,143],[202,113]],'#18272f',12);if(k==='crackGlass'){X(253,129,1.15);L([[255,132],[310,112],[344,145]],'#d3e4e1',3);}if(k==='fog'||k==='blade'){c.globalAlpha=.65;R(k==='blade'?362:84,61,k==='blade'?247:550,157,'#c8dedf');c.globalAlpha=1;}S(e.item==='heater'?'DEFROST TEST':e.item==='wipers'?'WIPER TEST':'WINDSHIELD',360,300,P.ink,19);
 }else if(kind==='horn'){
  E(230,170,50,44,P.steel,P.line);Q([[246,137],[413,85],[413,255],[246,203]],P.steel,P.line);E(416,170,25,84,'#1d2d32','#a3b7b8',4);if(k!=='silent')for(const a of [1,2,3]){c.beginPath();c.arc(430,170,36+a*24,-.72,.72);c.strokeStyle=P.amber;c.lineWidth=5;c.stroke();}S('HORN TEST',360,296,P.ink,24);
 }else if(kind==='lights'){
  base(85,65,550,210);R(145,89,430,148,'#748e96','#c1d0d1');for(let y=105;y<225;y+=16)L([[265,y],[455,y]],'#344b56',4);
  for(const x of [207,513]){const on=!(k==='oneDark'&&x===513),color=e.item==='tailLight'||e.item==='rear'?P.red:P.amber;R(x-59,127,118,77,'#203b44','#c8d4d0');for(let i=0;i<3;i++)R(x-49+i*34,137,29,56,on?color:'#455c64');if(k==='lensCrack'&&x===513)X(x,165,.65);}S(e.item==='rear'||e.item==='tailLight'?'REAR LAMPS':'FRONT LAMPS',360,300,P.ink,19);
 }else if(kind==='marker'||kind==='tape'){
  R(70,75,580,187,'#738d94','#c1d1d0');for(let x=85;x<640;x+=31)L([[x,80],[x,258]],'#9eb3b5',1);
  if(kind==='marker'){for(let i=0;i<3;i++){const x=150+i*210;R(x-32,114,64,64,'#253c46','#acc1c2');if(!(k==='missingMarker'&&i===1))R(x-24,122,48,48,k==='markerDark'&&i===1?'#445761':P.amber);}}else for(let i=0;i<14;i++){if(k==='tapeGap'&&i>=5&&i<=8)continue;R(85+i*39,225,28,15,i%2?P.red:'#eee9d8');}
  S(kind==='tape'?'REFLECTIVE TAPE':'SIDE MARKERS / REFLECTORS',360,300,P.ink,18);
 }else if(kind==='fluid'){
  R(185,68,350,215,'#688891','#bed3d0',4);R(207,90,306,174,'#203e49');R(209,k==='low'?237:155,302,k==='low'?25:107,'#69ac9c');R(310,37,100,31,P.dark,P.line);for(const [y,t] of [[125,'MAX'],[220,'MIN']]){L([[510,y],[560,y]],P.ink,3);S(t,600,y,P.ink,22);}
 }else if(kind==='leak'||kind==='tank'){
  if(kind==='tank'){E(198,148,37,73,P.metal,P.line);R(198,75,324,146,P.steel,P.line);E(522,148,37,73,P.metal,P.line);for(const x of [282,455])R(x,77,16,143,'#364c54');R(455,48,53,28,P.dark,P.line);if(k==='cap')R(511,28,51,23,P.dark,P.line);else R(453,35,59,16,P.metal,P.line);}else{R(190,50,340,117,P.steel,P.line);L([[220,169],[220,202],[384,202],[384,169]],P.metal,17);L([[270,95],[440,95],[440,180]],'#1e343d',12);}
  L([[90,270],[630,270]],'#769099',2);if(k==='puddle'||k==='tankLeak'){drop(433,218);drop(438,245);E(440,278,92,13,'#a48b58','#d0b477');}S(kind==='tank'?'TANK / CAP':'UNDERBODY',360,312,P.ink,19);
 }else if(kind==='linkage'){
  R(95,105,164,115,P.steel,P.line);L([[250,166],[460,155],[554,203]],P.metal,26);E(462,155,35,35,'#506b74',P.line);E(462,155,13,13,'#223944');if(k!=='pin'){L([[450,130],[474,180]],P.amber,5);E(451,130,5,5,P.amber);}S('JOINT / RETAINING PIN',360,279,P.ink,20);
 }else if(kind==='tire'||kind==='wheel'){tire(e.item==='trailerTires');}
 else if(kind==='suspension'){
  R(118,55,484,30,P.steel,P.line);R(118,247,484,24,P.steel,P.line);for(const y of [108,150,192])E(360,y,112,35,'#253840','#9ab0b4',3);R(261,80,198,15,P.metal);R(261,225,198,18,P.metal);L([[175,85],[175,245],[205,245]],P.metal,13);L([[545,85],[545,245],[516,245]],P.metal,13);if(k==='airbag')X(419,170,.91);S('AIR SPRING / MOUNTS',360,306,P.ink,19);
 }else if(kind==='hose'){
  R(145,58,135,224,P.steel,P.line);R(472,58,105,224,P.steel,P.line);L([[280,120],[350,120],[405,220],[472,220]],'#101f27',24);L([[280,120],[350,120],[405,220],[472,220]],'#647d83',4);R(345,147,37,25,P.metal);if(k==='hoseWear'){L([[367,165],[381,170],[388,192]],'#b2c2c0',11);for(let i=0;i<4;i++)L([[367+i*5,163+i*7],[378+i*4,162+i*7]],'#263840',2);}S('BRAKE HOSE',360,308,P.ink,20);
 }else if(kind==='brakeDisc'){
  E(360,160,125,125,P.steel,P.line,4);E(360,160,88,88,'#b2c6c8','#49636d');E(360,160,46,46,'#516d77',P.line);for(let i=0;i<8;i++){const a=i*Math.PI/4;E(360+32*Math.cos(a),160+32*Math.sin(a),7,7,P.dark);}R(467,100,72,120,'#43636e',P.line);if(k==='oil'){E(403,205,52,30,'#84754b','#b1a06e');drop(433,241,'#9b8656');}S('FRICTION SURFACE',360,306,P.ink,19);
 }else if(kind==='mirror'){
  R(125,52,244,225,P.green,P.line);R(143,65,208,130,'#82a5b0',P.line);R(121,140,30,55,P.steel);L([[370,156],[k==='looseMirror'?414:371,156],[484,101]],P.metal,15);R(467,57,112,187,'#172d35','#cedcdb',5);R(481,70,84,160,'#85acba');if(k==='looseMirror')E(392,156,6,6,P.dark);S('MIRROR MOUNT',360,305,P.ink,19);
 }else if(kind==='battery'){
  R(155,82,410,193,P.steel,P.line);R(190,91,340,170,'#172b35','#8ca6ae');for(const x of [270,450]){E(x,105,13,13,P.metal);L([[x,105],[x,54],[x+(x===270?-58:58),54]],x===270?P.red:P.dark,9);}if(k==='strap'){R(335,95,35,83,P.amber);R(406,185,35,72,P.amber);}else R(350,88,32,181,P.amber);S('BATTERY RESTRAINT',360,306,P.ink,19);
 }else if(kind==='frame'){
  R(110,65,500,47,P.steel,P.line);R(110,226,500,47,P.steel,P.line);for(const x of [220,360,500])R(x-18,109,36,120,P.metal,P.line);if(k==='frameCrack')X(365,167,.83);E(503,185,16,16,P.dark,P.line);if(k==='framePin')R(542,172,37,25,P.amber);else R(485,173,37,25,P.amber);S('FRAME / LOCK PIN',360,306,P.ink,19);
 }else if(kind==='hoses'){
  R(85,65,124,225,P.steel,P.line);R(515,65,120,225,P.steel,P.line);for(const [i,col,err] of [[0,P.red,k==='airLoose'],[1,P.blue,false],[2,P.amber,k==='cableLoose']]){const y=105+i*65;L([[209,y],[310,y+20],[402,y+20],[err?470:514,y]],col,13);R(500,y-12,26,25,P.dark,P.line);if(err)R(455,y-12,21,25,col,P.line);else R(484,y-12,25,25,col,P.line);}S('SUPPLY / SERVICE / ELECTRICAL',360,307,P.ink,17);
 }else if(kind==='fifth'){
  R(135,220,450,36,P.steel,P.line);E(360,161,194,105,P.metal,P.line,4);Q([[360,197],[430,261],[292,261]],P.bg,P.line);E(360,163,26,26,P.dark,P.line);if(k==='fifthCrack')X(487,151,.76);S('FIFTH WHEEL PLATE',360,308,P.ink,19);
 }else if(kind==='kingpin'){
  R(148,192,424,44,P.steel,P.line);R(118,k==='gap'?104:152,484,37,P.metal,P.line);R(338,k==='gap'?141:189,44,k==='gap'?78:30,P.amber,P.line);R(329,213,62,15,P.amber);S('APRON / KINGPIN',360,286,P.ink,20);
 }else if(kind==='locks'){
  R(127,59,466,215,P.steel,P.line);E(360,168,81,81,P.dark,P.line);E(360,168,24,24,P.amber,P.line);const shift=k==='openJaws'?36:0;Q([[250-shift,100],[337-shift,125],[337-shift,211],[250-shift,240]],P.metal,P.line);Q([[470+shift,100],[383+shift,125],[383+shift,211],[470+shift,240]],P.metal,P.line);S('LOCKING JAWS / KINGPIN',360,308,P.ink,19);
 }else if(kind==='landing'){
  R(80,54,560,82,P.steel,P.line);for(const x of [245,475]){R(x-16,133,32,84,P.metal,P.line);R(x-11,190,22,k==='legsDown'?98:24,P.dark,P.line);R(x-32,k==='legsDown'?283:209,64,11,P.metal,P.line);}L([[488,155],[531,155],[531,169]],P.amber,6);L([[95,299],[625,299]],'#96a9ad',2);S('LANDING GEAR',360,323,P.ink,17);
 }else{base();S(e.en,360,170,P.ink,20);}
}
window.WalkGraphics={draw,drawMap};
})();
