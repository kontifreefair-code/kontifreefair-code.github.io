/* Hollow Runner — المنطقة ١: المفترق المنسي (خريطة يدوية، جسر ينهار أثناء مطاردة) */
var CH0={st:0,front:0,t:0},WV0={active:false,n:-1,wait:0};
var WAVES0=[
 [['w',3880,900],['w',4320,900],['f',4100,900]],
 [['r',4120,770],['w',3850,900],['w',4350,900]],
 [['j',3860,900],['j',4340,900],['f',3960,900],['r',4120,770]]];
function bridgeDone0(){return !!(F('bridge0')||bossDead(0))}
function gen0(K){var S=K.S,ox=K.ox,oy=K.oy,i;
 CH0={st:0,front:0,t:0};WV0={active:false,n:-1,wait:0};
 function span(x,y,w,o){var s=S(x,y,w,14,'oneway',o||{});s.kind='span';s.off=false;s.c=0;s.fall=0;return s}
 /* الأرضية: منطقة آمنة، غطاء الكهف، فتحة البئر، ثم الهاوية، ثم الضفة الشرقية */
 S(0,900,1000,60);S(1000,900,120,14,'oneway',{plank:1});S(1120,900,1130,60);S(2250,900,300,14,'oneway',{lid:1});S(2550,900,70,60);
 S(3280,900,1520,60);K.H(2620,1010,660,40,'pit');
 /* الجسر الكبير (ثغرتان تُقفزان) */
 [[2620,94],[2714,93],[2807,93],[2980,100],[3170,110]].forEach(function(p){span(p[0],900,p[1],{bridge:1})});
 [[2900,80],[3080,90]].forEach(function(p){span(p[0],900,p[1],{bridge:1,gap:1})});
 /* الكهف السفلي المخفي */
 S(870,960,30,380);S(2130,960,30,380);
 [[1040,1250],[990,1160],[1060,1065],[1000,975]].forEach(function(s){S(s[0],s[1],110,12,'oneway')});
 W_.rocks.push({x:ox+30,y:oy+960,w:840,h:380},{x:ox+2160,y:oy+960,w:90,h:380},{x:ox+2550,y:oy+960,w:2220,h:380});
 W_.secrets.push({id:'cave0',n:'كهف '+L[0].n+' المخفي',reg:0,x:ox+900,y:oy+990,w:1230,h:350});
 K.C(2060,1340,'c');W_.notes.push({id:'n0',x:ox+1930,y:oy+1340,text:NOTES[0],reg:0});
 W_.chests.push({x:ox+1500,y:oy+1340,id:'lantern',reg:0,loot:{flag:'lantern_found'},lantern:1});
 /* الدرس ١ (آمن): ألواح تتهاوى فوق أرض صلبة */
 [1130,1230,1330].forEach(function(x){span(x,790,70,{crumble:1})});K.coins(1145,764,3,100);
 /* غرفة الحاجز الروحي */
 S(1420,680,340,18);S(1470,580,20,100,'barrier');S(1470,562,290,18);S(1740,580,20,100);K.C(1650,680,'a',{hint:'soul'});
 /* مدخنة التسلّق (تعود إليها بمخلب) */
 S(1860,300,20,460,'solid',{climb:1});S(1990,330,20,430,'solid',{climb:1});S(2010,330,140,16);K.C(2105,330,'k',{hint:'claw'});
 S(2000,720,92,14,'oneway');W_.shards.push({x:ox+2046,y:oy+688,reg:0});
 /* قاعة الزعيم العليا */
 [[3420,805,120],[3540,710,110],[3420,610,110]].forEach(function(s){S(s[0],s[1],s[2],14,'oneway',{stair:1})});
 S(3700,500,750,40,'solid',{arena:1});S(4420,180,30,320);S(3820,390,130,16,'oneway');S(4170,390,130,16,'oneway');
 var ar={boss:0,reg:0,x:ox+3700,G:oy+500,w:720,active:false,trig:ox+3800};W_.arenas.push(ar);
 S(3670,180,30,320,'door',{arena:ar});W_.statues.push({x:ox+3380,y:oy+900,boss:0,reg:0});
 /* ساحة الموجات أسفل القاعة */
 S(3720,540,30,360,'door',{arena:WV0});S(4420,540,30,360,'door',{arena:WV0});
 span(4060,770,130,{crumble:1});S(3790,790,110,14,'oneway');S(4270,790,110,14,'oneway');
 /* المسار السري الصاعد خلف ستار الصخر */
 [[4640,795,110],[4560,690,100],[4650,585,110],[4560,480,100],[4650,375,100]].forEach(function(p){S(p[0],p[1],p[2],12,'oneway',{hidden:1})});
 S(4480,285,200,14,'oneway',{hidden:1});K.C(4520,285,'j');K.coins(4575,255,3,30);K.coins(4680,760,1,0);
 /* المنطقة الآمنة */
 W_.benches.push({x:ox+360,y:oy+900,reg:0});K.npcs(900);W_.altars.push({x:ox+850,y:oy+900,reg:0,id:'alt0'});
 K.C(2500,900,'g');K.C(4720,900,'h');W_.pads.push({x:ox+4480,y:oy+900,reg:0});
 K.coins(1150,1300,10,75);K.coins(2645,860,2,45);K.coins(3195,860,2,45);K.coins(2000,860,3,40);
 /* الزعيم الاختياري داخل الكهف */
 var oa={boss:9,reg:0,x:ox+1300,G:oy+1340,w:800,active:false,trig:ox+1500,opt:1,ymin:oy+1000};W_.arenas.push(oa);S(1270,960,30,380,'door',{arena:oa});
 /* تشكيلات: زاحفان تحت طائر، قاذف يحميه زاحف، ثم كمين بعد الجسر */
 [['w',1620,900],['w',1760,900],['f',1700,900],['r',2180,900],['w',2060,900],['j',3460,900],['f',3600,900],['w',4600,900],['r',4740,900]].forEach(function(e){K.E(e[0],e[1],e[2])});
 K.E('w',1350,1340,1);K.E('w',1750,1340,1);
 K.act({x:3302,y:900,id:'bridge0',l:'أنزل الجسر',show:function(){return !bridgeDone0()},fn:function(){setFlag('bridge0');sfx('legend');shake=10;toast('عاد الجسر — صار لك طريق مختصر إلى الشرق','#ffe9a8');gainXP(60);writeSave('bridge')}})}

/* ---------- الآليات ---------- */
function bridge0(){return query(rox(0)+2620,roy(0)+890,660,30).filter(function(s){return s.bridge})}
function resetBridge0(){CH0.st=0;CH0.front=0;CH0.t=0;bridge0().forEach(function(s){s.off=false;s.fall=0})}
function leave0(){if(CH0.st)resetBridge0();if(WV0.n>=0&&WV0.n<9)endWaves0(false)}
function upd0(){var ox=rox(0),oy=roy(0),px=P.x+12-ox,py=P.y+P.h-oy,done=bridgeDone0(),sp=bridge0(),i,s;
 for(i=0;i<sp.length;i++){s=sp[i];if(s.gap&&CH0.st==0)s.off=!done}
 /* المطاردة */
 if(done){if(CH0.st)resetBridge0()}
 else if(CH0.st==0){if(P.g&&px>2660&&px<2880&&Math.abs(py-900)<4&&P.hp>0){CH0.st=1;CH0.front=2540;CH0.t=0;sfx('bossstart');shake=14;toast('شيءٌ استيقظ تحت الجسر... اركض!','#ff8a8a')}}
 else if(CH0.st==1){CH0.t++;CH0.front+=Math.min(4.6,3+CH0.t*.008);if(SET.shk&&CH0.t%14==0)shake=Math.max(shake,4);
  for(i=0;i<sp.length;i++){s=sp[i];if(!s.off&&s.x+s.w*.5-ox<CH0.front){s.off=true;if(!s.gap){s.fall=1;burst(s.x+s.w/2,s.y+4,L[0].e,10,3);sfx('break')}}}
  if(P.hp<=0||(px<2600&&CH0.front>2720))resetBridge0();
  else{if(px<CH0.front-6&&P.iv<=0){hurt(1,ox+CH0.front-40,{env:1});P.vx=8;P.vy=-7}
   if(px>3300&&P.g){CH0.st=2;CH0.t=0;sfx('legend');shake=16;toast('نجوت! الرافعة على يمين الهاوية تعيد الجسر','#c6fffa');gainXP(40)}
   else if(CH0.front>3330)resetBridge0()}}
 else if(CH0.st==2){CH0.t++;if(CH0.t<60)CH0.front+=2;for(i=0;i<sp.length;i++){s=sp[i];if(!s.off){s.off=true;s.fall=1}}if(px<2600)resetBridge0()}
 for(i=0;i<sp.length;i++){s=sp[i];if(s.fall&&s.fall<90)s.fall++}
 /* ألواح تتهاوى */
 var cr=query(ox+1000,oy+700,3400,120);for(i=0;i<cr.length;i++){s=cr[i];if(!s.crumble)continue;
  if(s.off){if(--s.c<=0){s.off=false;s.c=0;s.fall=0}else if(s.fall<90)s.fall++}
  else if(s.c>0){if(++s.c>40){s.off=true;s.c=170;s.fall=1;burst(s.x+s.w/2,s.y+6,L[0].e,10,3);sfx('land')}}
  else if(P.g&&Math.abs(P.y+P.h-s.y)<3&&P.x+P.w>s.x&&P.x<s.x+s.w){s.c=1;sfx('step')}}
 waves0(px,py)}
function waves0(px,py){var i,n;
 if(WV0.n<0){if(!F('waves0')&&!boss&&P.g&&px>3850&&px<4280&&py>870&&py<=902){WV0.n=0;WV0.wait=45;WV0.active=true;sfx('warn');toast('الساحة أُغلقت — اصمد أمام ثلاث موجات','#ffb3b3')}return}
 if(!WV0.active)return;
 if(P.hp<=0||px<3720||px>4450||py<540||py>930){endWaves0(false);return}
 if(WV0.wait>0){if(--WV0.wait==0){WAVES0[WV0.n].forEach(function(w,j){var e=makeEnemy({t:w[0],reg:0,x:rox(0)+w[1],y:roy(0)+w[2],id:'wv'+WV0.n+'_'+j},{event:'wave0'});ens.push(e);burst(e.x+e.w/2,e.y+e.h/2,'#ff8a8a',14,4)});sfx('warn')}return}
 for(i=0,n=0;i<ens.length;i++)if(ens[i].event=='wave0'&&ens[i].hp>0)n++;
 if(!n){if(++WV0.n>=WAVES0.length)endWaves0(true);else WV0.wait=50}}
function endWaves0(win){WV0.active=false;WV0.wait=0;ens=ens.filter(function(e){return e.event!='wave0'});
 if(win){WV0.n=9;setFlag('waves0');gainCoins(60);gainXP(90);sfx('legend');toast('هدأت الساحة (+60 عملة)','#8cffb0');writeSave('waves')}else WV0.n=-1}

/* ---------- الرسم ---------- */
function drawSpan(p){var c=L[0];if(p.off){if(p.fall>0&&p.fall<60){ctx.save();ctx.globalAlpha=1-p.fall/60;ctx.translate(p.x+p.w/2,p.y+p.fall*p.fall*.16);ctx.rotate(p.fall*.02*(((p.x/90)|0)%2?1:-1));ctx.fillStyle='#4a3a2c';ctx.fillRect(-p.w/2,0,p.w,14);ctx.restore()}return true}
 var j=p.c&&p.crumble?Math.sin(fc*1.7)*2:0,x=p.x+j,y=p.y,i;
 ctx.fillStyle=p.crumble?'#5b4632':'#4a3a2c';ctx.fillRect(x,y,p.w,14);ctx.fillStyle='#b08a5e';ctx.fillRect(x,y,p.w,3);
 ctx.fillStyle='rgba(0,0,0,.4)';for(i=x+18;i<x+p.w-4;i+=22)ctx.fillRect(i,y+3,2,11);
 ctx.strokeStyle='#e8c490';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,p.w-1,13);
 if(p.bridge){ctx.strokeStyle='#8b93a8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-34);ctx.quadraticCurveTo(x+p.w/2,y-18,x+p.w,y-34);ctx.moveTo(x,y-34);ctx.lineTo(x,y);ctx.stroke()}
 return true}
/* معلَم المنطقة: برج اللافتات ومصباحه، يُرسم بإزاحة بطيئة فيُرى من بعيد */
function back0(ox,oy){var ax=ox+2420,x=ax+(vis.x+vis.w/2-ax)*.6,g=oy+900,i;
 /* ارتفاع المصباح يتبع الكاميرا جزئياً كي يبقى في الإطار من الأرض ومن الأعالي */
 var t=oy+648+(vis.y-(oy+620))*.55;
 if(onScreen(x-200,t-90,400,900)){ctx.fillStyle='#141d38';ctx.strokeStyle='#5a73ad';ctx.lineWidth=2;
  poly([x-40,g,x-16,t+34,x+16,t+34,x+40,g],1,1);
  [[72,-1,120],[118,1,104],[166,-1,92]].forEach(function(a){var y=t+a[0],d=a[1],w=a[2];poly([x+d*12,y,x+d*w,y-5,x+d*(w+20),y+10,x+d*w,y+25,x+d*12,y+22],1,1)});
  poly([x-28,t+34,x-22,t-28,x+22,t-28,x+28,t+34],1,1);poly([x-34,t-28,x,t-66,x+34,t-28],1,1);
  var f=.85+.15*Math.sin(fc*.05);glow(x,t+2,140*f,'#ffd27a',.6);ctx.fillStyle='#ffe6ae';ctx.fillRect(x-12,t-16,24,38);ctx.fillStyle='#141d38';ctx.fillRect(x-2,t-16,4,38)}
 /* جوف الهاوية وركائز الجسر */
 if(onScreen(ox+2620,oy+860,660,480)){var gr=ctx.createLinearGradient(0,oy+900,0,oy+1120);gr.addColorStop(0,'rgba(2,3,9,.4)');gr.addColorStop(1,'rgba(1,1,5,1)');ctx.fillStyle=gr;ctx.fillRect(ox+2620,oy+904,660,436);
  ctx.fillStyle='#1c2440';for(i=0;i<3;i++)ctx.fillRect(ox+2760+i*190,oy+916,16,150)}}
function front0(){var ox=rox(0),oy=roy(0),i;
 /* الرافعة */var lx=ox+3302,ly=oy+900,on=bridgeDone0();if(onScreen(lx-30,ly-60,60,60)){ctx.fillStyle='#2a3350';ctx.fillRect(lx-13,ly-10,26,10);ctx.strokeStyle='#c9d2ea';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(lx,ly-8);ctx.lineTo(lx+(on?16:-16),ly-42);ctx.stroke();glow(lx+(on?16:-16),ly-44,18,on?'#8cffb0':'#ffd23f',.8)}
 /* الوحش: كتلة ظلّ بعيون كثيرة تلتهم الألواح */
 if(CH0.st==1||CH0.st==2&&CH0.t<70){var mx=ox+CH0.front-70,my=oy+880+(CH0.st==2?CH0.t*CH0.t*.12:0),t=fc*.18;ctx.save();
  ctx.fillStyle='#0b0714';ctx.strokeStyle='#8a5cff';ctx.lineWidth=2.5;ctx.beginPath();for(i=0;i<=24;i++){var a=i/24*6.283,r=88+Math.sin(a*5+t)*11+Math.sin(a*9-t*1.3)*6;i?ctx.lineTo(mx+Math.cos(a)*r*.9,my+Math.sin(a)*r):ctx.moveTo(mx+Math.cos(a)*r*.9,my+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke();
  [[34,-40,9],[58,-10,6],[22,4,5],[52,-52,4]].forEach(function(e,n){glow(mx+e[0],my+e[1],e[2]*3.4,'#ff4d6a',.8);ctx.fillStyle='#ffe9ee';ctx.beginPath();ctx.ellipse(mx+e[0],my+e[1],e[2]*.6,e[2]*(fc%90<5+n*2?.12:.85),0,0,6.3);ctx.fill()});
  ctx.fillStyle='#e8ddff';for(i=0;i<6;i++)poly([mx+22+i*11,my+22,mx+28+i*11,my+44+Math.sin(t+i)*5,mx+34+i*11,my+22],1);ctx.restore()}
 /* ستار الصخر فوق المسار السري */
 var inside=P.x>ox+4450&&P.y+P.h<oy+800&&P.y>oy+200;CURT0+=((inside?.12:1)-CURT0)*.12;
 if(onScreen(ox+4460,oy+200,320,600)){ctx.save();ctx.globalAlpha=CURT0;ctx.fillStyle='#141d36';ctx.strokeStyle='#2f406b';ctx.lineWidth=2;poly([ox+4770,oy+180,ox+4480,oy+210,ox+4500,oy+330,ox+4540,oy+420,ox+4510,oy+540,ox+4550,oy+650,ox+4525,oy+770,ox+4600,oy+745,ox+4680,oy+775,ox+4770,oy+750],1,1);
  ctx.strokeStyle='rgba(120,145,200,.25)';for(i=0;i<6;i++){ctx.beginPath();ctx.moveTo(ox+4560+(i%3)*50,oy+260+i*85);ctx.lineTo(ox+4600+(i%2)*70,oy+300+i*85);ctx.stroke()}ctx.restore()}}
var CURT0=1;
