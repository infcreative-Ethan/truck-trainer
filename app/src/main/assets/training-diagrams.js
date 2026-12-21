(function(){
'use strict';
function draw(canvas,group,state){
 const c=canvas.getContext('2d');c.setTransform(9,0,0,4.2,0,0);c.clearRect(0,0,100,100);
 const C={bg:'#263942',edge:'#91a8b1',green:'#37a58a',cab:'#377c6d',black:'#17252d',steel:'#a9bec3',gray:'#607c86',light:'#ffc275',red:'#ee716b',blue:'#72b5f4',white:'#e9f0ed'};
 function R(x,y,w,h,color,line=C.edge){c.fillStyle=color;c.fillRect(x,y,w,h);if(line){c.strokeStyle=line;c.lineWidth=.35;c.strokeRect(x,y,w,h);}}
 function P(pts,color,line=C.edge){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=line;c.lineWidth=.35;c.stroke();}
 function L(x1,y1,x2,y2,color,w=.8){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=color;c.stroke();}
 function E(x,y,rx,ry,color,line=C.edge){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(line){c.strokeStyle=line;c.lineWidth=.35;c.stroke();}}
 function S(t,x,y,color='#c6d8dc',size=3,align='center'){c.save();c.translate(x,y);c.scale(1,9/4.2);c.font='600 '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,0,0);c.restore();}
 function W(x,y,r=5){E(x,y,r,r*2.02,'#121e25');E(x,y,r*.58,r*1.17,'#718891');E(x,y,r*.28,r*.57,'#263941');}
 function stripe(y,x1,x2){for(let x=x1;x<x2;x+=4){R(x,y,2.1,1.4,'#e8ddce',null);R(x+2.1,y,1.6,1.4,'#d8675e',null);}}
 function side(trailerOnly=false,state){
  const done=state?.completed||[],unc=state?.mode==='uncouple';
  const separated=state?(unc?done.includes('partial')||done.includes('finish'):!done.includes('engage')):false;
  const gap=separated?5:0,tx=34+gap;
  L(3,88,97,88,'#788a91',.4);
  if(!trailerOnly){
   // Nose, sleeper cab, chassis, fuel and electric storage.
   P([[6,65],[6,44],[17,39],[19,19],[30,19],[34,34],[34,70],[8,70]],C.cab);
   P([[19.5,22],[27,22],[29,37],[17,37]],'#183f4b');R(21,41,9,24,C.green);
   R(7,48,10,14,'#477d75');for(let i=0;i<5;i++)L(6.5,49+i*2.2,8,49+i*2.2,'#a8bfbf',.4);
   R(6,63,3.4,3.2,C.light,null);R(16,27,1.7,6,C.steel);R(14,27,3,1.5,C.steel);
   R(10,66,26,6,'#536974');R(21,67,10,10,'#849da4');R(30,71,5,6,'#3b4c57');
   W(13,76,5);W(34,76,4.8);W(43,76,4.8);
   R(34,63,7,3,'#f0cf76');if(!state){L(32,48,tx+1,57,C.red,1.2);L(32,51,tx+1,59,C.blue,1.2);}
  }
  const x=trailerOnly?8:tx,w=trailerOnly?86:60-gap;
  R(x,19,w,49,'#8fa8ad');R(x+1,21,w-2,43,'#7f969d');
  for(let n=x+3;n<x+w;n+=3.8)L(n,21,n,63,'#a6b9bd',.2);
  R(x,19,w,2.3,'#d4dedb');R(x,65,w,3,'#506d79');stripe(65.2,x+1,x+w-2);
  R(x+w-1,22,1.8,44,'#718b93');R(x+w-1,61,1.8,4,C.red,null);
  const lowered=state?(unc?done.includes('lower'):!done.includes('raise')):false;
  R(x+12,68,2.6,lowered?17:8,'#536b76');R(x+10.5,lowered?85:76,5,2,'#adbec3');L(x+15,71,x+18,71,'#d4b47a',1);
  W(x+w-14,77,5);W(x+w-5,77,5);R(x+w-20,72,16,2,'#738c97');
  if(state){
   const air=unc?!done.includes('disconnect'):done.includes('airlines'),elec=unc?!done.includes('disconnect'):done.includes('electric'),locked=unc?!done.includes('release'):done.includes('lock');
   if(air){L(32,47,x+2,52,C.red,1.4);L(32,51,x+2,56,C.blue,1.4);}
   if(elec)L(32,55,x+2,60,'#eed077',1.5);
   E(x+4,61,2.5,4,locked?'#6bda9f':'#f0ac67');S(locked?'LOCKED':'CHECK LOCK',x+6,11,locked?'#9df4be':'#ffd395',2.4);
   S(lowered?'LANDING GEAR DOWN':'LANDING GEAR UP',x+20,94,'#d5e6e5',2);
  }else S(trailerOnly?"53' DRY VAN":"TRACTOR  /  TRAILER",55,43,'#25414b',3.2);
 }
 R(0,0,100,100,C.bg,null);
 for(let x=0;x<100;x+=5)L(x,0,x,100,'#40545e',.08);
 for(let y=0;y<100;y+=10)L(0,y,100,y,'#40545e',.08);
 if(group==='cab'){
  R(5,5,90,17,'#476a77');P([[8,6],[92,6],[87,19],[13,19]],'#527d88');L(50,6,50,19,'#273f4a',.55);L(22,17,35,10,'#dde5e1',.8);
  R(7,23,86,18,'#1b2b34');for(let i=0;i<5;i++){E(17+i*12,32,4.8,8.6,'#283c49');L(17+i*12,33,16+i*12,27,'#f7d291',.55);}
  E(42,59,10,20,'#13222c','#66858f');E(42,59,7.6,15,'#263a44');L(33,58,51,58,'#72949e',1);L(42,58,42,77,'#72949e',1);E(42,59,3,6,'#405663');
  R(68,43,21,27,'#18313a');R(70,46,17,6,'#36525e');E(72,66,2.9,5.2,'#e8b941');E(81,66,2.9,5.2,'#d96357');
  R(42,78,5,12,'#718d97');R(53,76,3,14,'#79939c');R(79,78,7,10,'#c34c4a');R(79,74,7,4,'#c0c7c3');S('CAB',13,92);
 }else if(group==='engine'){
  P([[4,68],[7,22],[27,8],[77,8],[94,24],[94,70],[78,82],[15,82]],'#304d56');
  R(32,26,37,43,'#6d858c');for(let x=35;x<=65;x+=5)R(x,29,2.5,34,'#455d67');
  R(49,17,7,12,'#dcbe79');R(58,13,8,14,'#759f9d');R(68,17,8,12,'#c0b17c');
  L(68,34,84,21,'#2a2e32',2);L(84,21,89,38,'#2a2e32',2);E(9,70,3.8,6,C.light);R(16,61,13,11,'#535f64');
  L(18,67,39,71,'#96aaa9',1.3);L(44,73,60,76,'#192830',1.1);E(43,85,8,2.5,'#13252e',null);
  S('ENGINE',50,48,'#22353d',2.7);
 }else if(group==='axle'){
  R(15,19,74,8,'#617b85');L(39,25,80,25,'#a1b2b3',2);L(50,31,75,21,'#d1cb9a',2);R(58,23,5,10,'#5f747b');L(77,26,79,50,C.blue,1.4);
  E(40,56,20,37,'#151f26');E(40,56,17,31,'#2e414a');E(40,56,12.2,23,'#8ca2a9');E(40,56,6.5,12,'#506873');
  for(let d=0;d<360;d+=60){const a=d*Math.PI/180;E(40+8.7*Math.cos(a),56+16.3*Math.sin(a),1.4,2.8,'#d3e0dd');}
  E(65,65,8,15,'#9bafb3');E(65,65,5,9,'#475b63');R(62,57,7,9,'#687b7e');L(70,55,77,43,C.blue,1.3);S('STEERING AXLE',79,90,'#c0d3d7',2);
 }else if(group==='coupling'&&!state){
  R(5,50,77,11,'#718892');R(34,53,29,5,'#394d56');
  E(47,51,14,17,'#657984');P([[36,44],[67,44],[70,58],[62,69],[55,61],[41,68],[33,57]],'#9bb0b2');
  P([[58,45],[69,45],[66,58],[57,61]],'#2a424b');E(62,51,3,6,'#edcb6f');
  R(32,14,49,10,'#91afb6');R(59,23,6,19,'#bfc9c5');E(62,39,4,3,'#d5e3dd');
  L(19,25,33,38,C.red,2);L(19,32,33,44,C.blue,2);R(33,38,4,4,'#dc6759');R(33,44,4,4,'#6aa3dd');
  L(67,60,81,75,'#e5b974',1.6);R(78,73,6,3,'#e5b974');S('FIFTH WHEEL',45,82,'#c6d9da',2.5);
 }else if(group==='trailer')side(true,null);
 else if(group==='lights'||group==='side'||group==='coupling')side(false,state);
}
window.TrainingDiagram={draw};
})();
