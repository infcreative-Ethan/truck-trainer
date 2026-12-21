window.LabArt=(()=>{
function draw(canvas,s,cab,t){
 const c=canvas.getContext('2d'),mint='#77edbe',amber='#ffbc69',white='#e1efef',ink='#0c1921';
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
 function line(x,y,X,Y,f,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=f;c.stroke();}
 function circle(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
 function label(str,x,y,size=17,col=white){c.font='bold '+size+'px sans-serif';c.fillStyle=col;c.textAlign='center';c.fillText(str,x,y);}
 function poly(f,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill();}
 function gradient(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
 function gauge(x,r,val,max,name){
  const y=243;
  circle(x,y,r+4,'#56717b');circle(x,y,r+1,ink);circle(x,y,r-6,gradient(y-r,r*2,'#213641','#0c1c25'));
  for(let i=0;i<=24;i++){
   let a=Math.PI*(.75+1.5*i/24),u=Math.cos(a),v=Math.sin(a);
   line(x+u*(r-9),y+v*(r-9),x+u*(r-(i%4?14:20)),y+v*(r-(i%4?14:20)),i>21?'#e88a77':'#88a6ac',i%4?2:3);
  }
  const a=Math.PI*(.75+1.5*(s.power?val/max:0));
  line(x,y,x+Math.cos(a)*(r-16),y+Math.sin(a)*(r-16),amber,4);circle(x,y,6,white);
  label(s.power?Math.round(val):'–',x,y+28,24,mint);label(name,x,y+47,14);
 }
 if(cab){
  rect(0,0,800,333,ink);rect(0,0,800,156,gradient(0,150,'#162c44','#bb866e'));
  for(let i=0;i<21;i++){const h=18+(i*13)%32;rect(i*40,94-h,39,h,'#253641');rect(i*40+6,99-h,5,4,'#ecb578');}
  rect(0,92,800,65,'#394650');
  poly('#647480',245,155,362,92,438,92,555,155);
  for(const x of [170,300,500,630])line(x,157,400+(x-400)*.2,93,'#d0d4bc',3);
  if(s.beam)for(const x of [280,520])poly(s.high?'#d2f8ff88':'#ffe69766',x-100,154,x-52,s.high?83:111,x+52,s.high?83:111,x+100,154);
  for(let i=0;i<44;i++){
   const x=(i*179)%800,y=(i*83+t*44)%150;
   if(!s.wipe||y<32||x<65||x>735)line(x,y,x-3,y+8,'#beeaff66');
  }
  if(s.wash>0)for(let i=0;i<36;i++)circle(120+(i*157)%540,30+(i*29)%114,3,'#c9f2ff');
  const a=(s.wipe||s.wash>0)?(1-Math.cos(6*t))*.5:0;
  for(const x of [84,428]){
   const X=x+159*Math.cos(.08+a*1.46),Y=155-112*Math.sin(.08+a*1.46);
   line(x,156,X,Y,ink,6);line(X-58,Y+4,X+112,Y-7,ink,7);
  }
  rect(0,155,800,178,gradient(155,178,'#374d54','#0b1720'));
  gauge(105,74,s.rpm,2400,'RPM');gauge(287,74,0,80,'MPH');gauge(515,74,s.psi,160,'PSI  1');gauge(697,74,s.psi,160,'PSI  2');
  rect(367,176,68,136,ink);label('N',401,221,37,s.power?mint:'#3b5058');label('Ⓟ',401,255,26,s.power?'#fc8e81':'#3b5058');
  label(s.high?'HIGH':s.beam?'LOW':'OFF',401,286,16,s.high?'#65cafa':s.beam?mint:'#819199');
  for(const dir of ['left','right']){
   const on=(s.signal===dir||s.signal==='hazard')&&t%1<.52;
   label(dir==='left'?'◀':'▶',dir==='left'?197:603,197,30,on?mint:'#506772');
  }
  if(s.horn>0)label('♪  HORN',400,55,24,amber);
 }else{
  rect(0,0,800,333,gradient(0,230,'#183345','#405662'));
  for(let i=0;i<800;i+=40)line(i,0,i,234,'#ffffff0a');
  rect(0,234,800,99,'#243741');line(0,234,800,234,'#8f9d9c',3);
  for(let i=0;i<800;i+=88)rect(i,244,48,3,'#70828b');
  const x=12+s.x*26+(s.x===5?14:s.x===6?9:s.x===7?4:0);
  const wheel=X=>{circle(X,208,26,'#09151a');circle(X,208,17,'#8da4ab');circle(X,208,12,'#435a66');circle(X,208,5,'#b5c6ca');};
  rect(x+12,174,246,22,ink);rect(x+185,162,61,13,amber);
  poly('#48aa91',x,191,x,150,x+40,139,x+58,83,x+132,83,x+145,119,x+145,191);
  poly('#193543',x+46,138,x+62,91,x+97,91,x+97,138);
  rect(x+103,91,21,46,'#2d4a54');rect(x+64,151,29,5,ink);rect(x+7,165,14,9,amber);rect(x+85,183,56,15,'#9eacb0');
  for(const dx of [46,175,230])wheel(x+dx);
  rect(399,45,387,115,gradient(45,115,'#e2ebe7','#98aeb6'));
  for(let i=410;i<786;i+=20)rect(i,49,2,102,'#78939f70');
  rect(399,151,387,10,'#6f8b98');for(let i=405;i<780;i+=40)rect(i,153,19,5,'#ba534c');
  rect(430,160,9,15,s.locked?mint:amber);rect(650,164,126,29,ink);
  for(const X of [683,740])wheel(X);
  if(s.chocked){poly(amber,639,234,656,212,656,234);poly(amber,767,234,767,212,784,234);}
  rect(516,161,19,33,'#1b303e');rect(519,187,12,11+8*s.legs,'#b0cad1');rect(506,196+s.legs*8,38,6,ink);
  for(const [i,k] of ['red','blue','electric'].entries()){
   const y=91+i*21,f=['#ff685d','#55b8ff','#f6d275'][i];
   circle(398,y,6,f);circle(x+146,y,5,f);
   if(s[k]){c.beginPath();c.moveTo(x+146,y);c.quadraticCurveTo((x+544)/2,y+40,398,y);c.strokeStyle=f;c.lineWidth=5;c.stroke();}
  }
  label('FIFTH WHEEL',x+150,36,15,white);line(x+150,42,x+215,159,'#ffd591',1);
  label('KINGPIN',489,31,15,amber);label(s.locked?'LOCKED':'OPEN',594,112,22,ink);
  label('Alignment',68,294,18);
  rect(130,282,193,6,'#6b8089');rect(223,266,6,39,mint);rect(214+s.y*27,276,24,19,s.y===0?mint:amber);
  label(s.y===0?'Center':(s.y<0?'Left ':'Right ')+Math.abs(s.y),373,294,19,s.y===0?mint:amber);
  label('Legs '+s.legs+' / 4',523,294,18);label(s.chocked?'Chocks set':'Chocks off',696,294,18);
 }
}
return draw;
})();
