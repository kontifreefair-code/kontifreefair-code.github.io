/* Hollow Runner — خريطة الحبر */
/* ===== خريطة الحبر: غرف حقيقية مرسومة يدوياً، رسوم خاصة، رموز تفاعلية، خريطة حيّة ===== */
var INK={raf:0,hits:[],cache:{},art:{},paper:null},AF='"Reem Kufi",sans-serif',IS=.25;
var INKC=['#4f6f9e','#3f8f5c','#3a63b8','#8a4aa8','#b3642a','#7d7d98','#a4532f','#2e8a90','#6a54a8'];
function atlPrune(){if(!SV)return;var n=0;for(var r=1;r<NR;r++)if(SV.disc[r]&&String(SV.cells[r]||'').indexOf('1')<0){delete SV.disc[r];n++}if(n)writeSave('prune')}

function rnd(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
function cnv(w,h_){var c=document.createElement('canvas');c.width=w;c.height=h_;return c}
/* حدود المكتشف: حلقات بخط يدوي */
function inkLoops(r){var E={},i,j;function seen(i,j){return i>=0&&j>=0&&i<CX_&&j<CY_&&cellSeen(r,i,j)}
 function add(a,b,c,d){(E[a+','+b]=E[a+','+b]||[]).push([c,d])}
 for(j=0;j<CY_;j++)for(i=0;i<CX_;i++)if(seen(i,j)){if(!seen(i,j-1))add(i,j,i+1,j);if(!seen(i+1,j))add(i+1,j,i+1,j+1);if(!seen(i,j+1))add(i+1,j+1,i,j+1);if(!seen(i-1,j))add(i,j+1,i,j)}
 var loops=[],k;for(k in E){while(E[k].length){var p=k.split(',').map(Number),loop=[p],cur_=p,n=0;while(n++<900){var l=E[cur_[0]+','+cur_[1]];if(!l||!l.length)break;cur_=l.pop();loop.push(cur_)}if(loop.length>3)loops.push(loop)}}return loops}
function inkPath(g,loops,r,jit,seed){var cw=CELL_W*IS,chh=CELL_H*IS;g.beginPath();loops.forEach(function(lp){var pts=[];for(var i=0;i<lp.length-1;i++){var a=lp[i],b=lp[i+1];for(var s=0;s<3;s++){var gx=a[0]+(b[0]-a[0])*s/3,gy=a[1]+(b[1]-a[1])*s/3,u=rnd(gx*3+r*17+seed,gy*5),v=rnd(gy*7+seed,gx*11+r);
    var x=gx*cw+(u-.5)*jit,y=gy*chh+(v-.5)*jit;pts.push([clamp(x,4,RW*IS-4),clamp(y,4,RH*IS-4)])}}
  var n=pts.length;g.moveTo((pts[n-1][0]+pts[0][0])/2,(pts[n-1][1]+pts[0][1])/2);for(i=0;i<n;i++){var p=pts[i],q=pts[(i+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.closePath()})}
function inkRegion(r){var Z=INK.cache[r],now=performance.now();if(Z&&Z.w==W_&&now-Z.at<330)return Z.cv;var mine=W_.solids.filter(function(s){return s.reg==r&&s.x0===undefined&&s.t!='door'});var act=mine.map(function(s){return solidActive(s)?1:0}).join('');var sig=(SV.cells[r]||'')+act,C=INK.cache[r];if(C&&C.sig==sig&&C.w==W_){C.at=now;return C.cv}
 var cv=C?C.cv:cnv(RW*IS,RH*IS),g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);INK.cache[r]={sig:sig,cv:cv,w:W_,at:now};var lp=inkLoops(r);if(!lp.length)return cv;var col=INKC[r];
 g.lineJoin=g.lineCap='round';inkPath(g,lp,r,30,0);g.shadowColor=col;g.shadowBlur=26;g.fillStyle=col;g.globalAlpha=.55;g.fill('evenodd');g.shadowBlur=0;g.globalAlpha=1;
 g.save();g.clip('evenodd');var i,x,y;for(i=0;i<420;i++){x=rnd(i,r)*cv.width;y=rnd(r+9,i)*cv.height;g.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)';g.beginPath();g.arc(x,y,2+rnd(i,i+r)*13,0,6.3);g.fill()}
 g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=1;for(i=-cv.height;i<cv.width;i+=13){g.beginPath();g.moveTo(i,0);g.lineTo(i+cv.height,cv.height);g.stroke()}
 g.restore();
 mine.forEach(function(s,n){if(act.charAt(n)!='1')return;if(!(seenAt(s.x+s.w/2,clamp(s.y+2,0,3*RH-1))||seenAt(s.x+2,clamp(s.y+2,0,3*RH-1))||seenAt(s.x+s.w-2,clamp(s.y+2,0,3*RH-1))||seenAt(s.x+s.w/2,s.y+s.h/2)))return;
   var X=(s.x-rox(r))*IS,Y=(s.y-roy(r))*IS,w=Math.max(2,s.w*IS),hh=Math.max(3,s.h*IS),gate=s.t=='gate',big=hh>9&&w>9;
   var line=gate?'#ff6b7a':s.t=='barrier'?'#c79bff':s.t=='break'?'#ffe9a8':'#eef3ff';
   if(big){g.fillStyle=gate?'#4a1220':'rgba(5,7,18,.86)';g.fillRect(X,Y,w,hh)}
   g.strokeStyle=line;g.lineWidth=2.2;function wob(x1,y1,x2,y2){var L_=Math.hypot(x2-x1,y2-y1),m=Math.max(1,Math.ceil(L_/22));g.beginPath();g.moveTo(x1,y1);for(var k=1;k<=m;k++)g.lineTo(x1+(x2-x1)*k/m+(rnd(x1+k,y1)-.5)*2.6,y1+(y2-y1)*k/m+(rnd(y1+k,x1)-.5)*2.6);g.stroke()}
   if(big){wob(X,Y,X+w,Y);wob(X+w,Y,X+w,Y+hh);wob(X+w,Y+hh,X,Y+hh);wob(X,Y+hh,X,Y)}else if(w>=hh)wob(X,Y+1,X+w,Y+1);else wob(X+w/2,Y,X+w/2,Y+hh)});
 inkPath(g,lp,r,30,0);g.strokeStyle='#f4f7ff';g.lineWidth=4.5;g.stroke();inkPath(g,lp,r,42,5);g.strokeStyle='rgba(244,247,255,.45)';g.lineWidth=1.6;g.stroke();
 return cv}
/* رسوم المناطق (مرسومة بالكود) */
function inkArt(r){if(INK.art[r])return INK.art[r];var cv=cnv(600,300),g=cv.getContext('2d'),i,k,c=L[r].e;g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2.6;g.lineJoin=g.lineCap='round';
 function P_(a,cl,fill){g.beginPath();g.moveTo(a[0],a[1]);for(var i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);if(cl)g.closePath();if(fill){g.save();g.globalAlpha=.22;g.fill();g.restore()}g.stroke()}
 function C_(x,y,rr,fill){g.beginPath();g.arc(x,y,rr,0,6.3);if(fill){g.save();g.globalAlpha=.22;g.fill();g.restore()}g.stroke()}
 function Q(x1,y1,cx,cy,x2,y2){g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(cx,cy,x2,y2);g.stroke()}
 function ground(y){g.save();g.lineWidth=1.6;Q(30,y,200,y-14,330,y);Q(330,y,450,y+12,570,y-4);for(var i=0;i<34;i++){var x=50+i*15+rnd(i,r)*8;P_([x,y+8+rnd(r,i)*14,x+10+rnd(i,3)*14,y+8+rnd(r,i)*14])}g.restore()}
 if(r==0){ground(262);P_([292,262,294,70,308,62,308,262],1,1);P_([294,90,190,86,166,104,192,122,294,118],1,1);P_([308,128,420,122,446,142,418,160,308,156],1,1);P_([292,164,220,170,200,186,224,200,292,192],1,1);
   for(i=0;i<3;i++)P_([205+i*24,104,218+i*24,104]);Q(70,262,70,110,140,96);Q(96,262,96,140,140,124);P_([140,96,132,110,140,124]);Q(530,262,530,130,480,104);Q(505,262,505,156,478,134);for(i=0;i<5;i++)C_(380+i*27,256-(i%2)*5,6+i%3*3,1)}
 else if(r==1){ground(268);[[150,268,190,70],[300,268,104,112],[450,268,160,86]].forEach(function(m){var x=m[0],y=m[1]-m[2],w=m[3];Q(x-8,m[1],x+10,y+60,x-6,y+16);Q(x+10,m[1],x+26,y+70,x+10,y+16);g.beginPath();g.moveTo(x-w,y+18);g.bezierCurveTo(x-w*.8,y-w*.8,x+w*.8,y-w*.8,x+w,y+18);g.quadraticCurveTo(x,y+36,x-w,y+18);g.save();g.globalAlpha=.22;g.fill();g.restore();g.stroke();for(k=-2;k<=2;k++){Q(x,y+27,x+k*w*.2,y+20,x+k*w*.38,y+19);C_(x+k*w*.3,y-8-(2-Math.abs(k))*9,4+Math.abs(k),1)}});
   for(i=0;i<6;i++){var vx=50+i*100;Q(vx,0,vx+30,60,vx+4,100+rnd(i,2)*40);for(k=1;k<5;k++)Q(vx+10,k*22,vx+28,k*22-6,vx+30,k*22+8)}}
 else if(r==2){ground(270);[[70,150],[140,90],[215,130],[375,110],[455,70],[525,160]].forEach(function(t,n){var x=t[0],y=t[1],w=28+n%3*6;P_([x-w,270,x-w,y,x,y-52,x+w,y,x+w,270],0,1);P_([x-w-6,y,x+w+6,y]);P_([x,y-52,x,y-72]);for(k=0;k<3;k++){g.beginPath();g.moveTo(x-7,y+44+k*40);g.lineTo(x-7,y+28+k*40);g.arc(x,y+28+k*40,7,3.14,0);g.lineTo(x+7,y+44+k*40);g.stroke()}});
   P_([296,0,296,96]);P_([276,110,296,96,316,110,310,156,282,156],1,1);C_(296,132,9,1);g.save();g.globalAlpha=.55;g.lineWidth=1.3;for(i=0;i<80;i++){var x=rnd(i,4)*600,y=rnd(5,i)*260;P_([x,y,x-5,y+17])}g.restore()}
 else if(r==3){ground(264);[[110,70,26,-.35],[160,150,34,.05],[205,90,22,.4],[300,215,44,0],[252,130,26,-.3],[350,130,28,.35],[440,120,30,-.2],[482,170,36,.15],[530,80,20,.45]].forEach(function(s){g.save();g.translate(s[0],264);g.rotate(s[3]);var hh=s[1],w=s[2];P_([-w,0,-w*.8,-hh*.78,0,-hh,w*.8,-hh*.74,w,0],1,1);P_([-w*.8,-hh*.78,0,-hh*.62,w*.8,-hh*.74]);P_([0,-hh*.62,0,0]);g.restore()});
   for(i=0;i<9;i++){var x=60+i*62;P_([x-13,0,x,30+rnd(i,8)*46,x+13,0],0,1)}}
 else if(r==4){ground(272);C_(300,96,44,1);g.beginPath();g.moveTo(262,96);g.quadraticCurveTo(300,66,338,96);g.quadraticCurveTo(300,126,262,96);g.stroke();C_(300,96,12,1);for(i=0;i<24;i++){var a=i*.2618;P_([300+Math.cos(a)*56,96+Math.sin(a)*56,300+Math.cos(a)*(i%2?76:96),96+Math.sin(a)*(i%2?76:96)])}
   P_([262,272,262,188,338,188,338,272],0,1);P_([262,188,270,150,286,178,300,142,314,178,330,150,338,188]);for(i=0;i<4;i++)P_([240-i*26,272-i*9,240-i*26-24,272-i*9]);[90,150,450,510].forEach(function(x){P_([x-14,272,x-8,150,x,120,x+8,150,x+14,272],0,1);Q(x,120,x+18,96,x+2,76)})}
 else if(r==5){ground(272);for(i=0;i<5;i++){var x=60+i*120;P_([x-10,272,x-10,128,x+10,128,x+10,272],0,1);P_([x-17,128,x+17,128]);if(i<4){Q(x+10,128,x+16,52,x+60,30);Q(x+110,128,x+104,52,x+60,30)}}
   C_(300,112,26,0);C_(300,112,9,1);for(i=0;i<8;i++){var a=i*.785;P_([300+Math.cos(a)*9,112+Math.sin(a)*9,300+Math.cos(a)*26,112+Math.sin(a)*26])}
   P_([270,272,276,214,324,214,330,272],0,1);[282,300,318].forEach(function(x){P_([x,214,x,192]);Q(x,192,x-7,182,x,170);Q(x,192,x+7,182,x,170)})}
 else if(r==6){Q(110,196,150,262,330,250);Q(330,250,400,240,430,182);P_([110,196,180,204,250,190,300,208,430,182]);Q(128,216,260,240,420,204);P_([230,192,214,40]);P_([320,205,338,70]);P_([218,70,286,84,276,140,246,128,224,146],1,1);P_([336,92,394,108,368,128,384,156,330,148],1,1);P_([214,40,300,208]);
   P_([490,262,490,66,560,66]);P_([490,100,526,66]);P_([552,66,552,120]);Q(552,120,536,138,554,140);for(k=0;k<4;k++)for(i=0;i<9;i++)Q(20+i*66,258+k*11,42+i*66,248+k*11,64+i*66,258+k*11);for(i=0;i<3;i++)Q(150+i*90,40,190+i*90,-6,140+i*90,4)}
 else if(r==7){ground(272);[[150,140,52,84],[300,122,66,108],[450,146,48,78]].forEach(function(m){var x=m[0],y=m[1],a=m[2],b=m[3];g.beginPath();g.ellipse(x,y,a,b,0,0,6.3);g.save();g.globalAlpha=.16;g.fill();g.restore();g.stroke();g.beginPath();g.ellipse(x,y,a+9,b+9,0,0,6.3);g.stroke();C_(x,y-b-16,7,1);P_([x-14,272,x-8,y+b+9,x+8,y+b+9,x+14,272]);P_([x-a*.5,y-b*.5,x-4,y-8,x-20,y+14,x+8,y+b*.4,x+a*.5,y+b*.7]);P_([x-4,y-8,x+a*.6,y-26])});
   for(i=0;i<10;i++){var x=40+i*58;Q(x,272,x+34,232,x+10,224);C_(x+10,224,7,1);C_(x+10,224,2.5)}}
 else{[[110,226,70],[300,250,90],[492,212,64]].forEach(function(s){var x=s[0],y=s[1],w=s[2];P_([x-w,y,x+w,y,x+w*.5,y+24,x+w*.1,y+44,x-w*.6,y+22],1,1);P_([x-w*.45,y,x-w*.45,y-50,x-w*.3,y-42,x-w*.25,y-58,x-w*.2,y]);P_([x+w*.3,y,x+w*.3,y-28,x+w*.52,y-34,x+w*.52,y])});
   g.save();g.translate(300,108);g.rotate(-.14);P_([-92,30,-104,-52,-56,-10,-28,-76,0,-16],0,1);P_([12,-12,36,-80,60,-12,108,-56,94,34,12,44],0,1);P_([-92,30,-10,42,0,-16]);[-60,-28,44,76].forEach(function(x){C_(x,20,6,1)});g.restore();for(i=0;i<14;i++){var x=40+i*40,y=30+rnd(i,9)*150;P_([x,y,x+5,y-9,x+10,y,x+4,y+5],1,1)}
   [[180,226,260,120],[430,212,350,130]].forEach(function(h_){for(k=0;k<9;k++){g.beginPath();g.ellipse(h_[0]+(h_[2]-h_[0])*k/9,h_[1]+(h_[3]-h_[1])*k/9,6,3.5,Math.atan2(h_[3]-h_[1],h_[2]-h_[0]),0,6.3);g.stroke()}})}
 return INK.art[r]=cv}
function inkPaper(g,w,h_,view){if(!INK.paper){var c=cnv(256,256),p=c.getContext('2d'),i;p.fillStyle='#0b0e1d';p.fillRect(0,0,256,256);for(i=0;i<1600;i++){p.fillStyle=i%3?'rgba(150,170,230,.05)':'rgba(0,0,0,.22)';p.fillRect(rnd(i,1)*256,rnd(2,i)*256,1+rnd(i,i)*2,1+rnd(i,7)*2)}
   p.strokeStyle='rgba(140,160,220,.07)';for(i=0;i<9;i++){p.beginPath();p.arc(128+(rnd(i,3)-.5)*60,128+(rnd(3,i)-.5)*60,14+i*9,rnd(i,4)*6,rnd(i,4)*6+3);p.stroke()}INK.paper=c}
 g.fillStyle=g.createPattern(INK.paper,'repeat');g.fillRect(0,0,w,h_);var q=g.createRadialGradient(w/2,h_/2,h_*.2,w/2,h_/2,Math.max(w,h_)*.7);q.addColorStop(0,'rgba(60,72,140,.16)');q.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=q;g.fillRect(0,0,w,h_)}
function atlText(g,t,x,y,s,c,max){g.font='700 '+s+'px '+AF;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.lineWidth=Math.max(2.5,s*.28);g.strokeStyle='rgba(3,4,12,.92)';g.lineJoin='round';g.strokeText(t,x,y,max);g.fillStyle=c;g.fillText(t,x,y,max);g.direction='inherit'}
function atlGlow(g,x,y,r,c,a){var q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
/* رأس البطل */
function inkHero(g,x,y,s,d,bob){g.save();g.translate(x,y+bob);g.scale(s/12*d,s/12);g.lineJoin='round';g.fillStyle='#a8243c';g.beginPath();g.moveTo(-6,5);g.quadraticCurveTo(-15,9,-13,17);g.lineTo(4,12);g.closePath();g.fill();
 g.fillStyle='#fff';g.strokeStyle='#05060c';g.lineWidth=2;g.beginPath();g.moveTo(-5,-5);g.quadraticCurveTo(-12,-10,-9,-18);g.quadraticCurveTo(-5,-12,-1,-8);g.quadraticCurveTo(2,-8,4,-9);g.quadraticCurveTo(8,-12,10,-18);g.quadraticCurveTo(14,-9,8,-4);g.quadraticCurveTo(11,8,1,10);g.quadraticCurveTo(-10,8,-5,-5);g.closePath();g.stroke();g.fill();
 g.fillStyle='#05060c';g.beginPath();g.ellipse(-2,1,2,3.2,.15,0,6.3);g.ellipse(5,1,2,3.2,-.15,0,6.3);g.fill();g.restore()}
function atlIcon(g,k,x,y,s,c){g.save();g.translate(x,y);g.scale(s/10,s/10);g.lineJoin=g.lineCap='round';g.strokeStyle='#05060c';g.lineWidth=2.4;g.fillStyle=c;
 function f(){g.stroke();g.fill()}
 g.beginPath();
 if(k=='boss'){g.moveTo(-3,-4);g.lineTo(-10,-10);g.quadraticCurveTo(-9,-1,-6,1);g.quadraticCurveTo(-6,8,0,10);g.quadraticCurveTo(6,8,6,1);g.quadraticCurveTo(9,-1,10,-10);g.lineTo(3,-4);g.closePath();f();g.fillStyle='#05060c';g.beginPath();g.ellipse(-2.6,1.5,1.5,2.4,.4,0,6.3);g.ellipse(2.6,1.5,1.5,2.4,-.4,0,6.3);g.fill()}
 else if(k=='bench'){g.rect(-10,0,20,3);g.rect(-9,-6,18,2.4);g.rect(-8,3,2.4,6);g.rect(5.6,3,2.4,6);f()}
 else if(k=='chest'){g.moveTo(-8,7);g.lineTo(-8,-2);g.quadraticCurveTo(0,-11,8,-2);g.lineTo(8,7);g.closePath();f();g.fillStyle='#05060c';g.fillRect(-8,-1,16,1.6);g.fillRect(-1.5,-1,3,5)}
 else if(k=='lock'){g.arc(0,-2,4.5,3.14,0);g.lineWidth=5;g.stroke();g.strokeStyle=c;g.lineWidth=2;g.stroke();g.beginPath();g.rect(-7,-2,14,10);g.strokeStyle='#05060c';g.lineWidth=2.4;f()}
 else if(k=='quest'){g.moveTo(-3,-10);g.lineTo(3,-10);g.lineTo(1.5,2);g.lineTo(-1.5,2);g.closePath();g.moveTo(3,7);g.arc(0,7,3,0,6.3);f()}
 else if(k=='npc'||k=='shop'){g.arc(0,-4,5,0,6.3);g.moveTo(-8,9);g.quadraticCurveTo(0,-7,8,9);g.closePath();f();if(k=='shop'){g.fillStyle='#ffd23f';g.beginPath();g.arc(7,-6,4,0,6.3);f()}}
 else if(k=='pin'){g.moveTo(0,8);g.lineTo(-6,-4);g.arc(0,-6,7,2.8,.34);g.closePath();f();g.fillStyle='#05060c';g.beginPath();g.arc(0,-6,2.4,0,6.3);g.fill()}
 else{g.moveTo(0,-10);g.lineTo(2.6,-2.6);g.lineTo(10,0);g.lineTo(2.6,2.6);g.lineTo(0,10);g.lineTo(-2.6,2.6);g.lineTo(-10,0);g.lineTo(-2.6,-2.6);g.closePath();f()}
 g.restore()}
/* المشهد: يُستعمل للخريطة الكبيرة والمصغرة والحيّة */
function inkWorld(g,v,t,o){var z=v.z,r,i,X=function(x){return v.cx+(x-v.x)*z},Y=function(y){return v.cy+(y-v.y)*z};
 function hit(x,y,rad,info){if(o.hits)INK.hits.push({x:x,y:y,r:rad,info:info})}
 for(r=0;r<NR;r++){var ox=X(rox(r)),oy=Y(roy(r)),w=RW*z,hh=RH*z,d=SV.disc[r];if(ox>v.cx*2+40||oy>v.cy*2+40||ox+w<-40||oy+hh<-40)continue;
  if(!o.mini){var aw=Math.min(w*.82,hh*1.8);g.globalAlpha=d?.2:.34;g.drawImage(inkArt(r),ox+(w-aw)/2,oy+(hh-aw/2)/2,aw,aw/2);g.globalAlpha=1}
  if(d)g.drawImage(inkRegion(r),ox,oy,w,hh);
  if(!o.mini&&MAP.sel===r){g.strokeStyle=L[r].e;g.lineWidth=1.6;g.setLineDash([9,7]);g.lineDashOffset=SET.calm?0:-t*.015;g.strokeRect(ox+4,oy+4,w-8,hh-8);g.setLineDash([])}}
 /* أثر خطواتك */
 var tr=SV.trail||[];if(tr.length>1){g.save();g.lineCap='round';g.strokeStyle='#ffd98a';g.lineWidth=o.mini?1.6:2.2;g.setLineDash([1,o.mini?5:7]);g.beginPath();var up=true;for(i=0;i<tr.length;i++){var p=tr[i];if(!p){up=true;continue}if(up)g.moveTo(X(p[0]),Y(p[1]));else g.lineTo(X(p[0]),Y(p[1]));up=false}g.stroke();g.restore()}
 var k=o.mini?.62:clamp(z/.1,.62,1.45),far=!o.mini&&z<.075;
 function ic(kind,x,y,col,s,info){if(far&&kind!='boss'&&kind!='bench'&&kind!='pin'&&kind!='quest')return;var a=X(x),b=Y(y);if(a<-20||b<-20||a>v.cx*2+20||b>v.cy*2+20)return;atlIcon(g,kind,a,b,s*k,col);hit(a,b,Math.max(15,s*k+5),info)}
 function seen(x,y){return seenAt(x,y-20)}
 W_.chests.forEach(function(c){if(!SV.chests[c.id]&&(seen(c.x,c.y)&&!hidden(c.x,c.y-4)||ST_.compass&&SV.disc[c.reg]))ic('chest',c.x,c.y-50,'#ffd23f',6.5,{t:'صندوق لم يُفتح',r:c.reg})});
 W_.benches.forEach(function(b){if(!SV.disc[b.reg]||!seen(b.x,b.y))return;atlGlow(g,X(b.x),Y(b.y-70),20*k,'#ffe9a8',.55);ic('bench',b.x,b.y-70,'#ffe9a8',8.5,{t:'مقعد · '+L[b.reg].n,r:b.reg,go:1})});
 W_.doors.forEach(function(d){if(!gateOpen(d.req)&&seenAt(d.x,d.y)){var p=d.req.split(':');ic('lock',d.x,d.y,'#ff6b7a',8,{t:p[0]=='boss'?'ممر مقفل · يُفتح بهزيمة '+BOSS[p[1]].n:p[0]=='ab'?'ممر مقفل · يتطلب '+ABIL[p[1]].n:'ممر مقفل',r:d.reg})}});
 W_.arenas.forEach(function(a){if(!SV.disc[a.reg]||!bossAvailable(a.boss)||!(seen(a.x+a.w/2,a.G)||!a.opt))return;var dead=SV.bosses[a.boss]&&SV.bosses[a.boss].dead;ic('boss',a.x+a.w/2,a.G-170,dead?'#8cffb0':'#ff6b7a',11,{t:BOSS[a.boss].n+(dead?' · مهزوم ✔':' · لم يُهزم'),r:a.reg,boss:a.boss})});
 W_.npcs.forEach(function(n){if(!seen(n.x,n.y))return;var q=false;for(var id in SV.quests){var Qd=SV.quests[id];if(Qd.st=='active'){var st=QU[id].steps[Qd.step];if(st&&st[0]=='talk'&&st[1]==n.d.id)q=true}}ic(q?'quest':n.d.shop?'shop':'npc',n.x,n.y-80,q?'#ffd23f':n.d.col,q?9:7,{t:n.d.n+(q?' · تنتظرك مهمة':n.d.shop?' · متجر':''),r:n.reg})});
 W_.shards.forEach(function(s){if(!SV.shards[s.reg]&&seen(s.x,s.y+30))ic('star',s.x,s.y,'#eaf6ff',7,{t:'شظية ذاكرة',r:s.reg})});
 W_.altars.forEach(function(a){if(seen(a.x,a.y))ic('star',a.x,a.y-60,SV.flags['trial_'+a.reg]?'#8cffb0':'#ff9a9a',7,{t:'مذبح التحدي',r:a.reg})});
 (SV.marks||[]).forEach(function(m){ic('pin',m.x,m.y-20,MKC[m.c]||MKC[0],8,{t:'علامتك',r:regionAt(m.x,m.y)})});
 /* أسماء المناطق فوق كل شيء */
 if(!o.mini)for(r=0;r<NR;r++){var d=SV.disc[r],nx=X(rox(r)+RW/2),ny=Y(roy(r)+210),fs=clamp(z*330,11,21);if(!d){atlText(g,'؟',nx,Y(roy(r)+RH/2),fs*1.6,'#8d99c4');continue}atlText(g,L[r].n,nx,ny,fs,'#fff',RW*z-8);
  var tw=Math.min(g.measureText(L[r].n).width,RW*z-8)/2;g.strokeStyle=L[r].e;g.lineWidth=1.3;g.beginPath();g.moveTo(nx-tw,ny+fs*.75);g.quadraticCurveTo(nx,ny+fs*1.1,nx+tw,ny+fs*.75);g.stroke()}
 var px=X(P.x+12),py=Y(P.y+14),pu=SET.calm?0:(t%1500)/1500;atlGlow(g,px,py,(o.mini?14:34),'#cfe4ff',.8);g.strokeStyle='#fff';g.lineWidth=1.4;g.globalAlpha=1-pu;g.beginPath();g.arc(px,py,7+pu*(o.mini?9:22),0,6.3);g.stroke();g.globalAlpha=1;
 inkHero(g,px,py,o.mini?6.5:clamp(z*80,9,15),P.d||1,SET.calm?0:Math.sin(t*.006)*1.5);hit(px,py,18,{t:'أنت هنا · '+L[cur].n,r:cur})}

function atlLoop(){cancelAnimationFrame(INK.raf);(function f(){if(UI.cur!='map')return;mapDraw();INK.raf=requestAnimationFrame(f)})()}
function inkGo(r){if(boss&&boss.active){toast('لا يمكن الانتقال أثناء قتال زعيم','#ff8a8a');return}if(travelTo(r))UI.close()}

function atlTap(x,y){var wx=(x-MAP.w/2)/MAP.z+MAP.x,wy=(y-MAP.h/2)/MAP.z+MAP.y;if(MAP.mark){mapPick(wx,wy);return}
 var best=null,bd=1e9;INK.hits.forEach(function(q){var d=Math.hypot(q.x-x,q.y-y);if(d<q.r&&d<bd){bd=d;best=q}});if(best){MAP.sel=best.info.r;sfx('ui');mapInfo(null,best.info);return}
 mapPick(wx,wy)}

/* المصغرة والحيّة */

function recordTrail(){if(SV&&P){var tr=SV.trail||(SV.trail=[]),x=Math.round(P.x+12),y=Math.round(P.y+22),l=tr[tr.length-1];if(!l)tr.push([x,y]);else{var d=Math.hypot(x-l[0],y-l[1]);if(d>700){tr.push(null,[x,y])}else if(d>90)tr.push([x,y]);if(tr.length>600)tr.splice(0,tr.length-600)}}}
