(function(){
/* ===== CORE: globals, events, utilities ===== */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.rect(x,y,w,h)};
var cv=document.getElementById('c'),ctx=cv.getContext('2d'),W=800,H=400,S=1,VW=800,G=900;
var QLV=0,qh=[720,480,320];
var fc=0,cur=0,state='MENU',paused=false,cam=0,camY=0,shake=0,hs=0,zp=0,lt=0,fl=0,slowT=0;
var P=null,plats=[],boss=null,muted=false;
(function(){try{var D=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');if(!D)return;Object.defineProperty(ctx,'shadowBlur',{configurable:true,get:function(){return D.get.call(ctx)},set:function(v){D.set.call(ctx,QLV>0?0:v)}})}catch(e){}})();
function rs(){var vv=window.visualViewport,iw=vv?vv.width:innerWidth,ih=vv?vv.height:innerHeight;var d=Math.min(devicePixelRatio||1,3,Math.max(.5,qh[QLV]/ih));W=iw;H=ih;cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);S=H/460;VW=W/S}
addEventListener('resize',rs);addEventListener('orientationchange',function(){setTimeout(rs,200);setTimeout(rs,600)});
if(window.visualViewport){visualViewport.addEventListener('resize',rs);visualViewport.addEventListener('scroll',rs)}rs();
/* ناقل أحداث داخلي: المنطق يعلن، والعرض/المهام/الإنجازات تستمع */
var Bus={m:{},on:function(n,f){(this.m[n]=this.m[n]||[]).push(f)},emit:function(n,d){var a=this.m[n];if(a)for(var i=0;i<a.length;i++){try{a[i](d||{})}catch(e){reportError2(e,'event:'+n)}}}};
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function ovl2(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function dist(ax,ay,bx,by){return Math.hypot(ax-bx,ay-by)}
function sgn(v){return v<0?-1:1}
function pick(a){return a[Math.random()*a.length|0]}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
/* مخزن محلي آمن (يعمل حتى لو كان التخزين محظوراً) */
var Store={mem:{},get:function(k){try{var v=localStorage.getItem(k);return v===null?(k in this.mem?this.mem[k]:null):v}catch(e){return k in this.mem?this.mem[k]:null}},
set:function(k,v){this.mem[k]=String(v);try{localStorage.setItem(k,v);return true}catch(e){return false}},
del:function(k){delete this.mem[k];try{localStorage.removeItem(k)}catch(e){}}};
/* تجميع الكائنات (Object Pool) للجسيمات والأرقام الطائرة */
function Pool(make,max){this.live=[];this.free=[];this.make=make;this.max=max}
Pool.prototype.get=function(){if(this.live.length>=this.max)return null;var o=this.free.pop()||this.make();this.live.push(o);return o};
Pool.prototype.sweep=function(fn){var a=this.live,n=0;for(var i=0;i<a.length;i++){var o=a[i];if(fn(o))a[n++]=o;else this.free.push(o)}a.length=n};
Pool.prototype.clear=function(){while(this.live.length)this.free.push(this.live.pop())};
var parts=new Pool(function(){return{x:0,y:0,vx:0,vy:0,l:0,m:36,s:2,c:'#fff'}},300);
var nums=new Pool(function(){return{x:0,y:0,t:'',c:'#fff',l:0,s:14}},40);
function burst(x,y,col,n,sp){if(QLV>=2)n=Math.ceil(n/3);else if(QLV==1)n=Math.ceil(n*.6);for(var i=0;i<n;i++){var p=parts.get();if(!p)return;var a=Math.random()*6.283,v=(.3+Math.random()*.7)*(sp||5);p.x=x;p.y=y;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-1;p.l=20+Math.random()*16;p.m=36;p.s=2+Math.random()*3.5;p.c=col}}
function floatText(x,y,t,c,s){var n=nums.get();if(!n){nums.sweep(function(o){return o.l>20});n=nums.get();if(!n)return}n.x=x+Math.random()*16-8;n.y=y;n.t=t;n.c=c||'#fff';n.l=48;n.s=s||14}
var toasts=[];
function toast(msg,col){toasts.push({t:msg,c:col||'#ffe6a6',l:200});if(toasts.length>4)toasts.shift()}
var errLog=[];
function reportError2(e,where){var m=(where||'')+': '+(e&&e.stack||e);errLog.push(m);if(window.console)console.error(m)}

/* استُخرج حرفياً من HOLLOW RUNNER الأصلي (رسم العالم والشخصيات) */
function sil(k,x,b,h,w){ctx.beginPath();switch(k){
case'tree':ctx.rect(x,b-h,w*.35,h);ctx.moveTo(x-w,b-h*.55);ctx.quadraticCurveTo(x+w*.17,b-h*1.2,x+w*1.35,b-h*.55);break;
case'shroom':ctx.rect(x,b-h*.7,w*.3,h*.7);ctx.ellipse(x+w*.15,b-h*.7,w*1.1,h*.3,0,Math.PI,0);break;
case'lamp':ctx.rect(x,b-h,w*.3,h);ctx.moveTo(x-w*.3,b-h*.1);ctx.rect(x-w*.5,b-h-4,w*1.3,10);break;
case'crystal':ctx.moveTo(x-w*.4,b);ctx.lineTo(x+w*.15,b-h);ctx.lineTo(x+w*.7,b);ctx.moveTo(x+w*.5,b);ctx.lineTo(x+w*1.1,b-h*.6);ctx.lineTo(x+w*1.5,b);break;
case'spire':ctx.moveTo(x-w*.6,b);ctx.lineTo(x+w*.15,b-h*1.1);ctx.lineTo(x+w*.9,b);break;
default:ctx.rect(x,b-h,w,h);ctx.rect(x-6,b-h-8,w+12,10)}ctx.fill()}
function mask(x,y,s,on){ctx.beginPath();ctx.moveTo(x-s,y-s*.7);ctx.quadraticCurveTo(x,y-s*1.6,x+s,y-s*.7);ctx.lineTo(x+s*.8,y+s*.2);ctx.quadraticCurveTo(x,y+s*1.4,x-s*.8,y+s*.2);ctx.closePath();ctx.fillStyle=on?"#f1f5f9":"rgba(255,255,255,.12)";ctx.fill();
if(on){ctx.fillStyle="#05070d";ctx.beginPath();ctx.ellipse(x-s*.38,y-s*.1,s*.2,s*.3,.3,0,6.3);ctx.ellipse(x+s*.38,y-s*.1,s*.2,s*.3,-.3,0,6.3);ctx.fill()}}
function knight(x,y,d,wa,al){var m=P&&P.g&&Math.abs(P.vx)>.5,air=P&&!P.g,vy=P?P.vy:0,ac=P?P.ac:0,wk=Math.sin(fc*.28),cs=Math.sin(fc*.15)*2.5-(P?P.vx*1.2:0),bb=Math.sin(fc*.06)*.8,g,s;
ctx.save();ctx.globalAlpha=al;ctx.translate(x+12,y+21);ctx.scale(d,1);
if(P&&P.wf>0&&al>.9){var fa=Math.sin((46-P.wf)*.5)*.5,wo=Math.min(1,P.wf/12);ctx.save();ctx.globalCompositeOperation="lighter";ctx.shadowColor="#9ad0ff";ctx.shadowBlur=12;[0,1].forEach(function(w){ctx.globalAlpha=wo*(w?.45:.85);for(var q=0;q<6;q++){var a=-3.1+q*.3+fa+w*.3,L=34-q*3;ctx.save();ctx.translate(-3,-4);ctx.rotate(a);var wg=ctx.createLinearGradient(0,0,L,0);wg.addColorStop(0,"rgba(255,255,255,.9)");wg.addColorStop(1,"rgba(120,190,255,.1)");ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(L*.5,-5,L,0);ctx.quadraticCurveTo(L*.5,4,0,0);ctx.fill();ctx.restore()}});ctx.restore()}
g=ctx.createLinearGradient(-22,0,0,0);g.addColorStop(0,"#0a0f1e");g.addColorStop(1,"#1d2a4d");ctx.fillStyle=g;ctx.strokeStyle="rgba(170,205,255,.45)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-4,-9);ctx.bezierCurveTo(-14-cs,-6,-22-cs*1.5,6,-24-cs*2,16-(air?Math.min(0,vy)*1.2:0));ctx.lineTo(-18-cs,13);ctx.lineTo(-14-cs,19);ctx.lineTo(-8,15);ctx.lineTo(-4,17);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#0a0e18";[-1,1].forEach(function(q){var lx=q*4+(m?wk*q*5:0),ly=air?-3:0;ctx.beginPath();ctx.roundRect(lx-2.5,10+ly,5,11-ly,2);ctx.fill()});
g=ctx.createLinearGradient(-8,-6,10,20);g.addColorStop(0,"#2b3d6b");g.addColorStop(.5,"#101830");g.addColorStop(1,"#05070d");ctx.fillStyle=g;ctx.strokeStyle="rgba(190,220,255,.75)";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-6,-5);ctx.lineTo(7,-5);ctx.quadraticCurveTo(12,8,10,16+(m?Math.abs(wk):0));ctx.lineTo(-10,16);ctx.quadraticCurveTo(-11,6,-6,-5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="rgba(150,185,255,.28)";ctx.beginPath();ctx.moveTo(-2,-3);ctx.lineTo(-4,14);ctx.moveTo(3,-3);ctx.lineTo(5,14);ctx.stroke();
ctx.fillStyle="#cdd8ee";ctx.beginPath();ctx.moveTo(-7,-5);ctx.lineTo(8,-5);ctx.lineTo(5,-1);ctx.lineTo(-4,-1);ctx.fill();
var an=ac>8?-1:ac>0?.15:.95;ctx.save();ctx.translate(7,2);ctx.rotate(an);ctx.fillStyle="#2a3350";ctx.fillRect(-2,-2,8,4);ctx.fillRect(5,-4,3,8);
g=ctx.createLinearGradient(8,0,34,0);g.addColorStop(0,"#fff");g.addColorStop(1,"#9ec5ff");ctx.fillStyle=g;if(ac>0){ctx.shadowColor="#9ad0ff";ctx.shadowBlur=14}ctx.beginPath();ctx.moveTo(8,-2);ctx.lineTo(32,-1);ctx.lineTo(37,0);ctx.lineTo(32,1);ctx.lineTo(8,2);ctx.fill();ctx.shadowBlur=0;ctx.restore();
ctx.translate(0,bb);
[-1,1].forEach(function(q){g=ctx.createLinearGradient(0,-36,0,-16);g.addColorStop(0,"#fff");g.addColorStop(1,"#aeb8cc");ctx.fillStyle=g;ctx.strokeStyle="#8d9bb8";ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(q*3,-17);ctx.bezierCurveTo(q*13,-20,q*15,-29,q*10,-37);ctx.bezierCurveTo(q*8,-29,q*6,-24,q*8,-17);ctx.closePath();ctx.fill();ctx.stroke()});
g=ctx.createRadialGradient(-3,-14,2,0,-10,13);g.addColorStop(0,"#fff");g.addColorStop(1,"#aab5cc");ctx.fillStyle=g;ctx.strokeStyle="#8d9bb8";ctx.beginPath();ctx.moveTo(-10,-12);ctx.bezierCurveTo(-11,-23,11,-23,10,-12);ctx.bezierCurveTo(10,-5,4,1,0,2);ctx.bezierCurveTo(-4,1,-10,-5,-10,-12);ctx.fill();ctx.stroke();
ctx.fillStyle="#04060b";[-1,1].forEach(function(q){ctx.beginPath();ctx.ellipse(q*4.2,-10,2.7,4.6,q*-.28,0,6.3);ctx.fill()});ctx.fillStyle="rgba(170,215,255,.9)";ctx.fillRect(2.6,-12,1,1.6);ctx.fillRect(-5.8,-12,1,1.6);
ctx.strokeStyle="rgba(60,70,100,.5)";ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(1,-14);ctx.stroke();ctx.restore()}
var GC={};function glow(x,y,r,c,a){var s=GC[c];if(!s){s=document.createElement("canvas");s.width=s.height=64;var o=s.getContext("2d"),g=o.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");o.fillStyle=g;o.fillRect(0,0,64,64);GC[c]=s}ctx.globalAlpha=a;ctx.drawImage(s,x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
function txt(t,x,y,sz,col,al){ctx.font="bold "+sz+"px -apple-system,sans-serif";ctx.textAlign=al||"center";ctx.fillStyle=col;ctx.fillText(t,x,y)}
function wxf(c){var i,w=c.wx;ctx.save();
if(w=='rain'){if(lt<=0&&Math.random()<.006)lt=12;if(lt>0){ctx.fillStyle="rgba(220,235,255,"+lt/30+")";ctx.fillRect(0,0,W,H);lt--}
ctx.strokeStyle="rgba(190,225,255,.38)";ctx.lineWidth=1;ctx.beginPath();for(i=0;i<120;i++){var x=((i*83+fc*5)%(W+80))-40,y=((i*149+fc*17)%(H+40))-20;ctx.moveTo(x,y);ctx.lineTo(x-4,y+16)}ctx.stroke()}
else{ctx.globalCompositeOperation="lighter";ctx.fillStyle=c.c;var up=w=='ember'||w=='spore';for(i=0;i<70;i++){var x2=((i*131+fc*(.3+i%5*.25)+Math.sin(fc*.02+i)*30)%(W+40)),y2=up?H-((i*71+fc*(.5+i%4*.4))%(H+30)):((i*71+fc*(.6+i%3*.4))%(H+30));ctx.globalAlpha=.15+.35*((i*7)%5)/5;ctx.beginPath();ctx.arc(x2,y2,1+(i%4)*.7,0,6.3);ctx.fill()}}
ctx.restore()}
var BL=null;function bloom(){if(QLV>0||state=='START')return;var bw=Math.max(1,cv.width>>2),bh=Math.max(1,cv.height>>2);if(!BL||BL.width!=bw||BL.height!=bh){BL=document.createElement('canvas');BL.width=bw;BL.height=bh}BL.getContext('2d').drawImage(cv,0,0,cv.width,cv.height,0,0,bw,bh);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.28;ctx.drawImage(BL,0,0,bw,bh,0,0,cv.width,cv.height);ctx.restore()}
var BGI={};
function bgl(k){if(k>5||!BGD[k]||!BGD[k].length)return 0;for(var q in BGI)if(q!=k)delete BGI[q];if(!BGI[k])BGI[k]=BGD[k].map(function(u){var m=new Image();m.src=u;return m});var a=BGI[k],i;for(i=0;i<a.length;i++)if(!a[i].complete||!a[i].naturalWidth)return 0;if(a.length<3){var h1=460,w1=a[0].naturalWidth*(460/a[0].naturalHeight),o1=-((cam*.06)%w1);for(var x1=o1;x1<VW;x1+=w1)ctx.drawImage(a[0],x1,0,w1,h1);return 1}
var pr=[.03,.09,.22],w,x,o;for(i=0;i<3;i++){w=a[i].naturalWidth;o=-((cam*pr[i])%w);for(x=o;x<VW;x+=w)ctx.drawImage(a[i],x,0,w,460)}return 1}
var pat=null,pcur=-1;
function mkPat(c){var k=document.createElement('canvas');k.width=k.height=128;var x=k.getContext('2d'),i,j,r=rng(cur*7+3),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,c.g);g.addColorStop(1,c.f);x.fillStyle=g;x.fillRect(0,0,128,128);
for(i=0;i<260;i++){x.fillStyle="rgba("+(i%3?"0,0,0":"255,255,255")+","+r()*.1+")";x.fillRect(r()*128,r()*128,1+r()*6,1+r()*4)}
x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=2;for(i=0;i<4;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(128,i*32);x.stroke();for(j=0;j<2;j++){var bx=(j*64+(i%2)*32)%128;x.beginPath();x.moveTo(bx,i*32);x.lineTo(bx,i*32+32);x.stroke()}}
x.strokeStyle="rgba(255,255,255,.07)";for(i=0;i<4;i++){x.beginPath();x.moveTo(0,i*32+2);x.lineTo(128,i*32+2);x.stroke()}return ctx.createPattern(k,'repeat')}
function ridge(par,base,amp,col,sd,al){ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,480);for(var xx=0;xx<=VW+20;xx+=16){var q=xx+cam*par;ctx.lineTo(xx,base-amp*(.5+.5*Math.sin(q*.006+sd)+.35*Math.sin(q*.017+sd*2.3)+.18*Math.sin(q*.041+sd*5)))}ctx.lineTo(VW+20,480);ctx.fill();ctx.globalAlpha=1}
function fogb(y,h,a,col){var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(.6,col);g.addColorStop(1,"rgba(0,0,0,0)");ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(0,y,VW,h);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over"}
function shd(cx,by,r){var gy=1e9,i,p;for(i=0;i<plats.length;i++){p=plats[i];if(cx>p.x&&cx<p.x+p.w&&p.y>=by-8&&p.y<gy)gy=p.y}if(gy>1e8)return;var k=Math.max(.25,1-(gy-by)/220);ctx.fillStyle="rgba(0,0,0,"+.5*k+")";ctx.beginPath();ctx.ellipse(cx,gy+1,r*k,4*k+1,0,0,6.3);ctx.fill()}
var EP=[["#3d486e","#0b0e18"],["#37804f","#06150e"],["#4a6fbf","#0a1330"],["#9a52d0","#1a0828"],["#ee6a22","#2a0804"],["#ececff","#14141f"]];
function enemy(e,c){var f=e.hf>0,ey=e.t=='f'?e.y+Math.sin(e.b)*8:e.y,w=e.w,h=e.h,i,g,k=cur,pa=EP[k],t=fc;ctx.save();ctx.translate(e.x+w/2,ey+h/2);ctx.scale(e.d,1);
g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,f?"#fff":pa[0]);g.addColorStop(1,f?"#fff":pa[1]);ctx.fillStyle=g;ctx.strokeStyle=c.c;ctx.lineWidth=1.4;
if(e.t=='f'){var wy=Math.sin(t*(k==1?1.4:.5))*10;
if(k==2){ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(14,0);ctx.quadraticCurveTo(10,-14,-4,-12);ctx.quadraticCurveTo(-14,-4,-30+Math.sin(t*.2)*4,6);ctx.quadraticCurveTo(-12,6,-4,10);ctx.quadraticCurveTo(10,12,14,0);ctx.fill();ctx.stroke();ctx.globalAlpha=1}
else if(k==3){[-1,1].forEach(function(s){ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(-18,-20+wy*s*.6);ctx.lineTo(-30,-4+wy*s*.3);ctx.lineTo(-8,2);ctx.fill();ctx.stroke()});ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(0,-11);ctx.lineTo(-14,0);ctx.lineTo(0,11);ctx.closePath();ctx.fill();ctx.stroke()}
else if(k==4){glow(-8,0,30,"#ff7b1a",.6);for(i=0;i<4;i++){ctx.fillStyle=i%2?"#ffd23f":"#ff5a1a";ctx.beginPath();ctx.moveTo(-6-i*7,0);ctx.quadraticCurveTo(-14-i*7,-8+Math.sin(t*.4+i)*4,-24-i*9,Math.sin(t*.3+i)*5);ctx.quadraticCurveTo(-14-i*7,6,-6-i*7,0);ctx.fill()}ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(2,0,13,9,0,0,6.3);ctx.fill();ctx.stroke()}
else{ctx.fillStyle="rgba(200,225,255,.4)";ctx.strokeStyle="rgba(220,240,255,.75)";ctx.lineWidth=1;[0,1].forEach(function(q){var s=q?-1:1,x=q?4:-6;ctx.beginPath();ctx.moveTo(x,-6);ctx.quadraticCurveTo(x-14,-30+wy*s,x-24,-16+wy*s*.6);ctx.quadraticCurveTo(x-12,-8,x,-4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x,-6);ctx.lineTo(x-16,-20+wy*s*.8);ctx.stroke()});
ctx.fillStyle=g;ctx.strokeStyle=c.c;ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,15,10,0,0,6.3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-14,-2);ctx.lineTo(-27,4);ctx.lineTo(-14,4);ctx.fill();ctx.stroke();
if(k==1){ctx.fillStyle="rgba(10,30,15,.8)";for(i=-1;i<3;i++)ctx.fillRect(i*5-3,-9,3,18)}}}
else if(e.t=='c'){ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,3,w/2,h/2.6,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=pa[1];ctx.beginPath();ctx.moveTo(w/2-6,-2);ctx.quadraticCurveTo(w/2+16,-12,w/2+6,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle=c.c;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-8,-h/2.6-2);ctx.quadraticCurveTo(-16,-h/2.6-14,-24,-h/2.6-16);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-h/2.6-2);ctx.quadraticCurveTo(-6,-h/2.6-16,-14,-h/2.6-20);ctx.stroke();ctx.strokeStyle=pa[1];ctx.lineWidth=2.4;for(var lc=0;lc<4;lc++){var lxc=-12+lc*8,swc=Math.sin(e.b*2+lc)*3;ctx.beginPath();ctx.moveTo(lxc,6);ctx.lineTo(lxc+swc,h/2+3);ctx.stroke()}if(e.st2){glow(0,0,30,'rgba(255,255,255,.9)',.35+.3*Math.sin(fc*.5));ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,3,w/2+4,0,6.3);ctx.stroke()}}else if(e.t=='b'){var byb=Math.sin(e.b)*2;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,byb,14,0,6.3);ctx.fill();ctx.stroke();ctx.strokeStyle=pa[1];ctx.lineWidth=2.2;for(var spi=0;spi<6;spi++){ctx.save();ctx.rotate(spi*1.047);ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(18+(spi%2)*3,0);ctx.stroke();ctx.restore()}glow(0,byb-13,15,'#ffb46b',.65+.3*Math.sin(fc*.5));ctx.fillStyle='#ffe0b0';ctx.beginPath();ctx.arc(0,byb-13,3,0,6.3);ctx.fill();ctx.strokeStyle='rgba(255,180,107,.7)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,byb-16);ctx.quadraticCurveTo(4,byb-24,9,byb-26);ctx.stroke()}else{ctx.strokeStyle=pa[1];ctx.lineWidth=2.4;
if(k==2){for(i=0;i<5;i++){var tx=-12+i*6;ctx.beginPath();ctx.moveTo(tx,8);ctx.quadraticCurveTo(tx+Math.sin(t*.15+i)*5,h/2,tx+Math.sin(t*.2+i)*4,h/2+5);ctx.stroke()}}
else for(i=0;i<4;i++){var lx=-12+i*8,sw=Math.sin(t*.25+i*1.6)*3;ctx.beginPath();ctx.moveTo(lx,8);ctx.lineTo(lx+sw,h/2-2);ctx.lineTo(lx+sw+3,h/2+2);ctx.stroke()}
ctx.fillStyle=g;ctx.strokeStyle=c.c;ctx.lineWidth=1.4;ctx.beginPath();
if(k==3){var r=w/2+(e.t=='h'?3:0);ctx.moveTo(-r,h/2-3);ctx.lineTo(-r+4,-4);ctx.lineTo(-6,-h/2-2);ctx.lineTo(8,-h/2+1);ctx.lineTo(r,-2);ctx.lineTo(r,h/2-3)}
else ctx.ellipse(0,4,w/2+(e.t=='h'?3:0),h/2+3,0,Math.PI,0);
ctx.lineTo(w/2,h/2-3);ctx.lineTo(-w/2,h/2-3);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="rgba(150,180,230,.3)";for(i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*5,-h/2+4);ctx.quadraticCurveTo(i*8,0,i*6,h/2-3);ctx.stroke()}
if(k==1){ctx.fillStyle="#4ade80";for(i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-14+i*8,-h/2+5);ctx.quadraticCurveTo(-12+i*8,-h/2-8,-8+i*8,-h/2-12);ctx.lineTo(-8+i*8,-h/2+4);ctx.fill()}}
if(k==3){ctx.fillStyle=c.c;glow(0,-h/2,20,c.c,.5);for(i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-8+i*8,-h/2+3);ctx.lineTo(-5+i*8,-h/2-10-i%2*5);ctx.lineTo(-2+i*8,-h/2+3);ctx.fill()}}
if(k==4){glow(0,-h/2,26,"#ff7b1a",.7);for(i=0;i<3;i++){ctx.fillStyle=i%2?"#ffd23f":"#ff5a1a";ctx.beginPath();ctx.moveTo(-9+i*9,-h/2+4);ctx.quadraticCurveTo(-12+i*9,-h/2-10,-5+i*9+Math.sin(t*.3+i)*3,-h/2-17);ctx.quadraticCurveTo(-3+i*9,-h/2-4,0+i*9,-h/2+4);ctx.fill()}}
ctx.fillStyle="#cbd5e1";ctx.beginPath();ctx.moveTo(w/2-4,-2);ctx.lineTo(w/2+9,-8);ctx.lineTo(w/2-2,4);ctx.fill();
if(e.t=='h'&&k!=3){ctx.fillStyle="#1b2036";ctx.strokeStyle=c.c;for(i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-14+i*10,-h/2+4);ctx.lineTo(-10+i*10,-h/2-9);ctx.lineTo(-6+i*10,-h/2+4);ctx.fill();ctx.stroke()}}}
var ec=k==4?"#ffd23f":"#fde68a";glow(8,-1,18,ec,.8);ctx.fillStyle="#fff7c2";ctx.beginPath();ctx.arc(8,-1,3,0,6.3);ctx.fill();if(e.t=='h'){ctx.beginPath();ctx.arc(-2,-1,2.5,0,6.3);ctx.fill()}ctx.restore()}
var OV=null,OK='';
function ovl(c){var k=cur+'|'+W+'|'+H;if(k!=OK){OK=k;OV=document.createElement('canvas');var w=OV.width=Math.ceil(W/4),h=OV.height=Math.ceil(H/4),o=OV.getContext('2d'),g=o.createLinearGradient(0,0,0,h);
g.addColorStop(0,"rgba(0,0,0,.35)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.3)");o.fillStyle=g;o.fillRect(0,0,w,h);
g=o.createLinearGradient(0,h*.6,0,h);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,c.e);o.globalAlpha=.07;o.fillStyle=g;o.fillRect(0,h*.6,w,h*.4);o.globalAlpha=1;
var vg=o.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,Math.max(w,h)*.7);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.68)");o.fillStyle=vg;o.fillRect(0,0,w,h)}
ctx.drawImage(OV,0,0,W,H)}
function grade(c){var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(0,0,0,.35)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.3)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation="lighter";g=ctx.createLinearGradient(0,H*.6,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,c.e);ctx.globalAlpha=.07;ctx.fillStyle=g;ctx.fillRect(0,H*.6,W,H*.4);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over"}
function bossDraw(b,c){var f=b.hf>0,t=fc,i,g,k=b.art===6?0:b.art===7?1:b.art,bd=f?"#fff":"#0b0f1a",bl=f?"#fff":"#1c2540",sw=Math.sin(t*.1);
ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);ctx.scale(P.x<b.x?-1:1,1);glow(0,0,140,c.c,.3+.1*sw);ctx.lineWidth=2.5;ctx.strokeStyle=c.c;
function gr(a,z){var q=ctx.createLinearGradient(0,-40,0,40);q.addColorStop(0,f?"#fff":a);q.addColorStop(1,f?"#fff":z);return q}
if(k==0){ctx.fillStyle=bd;ctx.fillRect(-22,24,16,22);ctx.fillRect(6,24,16,22);ctx.fillStyle=gr("#3c4a75","#0b0f1a");ctx.beginPath();ctx.roundRect(-30,-24,60,56,14);ctx.fill();ctx.stroke();
ctx.fillStyle=bl;[-1,1].forEach(function(s){ctx.beginPath();ctx.ellipse(s*32,-20,15,12,0,0,6.3);ctx.fill();ctx.stroke()});
ctx.fillStyle=gr("#47557f","#10152a");ctx.beginPath();ctx.ellipse(0,-36,22,20,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=f?"#fff":"#e2e8f0";[-1,1].forEach(function(s){ctx.beginPath();ctx.moveTo(s*14,-50);ctx.quadraticCurveTo(s*32,-62,s*38,-72);ctx.quadraticCurveTo(s*24,-54,s*8,-46);ctx.fill()});
ctx.fillStyle=c.c;ctx.shadowColor=c.c;ctx.shadowBlur=12;ctx.fillRect(-14,-38,28,5);ctx.shadowBlur=0;
ctx.save();ctx.translate(30,-14);ctx.rotate(.4+(b.st==2?-1.5:0)+Math.sin(t*.08)*.15);ctx.fillStyle=bl;ctx.fillRect(0,-3,50,6);ctx.beginPath();ctx.arc(56,0,14,0,6.3);ctx.fill();ctx.stroke();for(i=0;i<8;i++){ctx.save();ctx.translate(56,0);ctx.rotate(i*.785);ctx.beginPath();ctx.moveTo(12,-3);ctx.lineTo(23,0);ctx.lineTo(12,3);ctx.fill();ctx.restore()}ctx.restore()}
else if(k==1){var fl=Math.sin(t*.9)*.5;ctx.fillStyle="rgba(220,255,235,.35)";ctx.lineWidth=1.2;[-1,1].forEach(function(s){ctx.save();ctx.translate(-4,-14);ctx.rotate(-1.1+s*.3+fl*s);ctx.beginPath();ctx.ellipse(0,-26,9,32,0,0,6.3);ctx.fill();ctx.stroke();ctx.restore()});ctx.lineWidth=2.5;
ctx.fillStyle=gr("#2f6a45","#06150e");ctx.save();ctx.rotate(.5);ctx.beginPath();ctx.ellipse(-18,16,15,28,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=c.c;for(i=0;i<4;i++)ctx.fillRect(-30,i*10+2,24,3);ctx.restore();
ctx.fillStyle=gr("#3a7a55","#0b1a12");ctx.beginPath();ctx.ellipse(0,-4,16,22,0,0,6.3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(4,-32,13,0,6.3);ctx.fill();ctx.stroke();
ctx.fillStyle=c.c;ctx.shadowColor=c.c;ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(9,-33,6,4,.3,0,6.3);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,-2);ctx.lineTo(86,-10);ctx.stroke();ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(86,-10);ctx.lineTo(96,-11);ctx.lineTo(86,-7);ctx.fill()}
else if(k==2){ctx.fillStyle=gr("#3a5aa8","#050a1c");ctx.beginPath();ctx.moveTo(-28,40+sw*3);for(i=0;i<5;i++)ctx.quadraticCurveTo(-28+i*14+7,48+sw*4*(i%2?1:-1),-28+i*14+14,40+sw*3);ctx.lineTo(16,-14);ctx.quadraticCurveTo(0,-52,-16,-14);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#04060e";ctx.beginPath();ctx.ellipse(2,-24,12,14,0,0,6.3);ctx.fill();ctx.fillStyle=f?"#fff":"#e2e8f0";ctx.beginPath();ctx.ellipse(2,-26,10,11,0,0,6.3);ctx.fill();ctx.fillStyle=c.c;ctx.shadowColor=c.c;ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(-2,-26,2.5,4,0,0,6.3);ctx.ellipse(7,-26,2.5,4,0,0,6.3);ctx.fill();ctx.shadowBlur=0;
ctx.strokeStyle=c.c;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-14,-6);ctx.lineTo(-30,-26+sw*4);ctx.moveTo(16,-6);ctx.lineTo(32,-26-sw*4);ctx.stroke();
for(i=0;i<3;i++){var a=t*.05+i*2.09,ox=Math.cos(a)*50,oy=-6+Math.sin(a)*18;glow(ox,oy,30,c.c,.8);ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(ox,oy,5,0,6.3);ctx.fill()}}
else if(k==3){var pts=[[-36,36],[-40,-6],[-22,-32],[0,-38],[22,-32],[40,-6],[36,36]];ctx.fillStyle=gr("#6a2a98","#1a0828");ctx.beginPath();pts.forEach(function(q,j){j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle=f?"#fff":c.c;ctx.shadowColor=c.c;ctx.shadowBlur=14;for(i=0;i<6;i++){var cx=-30+i*12,ch=18+(i%3)*9;ctx.beginPath();ctx.moveTo(cx-5,-30+Math.abs(i-2.5)*3);ctx.lineTo(cx,-30-ch+Math.abs(i-2.5)*3);ctx.lineTo(cx+5,-30+Math.abs(i-2.5)*3);ctx.fill()}ctx.shadowBlur=0;
ctx.fillStyle=bl;[-1,1].forEach(function(s){ctx.beginPath();ctx.roundRect(s*38-9,-4,18,46+sw*3,6);ctx.fill();ctx.stroke()});
ctx.fillStyle="#fff";ctx.shadowColor=c.c;ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(8,-14,8,5+Math.abs(sw)*2,0,0,6.3);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,209,255,.4)";ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-6,14);ctx.lineTo(-14,28);ctx.stroke()}
else if(k==5){ctx.fillStyle=gr("#9a9ac8","#15151f");ctx.beginPath();ctx.moveTo(-36,46);ctx.lineTo(-22,-18);ctx.lineTo(0,-32);ctx.lineTo(22,-18);ctx.lineTo(36,46);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle=f?"#fff":"#f1f5f9";ctx.beginPath();ctx.ellipse(0,-42,14,16,0,0,6.3);ctx.fill();ctx.stroke();for(i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*6-3,-54);ctx.lineTo(i*6,-66-(i%2?0:8));ctx.lineTo(i*6+3,-54);ctx.fill()}
ctx.fillStyle="#04060b";ctx.fillRect(-8,-44,5,7);ctx.fillRect(3,-44,5,7);for(i=0;i<3;i++){var a5=t*.05+i*2.09,ox=Math.cos(a5)*56,oy=Math.sin(a5)*16;glow(ox,oy,26,c.c,.7);ctx.fillStyle="#fff";ctx.fillRect(ox-2,oy-18,4,36)}}
else{var pu=1+.06*Math.sin(t*.1);ctx.globalCompositeOperation="lighter";ctx.save();ctx.rotate(t*.012);ctx.fillStyle=c.c;for(i=0;i<18;i++){ctx.globalAlpha=.35;ctx.rotate(.349);ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(130*pu,0);ctx.lineTo(0,8);ctx.fill()}ctx.restore();ctx.globalAlpha=1;ctx.strokeStyle=c.c;for(i=0;i<3;i++){ctx.globalAlpha=.5-i*.12;ctx.beginPath();ctx.arc(0,0,60+i*14+sw*3,0,6.3);ctx.stroke()}ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
g=ctx.createRadialGradient(0,0,4,0,0,44);g.addColorStop(0,"#fff");g.addColorStop(.6,c.c);g.addColorStop(1,c.e);ctx.fillStyle=f?"#fff":g;ctx.beginPath();ctx.arc(0,0,44*pu,0,6.3);ctx.fill();ctx.fillStyle="#2a0504";ctx.beginPath();ctx.moveTo(-26,0);ctx.quadraticCurveTo(0,-20,26,0);ctx.quadraticCurveTo(0,20,-26,0);ctx.fill();ctx.fillStyle=c.c;ctx.shadowColor=c.c;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(4,0,8,0,6.3);ctx.fill();ctx.shadowBlur=0}
ctx.restore()}

/* محرك الصوت الأصلي */
/* ===== AUDIO (Web Audio – synthesized, no files) ===== */
var AC=null,MG=null,MU=null,SG=null,NB=null,cT=0,cN=0,mKey='',mNx=0,mSt=0,mOn=false,mI=0;
function aInit(){if(AC)return;var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
try{AC=new C()}catch(e){AC=null;return}
MG=AC.createGain();MG.gain.value=muted?0:1;var cp=AC.createDynamicsCompressor();MG.connect(cp);cp.connect(AC.destination);
SG=AC.createGain();SG.gain.value=.6*SET.vs;SG.connect(MG);
var n=AC.sampleRate,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;NB=b;
var s=AC.createBufferSource();s.buffer=AC.createBuffer(1,1,22050);s.connect(AC.destination);s.start(0)}
function aUnlock(){aInit();if(AC&&AC.state!='running'&&AC.state!='closed'){var p=AC.resume();if(p&&p.catch)p.catch(function(){})}}
['touchstart','touchend','mousedown','keydown','click'].forEach(function(n){addEventListener(n,aUnlock,true)});
document.addEventListener('visibilitychange',function(){if(!AC)return;if(document.hidden){AC.suspend()}else aUnlock()});
function tn(f0,f1,d,ty,v,dl,out){var t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);
if(f1&&f1!=f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
o.connect(g);g.connect(out||SG);o.start(t);o.stop(t+d+.03)}
function ns(d,v,ft,f0,f1,dl,q,out){var t=AC.currentTime+(dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type=ft;f.Q.value=q||1;
f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);
s.connect(f);f.connect(g);g.connect(out||SG);s.start(t,Math.random()*.5);s.stop(t+d+.03)}
function pd(f,dl,d,v){var t=AC.currentTime+dl,o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*1.004;fl.type='lowpass';fl.frequency.value=1100;
g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.linearRampToValueAtTime(v*.7,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d);
o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(MU);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
function arp(fs,gap,ty,v,d){for(var i=0;i<fs.length;i++)tn(fs[i],0,d||.3,ty||'triangle',v||.25,i*gap)}
function sfx(n,a){if(!AC||muted||AC.state!='running')return;var t=AC.currentTime,i;
switch(n){
case'slash':ns(.15,.5,'bandpass',1200,3800,0,1.2);tn(420,140,.12,'sawtooth',.07);break;
case'hit':ns(.09,.65,'lowpass',3200,300,0,1);tn(190,55,.12,'square',.3);break;
case'kill':tn(320,70,.28,'triangle',.45);ns(.22,.45,'lowpass',2200,200,0,1);tn(900,1600,.14,'sine',.14,.05);break;
case'jump':tn(260,560,.13,'sine',.28);break;
case'djump':tn(420,900,.16,'sine',.24);ns(.12,.12,'highpass',2500,6000);break;
case'dash':ns(.2,.5,'bandpass',700,2600,0,.9);tn(300,120,.15,'sawtooth',.05);break;
case'land':ns(.07,.28,'lowpass',700,150);tn(130,55,.09,'sine',.3);break;
case'step':ns(.04,.07+Math.random()*.03,'lowpass',400+Math.random()*300,150);break;
case'hurt':tn(320,55,.38,'sawtooth',.4);ns(.28,.55,'lowpass',1800,150);tn(90,40,.3,'sine',.5);break;
case'over':[392,330,262,196].forEach(function(f,k){tn(f,f*.97,.5,'triangle',.3,k*.24)});tn(65,40,1.3,'sine',.5,.2);ns(1,.2,'lowpass',600,60,.2);break;
case'coin':if(t-cT>.9)cN=0;cT=t;var f=1318*Math.pow(1.06,Math.min(cN++,7));tn(f,f,.09,'sine',.22);tn(f*1.5,f*1.5,.16,'sine',.18,.065);break;
case'charge':tn(260+(a||0)*7,330+(a||0)*9,.14,'sine',.18);break;
case'heal':arp([523,659,784,1047,1319],.07,'triangle',.28,.4);ns(.6,.1,'highpass',5000,9000);break;
case'cast':ns(.38,.5,'bandpass',500,2800,0,1);tn(180,900,.3,'sawtooth',.14);tn(600,1200,.25,'sine',.14,.05);break;
case'pad':tn(180,720,.28,'sine',.4);tn(360,1100,.2,'triangle',.18,.04);break;
case'pogo':tn(320,720,.1,'sine',.3);ns(.06,.2,'bandpass',2000,3000);break;
case'warn':tn(880,880,.1,'square',.12);tn(880,880,.1,'square',.12,.17);break;
case'beam':ns(.6,.6,'bandpass',3200,700,0,.8);tn(120,100,.6,'sawtooth',.28);tn(60,50,.6,'sine',.5);break;
case'bossstart':tn(75,38,1.5,'sawtooth',.5);tn(55,40,1.2,'sine',.7);ns(1.2,.4,'lowpass',1400,80,0,1);tn(90,50,.5,'square',.25,.6);break;
case'wave':tn(95,35,.35,'sine',.7);ns(.25,.5,'lowpass',1500,120);break;
case'shot':tn(760,300,.22,'square',.12);ns(.15,.18,'bandpass',1500,500);break;
case'bossdie':ns(1.6,.9,'lowpass',3500,60,0,1);tn(140,28,1.4,'sine',.8);tn(220,50,1,'sawtooth',.25);arp([392,523,659,784,1047],.13,'triangle',.25,.6);break;
case'clear':arp([523,659,784,1047,1319,1568],.11,'triangle',.3,.5);tn(131,131,1.1,'sine',.25,.1);break;
case'win':arp([392,523,659,784,1047,784,1047,1319],.15,'triangle',.3,.6);tn(131,131,2,'sine',.3);tn(196,196,2,'sine',.2,.4);tn(262,262,2.2,'sine',.2,.9);break;
case'start':tn(330,660,.2,'sine',.3);tn(660,990,.3,'sine',.25,.1);break;
case'blip':tn(700,1000,.09,'sine',.25);break}}
/* music: slow generative ambience per level, faster battle loop for bosses */
var MS=[{r:110,s:[0,3,5,7,10],b:68},{r:98,s:[0,2,3,7,9],b:84},{r:123.47,s:[0,2,3,5,7,8,10],b:62},{r:92.5,s:[0,1,3,5,7,8,10],b:76},{r:87.31,s:[0,2,3,5,7,8,11],b:90}];
function nf(m,i){var n=m.s.length,o=Math.floor(i/n),k=((i%n)+n)%n;return m.r*Math.pow(2,(m.s[k]+12*o)/12)}
function mBus(){var t=AC.currentTime;if(MU){MU.gain.cancelScheduledValues(t);MU.gain.setTargetAtTime(0,t,.12)}MU=AC.createGain();MU.gain.value=.32*SET.vm*1.25;MU.connect(MG)}
function mStep(m,sd,bo,dl){var st=mSt,n=m.s.length,ci=[0,2,3,1][Math.floor(st/16)%4]%n,r=nf(m,ci);
if(st%16==0){var L=sd*16;pd(r,dl,L,.16);pd(r*1.5,dl,L,.1);pd(r*2,dl,L,.12);pd(r*3,dl,L,.06)}
if(bo){if(st%2==0){tn(160,42,.2,'sine',.9,dl,MU)}else ns(.04,.12,'highpass',7000,9000,dl,1,MU);
tn(r,r,sd*.9,'square',.09,dl,MU);
if([0,3,6,8,11,14][0]!=null&&[1,0,0,1,0,1,0,1][st%8]){mI=Math.max(0,Math.min(n+2,mI+[-2,-1,1,2][Math.floor(Math.random()*4)]));var f=nf(m,mI+n);tn(f,f,sd*.8,'triangle',.2,dl,MU)}}
else{if(st%8==0)tn(r,r,sd*6,'triangle',.28,dl,MU);
if([1,0,0,1,0,1,0,0][st%8]&&Math.random()<.78){mI=Math.max(0,Math.min(n+2,mI+[-2,-1,1,2][Math.floor(Math.random()*4)]));var f2=nf(m,mI+n);tn(f2,f2,sd*4,'sine',.24,dl,MU);tn(f2,f2,sd*4,'sine',.08,dl+sd*3,MU)}}}
function mTick(){if(!AC||AC.state!='running')return;var t=AC.currentTime,pl=(state=='PLAY'||state=='STORY')&&!paused&&!muted&&SET.vm>0;
if(!pl){if(mOn){mOn=false;if(MU){MU.gain.cancelScheduledValues(t);MU.gain.setTargetAtTime(0,t,.12)}}return}
var bo=!!(boss&&boss.active&&boss.hp>0),key=cur+(bo?'b'+boss.id:'a');
if(!mOn||key!=mKey){mOn=true;mKey=key;mBus();mNx=t+.08;mSt=0;mI=2}
var m=bo?bossTune(MS[cur]||MS[0],boss.id):MS[cur]||MS[0],sd=60/(m.b*(bo?1.5:1))/2;
if(mNx<t-.3)mNx=t+.05;
while(mNx<t+.3){mStep(m,sd,bo,mNx-t);mNx+=sd;mSt++}}

/* المناطق ونصوص القصة والسجلات من اللعبة الأصلية */
var L=[
{n:"مفترق الطرق المنسي",a:"#0a0d18",b:"#1a2540",f:"#0e1426",m:"#1b2a48",g:"#222f4d",e:"#7ea0d6",c:"#a9d4ff",k:"pillar",wx:"ash",orb:"#cfe3ff",bn:"الفارس الزائف",hp:14,bk:0},
{n:"المسار الأخضر",a:"#03120c",b:"#0d3a22",f:"#06231a",m:"#115232",g:"#15402a",e:"#5cf29a",c:"#b6ffd0",k:"tree",wx:"spore",mc:"bounce",bn:"سِدرة حارسة الحدود",hp:16,bk:1},
{n:"مدينة الدموع",a:"#050a1c",b:"#102a66",f:"#0a1a45",m:"#18397d",g:"#16306b",e:"#8fd8ff",c:"#d4f0ff",k:"lamp",wx:"rain",bn:"سيّد الأرواح",hp:20,bk:2},
{n:"أعماق البلّور",a:"#12061c",b:"#2d0e47",f:"#1d0a30",m:"#47176b",g:"#2f1049",e:"#f58bff",c:"#ffd1ff",k:"crystal",wx:"shard",mc:"dark",bn:"حارس البلّور",hp:24,bk:3},
{n:"عرش الوهج",a:"#200606",b:"#7a1a08",f:"#4a0d06",m:"#a6300c",g:"#5c1508",e:"#ffd23f",c:"#fff1a8",k:"spire",wx:"ember",mc:"beam",orb:"#ffcf5a",bn:"الوهج الأخير",hp:34,bk:4},
{n:"المحراب الأخير",a:"#0b0b12",b:"#2a2a3d",f:"#15151f",m:"#3a3a55",g:"#2a2a40",e:"#e8e8ff",c:"#ffffff",k:"spire",wx:"shard",mc:"beam",orb:"#dcdcff",bn:"ملك الصمت",hp:42,bk:0}];
L.push(
{n:"مرافئ الرماد",a:"#160d0a",b:"#59301d",f:"#2b1710",m:"#6b3820",g:"#4b2819",e:"#ff9b62",c:"#ffe0c2",k:"pillar",wx:"ember",mc:"beam",orb:"#ffb36d",bn:"حارس الرماد",hp:48,bk:0},
{n:"حدائق المرايا",a:"#07131b",b:"#174b55",f:"#0b2931",m:"#17606a",g:"#12434a",e:"#63e6dc",c:"#c6fffa",k:"crystal",wx:"spore",mc:"bounce",bn:"ملكة الانعكاس",hp:56,bk:1},
{n:"ما وراء الصمت",a:"#080812",b:"#29204a",f:"#151126",m:"#3d2e68",g:"#292044",e:"#c5a6ff",c:"#f1eaff",k:"spire",wx:"shard",mc:"dark",orb:"#b69cff",bn:"قلب المملكة",hp:68,bk:1}
);
var PRO=[
"تحت الجبال، حيث لا شمس ولا ذكرى، تُقيم المملكة المجوّفة مدنها من الحجر والضوء. ملوكها ارتدوا القناع كي يحموا وجوههم... وكى لا يرى أحد ما تحته.",
"وفي قلب المملكة كان «الوهج» — عينٌ من نورٍ معلّقة في السماء، تمنح الجميع دفئها وذكرى أسمائهم. لكن النور، كما كل شيء، بدأ يأكل نفسه.",
"جاء «ملك الصمت» بخطةٍ قاسية: ختم الوهج وكسر شعاعه. ساد الظلام على البلاد، وذابت ذاكرة الجميع كمومٍ في ماء. قالوا إنهم ناموا... لكن بعضهم نام واقفاً.",
"أنت استيقظتَ في مفترق الطرق المنسي، قناعك فارغ، ونصلك لا شيء سوى سيفك وحُزنٍ لا تملك سببه. انطلق — فالمملكة تنتظر من يتذكر."
];
var STORY=[
{n:"مفترق الطرق المنسي",ch:[
"أول ما رأيتَه كان لافتةً مكسورة. طريقٌ إلى الشمال يقود إلى الغابة الخضراء، وآخر إلى مدن الغرق الصامتة. والثالث... لا يظهر على أي خريطة أبداً.",
"على الحجر، حفرةٌ بيدٍ لا تملك جسداً: «إن كنت تقرأ هذا، فقد نسيتَ كل شيء. لا بأس — النسيان أول درجات الذكرى.»"],
bq:"ارجع... فالماضي لا يستحق أن يُرى.",
ep:["استعدتَ أول شظية من ذاكرة القناع: صورة طفلٍ يمسك يد فارس. ربما كنتَ يوماً أحد هؤلاء."]},
{n:"المسار الأخضر",ch:[
"الغابة تنفث أبواغها كأنها تتنفس نائمة. كل نبتة تحمل وجهاً منسيّاً، وكل صدى يهمس باسمك... اسمك الذي لا تعرفه.",
"سِدرة، حارسة الحدود، تحمل رمحها منذ زمنٍ لا تذكر. قالت: «لا يعبر حدود المملكة من لا يعرف لماذا عاد.»"],
bq:"أثبت أنك تستحق أن تتذكر، يا غريب.",
ep:["الغابة هدأت. أبواغها لم تعد تهمس باسمك... بل بحكايةٍ تُروى لأول مرة."]},
{n:"مدينة الدموع",ch:[
"المدينة تبكي منذ أن كُسر الوهج. المطر هنا لا يتوقف، والفوانيس الزرقاء تحمل أسماء الموتى بدل أسمائهم.",
"سيّد الأرواح يحوم فوق البحيرات، يجمع ما نسيه الأحياء. سألته عن قناعك... فأجاب ببكاءٍ من ضوء."],
bq:"قناعك فارغ... كقناعي. تشابهنا يا صديقي.",
ep:["المطر توقف لدقيقة واحدة. الفوانيس أضاءت بأسماء جديدة — أسماء من نسيهم الجميع سواك."]},
{n:"أعماق البلّور",ch:[
"في الأعماق، البلّور يتذكر كل ما يمر فوقه. تمشي فترى انعكاسك متأخراً خطوة... كأنه يتوقف ليقول شيئاً.",
"على الجدار حُفر: «ما يراه البلّور، لا ينساه أبداً.» وحارس الزهرة المعدنية لا يتحرك إلا حين تتحرك أنت."],
bq:"انظر إليّ جيداً — أنا أول ما نسيتَه عن نفسك.",
ep:["البلّور صار شفافاً. رأيتَ انعكاسك يبتسم أولاً بك."]},
{n:"عرش الوهج",ch:[
"الدرجات مصنوعة من زجاجٍ محترق. فوقها يلفح «الوهج الأخير» — ما تبقى من عين الشمس، يحرق من يقترب ويمنحه الحقيقة دفعةً واحدة.",
"هنا أدركتَ أن الصمت لم يكن يخفي سراً... بل كان يخفي نوراً أكبر من احتماله."],
bq:"أنا النور الذي رفض أن ينسى. اقترب، واحترق معي!",
ep:["الوهج خمد. الصمت صار أثقل... لكنه لم يعد وحيداً."]},
{n:"المحراب الأخير",ch:[
"بيت الصلاة الأخير، حيث لم يبقَ أحدٌ ليصلي. الشموع معلّقة في الهواء كأن الزمن توقف عند آخر أنفاسه.",
"ملك الصمت يقف أمام المذبح، تاجه من شوك. لم يهاجمك... بل سألك: «هل تعود بذاكرتك، أم تعود لتُنهي ما بدأناه؟»"],
bq:"كنت أتمنى أن تنسى. لكنك عدت... إذن فانتهِ.",
ep:["المذبح فارغ الآن. تركتَ التاج على الحجر، وأخذتَ منه شيئاً واحداً: وعداً."]},
{n:"مرافئ الرماد",ch:[
"الرماد لا يسقط من السماء، بل يصعد إليها. الميناء المحترق يحمل سفنٍ لم تغادر قط، وعمال أشباح يحملون صناديق فارغة.",
"فارس الرماد يزعم أنه يحرس ميناءً لا وجود له. قلت له إنك بحّار... فابتسم وقال: «كلنا كنا بحّارة هنا.»"],
bq:"البحر هنا قرر أن ينسى. سأرافقك في رحلتك الفارغة.",
ep:["الرماد توقف عن الصعود. سفينة واحدة انطلقت من الميناء... بلا بحّار."]},
{n:"حدائق المرايا",ch:[
"الحدائق تعكس سماءً لم تعد موجودة. كل مرآة تُريك نسخةً منك أفضل منك... ثم تبتسم بوجوهٍ ليست لك.",
"سيدة المرايا تمشي على الماء الراكد. قالت: «الأناقة كذبة جميلة. مرآتي الوحيدة التي لم تكذب عليّ هي التي كسرتها.»"],
bq:"انكسرتُ لأرى ما وراء ظلي. ورأيتك أنت.",
ep:["انكسرت آخر مرآة. المرايا الآن تعكس السماء فقط — بلا وجوه، بلا أكاذيب."]},
{n:"ما وراء الصمت",ch:[
"بعد آخر جدار، لا يوجد شيء — لا ظلام ولا نور، فقط صمتٌ له صوت. هنا بُنيت المملكة، وهنا سُلبت منها.",
"الملك المجهول ينتظر على العرش المكسور. إن رفعتَه، تعود الذاكرة للجميع... وإن ضربته، يبقى الصمت ملكاً وحيداً."],
bq:"حاولتُ أن أحميهم من النور. وأنت تحاول أن تُعيدهم إليه. فمن نحن الاثنان؟",
ep:["انكسر التاج. المملكة تفتح عيونها... لكن ذاكرتها بحاجة إليك مرة أخرى."]}
];
var ENDN=[
"رفعتَ التاج، فانكسر بين يديك كالزجاج اليابس. الصمت تطاير غباراً، وسقط عن كتفه الثقيل.",
"المملكة فتحت عيونها ببطء: أولاً الفوانيس، ثم الأبواب، ثم الأسماء. لكن الأسماء كانت رذاذاً — لا تكفي لتشكل وجهاً.",
"قامتَ في قاعةٍ فارغة، وقناعك ما زال فارغاً. أدركتَ الحقيقة: لستَ من سيُحييهم بلستَ من سيُذكّرهم بأنهم كانوا.",
"ابتسمتَ ابتسامةً أولى منذ أن استيقظتَ، وخرجتَ مع أول شعاعٍ كسير يتسرب من أسقف المملكة."
];
var ENDN2="لكن تسع شظايا من الذاكرة لا تزال تنتظر صاحبها. اجمعها كاملة... فبعض الأسرار لا تُروى إلا للذاكرة الكاملة.";
var ENDT=[
"لم تنكسر الشمس هذه المرة... بل انفتحت. رفعتَ التاج، فانصهر في يديك نوراً يعود لأصحابه.",
"تسع شظايا التأمّت في قناعك، وصار فيه وجه — وجه طفلٍ يمسك يد فارس، يتذكر الآن كل خطوةٍ مشيتها.",
"المملكة استيقظت دفعةً واحدة: الفوانيس بأسمائها، والغابة بحكاياتها، والمدينة بمطرها الذي توقف أخيراً، والميناء بسفينةٍ تجد بحّارها.",
"وأنت، يا آخر الحرس، لم تعد فارغاً. صرتَ ذاكرةً تمشي — وتحتها، لأول مرة، ابتسامة."
];

/* ---------- السجلات ---------- */
var CXE=[
{t:"المملكة المجوّفة",art:"pro",u:function(){return 1},
b:"مملكة بُنيت تحت الجبال حيث لا شمس. ارتدى سكانها القناع ليستروا وجوههم، فصار القناع جزءاً منهم حتى نسيوا ما تحته. عاصمتها كانت معلّقة حول «الوهج»، عين نورٍ تُعطيهم الدفء والأسماء."},
{t:"نظام القناع",art:"mask",u:function(){return 1},
b:"القناع ليس وجهاً بل وعداً: من يرتدئه يُسلّم صاحبه لخدمة المملكة، ومن يخلعه يُعلن أن ذاكرته صارت ملكاً للجميع. الفارس الأبيض هو من يرتدي القناع بعد أن يسقط صاحبه — ولا يلبسه أحدٌ مرتين."},
{t:"شظايا الذاكرة",art:null,u:function(){return shCount()>=1},
b:"حين كُسر الوهج تفتتت ذاكرة المملكة إلى شظايا حملتها الريح. من يجمعها يستطيع أن يقرأ ما نسيه الجميع: أسماء، ووجوه، وجرائمًا، وعشقاً. تسع شظايا... وتحتها سرٌّ واحد."},
{t:"مفترق الطرق المنسي",art:"ch0",u:function(){return !!SHD[0]},
b:"المفترق أول ما يستيقظ عنده التائه. حُفرت عليه رسالة من يدٍ بلا جسد: «النسيان أول درجات الذكرى». من هنا يتفرع الطريق إلى ثلاث حقيقة، ويختار كل مسافر حقيقةً واحدة لا يتراجع عنها."},
{t:"المسار الأخضر",art:"ch1",u:function(){return !!SHD[1]},
b:"غابة من الفطر العملاق يتنفّسها أهلها البواغ. تُسمّى الحدود لأن ما بعدها لم يعد جزءاً من المملكة — أو هكذا أراد حارسها أن يعتقد. سِدرة لا تقاتل إلا من يعرف سبب قدومه."},
{t:"مدينة الدموع",art:"ch2",u:function(){return !!SHD[2]},
b:"مدينة غرقت في مطرها الخاص منذ لحظة كسر الوهج. الفوانيس الزرقاء تحمل أسماء الموتى لأن الأحياء نسوا أن ينادوهم. سيّد الأرواح يجمع ما نسيه الناس ويُعيده في قوارير من ضوء."},
{t:"أعماق البلّور",art:"ch3",u:function(){return !!SHD[3]},
b:"البلّور هنا ليس حجراً بل ذاكرة معدنية. يُسجّل كل من يمر فوقه ويعيده كما رآه — متأخراً خطوة دائماً. يقولون إن حارس الزهرة المعدنية هو أول ما نسيه الفارس عن نفسه."},
{t:"عرش الوهج",art:"ch4",u:function(){return !!SHD[4]},
b:"الوهج كان عيناً للشمس تحت الأرض، ومنحاها للجميع الأسماء والدفء. حين بدأت تأكل نفسها، صار ما تبقى منها يحرق ويكشف الحقيقة معاً. من يجلس على عرشها يرى كل شيء بلا قناع."},
{t:"المحراب الأخير",art:"ch5",u:function(){return !!SHD[5]},
b:"آخر بيتٍ للصلاة، تُرك كما هو حين أُغلقت الأبواب. ملك الصمت وقف هنا بين المذبح والتاج، يختار بين نورٍ يقتل أو ظلامٍ ينسى. لم يكن شرّاً... بل كان متعباً."},
{t:"مرافئ الرماد",art:"ch6",u:function(){return !!SHD[6]},
b:"الميناء الذي لم يغادر منه أحد. الرماد هنا يصعد بدل أن يسقط، والعاملون يحملون صناديق فارغة منذ لحظة السقوط. يقولون إن الفارس كان بحّاراً قبل أن يكون فارساً."},
{t:"حدائق المرايا",art:"ch7",u:function(){return !!SHD[7]},
b:"حدائق ماءٍ راكد تعكس سماءً لا وجود لها. كل مرآة تُظهر نسخةً أفضل من صاحبها حتى تكذب. سيدة المرايا كسرت مرآتها الوحيدة الصادقة لترى ما وراء ظلها — فرأيت الفارس."},
{t:"ما وراء الصمت",art:"ch8",u:function(){return !!SHD[8]},
b:"ما بعد آخر جدار لا يُوصف: لا ظلام ولا نور، بل صمتٌ له صوت. هنا وُلدت المملكة و هنا سُلبت. العرش المكسور ينتظر من يرفع التاج — أو يكسره نهائياً."},
{t:"الفرسان الأوائل",art:"vessels",u:function(){return !!HRX.ach.boss_one},
b:"أول من ارتدوا القناع كانوا فرساناً بلا أسماء، يُملأون بروح المملكة حين يسقط صاحبهم. تدرّج الأمر حتى صار القناع وعاءً، والوعاء واجباً، والواجب بديلاً عن الذاكرة."},
{t:"طاعون الضوء",art:"plague",u:function(){return !!HRX.ach.chapter_9},
b:"لم يكن كسر الوهج فعلاً عشوائياً: كان ختماً لطاعونٍ من الضوء كان يبتلع الأسماء واحدةً تلو الأخرى. ملك الصمت اضطر أن يُطفئ الشمس كي يُبقي الناس... بحرمانهم من أن يعرفوا من هم."},
{t:"قبل السقوط",art:"gcit",u:function(){return !!HRX.ach.coin_25},
b:"قصر النور في أيامه: درجات من زجاجٍ ملوّن، وألف قناعٍ يضحك تحت قبةٍ ذهبية. لو عاد أحدُ السكان لرآه، لبكى — لا لأنه نسيه، بل لأنه يتذكر كم كان جميلاً حين سقط."},
{t:"الميناء المحترق",art:"ghar",u:function(){return !!HRX.ach.combo_5},
b:"الليل الذي اشتعلت فيه السفن لم يحترق فيه بحّار واحد: أُخلي الميناء بالكامل كي لا يُحمل أحدٌ بعيداً عن المملكة. الرماد الذي يصعد اليوم هو أنفاسهم الأخيرة، ما زالت تبحث عن وجه."},
{t:"السماء المكسورة",art:"gsky",u:function(){return !!HRX.ach.combo_12},
b:"فوق المملكة كانت قبّةٌ من نور يُسمّونها السماء. حين كُسرت انكسر معها الاتجاه: صار الرأس أسفل والذاكرة أعلى. من يرفع عينيه إلى الشقّ يرى وجهه الحقيقي للحظة واحدة."},
{t:"ذاكرة كاملة",art:"endtrue",u:function(){return shCount()>=9},
b:"حين تُجمع التسع شظايا تعود الذاكرة كاملة: الاسم، والوجه، والسبب. عندها فقط يستطيع الفارس أن يختار — لا بين النور والظلام، بل بين أن ينسى الجميع أو يُذكّرهم على الأبد."},
{t:"الفارس الزائف",art:"boss0",u:function(){return sv>0},
b:"حارس المفترق الذي يرتدي قناع فارسٍ سقط قبله، يقاتل ببلّةٍ ثقيلة وقفزاتٍ غاشمة ويعتقد أنه لا يزال في مهمته. آخر ما قاله: «ارجع... فالماضي لا يستحق أن يُرى.»"},
{t:"سِدرة حارسة الحدود",art:"boss1",u:function(){return sv>1},
b:"حشرةٌ محنّحة تحرس حدود المملكة برمحها منذ زمنٍ لا تذكر، لا تقاتل إلا من يعرف سبب قدومه. قالت للفارس: «أثبت أنك تستحق أن تتذكر، يا غريب.»"},
{t:"سيّد الأرواح",art:"boss2",u:function(){return sv>2},
b:"كائنٌ من ضوءٍ أزرق يحوم فوق بحيرات مدينة الدموع، يجمع ما نسيه الأحياء ويحفظه في قوارير. قناعه فارغ كالفارس: «تشابهنا يا صديقي.»"},
{t:"حارس البلّور",art:"boss3",u:function(){return sv>3},
b:"فتىٌ من بلّورٍ متوهّج لا يتحرك إلا حين تتحرك أنت، ينساب في الهواء ويسقط شظايا حادة من السماء. ما يراه البلّور، لا ينساه أبداً."},
{t:"الوهج الأخير",art:"boss4",u:function(){return sv>4},
b:"ما تبقى من عين الشمس تحت الأرض: قرصٌ ناريّ بعينٍ سوداء في المركز، يبث أعمدةً من نورٍ قاتل وشراراتٍ دائرية. صرخ عند مواجهته: «أنا النور الذي رفض أن ينسى!»"},
{t:"ملك الصمت",art:"boss5",u:function(){return sv>5},
b:"ملكٌ بقناعٍ أبيض يقف أمام المذبح الأخير بتاجٍ من شوك. لم يهاجم أولاً بل سأله إن كان عاد بذاكرته: «كنت أتمنى أن تنسى. لكنك عدت... إذن فانتهِ.»"},
{t:"حارس الرماد",art:"boss6",u:function(){return sv>6},
b:"عمال الميناء المحترق لم يناموا منذ لحظة السقوط، يحملون صناديقهم الفارغة والرماد يصعد بدل أن يسقط. قال: «كلنا كنا بحّارة هنا.»"},
{t:"ملكة الانعكاس",art:"boss7",u:function(){return sv>7},
b:"تتجول على الماء الراكد في حدائق المرآة، تعكس نسخاً أفضل من أصحابها ثم تبتسم بوجوهٍ ليست لهم. كسرت مرآتها الوحيدة الصادقة: «ورأيتك أنت.»"},
{t:"قلب المملكة",art:"boss8",u:function(){return sv>8},
b:"ما وراء آخر جدار: عرشٌ مكسور وملكٌ هائل يقاتل في نصفين — شبحٌ يتنقل ثم غضبانٌ يدمّر الأرض. «حاولتُ أن أحميهم من النور. وأنت تحاول أن تُعيدهم إليه. فمن نحن الاثنان؟»"}
];


/* ===== توسعة الصوت: سلاح/عدو/زعيم/منطقة/أحداث ===== */
MS.push({r:82.41,s:[0,2,3,6,7,10],b:72},{r:130.81,s:[0,2,4,6,7,9,11],b:66},{r:103.83,s:[0,1,4,5,7,8,11],b:80},{r:77.78,s:[0,1,3,6,8,10],b:58});
function bossTune(m,id){var k=1+((id*5)%7-3)*.035;return{r:m.r*k,s:m.s,b:m.b+(id%4)*7}}
var sfx0=sfx,lastSfx={};
sfx=function(n,a){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;var now=AC.currentTime;if(lastSfx[n]&&now-lastSfx[n]<.035)return;lastSfx[n]=now;
 switch(n){
 case's_swift':ns(.09,.4,'highpass',2600,7000);tn(700,300,.08,'triangle',.08);break;
 case's_heavy':ns(.26,.6,'lowpass',1400,200);tn(150,60,.24,'sawtooth',.16);break;
 case's_soul':ns(.16,.3,'bandpass',900,3000);tn(520,1040,.18,'sine',.16);tn(780,1560,.14,'sine',.08,.03);break;
 case's_needle':tn(1300,500,.1,'sawtooth',.07);ns(.12,.35,'bandpass',3500,1800,0,3);break;
 case's_fang':ns(.06,.35,'highpass',4000,8000);tn(1500,900,.05,'square',.06);tn(1900,1200,.05,'square',.05,.04);break;
 case's_anchor':tn(80,35,.4,'sine',.6);ns(.35,.6,'lowpass',900,90);tn(200,90,.2,'square',.12,.05);break;
 case's_sun':ns(.22,.5,'bandpass',600,2400);tn(330,110,.2,'sawtooth',.14);break;
 case's_mirror':tn(1760,1760,.12,'sine',.12);tn(2637,2637,.16,'sine',.08,.02);ns(.1,.25,'highpass',3000,9000);break;
 case's_silence':tn(196,98,.3,'triangle',.3);ns(.18,.3,'bandpass',400,4000);tn(1175,587,.2,'sine',.1,.04);break;
 case's_nova':tn(150,600,.35,'sine',.35);ns(.4,.45,'bandpass',300,2500);break;
 case's_spikes':[0,.06,.12,.18].forEach(function(d){ns(.09,.4,'lowpass',2000,200,d);tn(120,70,.1,'square',.14,d)});break;
 case's_blades':arp([880,1109,1319],.05,'sawtooth',.07,.18);break;
 case's_rain':arp([1568,1319,1047,880],.06,'sine',.18,.3);break;
 case'parry':tn(1800,1800,.18,'square',.16);tn(2400,2400,.3,'sine',.22,.01);ns(.08,.5,'highpass',5000,8000);break;
 case'parryswing':ns(.07,.18,'highpass',1800,4000);break;
 case'block':tn(300,200,.1,'square',.18);ns(.05,.3,'highpass',3000,3000);break;
 case'perfect':arp([1047,1568,2093],.05,'sine',.2,.35);break;
 case'charged':tn(600,1400,.2,'sine',.2);break;
 case'break':ns(.5,.8,'lowpass',2500,100);tn(100,40,.4,'square',.25);break;
 case'chest':arp([523,784,1047,1568],.08,'triangle',.25,.35);ns(.12,.3,'lowpass',900,300);break;
 case'secret':arp([659,831,988,1319,1661],.12,'sine',.22,.6);break;
 case'quest':arp([523,659,784,659,1047],.1,'triangle',.26,.35);break;
 case'quest_new':arp([440,554,659],.09,'triangle',.2,.3);break;
 case'quest_step':arp([659,880],.08,'sine',.2,.25);break;
 case'levelup':arp([392,494,587,784,988,1175],.07,'triangle',.3,.45);break;
 case'ach':arp([784,988,1175,1568],.09,'sine',.2,.4);break;
 case'legend':arp([262,392,523,659,784,1047],.12,'triangle',.3,.8);tn(65,65,1.2,'sine',.4);break;
 case'pickup':tn(880,1320,.1,'sine',.2);break;
 case'buy':tn(988,988,.07,'square',.1);tn(1319,1319,.12,'square',.1,.07);break;
 case'anvil':tn(1200,1180,.25,'square',.14);tn(1210,1190,.25,'square',.14,.18);ns(.05,.6,'highpass',3000,3000,.18);break;
 case'equip':ns(.1,.25,'bandpass',1500,600);tn(440,660,.1,'sine',.18);break;
 case'skill':arp([440,660,880,1320],.06,'sine',.22,.3);break;
 case'bench':arp([392,494,587],.18,'sine',.2,.9);break;
 case'travel':ns(.6,.3,'bandpass',300,3000);arp([523,784,1047],.1,'sine',.2,.4);break;
 case'talk':tn(520,620,.07,'triangle',.18);tn(440,500,.07,'triangle',.16,.09);break;
 case'deny':tn(180,140,.16,'square',.14);break;
 case'combo':arp([784,1047,1319],.05,'square',.1,.15);break;
 case'ui':tn(900,1100,.04,'sine',.12);break;
 case'e_shot':tn(600,240,.18,'square',.09);break;
 case'e_heavy':tn(110,70,.25,'sawtooth',.2);break;
 case'e_jump':tn(200,420,.12,'square',.07);break;
 case'e_spore':ns(.25,.3,'lowpass',800,200);tn(160,110,.2,'sine',.25);break;
 case'e_ghost':tn(900,300,.4,'sine',.1);tn(915,310,.4,'sine',.1);break;
 default:
  if(n.indexOf('die_')==0){var t=n.slice(4),f={w:240,f:700,r:420,h:130,j:520,c:110,b:300,s:180,t:260,g:900,k:200,m:640,l:480,moth:1200}[t]||300;tn(f,f*.35,.22,t=='f'||t=='g'||t=='moth'?'sine':t=='h'||t=='c'||t=='s'?'sawtooth':'square',.12,.03);ns(.1,.2,'bandpass',f*3,f);return}
  if(n.indexOf('roar_')==0){var k=+n.slice(5),b=[55,180,130,95,70,48][k]||70;tn(b*1.6,b*.6,.9,k==1||k==2?'triangle':'sawtooth',.3);tn(b*2.4,b,.6,'square',.1,.12);ns(.9,.35,'bandpass',b*12,b*3,0,k==3?6:1);return}
  if(n.indexOf('amb_')==0){var r=+n.slice(4),m=MS[r]||MS[0];arp([m.r*2,m.r*3,m.r*4],.22,r==3||r==7?'sine':'triangle',.16,.9);return}
  sfx0(n,a)}};
Bus.on('levelup',function(e){sfx('levelup');toast('⬆ المستوى '+e.l+' — حصلت على نقاط تطوير','#ffe9a8')});
Bus.on('region',function(e){sfx('amb_'+e.r)});
function applyVol(){if(!AC)return;MG.gain.setTargetAtTime(muted?0:1,AC.currentTime,.02);SG.gain.setTargetAtTime(.6*SET.vs,AC.currentTime,.02);if(MU)MU.gain.setTargetAtTime(.4*SET.vm,AC.currentTime,.05)}
function toggleMute(){muted=!muted;Store.set('hr_mute',muted?'1':'0');aUnlock();applyVol();if(!muted)sfx('blip')}

/* ===== DATA: المناطق، المعدات، المهارات، الأعداء، الزعماء، المهام ===== */
var NR=9,RW=4800,RH=1400,FLOOR=900,COLS=3;
/* موقع كل منطقة في شبكة العالم (عمود، صف) */
var RPOS=[[1,1],[0,1],[2,1],[2,2],[2,0],[1,0],[0,2],[1,2],[0,0]];
function rox(i){return RPOS[i][0]*RW}function roy(i){return RPOS[i][1]*RH}
function regionAt(x,y){var c=clamp(x/RW|0,0,2),r=clamp(y/RH|0,0,2);for(var i=0;i<NR;i++)if(RPOS[i][0]==c&&RPOS[i][1]==r)return i;return 0}
/* الروابط: a,b مناطق ؛ v=رأسي ؛ g=شرط البوابة */
var LINKS=[
{a:1,b:0,g:null},{a:0,b:2,g:'boss:1'},{a:8,b:5,g:'boss:7'},{a:5,b:4,g:'boss:4'},{a:6,b:7,g:'boss:6'},{a:7,b:3,g:'boss:7'},
{a:8,b:1,v:1,g:'boss:7'},{a:1,b:6,v:1,g:'boss:5'},{a:5,b:0,v:1,g:'boss:5'},{a:0,b:7,v:1,g:'boss:7'},{a:4,b:2,v:1,g:'boss:3'},{a:2,b:3,v:1,g:'ab:pound'}];
var ABIL={pound:{n:'الضربة الأرضية',d:'في الهواء: اضغط أسفل + اندفاع. تحطّم الأرضيات المتشققة.'},claw:{n:'مخالب التسلّق',d:'التصق بالجدران المضيئة واقفز عنها.'},soul:{n:'الاندفاع الروحي',d:'يعبر اندفاعك الحواجز البنفسجية.'},glide:{n:'أجنحة العباءة',d:'استمر بضغط القفز أثناء السقوط لتحلّق.'},lantern:{n:'فانوس الذاكرة',d:'يبدد ظلام الأعماق.'}};
var RAR={common:{n:'عادي',en:'Common',c:'#cbd5e1',up:3,b:{},sell:15},uncommon:{n:'غير شائع',en:'Uncommon',c:'#4ade80',up:4,b:{crit:.02},sell:40},rare:{n:'نادر',en:'Rare',c:'#60a5fa',up:5,b:{energyHit:2},sell:90},epic:{n:'ملحمي',en:'Epic',c:'#c084fc',up:5,b:{dmg:.05},sell:180},legendary:{n:'أسطوري',en:'Legendary',c:'#fb923c',up:6,b:{crit:.04,xpMult:.08},sell:400},mythic:{n:'خرافي',en:'Mythic',c:'#f87171',up:7,b:{dmg:.08,coinMult:.15},sell:900}};
var SLOTS={weapon:'السلاح',spell:'التعويذة',mask:'القناع',armor:'الدرع',ring1:'خاتم ١',ring2:'خاتم ٢',relic:'الأثر'};
/* عنصر: s=الفتحة، p=السعر، st=الإحصائيات */
var IT={};
function it(id,s,n,rar,p,d,st,x){IT[id]={id:id,s:s,n:n,rar:rar,p:p,d:d,st:st||{}};if(x)for(var k in x)IT[id][k]=x[k]}
/* الأسلحة: dmg الضرر، cd إطارات التعافي، reach المدى، kb الدفع، combo عدد الضربات، fx */
it('w_old','weapon','نصل الحرس القديم','common',0,'السيف الأول: متوازن في كل شيء.',{},{dmg:10,cd:16,reach:86,kb:7,combo:3,snd:'slash',col:'#ffffff'});
it('w_swift','weapon','نصل الريح','uncommon',140,'سريع جداً، ضرره أقل، سلسلة من أربع ضربات.',{crit:.03},{dmg:7,cd:10,reach:70,kb:4,combo:4,snd:'s_swift',col:'#b6ffd0'});
it('w_great','weapon','مطرقة الفارس الزائف','rare',320,'بطيئة لكنها ساحقة، تدفع الأعداء وتكسر الدروع.',{},{dmg:22,cd:30,reach:96,kb:13,combo:2,snd:'s_heavy',col:'#ffd9a0',breaker:1});
it('w_soul','weapon','سيف الأرواح','rare',380,'ضرر روحي يخترق الدروع، ويطلق موجة روح في الضربة الأخيرة.',{energyHit:4},{dmg:10,cd:17,reach:90,kb:6,combo:3,snd:'s_soul',col:'#9ad0ff',soul:1,wave:1});
it('w_needle','weapon','إبرة سِدرة','epic',0,'مدى طويل جداً. مكافأة حارسة الحدود.',{},{dmg:11,cd:15,reach:128,kb:5,combo:3,snd:'s_needle',col:'#d4ffe4'});
it('w_fang','weapon','أنياب البلّور','epic',900,'خنجران سريعان وحرجان.',{crit:.18,critDmg:.3},{dmg:8,cd:9,reach:66,kb:3,combo:5,snd:'s_fang',col:'#ffd1ff'});
it('w_anchor','weapon','مرساة الرماد','epic',0,'أثقل سلاح في المملكة. تهز الأرض مع الضربة الأخيرة.',{},{dmg:28,cd:34,reach:104,kb:15,combo:2,snd:'s_anchor',col:'#ff9b62',breaker:1,quake:1});
it('w_sun','weapon','سيف الوهج','legendary',0,'ضربات حارقة تترك ناراً على العدو.',{},{dmg:16,cd:16,reach:94,kb:8,combo:3,snd:'s_sun',col:'#ffd23f',burn:1});
it('w_mirror','weapon','شفرة المرآة','legendary',0,'تنعكس بها المقذوفات بضعف قوتها.',{parry:4,reflect:1},{dmg:13,cd:13,reach:88,kb:6,combo:4,snd:'s_mirror',col:'#c6fffa'});
it('w_silence','weapon','حدّ الصمت','mythic',0,'النصل الأخير. ضربته الثالثة تفجّر هالة صمت.',{crit:.12,energyHit:3},{dmg:20,cd:14,reach:100,kb:9,combo:3,snd:'s_silence',col:'#e8e8ff',nova:1,soul:1});
/* التعاويذ (زر القدرة) */
it('s_bolt','spell','رمح الروح','common',0,'التعويذة الأصلية: قذيفة روح تخترق الأعداء.',{},{cost:33,snd:'cast'});
it('s_nova','spell','انفجار الروح','rare',350,'حلقة طاقة حولك تضرب كل الجهات.',{},{cost:45,snd:'s_nova'});
it('s_spikes','spell','أشواك الأعماق','epic',600,'أشواك تنطلق على الأرض في الاتجاهين.',{},{cost:40,snd:'s_spikes'});
it('s_blades','spell','أنصال حارسة','epic',0,'ثلاثة أنصال تلاحق أقرب عدو.',{},{cost:40,snd:'s_blades'});
it('s_rain','spell','مطر الشظايا','legendary',0,'شظايا نور تهطل أمامك.',{},{cost:55,snd:'s_rain'});
/* الأقنعة */
it('m_empty','mask','القناع الفارغ','common',0,'قناعك الأول.',{});
it('m_hunter','mask','قناع الصياد','uncommon',180,'+8% ضربة حرجة.',{crit:.08});
it('m_guard','mask','قناع الحارس','rare',260,'+1 قلب.',{hp:1});
it('m_sage','mask','قناع الحكيم','epic',500,'+25% ضرر التعاويذ و+20 طاقة.',{spellDmg:.25,energy:20});
it('m_moth','mask','قناع العثة','epic',0,'+45% تجميع العملات والخبرة +15%.',{coinMult:.45,xpMult:.15});
it('m_sun','mask','قناع الشمس','legendary',0,'+15% ضرر، +1 قلب.',{dmg:.15,hp:1});
it('m_heart','mask','قناع قلب المملكة','mythic',0,'+2 قلب، +20% ضرر، +30 طاقة.',{hp:2,dmg:.2,energy:30});
/* الدروع */
it('a_cloak','armor','عباءة الرحّال','common',0,'عباءتك الأصلية.',{});
it('a_leather','armor','درع اليرقة','uncommon',220,'+1 قلب.',{hp:1});
it('a_crystal','armor','صدرية البلّور','rare',450,'12% صدّ تلقائي و+15 طاقة.',{block:.12,energy:15});
it('a_ash','armor','درع الرماد','epic',0,'مقاومة عالية لضربات الزعماء الثقيلة.',{heavyRes:.6,hp:1});
it('a_mirror','armor','رداء المرآة','legendary',1400,'نافذة صد أطول ومناعة أطول بعد الإصابة.',{parry:4,iframes:20,hp:1});
/* الخواتم */
it('r_coin','ring','خاتم الجامع','common',90,'+20% عملات.',{coinMult:.2});
it('r_soul','ring','خاتم الروح','uncommon',160,'+4 طاقة لكل ضربة.',{energyHit:4});
it('r_swift','ring','خاتم الريح','uncommon',200,'+8% سرعة.',{move:.08});
it('r_crit','ring','خاتم العين','rare',300,'+10% حرج و+25% ضرر حرج.',{crit:.1,critDmg:.25});
it('r_reach','ring','خاتم الصدى','rare',320,'+18% مدى السلاح.',{reach:.18});
it('r_blood','ring','خاتم الدم','epic',650,'10% فرصة استعادة قلب عند القتل.',{lifeSteal:.1});
it('r_dash','ring','خاتم البرق','epic',0,'اندفاع أطول وتعافٍ أسرع.',{dashLen:2,dashCd:6});
it('r_king','ring','خاتم ملك الصمت','legendary',0,'+12% ضرر و+12% تسارع هجوم.',{dmg:.12,spd:.12});
/* الآثار السحرية */
it('x_compass','relic','بوصلة التائه','uncommon',0,'تكشف صناديق المنطقة على الخريطة.',{compass:1});
it('x_lantern','relic','فانوس قديم','rare',0,'يوسّع ضوءك ويزيد الطاقة.',{energy:15,light:1});
it('x_tear','relic','دمعة المدينة','rare',0,'الشفاء أسرع بكثير.',{healSpeed:.4});
it('x_prism','relic','موشور البلّور','epic',0,'+30% ضرر التعاويذ.',{spellDmg:.3});
it('x_feather','relic','ريشة العثة','epic',0,'تفادٍ مثالي أسهل ومكافأته أكبر.',{perfect:5});
it('x_ember','relic','جمرة أبدية','legendary',0,'+10% ضرر، وتحترق الأعداء عند الصد.',{dmg:.1,parryBurn:1});
it('x_eye','relic','عين الوهج','legendary',0,'+20% خبرة و+10% ضرر حرج.',{xpMult:.2,crit:.1});
it('x_crown','relic','شوكة التاج','mythic',0,'تعود للحياة مرة واحدة كل استراحة.',{revive:1,hp:1});
var RELICS=Object.keys(IT).filter(function(k){return IT[k].s=='relic'});
var CONS={potion:{n:'قارورة شفاء',p:35,d:'تعيد قلبين.',max:9},ether:{n:'قارورة روح',p:30,d:'تملأ الطاقة.',max:9},ore:{n:'خام شاحب',p:60,d:'لترقية الأسلحة.',max:99,sell:25},
dust:{n:'غبار بلّوري',d:'غنيمة تُباع.',sell:20,max:999},spore:{n:'عيّنة أبواغ',d:'يحتاجها العشّاب.',sell:8,max:999},ember:{n:'جمرة متحجرة',d:'غنيمة ثمينة.',sell:35,max:999},tear:{n:'دمعة متجمدة',d:'تُجمع من مدينة الدموع.',sell:15,max:999},shell:{n:'صدفة قديمة',d:'تُباع للتاجر.',sell:12,max:999}};
/* مهارات: br الفرع ، cost نقاط لكل مستوى ، req متطلبات ، st لكل مستوى */
var BR_N={atk:'⚔ الهجوم',def:'🛡 الدفاع',mov:'🌀 الحركة',spi:'✦ الطاقة الروحية',spc:'★ القدرات الخاصة'};
var SK={};
function sk(id,br,n,max,cost,d,st,req,lv){SK[id]={id:id,br:br,n:n,max:max,cost:cost,d:d,st:st,req:req||{},lv:lv||1}}
sk('blade','atk','صقل النصل',5,1,'+8% ضرر السيف',{dmg:.08});
sk('tempo','atk','إيقاع سريع',3,1,'-7% وقت التعافي بين الضربات',{spd:.07},{blade:1});
sk('keen','atk','عين حادة',4,1,'+4% ضربة حرجة',{crit:.04},{blade:2},4);
sk('finisher','atk','ضربة الختام',3,2,'+25% ضرر الضربة الأخيرة في السلسلة',{finisher:.25},{tempo:1},6);
sk('charge','atk','شحنة كاملة',3,2,'+35% ضرر الهجوم المشحون وشحن أسرع',{charge:.35},{keen:1},8);
sk('vigor','def','صلابة',4,2,'+1 قلب',{hp:1});
sk('grace','def','مهلة النجاة',3,1,'+12 إطار مناعة بعد الإصابة',{iframes:12},{vigor:1});
sk('guard','def','حارس متقن',3,1,'+3 إطارات لنافذة الصد',{parry:3},{vigor:1});
sk('ward','def','ختم الزعماء',3,2,'25% تقليل ضرر الأشعة والموجات الثقيلة',{heavyRes:.25},{grace:1},7);
sk('shell','def','قشرة',3,2,'6% صدّ تلقائي',{block:.06},{ward:1},12);
sk('stride','mov','خطى خفيفة',4,1,'+5% سرعة الحركة',{move:.05});
sk('longdash','mov','اندفاع طويل',3,1,'اندفاع أطول',{dashLen:2},{stride:1});
sk('quickdash','mov','اندفاع متكرر',3,1,'تعافي الاندفاع أسرع',{dashCd:4},{longdash:1},4);
sk('airjump','mov','قفزة إضافية',1,3,'قفزة إضافية في الهواء',{jumps:1},{stride:2},6);
sk('slam','mov','زلزال',3,2,'+40% ضرر ونطاق الضربة الأرضية',{slam:.4},{longdash:1},5);
sk('reservoir','spi','خزّان الروح',4,1,'+20 طاقة قصوى',{energy:20});
sk('siphon','spi','امتصاص',3,1,'+8 طاقة عند هزيمة عدو',{energyKill:8},{reservoir:1});
sk('focus','spi','تركيز',3,1,'شفاء أسرع',{healSpeed:.18},{reservoir:1});
sk('arcane','spi','رمح أقوى',4,2,'+15% ضرر التعاويذ (بما فيها الهجوم البعيد)',{spellDmg:.15},{siphon:1},5);
sk('frugal','spi','اقتصاد الروح',2,2,'-10% تكلفة التعاويذ',{costRed:.1},{arcane:1},9);
sk('shadow','spc','ظل مثالي',3,1,'نافذة تفادٍ مثالي أوسع وإبطاء أطول',{perfect:3});
sk('counter','spc','ردّ قاتل',3,2,'+40% ضرر على العدو المترنّح',{counter:.4},{shadow:1},4);
sk('magnet','spc','جاذبية',2,1,'تجذب العملات من بعيد',{magnet:80});
sk('storm','spc','عاصفة الأنصال',1,3,'اضغط أسفل + قدرة: دوامة تضرب ما حولك',{storm:1},{counter:1},10);
sk('rebirth','spc','نفَس ثانٍ',1,4,'تنجو من ضربة قاتلة مرة كل استراحة',{revive:1},{shadow:2},15);
/* متجر الوعاء: ترقيات اللعبة الأصلية الستة كما هي */
var SH=[{n:"قلب إضافي",c:20,k:'h',m:2},{n:"قفزة إضافية في الهواء",c:35,k:'j',m:1},{n:"ضربة أقوى",c:30,k:'d',m:2},{n:"نصل الروح (سحر أقوى)",c:40,k:'w',m:2},{n:"اندفاع أسرع",c:45,k:'x',m:2},{n:"شفاء أرخص",c:35,k:'m',m:2}];
/* المتاجر: need = عدد الزعماء المهزومين لفتح العنصر */
var SHOPS={
general:{n:'دكّان المسافر',goods:['potion','ether','ore','r_coin','r_soul','a_leather','m_hunter'],upg:1},
smith:{n:'حدّاد الحدود',goods:['ore','w_swift','w_great','w_soul',['w_fang',4]],smith:1},
mask:{n:'صانعة الأقنعة',goods:['m_guard',['m_sage',3],'r_swift',['a_crystal',2],'potion']},
relic:{n:'تاجر الآثار',goods:['s_nova',['s_spikes',3],'r_crit','r_reach',['r_blood',4],['a_mirror',6,'e']],essence:1}};
/* الأعداء: الأنواع السبعة الأصلية + أنواع جديدة */
var EN={
w:{n:'زاحف',hp:20,v:1.2,dmg:1,w:32,h:30,xp:6,c:3},
f:{n:'طائر العتمة',hp:20,v:1.6,dmg:1,w:32,h:30,xp:7,c:3,fly:1},
r:{n:'قاذف',hp:20,v:1.2,dmg:1,w:32,h:30,xp:9,c:4},
h:{n:'ثقيل الأنياب',hp:45,v:1.6,dmg:1,w:36,h:30,xp:12,c:5},
j:{n:'قافز',hp:25,v:1.2,dmg:1,w:32,h:30,xp:8,c:4},
c:{n:'ناطح',hp:55,v:.65,dmg:2,w:40,h:30,xp:15,c:6},
b:{n:'منفجر',hp:18,v:.95,dmg:2,w:32,h:30,xp:11,c:4,fly:1},
s:{n:'حامل الدرع',hp:50,v:.8,dmg:1,w:34,h:40,xp:16,c:7},
t:{n:'زهرة السم',hp:35,v:0,dmg:1,w:34,h:34,xp:10,c:5},
g:{n:'طيف',hp:30,v:1,dmg:1,w:30,h:36,xp:14,c:5,fly:1},
k:{n:'فارس ضائع',hp:60,v:1.5,dmg:1,w:30,h:44,xp:22,c:9},
m:{n:'ساحر الصمت',hp:40,v:0,dmg:1,w:28,h:44,xp:20,c:8,fly:1},
l:{n:'متربص السقف',hp:28,v:1.8,dmg:1,w:30,h:26,xp:12,c:5},
moth:{n:'العثة الذهبية',hp:40,v:2.6,dmg:0,w:30,h:26,xp:60,c:60,fly:1,rare:1}};
var REG_EN=[['w','w','f','w','f'],['w','f','r','j','t','w'],['w','r','h','g','j','f'],['h','c','j','s','l','f'],['b','c','f','k','r','j'],['k','s','m','c','g','r'],['h','b','l','s','t','c'],['m','g','k','j','l','s'],['k','s','m','c','b','g','h','l']];
var DROP_REG=['shell','spore','tear','dust','ember','dust','ember','dust','ember'];
var AFFIX={swift:{n:'خاطف',v:1.4},armored:{n:'مصفّح',hp:1.6},volatile:{n:'متفجر'},vamp:{n:'ماصّ',hp:1.2},fury:{n:'غاضب',dmg:1}};
/* الزعماء: moves لكل مرحلة؛ art = رسم اللعبة الأصلي */
var BOSS=[
{n:'الفارس الزائف',art:0,hp:220,w:70,h:92,ph:[['leap','charge','leap'],['leap','charge','swipe','shock'],['leap','combo','charge','rain','swipe']],ab:'pound',items:['w_great'],xp:120,coins:60,ess:2},
{n:'سِدرة حارسة الحدود',art:1,hp:300,w:56,h:80,fly:1,ph:[['aim','aim','dive'],['aim','dive','swipe','charge'],['fan','dive','combo','thread','charge']],ab:'claw',items:['w_needle','s_blades'],xp:180,coins:70,ess:2},
{n:'سيّد الأرواح',art:2,hp:400,w:70,h:92,fly:1,ph:[['wave','tele','wave'],['wave','tele','orbs','summon'],['tele','orbs','rain','wave','tele']],ab:'soul',items:['x_tear'],xp:250,coins:90,ess:3},
{n:'حارس البلّور',art:3,hp:500,w:76,h:92,fly:1,ph:[['rain','rain','slam'],['rain','aim','slam','spikes'],['rain','beams','slam','spikes','swipe']],ab:'glide',items:['x_prism'],xp:330,coins:110,ess:3},
{n:'الوهج الأخير',art:4,hp:640,w:80,h:92,fly:1,ph:[['beams','ring'],['beams','ring','fan','rain'],['beams','ring','spiral','beams','dive']],ab:'lantern',items:['w_sun','x_eye'],xp:450,coins:140,ess:4},
{n:'ملك الصمت',art:5,hp:760,w:70,h:92,ph:[['charge','leap','swipe'],['charge','leap','combo','silence'],['combo','silence','leap','summon','beams','charge']],items:['r_king','w_silence'],xp:560,coins:170,ess:5},
{n:'حارس الرماد',art:6,hp:840,w:74,h:92,ph:[['charge','shock','leap'],['shock','combo','rain','charge'],['leap','shock','combo','spikes','rain']],items:['w_anchor','a_ash'],xp:650,coins:190,ess:5},
{n:'ملكة الانعكاس',art:7,hp:900,w:56,h:84,fly:1,ph:[['aim','combo','dive'],['clones','fan','swipe','dive'],['clones','thread','combo','beams','fan']],items:['w_mirror','s_rain'],xp:760,coins:220,ess:6},
{n:'قلب المملكة',art:8,hp:1200,w:84,h:92,fly:1,ph:[['fan','ring','tele','wave'],['charge','leap','shock','combo'],['spiral','beams','leap','summon','silence','charge','clones']],items:['m_heart','x_crown'],xp:1200,coins:400,ess:10},
/* زعماء سريون اختياريون */
{n:'ظلّ الفارس',art:'shadow',hp:380,w:30,h:46,opt:1,reg:0,ph:[['charge','swipe'],['combo','charge','aim','tele'],['combo','clones','charge','swipe','tele']],items:['r_dash'],xp:300,coins:150,ess:4},
{n:'أمّ الأبواغ',art:'spore',hp:460,w:110,h:80,opt:1,reg:1,ph:[['orbs','summon','shock'],['spikes','orbs','summon','shock'],['spikes','rain','summon','ring']],items:['m_moth','x_feather'],xp:340,coins:160,ess:4},
{n:'جامع النسيان',art:'collector',hp:820,w:64,h:96,fly:1,opt:1,reg:3,ph:[['tele','aim','summon'],['tele','ring','swipe','orbs'],['silence','tele','combo','spiral','summon']],items:['x_ember','x_lantern'],xp:700,coins:300,ess:8}];

/* ===== المهام والشخصيات والحوارات ===== */
/* خطوة: [النوع، الهدف، العدد، النص] — الأنواع: talk,boss,kill,collect,discover,chest,flag,challenge,secret */
var QU={};
function qu(id,kind,n,d,steps,rew,o){QU[id]={id:id,kind:kind,n:n,d:d,steps:steps,rew:rew};if(o)for(var k in o)QU[id][k]=o[k]}
var QK={main:'رئيسية',side:'جانبية',explore:'استكشاف',collect:'جمع',hunt:'صيد',secret:'سرية',boss:'زعيم'};
qu('m0','main','القناع الفارغ','استيقظتَ بلا ذاكرة. اسأل الحكيمة عند المقعد.',[['talk','elder',1,'تحدّث مع الحكيمة نَوى']],{xp:30,coins:20},{auto:1});
qu('m1','main','الفارس الزائف','حارس المفترق يمنع ذكراك الأولى. قاعته في أعلى الجسر شرقاً.',[['boss',0,1,'اهزم الفارس الزائف']],{xp:100,coins:40},{after:'m0'});
qu('m2','main','حارسة الحدود','سِدرة في المسار الأخضر غرباً تحمل ختم المدينة.',[['discover',1,1,'ادخل المسار الأخضر'],['boss',1,1,'اهزم سِدرة']],{xp:150,coins:60},{after:'m1'});
qu('m3','main','دموع المدينة','البوابة الشرقية فُتحت. سيّد الأرواح يجمع ما نسيه الأحياء.',[['discover',2,1,'ادخل مدينة الدموع'],['boss',2,1,'اهزم سيّد الأرواح']],{xp:200,coins:80},{after:'m2'});
qu('m4','main','ذاكرة البلّور','تحت المدينة أرضية متشققة: حطّمها بالضربة الأرضية.',[['discover',3,1,'انزل إلى أعماق البلّور'],['boss',3,1,'اهزم حارس البلّور']],{xp:260,coins:90},{after:'m3'});
qu('m5','main','عرش الوهج','ختم البلّور يفتح الممر الصاعد فوق المدينة.',[['discover',4,1,'اصعد إلى عرش الوهج'],['boss',4,1,'أطفئ الوهج الأخير']],{xp:340,coins:120},{after:'m4'});
qu('m6','main','ملك الصمت','المحراب الأخير غرب العرش.',[['discover',5,1,'ادخل المحراب الأخير'],['boss',5,1,'اهزم ملك الصمت']],{xp:420,coins:150},{after:'m5'});
qu('m7','main','الرماد الصاعد','فُتح الممر تحت المسار الأخضر إلى الميناء المحترق.',[['discover',6,1,'انزل إلى مرافئ الرماد'],['boss',6,1,'اهزم حارس الرماد']],{xp:500,coins:170},{after:'m6'});
qu('m8','main','المرآة الصادقة','شرق الميناء حدائق لا تكذب فيها إلا المرايا.',[['discover',7,1,'ادخل حدائق المرايا'],['boss',7,1,'اهزم ملكة الانعكاس']],{xp:580,coins:200},{after:'m7'});
qu('m9','main','ما وراء الصمت','العرش المكسور فوق المسار الأخضر.',[['discover',8,1,'اعبر إلى ما وراء الصمت'],['boss',8,1,'واجه قلب المملكة']],{xp:900,coins:400},{after:'m8'});
/* جانبية */
qu('q_spore','collect','عيّنات العشّاب','العشّاب فَطر يحتاج أبواغاً من المسار الأخضر.',[['collect','spore',6,'اجمع 6 عيّنات أبواغ'],['talk','herb',1,'عد إلى فَطر']],{xp:160,coins:90,items:['r_soul']},{giver:'herb'});
qu('q_crawl','hunt','تطهير الجسر','الحارس العجوز يريد المفترق آمناً.',[['kill','w@0',6,'اقضِ على 6 زواحف في المفترق'],['talk','guard',1,'أخبر الحارس']],{xp:90,coins:70,cons:{potion:2}},{giver:'guard'});
qu('q_bird','hunt','طيور العتمة','صائدة الأقنعة تريد أجنحة الليل.',[['kill','f',12,'اقضِ على 12 طائر عتمة'],['talk','hunter',1,'عد إلى الصائدة']],{xp:180,coins:100,items:['m_hunter']},{giver:'hunter'});
qu('q_elite','hunt','رؤوس النخبة','صياد المكافآت يدفع مقابل الأعداء المتوهجين.',[['kill','elite',5,'اقضِ على 5 أعداء نخبة'],['talk','bounty',1,'اقبض المكافأة']],{xp:320,coins:220,ess:3},{giver:'bounty'});
qu('q_tears','collect','قوارير الدموع','الفتاة الشبح تجمع دموع المدينة قبل أن تُنسى.',[['collect','tear',5,'اجمع 5 دموع متجمدة'],['talk','ghost',1,'عد إلى الشبح']],{xp:220,coins:80,items:['x_compass']},{giver:'ghost'});
qu('q_maps','explore','راسم الخرائط','راسم الخرائط يريد رؤية ثلاث مناطق جديدة.',[['discover','any',4,'اكتشف 4 مناطق'],['talk','mapper',1,'أره خريطتك']],{xp:200,coins:120,cons:{ore:3}},{giver:'mapper'});
qu('q_chests','explore','كنوز منسية','البحّار يعرف أن المملكة ملأى بالصناديق.',[['chest','any',12,'افتح 12 صندوقاً'],['talk','sailor',1,'عد إلى البحّار']],{xp:300,coins:200,items:['r_dash'],ess:2},{giver:'sailor'});
qu('q_trial','side','اختبار المذابح','المذابح الحمراء تمتحن المقاتلين.',[['challenge','any',3,'اجتز 3 تحديات قتال عند المذابح']],{xp:350,coins:180,ess:3},{giver:'smith'});
qu('q_pip','side','طفل الفانوس','طفل ضائع يبحث عن فانوسه في كهف المفترق المخفي.',[['flag','lantern_found',1,'جد الفانوس في الكهف المخفي (اضغط أسفل فوق الألواح المتشققة)'],['talk','pip',1,'أعد الفانوس']],{xp:140,coins:60,items:['x_lantern']},{giver:'pip'});
qu('q_shadow','secret','من يمشي خلفك؟','همسة: الظلّ ينتظر في الأعماق المخفية للمفترق بعد سقوط ملك الصمت أو ببلوغ المستوى 8.',[['boss',9,1,'اهزم ظلّ الفارس']],{xp:250,ess:4},{hidden:1});
qu('q_mother','boss','الأمّ التي تتنفس','تحت المسار الأخضر أمّ الأبواغ نائمة.',[['boss',10,1,'اهزم أمّ الأبواغ']],{xp:250,coins:150},{giver:'herb',after:'q_spore'});
qu('q_collect','secret','جامع النسيان','تسع شظايا تنادي من يأخذها... في كهف البلّور.',[['flag','shards5',1,'اجمع 5 شظايا ذاكرة'],['boss',11,1,'اهزم جامع النسيان']],{xp:600,coins:300,ess:6},{hidden:1});
qu('q_relics','secret','الآثار المفقودة','العجوز يهمس: ثمانية آثار تصنع تاجاً جديداً.',[['flag','relics5',1,'اجمع 5 آثار سحرية']],{xp:400,ess:6,cons:{ore:6}},{giver:'relicman'});
qu('q_notes','secret','رسائل لم تُقرأ','رسائل متناثرة في الأماكن المخفية.',[['secret','note',6,'اقرأ 6 رسائل مخفية']],{xp:300,coins:200,ess:2},{auto:1,hidden:1});
/* الشخصيات: x محلي داخل المنطقة الآمنة */
var NPC=[
{id:'elder',r:0,x:520,n:'الحكيمة نَوى',col:'#c7b8ff'},
{id:'merchant',r:0,x:640,n:'التاجر بَرّاد',col:'#ffd59a',shop:'general'},
{id:'guard',r:0,x:230,n:'الحارس العجوز',col:'#9ab0d8'},
{id:'pip',r:0,x:720,n:'طفل الفانوس',col:'#ffe9a8',small:1},
{id:'smith',r:1,x:520,n:'الحدّاد طَرْق',col:'#a0e0a0',shop:'smith'},
{id:'herb',r:1,x:660,n:'العشّاب فَطر',col:'#7ee0a0'},
{id:'masker',r:2,x:520,n:'صانعة الأقنعة',col:'#a8d8ff',shop:'mask'},
{id:'ghost',r:2,x:660,n:'الفتاة الشبح',col:'#d4f0ff'},
{id:'mapper',r:2,x:230,n:'راسم الخرائط',col:'#b8c4ff'},
{id:'relicman',r:3,x:520,n:'تاجر الآثار',col:'#f5b0ff',shop:'relic'},
{id:'hunter',r:1,x:230,n:'صائدة الأقنعة',col:'#b6ffd0'},
{id:'bounty',r:4,x:520,n:'صياد المكافآت',col:'#ffd23f'},
{id:'sailor',r:6,x:520,n:'البحّار الأخير',col:'#ffb088'},
{id:'mirror',r:7,x:520,n:'ظلّ الملكة',col:'#8ef0e6',shop:'relic'},
{id:'keeper',r:5,x:520,n:'خادم المحراب',col:'#e8e8ff',shop:'general'}];
/* حوارات متفرعة: كل عقدة {t:نص, o:[[خيار, العقدة التالية, أفعال, شرط]]} */
var DLG={
elder:{start:function(){return F('met_elder')?'again':'hello'},
hello:{t:'آه... استيقظتَ أخيراً. قناعك فارغ لكن عينيك لا. أتذكر شيئاً؟',o:[['لا أذكر شيئاً.','lost'],['أذكر نوراً كان يحرق.','light',['flag:remembered','coins:30']]]},
lost:{t:'النسيان أول درجات الذكرى. حارس المفترق يحمل أول ذكرى لك؛ قاعته فوق الجسر شرقاً.',o:[['سأذهب إليه.',null,['flag:met_elder','talk']]]},
light:{t:'إذن رأيتَ الوهج... خذ هذه العملات. وتذكّر: الزعماء يلوّحون قبل الضرب. الأصفر يُصَدّ، والأحمر يُتفادى.',o:[['شكراً.',null,['flag:met_elder','talk']]]},
again:{t:'ماذا تريد أن تعرف يا حامل القناع؟',o:[['عن القتال','fight'],['عن الأسرار','secrets'],['وداعاً.',null,['talk']]]},
fight:{t:'اضغط «ضرب» متتابعاً للسلسلة، واستمر بالضغط لشحن موجة. «صدّ» في اللحظة الصحيحة يُرنّح العدو. «اندفاع» قبل الضربة مباشرة = تفادٍ مثالي.',o:[['فهمت.','again']]},
secrets:{t:'ألواح متشققة تُسقطك إلى كهوف إن ضغطت أسفل. وحواجز بنفسجية وجدران مضيئة تنتظر قدرات لم تملكها بعد. عُد إليها.',o:[['سأتذكر.','again']]}},
guard:{start:function(){return Q('q_crawl').st=='done'?'done':'a'},
a:{t:'الزواحف تكاثرت على الجسر منذ سقوط النور. ستّة منها تكفي لأنام ليلة.',o:[['أعطني المهمة.',null,['quest:q_crawl','talk']],['اقرأ سيرة المقعد','bench'],['لاحقاً.',null]]},
bench:{t:'المقعد المضيء يحفظ ذاكرتك: يشفيك، ويحفظ تقدمك، ويوقظ الأعداء. ومن أي مقعد اكتشفته تستطيع الانتقال السريع.',o:[['حسناً.','a']]},
done:{t:'نمتُ أخيراً. شكراً.',o:[['على الرحب.',null]]}},
pip:{start:function(){return Q('q_pip').st=='done'?'done':F('lantern_found')?'found':'a'},
a:{t:'فانوسي سقط تحت الألواح المتشققة غرب الجسر... أنا خائف من النزول.',o:[['سأحضره.',null,['quest:q_pip','talk']],['ليس الآن.',null]]},
found:{t:'فانوسي! ...هل أحتفظ به، أم تريده أنت؟ أنت تذهب إلى أماكن أظلم.',o:[['احتفظ به يا صغير.',null,['flag:pip_kept','coins:80','talk']],['سأستعيره منك.',null,['flag:pip_took','give:r_coin','talk']]]},
done:{t:'الفانوس يضيء كل ليلة الآن.',o:[['جيد.',null]]}},
herb:{start:function(){return F('grove_saved')||F('grove_burned')?'after':Q('q_spore').st=='done'?'choice':'a'},
a:{t:'الأبواغ مريضة. أحضر لي ستّ عيّنات من أعداء هذه الغابة وسأعرف السبب.',o:[['سأجمعها.',null,['quest:q_spore','talk']],['تفضّل، هذا ما جمعت.',null,['talk']]]},
choice:{t:'عرفتُ السبب: أمّ الأبواغ تحلم. يمكننا تهدئة الغابة بالدواء، أو حرق الجذور المريضة.',o:[['عالِج الغابة (أعداء أقل عدوانية، وخصم في المتاجر).',null,['flag:grove_saved','quest:q_mother']],['احرق الجذور (عملات أكثر من الأعداء، ونخبة أكثر).',null,['flag:grove_burned','quest:q_mother','coins:120']]]},
after:{t:'الغابة تغيّرت بقرارك. وأمّ الأبواغ ما زالت في الأسفل.',o:[['أعطني مهمتها.',null,['quest:q_mother']],['وداعاً.',null]]}},
ghost:{start:function(){return F('ghost_free')||F('ghost_keep')?'after':Q('q_tears').st=='done'?'choice':'a'},
a:{t:'المطر يبكي عنّا... اجمع خمس دموع متجمدة قبل أن تذوب الأسماء.',o:[['سأفعل.',null,['quest:q_tears','talk']],['هذه بعض الدموع.',null,['talk']]]},
choice:{t:'في إحدى الدموع اسمي. هل تعيده إليّ، أم تبيعه للتاجر؟',o:[['خذي اسمك.',null,['flag:ghost_free','give:r_crit','xp:150']],['سأحتفظ به.',null,['flag:ghost_keep','coins:250']]]},
after:{t:'المطر أخفّ الآن... أو أثقل. لا أذكر.',o:[['...',null]]}},
mapper:{start:'a',a:{t:'أنا أرسم ما يراه غيري. كم منطقة رأيت؟',o:[['خذ المهمة.',null,['quest:q_maps','talk']],['أرِني طريقة الخريطة.','how'],['وداعاً.',null]]},how:{t:'افتح الخريطة: اسحب للتحريك، +/− للتكبير، والمس مقعداً مكتشفاً للانتقال إليه.',o:[['حسناً.','a']]}},
hunter:{start:'a',a:{t:'أجنحة الليل تصنع أقنعة حادة البصر. اثنا عشر طائراً.',o:[['سأصطادها.',null,['quest:q_bird','talk']],['انتهيت.',null,['talk']],['لا.',null]]}},
bounty:{start:'a',a:{t:'المتوهّجون بالذهب نخبة. أدفع بسخاء.',o:[['اتفقنا.',null,['quest:q_elite','talk']],['أريد مكافأتي.',null,['talk']],['لاحقاً.',null]]}},
sailor:{start:'a',a:{t:'كلنا كنا بحّارة هنا. والصناديق التي تركناها ما زالت تنتظر.',o:[['سأفتحها.',null,['quest:q_chests','talk']],['عدتُ.',null,['talk']],['وداعاً.',null]]}},
relicman:{start:'a',a:{t:'آثار المملكة ثمانية. خمسة منها تكفي لأتذكّر وجهي.',o:[['أرني بضاعتك.',null,['shop:relic']],['سأبحث عنها.',null,['quest:q_relics']],['وداعاً.',null]]}},
smith:{start:'a',a:{t:'السيف يُصقل بالخام الشاحب، والمقاتل يُصقل بالمذابح.',o:[['افتح الحدادة.',null,['shop:smith']],['أعطني اختبار المذابح.',null,['quest:q_trial','talk']],['وداعاً.',null]]}},
merchant:{start:'a',a:{t:'كل شيء بثمن، حتى الذكريات. ماذا تريد؟',o:[['أرني البضاعة.',null,['shop:general']],['وداعاً.',null]]}},
masker:{start:'a',a:{t:'كل قناع وعد. أيّ وعد تريد أن تقطع؟',o:[['أرني الأقنعة.',null,['shop:mask']],['وداعاً.',null]]}},
mirror:{start:'a',a:{t:'ما يبدو أفضل منك ليس أنت.',o:[['تاجر معي.',null,['shop:relic']],['وداعاً.',null]]}},
keeper:{start:'a',a:{t:'لم يبقَ من يصلي. لكن عندي مؤن.',o:[['أرني.',null,['shop:general']],['وداعاً.',null]]}}};
/* رسائل مخفية (في الكهوف السرية) */
var NOTES=['«من نسي اسمه، فليكتبه على الحجر. من نسي الحجر، فليسأل المطر.»','«ختمنا الشمس لأنها كانت تأكل الأسماء. سامحونا.» — توقيع بلا توقيع','«الفارس الزائف كان فارساً حقيقياً ذات مرة. نسي فقط أنه انتصر.»','«لا تثق بالجدران التي تتنفس.»','«سِدرة تحرس الحدود من الداخل، لا من الخارج.»','«إن وجدتَ خاتم البرق، فاعلم أنني ركضتُ ولم أصل.»','«قلب المملكة ليس شريراً. إنه خائف.»','«تسع شظايا، تسعة أبواب، وذاكرة واحدة.»','«البلّور يتذكر من مرّ. امشِ برفق.»'];

/* ===== حالة اللعبة + نظام الحفظ ذو الإصدارات ===== */
var SAVE_VER=3,NSLOTS=3,SV=null,slot=0,saveWarn='',dirtyT=0;
var UP={h:0,j:0,d:0,w:0,x:0,m:0};
function F(k){return SV&&SV.flags[k]}
function setFlag(k){if(!SV.flags[k]){SV.flags[k]=1;Bus.emit('flag',{k:k})}}
function blankSave(){return{ver:SAVE_VER,created:Date.now(),updated:Date.now(),playtime:0,ng:0,
pl:{x:320,y:0,region:0,bench:0,hp:5,so:50,level:1,xp:0,sp:0},coins:0,essence:0,
skills:{},inv:{w_old:1,s_bolt:1,m_empty:1,a_cloak:1},cons:{potion:1},up:{},equip:{weapon:'w_old',spell:'s_bolt',mask:'m_empty',armor:'a_cloak',ring1:null,ring2:null,relic:null},
UP:{h:0,j:0,d:0,w:0,x:0,m:0},quests:{},flags:{},bosses:{},chests:{},broken:{},disc:{},benches:{},cells:{},shards:[0,0,0,0,0,0,0,0,0],notes:{},secrets:{},ach:{},
got:{},stats:{kills:0,elite:0,bossKills:0,coinsTotal:0,comboBest:0,quests:0,deaths:0,parries:0,perfects:0,challenges:0,events:0,chests:0},
daily:{key:'',list:[]},weekly:{key:'',list:[]},login:{last:'',streak:0},seen:{},score:0,best:{}}}
/* ترقية البيانات: كل دالة ترفع الإصدار خطوة واحدة */
var MIGRATE={
1:function(o){/* الإصدار 1 = مفاتيح اللعبة الأصلية */var s=blankSave();s.ver=2;var up=o.up||{};for(var k in s.UP)s.UP[k]=+up[k]||0;
 var lv=clamp(+o.lv||0,0,8);for(var i=0;i<lv;i++){s.bosses[i]={dead:1,kills:1};s.stats.bossKills++;s.disc[i]=1;s.benches[i]=1}s.disc[lv]=1;s.benches[lv]=1;
 s.pl.region=lv;s.pl.bench=lv;s.score=+o.best||0;s.ach=o.ach||{};s.stats.comboBest=+o.combo||0;s.seen.pro=o.seen?1:0;
 (o.shd||[]).forEach(function(v,i){if(i<9)s.shards[i]=v?1:0});s.best=o.bt||{};
 if(lv>0){s.flags.met_elder=1;s.pl.level=1+lv*3;s.pl.sp=lv*3;s.coins=lv*60;var g=['w_great','w_needle'];if(lv>0)s.inv[g[0]]=1;if(lv>1)s.inv[g[1]]=1}
 s.flags.legacy=1;return s},
2:function(o){o.ver=3;return o}};
function deepFill(dst,def){for(var k in def){if(!(k in dst)||dst[k]===null&&def[k]!==null&&typeof def[k]=='object')dst[k]=JSON.parse(JSON.stringify(def[k]));else if(def[k]&&typeof def[k]=='object'&&!Array.isArray(def[k]))deepFill(dst[k],def[k])}return dst}
function upgradeSave(o){if(!o||typeof o!='object')throw new Error('bad save');var v=+o.ver||1;if(v>SAVE_VER){var e=new Error('newer');e.newer=true;throw e}
 while(v<SAVE_VER){o=MIGRATE[v](o);v=+o.ver}
 var b=blankSave(),eq=o.equip,inv=o.inv;deepFill(o,b);if(!eq){o.equip=b.equip}if(!inv)o.inv=b.inv;
 for(var s in o.equip){var id=o.equip[s];if(id&&!IT[id])o.equip[s]=b.equip[s]}if(!o.equip.weapon)o.equip.weapon='w_old';return o}
function skey(i){return'hr3_slot_'+i}
function readSlot(i){var keys=[skey(i),skey(i)+'_bak'];for(var j=0;j<2;j++){var s=Store.get(keys[j]);if(!s)continue;try{var o=upgradeSave(JSON.parse(s));o._bak=j==1;return o}catch(e){if(e.newer)return{_newer:true};reportError2(e,'load slot '+i)}}return Store.get(skey(i))?{_corrupt:true}:null}
function writeSave(reason){if(!SV||SV._nosave)return false;
 try{SV.updated=Date.now();if(P){SV.pl.hp=P.hp;SV.pl.so=Math.round(P.so);SV.pl.region=cur;SV.pl.x=Math.round(P.safeX);SV.pl.y=Math.round(P.safeY)}
 SV.UP=UP;var s=JSON.stringify(SV,function(k,v){return k.charAt(0)=='_'?undefined:v});
 var old=Store.get(skey(slot));if(old){try{JSON.parse(old);Store.set(skey(slot)+'_bak',old)}catch(e){}}
 var ok=Store.set(skey(slot),s);Store.set('hr3_last',slot);saveWarn=ok?'':'التخزين غير متاح — صدّر الحفظ من الإعدادات';if(reason)Bus.emit('saved',{r:reason});return ok}catch(e){reportError2(e,'save');saveWarn='تعذّر الحفظ';return false}}
function deleteSlot(i){Store.del(skey(i));Store.del(skey(i)+'_bak')}
function legacySnapshot(){var has=['hr_lv','hr_up','hr_best','hr_ach','hr_shd','hr_seen'].some(function(k){return Store.get(k)!==null});if(!has)return null;
 function j(k,d){try{return JSON.parse(Store.get(k)||'null')||d}catch(e){return d}}
 return{ver:1,lv:+Store.get('hr_lv')||0,up:j('hr_up',{}),best:+Store.get('hr_best')||0,ach:j('hr_ach',{}),combo:+Store.get('hr_combo')||0,shd:j('hr_shd',[]),seen:Store.get('hr_seen')=='1',bt:j('hr_bt',{})}}
function migrateLegacy(){if(Store.get('hr3_migrated'))return;var o=legacySnapshot();if(o){for(var i=0;i<NSLOTS;i++)if(!Store.get(skey(i))){try{var s=upgradeSave(o);Store.set(skey(i),JSON.stringify(s));Store.set('hr3_last',i);toast('تم استيراد تقدمك من النسخة السابقة إلى الخانة '+(i+1))}catch(e){reportError2(e,'legacy')}break}}Store.set('hr3_migrated','1')}
function exportSave(i){var s=Store.get(skey(i));return s?btoa(unescape(encodeURIComponent(s))):''}
function importSave(i,txt){var o=JSON.parse(decodeURIComponent(escape(atob(String(txt).trim()))));if(!o.pl||!o.ver)throw new Error('ليست بيانات حفظ');o=upgradeSave(o);var old=Store.get(skey(i));if(old)Store.set(skey(i)+'_bak',old);Store.set(skey(i),JSON.stringify(o));return true}
/* ===== الإعدادات (مشتركة بين الخانات) ===== */
var DEF_KEYS={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:'Space',atk:'KeyJ',heavy:'KeyU',dash:'KeyK',parry:'KeyL',special:'KeyI',heal:'KeyH',interact:'KeyE',item:'KeyQ',map:'KeyN',inv:'KeyB',pause:'Escape'};
var ALT_KEYS={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',KeyZ:'atk',KeyV:'heavy',KeyX:'dash',KeyC:'heal',ShiftLeft:'dash',KeyP:'pause'};
var SET={ver:1,vm:.8,vs:.9,q:'auto',df:1,btn:1,sens:1,dead:.22,layout:{},keys:{},vib:1,nums:1,shk:1,minimap:1,tracker:1};
function loadSet(){try{var s=JSON.parse(Store.get('hr3_settings')||'null');if(s)for(var k in s)SET[k]=s[k];else{var d=Store.get('hr_df');if(d!==null)SET.df=+d||0}}catch(e){}for(var k2 in DEF_KEYS)if(!SET.keys[k2])SET.keys[k2]=DEF_KEYS[k2];muted=Store.get('hr_mute')=='1';applyQ()}
function saveSet(){Store.set('hr3_settings',JSON.stringify(SET))}
function applyQ(){QLV=SET.q=='auto'?clamp(+Store.get('hr_q')||0,0,2):+SET.q;rs()}

/* ===== WORLD: توليد المملكة المترابطة + التصادم الموحّد ===== */
var W_={solids:[],haz:[],pads:[],movers:[],spawns:[],chests:[],benches:[],notes:[],shards:[],secrets:[],fakes:[],altars:[],statues:[],arenas:[],npcs:[],rocks:[],coins:[],doors:[]};
var HASH={},HC_=400;
function hkey(i,j){return i*1000+j}
function addSolid(s){W_.solids.push(s);var x0=s.x/HC_|0,x1=(s.x+s.w)/HC_|0,y0=s.y/HC_|0,y1=(s.y+s.h)/HC_|0;for(var i=x0;i<=x1;i++)for(var j=y0;j<=y1;j++){var k=hkey(i,j);(HASH[k]=HASH[k]||[]).push(s)}return s}
var qStamp=0;
function query(x,y,w,h){var out=[],x0=x/HC_|0,x1=(x+w)/HC_|0,y0=y/HC_|0,y1=(y+h)/HC_|0;qStamp++;for(var i=x0;i<=x1;i++)for(var j=y0;j<=y1;j++){var a=HASH[hkey(i,j)];if(!a)continue;for(var n=0;n<a.length;n++){var s=a[n];if(s._q!==qStamp){s._q=qStamp;out.push(s)}}}return out}
function gateOpen(g){if(!g)return true;if(!SV)return false;var p=g.split(':');if(p[0]=='boss')return!!(SV.bosses[p[1]]&&SV.bosses[p[1]].dead);if(p[0]=='ab')return hasAb(p[1]);return!!SV.flags[g]}
function hasAb(a){for(var i=0;i<NR;i++)if(BOSS[i].ab==a&&SV.bosses[i]&&SV.bosses[i].dead)return true;return false}
function solidActive(s,opts){switch(s.t){case'gate':return!gateOpen(s.req);case'break':return!SV.broken[s.id];case'barrier':return!(opts&&opts.soul);case'door':return!!(s.arena.active);default:return true}}
/* تصادم موحّد لكل الكائنات */
function moveBody(b,dx,dy,opts){opts=opts||{};var res={l:0,r:0,g:0,c:0,on:null},i,s,list;
 if(dx){b.x+=dx;list=query(b.x,b.y,b.w,b.h);for(i=0;i<list.length;i++){s=list[i];if(s.t=='oneway'||!solidActive(s,opts)||!ovl2(b,s))continue;if(dx>0){b.x=s.x-b.w;res.r=s}else{b.x=s.x+s.w;res.l=s}}}
 if(dy){var py=b.y;b.y+=dy;list=query(b.x,b.y,b.w,b.h);for(i=0;i<list.length;i++){s=list[i];if(!solidActive(s,opts)||!ovl2(b,s))continue;
  if(s.t=='oneway'){if(dy>0&&py+b.h<=s.y+6&&!opts.drop){b.y=s.y-b.h;res.g=1;res.on=s}}
  else if(dy>0){if(py+b.h<=s.y+14){b.y=s.y-b.h;res.g=1;res.on=s}}else if(py>=s.y+s.h-14){b.y=s.y+s.h;res.c=s}}}
 return res}
function solidAt(x,y,opts){var list=query(x,y,1,1);for(var i=0;i<list.length;i++){var s=list[i];if(s.t!='oneway'&&solidActive(s,opts)&&x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h)return s}return null}
function floorBelow(x,y,max){var list=query(x,y,1,max),best=1e9;for(var i=0;i<list.length;i++){var s=list[i];if(x>s.x&&x<s.x+s.w&&s.y>=y-8&&s.y<best&&solidActive(s))best=s.y}return best}
/* ---------- توليد المناطق ---------- */
var CHEST_LOOT={
'0c':{item:'r_coin',coins:30},'0a':{item:'m_guard'},'0k':{item:'r_swift',ess:2},'0j':{coins:80,cons:{ore:2}},'0g':{coins:25,cons:{potion:1}},'0h':{coins:25,cons:{ether:1}},
'1c':{item:'a_leather',coins:40},'1a':{item:'w_swift'},'1k':{item:'x_lantern'},'1j':{cons:{ore:3},coins:60},'1g':{coins:35,cons:{spore:2}},'1h':{coins:35,cons:{potion:1}},
'2c':{cons:{ore:3},coins:60},'2a':{item:'m_sage'},'2k':{item:'x_tear',ess:2},'2j':{item:'r_reach'},'2g':{coins:45,cons:{tear:2}},'2h':{coins:45,cons:{potion:2}},
'3c':{item:'a_crystal'},'3a':{item:'x_feather'},'3k':{cons:{ore:5},ess:3},'3j':{coins:150,ess:2},'3g':{coins:50,cons:{dust:3}},'3h':{coins:50,cons:{ether:2}},
'4c':{item:'s_spikes'},'4a':{cons:{ore:5},coins:120},'4k':{item:'m_sun'},'4j':{coins:180,ess:3},'4g':{coins:60,cons:{ember:2}},'4h':{coins:60,cons:{potion:2}},
'5c':{item:'a_mirror'},'5a':{item:'r_blood'},'5k':{ess:8,cons:{ore:5}},'5j':{coins:220},'5g':{coins:70,cons:{dust:4}},'5h':{coins:70,cons:{potion:2}},
'6c':{coins:250,cons:{ore:6}},'6a':{item:'x_ember'},'6k':{ess:6,coins:100},'6j':{item:'s_nova'},'6g':{coins:80,cons:{shell:4}},'6h':{coins:80,cons:{ether:2}},
'7c':{item:'x_prism'},'7a':{ess:8},'7k':{item:'r_crit'},'7j':{coins:300,cons:{ore:6}},'7g':{coins:90,cons:{dust:5}},'7h':{coins:90,cons:{potion:3}},
'8c':{ess:12,coins:300},'8a':{cons:{ore:10}},'8k':{item:'r_king',ess:5},'8j':{coins:500},'8g':{coins:120,cons:{ember:4}},'8h':{coins:120,cons:{potion:3,ether:3}}};
function chest(x,y,id,reg,extra){var c={x:x,y:y,id:id,reg:reg,loot:CHEST_LOOT[id]||{coins:50}};if(extra)for(var k in extra)c[k]=extra[k];W_.chests.push(c)}
function buildWorld(){
 W_={solids:[],haz:[],pads:[],movers:[],spawns:[],chests:[],benches:[],notes:[],shards:[],secrets:[],fakes:[],altars:[],statues:[],arenas:[],npcs:[],rocks:[],coins:[],doors:[]};HASH={};
 var links=LINKS.map(function(l,i){var o={id:i,a:l.a,b:l.b,v:l.v,g:l.g};return o});
 for(var i=0;i<NR;i++)genRegion(i,links);
 links.forEach(function(l){if(l.v)genShaft(l)});
}
function linkOf(i,dir,links){var c=RPOS[i][0],r=RPOS[i][1];for(var k=0;k<links.length;k++){var l=links[k],j=l.a==i?l.b:l.b==i?l.a:-1;if(j<0)continue;var dc=RPOS[j][0]-c,dr=RPOS[j][1]-r;
 if(dir=='L'&&dc<0&&!l.v||dir=='R'&&dc>0&&!l.v||dir=='U'&&dr<0&&l.v||dir=='D'&&dr>0&&l.v)return l}return null}
function genRegion(i,links){
 var ox=rox(i),oy=roy(i),r=rng(i*977+13),c=L[i],k,x;
 function S_(x,y,w,h,t,extra){var s={x:ox+x,y:oy+y,w:w,h:h,t:t||'solid',reg:i};if(extra)for(var q in extra)s[q]=extra[q];return addSolid(s)}
 function Hz(x,y,w,h,kind){W_.haz.push({x:ox+x,y:oy+y,w:w,h:h,kind:kind,reg:i})}
 var L_=linkOf(i,'L',links),R_=linkOf(i,'R',links),U_=linkOf(i,'U',links),D_=linkOf(i,'D',links);
 /* السقف والقاع */
 if(U_){S_(0,0,2250,40);S_(2550,0,2250,40)}else S_(0,0,4800,40);
 if(D_){S_(0,1340,2250,60);S_(2550,1340,2250,60)}else S_(0,1340,4800,60);
 /* الجدران الجانبية وأبواب الممرات */
 [[0,L_],[4770,R_]].forEach(function(w){var wx=w[0],ln=w[1];if(ln){S_(wx,40,30,660);S_(wx,960,30,380);if(ln.g){S_(wx,700,30,200,'gate',{req:ln.g,link:ln.id});W_.doors.push({x:ox+wx+15,y:oy+800,req:ln.g,to:ln.a==i?ln.b:ln.a,reg:i})}}else S_(wx,40,30,1300)});
 /* الأرضية الرئيسية بفجوات */
 var pits=[],px=2620+r()*80;while(px<3300){var pw=64+r()*40+i*3;pits.push([px,pw]);px+=pw+230+r()*120}
 px=4480+r()*40;pits.push([px,70+i*4]);
 var cover=(i==2||i==5||i==8)?'break':'plank';
 var holes=[[1000,120]];if(D_)holes.push([2250,300]);
 var cuts=pits.concat(holes).sort(function(a,b){return a[0]-b[0]}),cx=0;
 cuts.forEach(function(cut){if(cut[0]>cx)S_(cx,900,cut[0]-cx,60);cx=cut[0]+cut[1]});S_(cx,900,4800-cx,60);
 pits.forEach(function(p){Hz(p[0],1010,p[1],40,'pit')});
 /* غطاء الكهف المخفي */
 if(cover=='break')S_(1000,900,120,30,'break',{id:'cave'+i,secret:'cave'+i});else S_(1000,900,120,14,'oneway',{plank:1});
 /* فتحة البئر النازلة */
 if(D_){if(D_.g=='ab:pound')S_(2250,900,300,30,'break',{id:'shaft'+i});else{S_(2250,900,300,14,'oneway',{lid:1})}
  if(D_.g&&D_.g!='ab:pound')S_(2250,1340,300,60,'gate',{req:D_.g,link:D_.id});if(D_.g)W_.doors.push({x:ox+2400,y:oy+880,req:D_.g,to:D_.a==i?D_.b:D_.a,reg:i,down:1})}
 if(U_&&U_.g&&U_.g!='ab:pound')W_.doors.push({x:ox+2400,y:oy+880,req:U_.g,to:U_.a==i?U_.b:U_.a,reg:i,up:1});
 /* الكهف السفلي */
 S_(870,960,30,380);S_(2130,960,30,380);
 [[1040,1250],[990,1160],[1060,1065],[1000,975]].forEach(function(s){S_(s[0],s[1],110,12,'oneway')});
 W_.rocks.push({x:ox+30,y:oy+960,w:840,h:380},{x:ox+2160,y:oy+960,w:90,h:380},{x:ox+2550,y:oy+960,w:2220,h:380});
 W_.secrets.push({id:'cave'+i,n:'كهف '+c.n+' المخفي',reg:i,x:ox+900,y:oy+990,w:1230,h:350});
 chest(ox+2060,oy+1340,i+'c',i);
 W_.notes.push({id:'n'+i,x:ox+1930,y:oy+1340,text:NOTES[i],reg:i});
 if(i==0&&true)W_.chests.push({x:ox+1500,y:oy+1340,id:'lantern',reg:i,loot:{flag:'lantern_found'},lantern:1});
 /* الغرفة المغلقة بحاجز روحي */
 S_(1400,680,360,18);S_(1470,580,20,100,'barrier');S_(1470,562,290,18);S_(1740,580,20,100);
 chest(ox+1650,oy+680,i+'a',i,{hint:'soul'});
 /* مدخنة التسلّق */
 S_(1860,300,20,460,'solid',{climb:1});S_(1990,330,20,430,'solid',{climb:1});S_(2010,330,140,16);
 chest(ox+2105,oy+330,i+'k',i,{hint:'claw'});
 /* تحدي القفز */
 [[2660,790,80],[2790,700,70],[2930,620,70],[3200,480,80]].forEach(function(p){S_(p[0],p[1],p[2],14,'oneway',{small:1})});
 W_.movers.push({x:ox+3040,y:oy+550,w:80,h:14,x0:ox+3040,range:90,spd:.018+i*.001,phase:r()*6,reg:i,t:'oneway'});addSolid(W_.movers[W_.movers.length-1]);
 S_(2940,390,130,14);chest(ox+3000,oy+390,i+'j',i);
 if(i>0){Hz(2860,560,30,30,'thorn');Hz(3150,440,30,30,'thorn')}
 /* المنصات الوسطى والعملات */
 var mids=[[780,790,110],[1150,780,150],[1330,785,60],[2620,780,0],[3280,720,110],[4520,780,160],[4620,660,110],[260,760,120]];
 mids.forEach(function(m){if(!m[2])return;var w=m[2];S_(m[0],m[1],w,16,'oneway');for(k=0;k<3;k++)if(w>100)W_.coins.push({id:i+'_'+m[0]+'_'+k,x:ox+m[0]+w/2-30+k*30,y:oy+m[1]-26,reg:i})});
 for(x=4560;x<4720;x+=40)W_.coins.push({id:i+'_f'+x,x:ox+x,y:oy+620,reg:i});
 for(x=1150;x<1900;x+=75)W_.coins.push({id:i+'_cv'+x,x:ox+x,y:oy+1300,reg:i});
 /* قاعة الزعيم العليا */
 [[3420,805,120],[3540,710,110],[3420,610,110]].forEach(function(s){S_(s[0],s[1],s[2],14,'oneway',{stair:1})});
 S_(3700,500,750,40,'solid',{arena:1});
 S_(3820,390,130,16,'oneway');S_(4170,390,130,16,'oneway');
 var ar={boss:i,reg:i,x:ox+3700,G:oy+500,w:720,active:false,trig:ox+3800};W_.arenas.push(ar);
 S_(3670,180,30,320,'door',{arena:ar});S_(4420,180,30,320,'door',{arena:ar});
 W_.statues.push({x:ox+3340,y:oy+900,boss:i,reg:i});
 /* شظية الذاكرة */
 S_(2000,720,92,14,'oneway');W_.shards.push({x:ox+2046,y:oy+688,reg:i});
 /* المنطقة الآمنة */
 W_.benches.push({x:ox+360,y:oy+900,reg:i});
 NPC.forEach(function(n){if(n.r==i)W_.npcs.push({x:ox+n.x,y:oy+900,d:n,reg:i})});
 W_.altars.push({x:ox+850,y:oy+900,reg:i,id:'alt'+i});
 chest(ox+2700,oy+900,i+'g',i);chest(ox+4700,oy+900,i+'h',i);
 /* النوابض (المناطق ذات النوابض في الأصل) */
 if(c.mc=='bounce'){[1650,3900,4350].forEach(function(px){W_.pads.push({x:ox+px,y:oy+900,reg:i})})}
 else W_.pads.push({x:ox+4350,y:oy+900,reg:i});
 /* الأشواك */
 [[1260,52],[2150,40],[3740,52],[4100,52]].forEach(function(s,n){if(r()<.55+i*.05)Hz(s[0],884,s[1]+(i>4?26:0),16,'spike')});
 /* نقاط ظهور الأعداء */
 var pool=REG_EN[i],spots=[[900,900],[1200,900],[1550,900],[1800,900],[2160,900],[2660,900],[3000,900],[3500,900],[3850,900],[4200,900],[4580,900],[1180,780],[3330,720],[4560,780],[1350,1340],[1750,1340],[3950,900]];
 if(i==0)spots=spots.filter(function(s,n){return n!=0});
 spots.forEach(function(s,n){var t=pool[(n+(r()*pool.length|0))%pool.length];if(s[1]<900&&!EN[t].fly&&t!='r'&&t!='w')t='f';if(t=='l'&&s[1]!=900)t='w';
  W_.spawns.push({x:ox+s[0],y:oy+s[1],t:t,reg:i,id:i+'s'+n,cave:s[1]>1000})});
 if(i==0||i==1||i==3){var ob=i==0?9:i==1?10:11;var oa={boss:ob,reg:i,x:ox+1300,G:oy+1340,w:800,active:false,trig:ox+1500,opt:1,ymin:oy+1000};W_.arenas.push(oa);
  S_(1270,960,30,380,'door',{arena:oa})}
}
function genShaft(l){var a=RPOS[l.a][1]<RPOS[l.b][1]?l.a:l.b,b=a==l.a?l.b:l.a,ox=rox(a),top=roy(a)+FLOOR,bot=roy(b)+FLOOR;
 addSolid({x:ox+2220,y:top+60,w:30,h:bot-top-260,t:'solid',reg:a});addSolid({x:ox+2550,y:top+60,w:30,h:bot-top-260,t:'solid',reg:a});
 var y=bot-95,n=0;while(y>top+60){addSolid({x:ox+(n%2?2410:2260),y:y,w:130,h:12,t:'oneway',reg:y>roy(b)?b:a,step:1});y-=95;n++}
 addSolid({x:ox+(n%2?2410:2260),y:top+75,w:130,h:12,t:'oneway',reg:a,step:1})}

/* ===== PLAYER: الإحصائيات، الحركة، القتال ===== */
var inp={x:0,y:0,jump:0,atk:0,dash:0,parry:0,special:0,heal:0,interact:0,item:0},pv={};
var ST_={},sls=[],afts=[],fps=[],fx=[],projs=[],zones=[],ens=[],pickups=[],combo=0,comboTime=0;
function calcStats(){var s={dmg:0,spd:0,reach:0,crit:.05,critDmg:0,hp:0,energy:0,move:0,iframes:0,parry:0,spellDmg:0,energyKill:0,energyHit:0,coinMult:0,xpMult:0,heavyRes:0,block:0,dashLen:0,dashCd:0,healSpeed:0,perfect:0,lifeSteal:0,magnet:0,jumps:0,finisher:0,charge:0,slam:0,costRed:0,counter:0,storm:0,revive:0,compass:0,light:0,reflect:0,parryBurn:0,aerial:0,heavyDmg:0,shockwave:0,riposte:0};
 function add(st,m){for(var k in st)s[k]=(s[k]||0)+st[k]*(m||1)}
 for(var id in SV.skills){var lv=SV.skills[id];if(SK[id]&&lv)add(SK[id].st,lv)}
 for(var sl in SV.equip){var e=IT[SV.equip[sl]];if(!e)continue;add(e.st);add(RAR[e.rar].b)}
 s.hp+=UP.h;s.jumps+=UP.j;s.dmg+=UP.d*.2;s.spellDmg+=UP.w*.3;s.dashCd+=UP.x*5;s.costRed+=UP.m*.12;
 s.mh=Math.max(3,5+s.hp+[3,0,-2][SET.df]);s.maxE=100+s.energy;return s}
function refreshStats(){ST_=calcStats();if(P){P.mh=ST_.mh;if(P.hp>P.mh)P.hp=P.mh;if(P.so>ST_.maxE)P.so=ST_.maxE}}
function weapon(){return IT[SV.equip.weapon]||IT.w_old}
function weaponDmg(){var w=weapon(),u=SV.up[w.id]||0;return w.dmg*(1+.15*u)*(1+ST_.dmg)}
function HC(){return Math.max(17,Math.round(33*(1-ST_.costRed)))}
function xpNeed(l){return Math.round(60*Math.pow(l,1.45))}
var MAXLV=40;
function gainXP(n){if(!n)return;n=Math.round(n*(1+ST_.xpMult)*(1+.25*SV.ng));if(SV.pl.level>=MAXLV)return;SV.pl.xp+=n;var up=0;while(SV.pl.level<MAXLV&&SV.pl.xp>=xpNeed(SV.pl.level)){SV.pl.xp-=xpNeed(SV.pl.level);SV.pl.level++;SV.pl.sp+=SV.pl.level%5==0?2:1;up++}
 if(up){refreshStats();if(P){P.hp=P.mh;P.so=ST_.maxE;burst(P.x+12,P.y+20,'#ffe9a8',40,7)}Bus.emit('levelup',{l:SV.pl.level})}}
function gainCoins(n){n=Math.round(n*(1+ST_.coinMult)*(1+.5*SV.ng)*(WEV.moon>0?2:1));SV.coins+=n;SV.stats.coinsTotal+=n;Bus.emit('coins',{n:n});return n}
function makePlayer(x,y){refreshStats();P={x:x,y:y,w:24,h:42,vx:0,vy:0,d:1,g:0,jumps:1,hp:clamp(SV.pl.hp||ST_.mh,1,ST_.mh),mh:ST_.mh,so:clamp(SV.pl.so||0,0,ST_.maxE),iv:60,dt:0,dc:0,ac:0,hc:0,wa:0,cc:0,cy:0,jb:0,ach:0,wf:0,comboI:-1,comboT:0,parry:0,parryCd:0,parryFx:0,pound:0,wall:0,wlock:0,dashAge:99,perfected:0,critBuff:0,safeX:x,safeY:y,atkBuf:0,hvBuf:0,act:null,hurtT:0,runT:0,stopT:0,landT:0,djT:0,wjT:0,intT:0,riposteT:0,revived:0,itemCd:0,spCd:0,healHold:0,onMover:null}}
/* ---------- الإصابة ---------- */
function hurt(dmg,sx,o){o=o||{};if(state!='PLAY'||P.hp<=0||P.god)return'no';
 if(P.dt>0){if(!P.perfected&&P.dashAge<=9+ST_.perfect&&!o.env){perfectDodge()}return'dodge'}
 if(P.iv>0)return'iv';
 if(P.parry>0&&o.parry){return'parried'}
 if(ST_.block&&Math.random()<ST_.block){floatText(P.x+12,P.y,'صدّ!','#9ad0ff',15);P.iv=45;sfx('parry');return'blocked'}
 dmg=dmg||1;if(o.heavy&&ST_.heavyRes&&Math.random()<ST_.heavyRes&&dmg>1)dmg--;
 fl=14;P.hurtT=dmg>1||o.heavy?20:12;P.act=null;P.ac=0;if(SET.vib)try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}sfx('hurt');
 P.hp-=dmg;P.iv=70+ST_.iframes;P.hc=0;shake=12;hs=5;P.vy=-6;P.vx=-(sx===undefined?P.d:sgn(sx-(P.x+12)))*5;P.wlock=8;P.pound=0;
 combo=0;comboTime=0;burst(P.x+12,P.y+20,'#e2e8f0',22,6);floatText(P.x+12,P.y-6,'-'+dmg,'#ff6b6b',17);Bus.emit('hurt',{d:dmg});
 if(P.hp<=0){if(ST_.revive&&!P.revived){P.revived=1;P.hp=Math.ceil(P.mh/2);P.iv=150;toast('نهضتَ من جديد!','#ffd23f');sfx('heal');burst(P.x+12,P.y+20,'#ffd23f',60,9)}
  else die()}return'hit'}
function die(){P.hp=0;state='DEAD';SV.stats.deaths++;sfx('over');burst(P.x+12,P.y+20,'#fff',50,9);Bus.emit('death',{})}
function perfectDodge(){P.perfected=1;slowT=36+ST_.perfect*4;P.so=Math.min(ST_.maxE,P.so+22+ST_.perfect*2);P.critBuff=3;P.riposteT=90;floatText(P.x+12,P.y-12,'تفادٍ مثالي!','#c6fffa',17);sfx('perfect');SV.stats.perfects++;Bus.emit('perfect',{})}
function doParrySuccess(src,melee){P.parry=0;P.parryCd=6;P.iv=Math.max(P.iv,28);P.so=Math.min(ST_.maxE,P.so+18);P.critBuff=Math.max(P.critBuff,1);P.parryFx=16;P.riposteT=90;hs=8;shake=8;sfx('parry');
 floatText(P.x+12,P.y-12,'صدّ مثالي!','#ffe08a',18);burst(P.x+12+P.d*18,P.y+18,'#ffe08a',22,7);SV.stats.parries++;Bus.emit('parry',{melee:melee})}
/* ---------- إلحاق الضرر ---------- */
function targets(){var a=ens.slice();if(boss&&boss.hp>0&&boss.active){a.push(boss);if(boss.clones)for(var i=0;i<boss.clones.length;i++)a.push(boss.clones[i])}return a}
function hitTarget(t,base,info){info=info||{};
 if(t.clone){t.dead=1;burst(t.x+t.w/2,t.y+t.h/2,'#c6fffa',26,6);sfx('hit');return true}
 var crit=P.critBuff>0||Math.random()<ST_.crit;if(crit&&P.critBuff>0&&!info.keep)P.critBuff--;
 var d=base*(crit?1.6+ST_.critDmg:1)*(.93+Math.random()*.14);
 if(!t.isBoss){if(aiGuard(t,info))return true;d*=aiWeakMult(t,info)}
 if(t.stagger>0)d*=1.25+ST_.counter;if(t.weak>0)d*=1.5;
 if(t.isBoss){if(t.invul>0){floatText(t.x+t.w/2,t.y,'محصّن','#94a3b8',13);return false}}
 else{if(t.faded)return false;
  if(t.t=='s'&&!t.stagger&&info.type=='melee'&&!info.breaker&&!info.soul&&!info.up&&!info.down&&sgn((P.x+12)-(t.x+t.w/2))==t.d){t.hf=4;sfx('block');floatText(t.x+t.w/2,t.y,'مدرّع','#94a3b8',13);P.vx=-P.d*6;return true}
  if(t.affix=='armored'&&!info.breaker&&!info.soul)d*=.65;
  if(t.t=='k'&&!t.stagger&&info.type=='melee'&&t.dodgeCd<=0&&Math.random()<.22){t.vx=-sgn(P.x-t.x)*9;t.dodgeCd=90;floatText(t.x+t.w/2,t.y,'تفادى','#94a3b8',12);return false}}
 d=Math.max(1,Math.round(d));t.hp-=d;t.hf=6;if(!t.isBoss)aiOnDamage(t,d);
 if(!t.isBoss){t.kx=(info.kb||6)*(info.dir||P.d)*(t.t=='h'||t.t=='c'||t.t=='s'?.5:1);if(info.kb>10||t.hp>0&&d>=t.mhp*.35)t.stagger=Math.max(t.stagger,22);t.alert=240}
 else{t.pressure=(t.pressure||0)+d;}
 if(SET.nums)floatText(t.x+t.w/2,t.y-4,''+d,crit?'#ffd23f':info.soul?'#9ad0ff':'#fff',crit?19:13);
 imp(t.x+t.w/2,t.y+t.h/2);burst(t.x+t.w/2,t.y+t.h/2,crit?'#ffd23f':'#fff',crit?16:9,6);
 if(info.burn){t.burn=120;t.burnD=Math.max(1,Math.round(d*.12))}
 if(t.isBoss&&t.hp<=0){bossDefeated(t)}else if(!t.isBoss&&t.hp<=0)killEnemy(t);
 return true}
function addCombo(){combo++;comboTime=110;if(combo>SV.stats.comboBest)SV.stats.comboBest=combo;
 if(combo%10==0){var rw=combo/10;var c=gainCoins(8*rw);gainXP(10*rw);P.so=Math.min(ST_.maxE,P.so+20);toast('مكافأة سلسلة ×'+combo+' : +'+c+' عملة','#ffe3a1');sfx('combo')}Bus.emit('combo',{n:combo})}
function imp(x,y){sfx('hit');fx.push({x:x,y:y,l:14,a:Math.random()*3});zp=.02}
/* ---------- الهجوم ---------- */
function strike(rx,ry,rw,rh,dmg,info){var list=targets(),hit=0,box={x:rx,y:ry,w:rw,h:rh};
 for(var i=0;i<list.length;i++){var t=list[i];if(t.dead||!ovl2(box,t))continue;if(info&&info.seen){if(info.seen.indexOf(t)>=0)continue;info.seen.push(t)}if(hitTarget(t,dmg,info))hit++}
 /* ضرب المقذوفات القابلة للصد وكسر الصناديق */
 for(var j=0;j<projs.length;j++){var o=projs[j];if(o.t==2&&o.parry&&ovl2(box,{x:o.x-o.r,y:o.y-o.r,w:o.r*2,h:o.r*2})){o.l=0;burst(o.x,o.y,'#ffe08a',8,4);hit=hit||0}}
 W_.chests.forEach(function(c){if(!SV.chests[c.id]&&ovl2(box,{x:c.x-18,y:c.y-28,w:36,h:28}))openChest(c)});
 return hit}
function mkShot(x,y,vx,vy,dmg,l,o){var s={x:x,y:y,vx:vx,vy:vy,dmg:dmg,l:l,h:[],d:vx<0?-1:1,kind:'bolt',pierce:1,r:30,soul:1};for(var k in o)s[k]=o[k];return s}
function releaseCharge(){var w=weapon(),dmg=weaponDmg()*2.1*(1+ST_.charge)*(1+ST_.spellDmg*.4);
 fps.push(mkShot(P.x+12+P.d*22,P.y+14,P.d*13,0,dmg,60,{kind:'bolt',breaker:1}));sfx('cast');shake=6;burst(P.x+12,P.y+18,'#bfe3ff',18,5);setAct('lunge',0,0,18,{noHit:1})}
function castSpell(){var sp=IT[SV.equip.spell]||IT.s_bolt;var cost=Math.round(sp.cost*(1-ST_.costRed));
 if(inp.y>.55&&ST_.storm){if(P.so>=50){P.so-=50;P.storm=45;sfx('s_nova');toast('عاصفة الأنصال!','#c6fffa')}else sfx('deny');return}
 if(P.so<cost){sfx('deny');return}P.so-=cost;P.cc=22;shake=7;sfx(sp.snd);var pow=weaponDmg()*(1+ST_.spellDmg);
 if(sp.id=='s_bolt'){P.vx=-P.d*2.5;burst(P.x+12,P.y+18,'#fff',16,5);fps.push(mkShot(P.x+12+P.d*22,P.y+14,P.d*11,0,pow*2.4,75,{}))}
 else if(sp.id=='s_nova'){novaAt(P.x+12,P.y+20,130,pow*2.2)}
 else if(sp.id=='s_spikes'){[-1,1].forEach(function(s){for(var i=1;i<=5;i++)zones.push({kind:'pspike',x:P.x+12+s*i*48-18,y:floorBelow(P.x+12+s*i*48,P.y,200)-60,w:36,h:60,t:i*5,dur:16,dmg:pow*1.7,h_:[]})})}
 else if(sp.id=='s_blades'){for(var i=0;i<3;i++)fps.push(mkShot(P.x+12,P.y-10+i*14,(i-1)*3,-4+i,pow*1.2,120,{kind:'blade',homing:1,pierce:0,r:14}))}
 else if(sp.id=='s_rain'){for(var j=0;j<9;j++)fps.push(mkShot(P.x+12+P.d*(30+j*34),P.y-200-(j%3)*40,P.d*1.2,11,pow*1.3,50,{kind:'rain',r:18}))}}
function novaAt(x,y,r,dmg){zones.push({kind:'pnova',x:x,y:y,r:r,t:0,dur:14,dmg:dmg,h_:[]});shake=10}
/* الهجوم الخاص للسلاح (زر خاص): يستهلك طاقة، يختلف حسب نوع السلاح */
function weaponArt(){var w=weapon(),cost=30;if(inp.y>.55&&ST_.storm){castSpell();return}if(P.spCd>0)return;if(P.so<cost){sfx('deny');floatText(P.x+12,P.y,'طاقة غير كافية','#94a3b8',12);return}
 P.so-=cost;P.spCd=45;var dmg=weaponDmg();sfx(w.snd);sfx('cast');
 if(w.cd>=28){/* ثقيل: ضربة زلزالية */setAct('cleave',9,0,30,{noHit:1});shake=18;zones.push({kind:'pnova',x:P.x+12,y:P.y+P.h,r:110,t:8,dur:10,dmg:dmg*1.8,h_:[],quake:1});fps.push(mkShot(P.x+12,P.y+P.h-12,7,0,dmg*1.2,45,{kind:'ground'}),mkShot(P.x+12,P.y+P.h-12,-7,0,dmg*1.2,45,{kind:'ground'}))}
 else if(w.cd<=11){/* سريع: اندفاع متعدد الضربات */P.flurry=24;P.iv=Math.max(P.iv,26);setAct('dashatk',0,0,24,{noHit:1})}
 else if(w.soul||w.wave){for(var i=-1;i<=1;i++)fps.push(mkShot(P.x+12,P.y+16,P.d*10,i*1.8,dmg*1.3,50,{kind:'wave',soul:1}))}
 else{/* متوازن: دوّامة */P.spin=18;setAct('spin',0,0,20,{noHit:1});zones.push({kind:'pnova',x:P.x+12,y:P.y+20,r:100*(1+ST_.reach),t:0,dur:12,dmg:dmg*1.9,h_:[],follow:1})}
 Bus.emit('art',{})}
function useItem(){if(P.itemCd>0)return;var c=SV.cons;if(P.hp<P.mh&&c.potion>0){c.potion--;P.hp=Math.min(P.mh,P.hp+2);P.itemCd=40;sfx('heal');burst(P.x+12,P.y+20,'#8cffb0',24,5);floatText(P.x+12,P.y,'+2','#8cffb0',17)}
 else if(P.so<ST_.maxE&&c.ether>0){c.ether--;P.so=ST_.maxE;P.itemCd=40;sfx('heal');burst(P.x+12,P.y+20,'#9ad0ff',24,5)}else sfx('deny')}
/* ---------- تحديث اللاعب ---------- */
function updatePlayer(){var i,ms=4.3*(1+ST_.move),w=weapon();
 if(P.iv>0)P.iv--;if(P.cc>0)P.cc--;if(P.hurtT>0)P.hurtT--;if(P.stopT>0)P.stopT--;if(P.landT>0)P.landT--;if(P.djT>0)P.djT--;if(P.wjT>0)P.wjT--;if(P.intT>0)P.intT--;if(P.riposteT>0)P.riposteT--;if(P.parryCd>0)P.parryCd--;if(P.parry>0)P.parry--;if(P.parryFx>0)P.parryFx--;if(P.spCd>0)P.spCd--;if(P.itemCd>0)P.itemCd--;if(P.wlock>0)P.wlock--;if(P.dashAge<99)P.dashAge++;
 /* الروح: ضغطة سريعة = تعويذة، ضغط مطوّل = شفاء */
 if(pv.heal&&!inp.heal&&P.healHold<14&&P.cc<=0&&P.dt<=0)castSpell();
 P.healHold=inp.heal?P.healHold+1:0;
 var hcNeed=Math.max(24,Math.round(48*(1-ST_.healSpeed)));
 if(inp.heal&&P.healHold>=14&&P.so>=HC()&&P.hp<P.mh&&P.g&&P.dt<=0){P.hc++;if(P.hc%12==1)sfx('charge',P.hc);P.vx*=.5;if(P.hc>=hcNeed){P.hc=0;P.so-=HC();P.hp++;sfx('heal');burst(P.x+12,P.y+20,'#fff',30,6)}}else P.hc=0;
 if(inp.parry&&!pv.parry&&P.parryCd<=0&&P.dt<=0){P.parry=11+ST_.parry+(SET.ap?7:0);P.parryCd=34;sfx('parryswing')}
 if(inp.special&&!pv.special)weaponArt();
 if(inp.item&&!pv.item)useItem();
 /* الضربة الأرضية */
 if(inp.dash&&!pv.dash&&!P.g&&inp.y>.55&&hasAb('pound')&&!P.pound){P.pound=1;P.vx=0;P.vy=4;P.dt=0;sfx('dash')}
 else if(inp.dash&&!pv.dash&&P.dc<=0&&P.hc==0&&!P.pound&&canDashCancel()){P.act=null;P.ac=0;P.landT=0;P.dt=10+ST_.dashLen;P.dc=Math.max(12,30-ST_.dashCd);P.dashAge=0;P.perfected=0;sfx('dash');P.d=inp.x<-.3?-1:inp.x>.3?1:P.d;P.wall=0}
 if(P.dc>0)P.dc--;
 /* التسلّق */
 P.wall=0;if(!P.g&&hasAb('claw')&&P.dt<=0&&!P.pound){var L1=query(P.x-3,P.y+6,P.w+6,P.h-12);for(i=0;i<L1.length;i++){var s=L1[i];if(!s.climb)continue;if(s.x+s.w<=P.x+1&&s.x+s.w>=P.x-3&&ovl2({x:P.x-3,y:P.y+6,w:3,h:P.h-12},s))P.wall=-1;if(s.x>=P.x+P.w-1&&ovl2({x:P.x+P.w,y:P.y+6,w:3,h:P.h-12},s))P.wall=1}}
 if(P.wall)P.jumps=Math.max(P.jumps,1+ST_.jumps);
 var jp=inp.jump&&!pv.jump;
 if(P.pound){P.vy=Math.min(17,P.vy+1.4);P.vx=0;afts.push({x:P.x,y:P.y,d:P.d,l:8})}
 else if(P.dt>0){P.dt--;P.vx=P.d*13;P.vy=0;afts.push({x:P.x,y:P.y,d:P.d,l:10})}
 else{
  if(P.hc==0&&P.wlock<=0){if(Math.abs(inp.x)>.01){var tv=ms*Math.min(1,Math.abs(inp.x)*1.3)*(inp.x<0?-1:1)*actMoveScale(),acc=ms*(P.g?.3:.42);P.vx+=clamp(tv-P.vx,-acc*(tv*P.vx<0?2.2:1),acc*(tv*P.vx<0?2.2:1));if(!P.act||!P.g)P.d=inp.x<0?-1:1;P.wa+=.3*Math.min(1,Math.abs(P.vx)/ms+.15);if(P.g){P.runT++;P.stopT=0}}else{if(P.g&&P.runT>14&&Math.abs(P.vx)>3){P.stopT=10;burst(P.x+12+P.d*10,P.y+P.h-2,L[cur].e,4,2)}P.runT=0;P.vx*=P.g?.7:.8;if(Math.abs(P.vx)<.25){P.vx=0;P.wa=0}}}
  if(P.g)P.cy=6;else if(P.cy>0)P.cy--;
  if(jp)P.jb=7;else if(P.jb>0)P.jb--;
  if(jp&&P.wall){sfx('jump');P.vy=-11.6;P.vx=-P.wall*6;P.d=-P.wall;P.wlock=11;P.jb=0;P.wjT=14;sfx('x_cloth');burst(P.x+12+P.wall*12,P.y+20,'#c5a6ff',8,3)}
  else if(P.jb>0&&P.cy>0){sfx('jump');P.vy=-12.4;P.cy=0;P.jumps=1+ST_.jumps;P.g=0;P.jb=0;P.landT=0}
  else if(jp&&P.jumps>0){P.jb=0;sfx('djump');P.djT=22;P.landT=0;P.vy=-11.4;P.jumps--;P.wf=46;burst(P.x+12,P.y+P.h,'#e2e8f0',8,3)}
  if(!inp.jump&&P.vy<-4&&P.wlock<=0)P.vy*=.7;P.vy=Math.min(14,P.vy+.58);
  if(P.wall&&P.vy>1.6&&(inp.x*P.wall>0.2))P.vy=1.6;
  if(inp.jump&&P.vy>2.2&&hasAb('glide')&&P.jumps<=0){P.vy=2.2;P.gliding=1;if(fc%6==0)burst(P.x+12,P.y+8,'#bfe3ff',1,1)}else P.gliding=0}
 /* الهجوم: ضغطة = ضربة، استمرار = شحن */
 if(P.ac>0)P.ac--;if(P.wf>0)P.wf--;if(P.comboT>0)P.comboT--;
 if(inp.atk&&!pv.atk){P.atkBuf=10;P.hvBuf=0}if(inp.heavy&&!pv.heavy){P.hvBuf=12;P.atkBuf=0}var free=P.ac<=0&&P.hc==0&&P.cc<=0&&P.hurtT<=8&&!P.pound;if(P.hvBuf>0){P.hvBuf--;if(free){P.hvBuf=0;heavyAttack()}}else if(P.atkBuf>0){P.atkBuf--;if(free){P.atkBuf=0;attack()}}
 var need=Math.round(45*(1-.2*Math.min(1,ST_.charge)));
 if(inp.atk){P.ach++;if(P.ach==need){sfx('charged');burst(P.x+12,P.y+20,'#bfe3ff',14,3)}if(P.ach>=need&&fc%10<5)burst(P.x+12,P.y+20,'#bfe3ff',1,2)}else{if(P.ach>=need&&pv.atk)releaseCharge();P.ach=0}
 /* فنون السلاح */
 if(P.flurry>0){P.flurry--;P.vx=P.d*7;if(P.flurry%6==0){sls.push({x:P.x+12+P.d*10,y:P.y+P.h/2+(P.flurry%12?-8:8),d:P.d,a:0,l:9,k:1,col:w.col});strike(P.d>0?P.x:P.x-60,P.y-14,84,P.h+28,weaponDmg()*.75,{type:'melee',dir:P.d,kb:3,soul:w.soul});sfx(w.snd)}}
 if(P.storm>0){P.storm--;if(P.storm%5==0){var ang=P.storm*.9;sls.push({x:P.x+12,y:P.y+20,d:Math.cos(ang)>0?1:-1,a:Math.sin(ang)>.7?1:Math.sin(ang)<-.7?-1:0,l:9,k:1.2,col:'#c6fffa'});strike(P.x-90,P.y-80,204,200,weaponDmg()*.6,{type:'melee',dir:sgn(Math.cos(ang)),kb:2,soul:1,keep:1})}}
 /* الحركة والتصادم */
 if(P.onMover&&P.g)P.x+=P.onMover.dx;
 var soulPass=P.dt>0&&hasAb('soul'),opts={soul:soulPass,drop:inp.y>.7};
 moveBody(P,P.vx,0,opts);
 var wasG=P.g,vy0=P.vy;var res=moveBody(P,0,P.vy||.6,opts);P.g=0;P.onMover=null;
 if(res.g){P.vy=0;P.g=1;P.jumps=1+ST_.jumps;if(res.on&&res.on.x0!==undefined)P.onMover=res.on}
 if(res.c&&P.vy<0){if(res.c.t=='break'&&P.pound){}P.vy=0}
 if(res.c&&vy0<0){/* تصحيح الزوايا: انزلاق حول حافة السقف */var cs=res.c,ol=P.x+P.w-cs.x,orr=cs.x+cs.w-P.x,nx0=ol>0&&ol<=10?cs.x-P.w:orr>0&&orr<=10?cs.x+cs.w:null;if(nx0!==null){P.x=nx0;P.vy=vy0}}
 if(!soulPass){var bl=query(P.x,P.y,P.w,P.h);for(i=0;i<bl.length;i++){var b=bl[i];if(b.t=='barrier'&&ovl2(P,b)){P.x=P.x+P.w/2<b.x+b.w/2?b.x-P.w:b.x+b.w}}}
 if(P.pound){/* تحطيم */var under=query(P.x,P.y+P.h-2,P.w,10);for(i=0;i<under.length;i++){var u=under[i];if(u.t=='break'&&!SV.broken[u.id]&&ovl2({x:P.x,y:P.y+P.h-2,w:P.w,h:10},u)){breakSolid(u);P.g=0;P.vy=8}}
  if(P.g){P.pound=0;shake=16;sfx('wave');var R=70*(1+ST_.slam);burst(P.x+12,P.y+P.h,'#fff',30,7);strike(P.x+12-R,P.y+P.h-50,R*2,60,weaponDmg()*1.8*(1+ST_.slam),{type:'melee',breaker:1,kb:10,dir:P.d,down:1})}}
 updateAct();unstick();
 if(!wasG&&P.g){if(vy0>7&&!(P.act&&P.act.slam)){P.landT=12;if(vy0>12){shake=Math.max(shake,6);burst(P.x+12,P.y+P.h,L[cur].e,10,4)}}P.djT=0;sfx('land');burst(P.x+12,P.y+P.h,L[cur].e,9,3)}
 /* نقطة العودة الآمنة */
 if(P.g&&res.on&&res.on.t=='solid'&&!res.on.arena&&res.on.w>200&&P.x>res.on.x+30&&P.x+P.w<res.on.x+res.on.w-30&&!(boss&&boss.active)){if(!W_.haz.some(function(h){return Math.abs(h.x+h.w/2-P.x)<90&&Math.abs(h.y-P.y)<90})){P.safeX=P.x;P.safeY=P.y-2}}
 if(P.g&&Math.abs(P.vx)>2.5&&fc%16==0)sfx('step');if(P.g&&Math.abs(P.vx)>2.5&&fc%7==0)burst(P.x+12,P.y+P.h-2,L[cur].e,2,1.6);
 /* الأخطار */
 for(i=0;i<W_.haz.length;i++){var h=W_.haz[i];if(h.reg!=cur&&Math.abs(h.x-P.x)>300)continue;if(!ovl2({x:P.x+4,y:P.y,w:P.w-8,h:P.h},h))continue;
  if(h.kind=='pit'){var r=hurt(1,undefined,{env:1});if(P.hp>0){P.x=P.safeX;P.y=P.safeY;P.vx=P.vy=0;P.iv=90;P.dt=0;P.pound=0}}
  else{if(P.dt<=0){hurt(1,h.x+h.w/2,{env:1});if(P.iv>60)P.vy=-9}}}
 for(i=0;i<W_.pads.length;i++){var pd=W_.pads[i];if(P.g&&P.x+P.w>pd.x&&P.x<pd.x+44&&Math.abs(P.y+P.h-pd.y)<3){sfx('pad');P.vy=-17.5;P.g=0;P.cy=0;P.jumps=1;shake=3;burst(pd.x+22,pd.y-8,L[cur].c,16,5)}}
 if(P.y>3*RH+200){P.x=P.safeX;P.y=P.safeY;hurt(1,undefined,{env:1})}
}
/* لا يعلق اللاعب داخل الجدران: يُدفع لأقرب فراغ أو يعود لآخر موضع آمن */
function inWall(x,y){var l=query(x+3,y+3,P.w-6,P.h-6);for(var i=0;i<l.length;i++){var s=l[i];if(s.t=='solid'&&solidActive(s)&&ovl2({x:x+3,y:y+3,w:P.w-6,h:P.h-6},s))return true}return false}
function unstick(){if(P.dt>0&&hasAb('soul')||!inWall(P.x,P.y))return;for(var d=4;d<=64;d+=4){var o=[[0,-d],[-d,0],[d,0],[0,d]];for(var i=0;i<4;i++)if(!inWall(P.x+o[i][0],P.y+o[i][1])){P.x+=o[i][0];P.y+=o[i][1];P.vy=0;return}}P.x=P.safeX;P.y=P.safeY;P.vx=P.vy=0}
function breakSolid(u){SV.broken[u.id]=1;sfx('break');shake=18;burst(u.x+u.w/2,u.y,L[cur].e,40,8);if(u.secret)discoverSecret(u.secret);else toast('انفتح ممر جديد','#c6fffa');writeSave('break')}
/* ---------- قذائف اللاعب ---------- */
function updateShots(){for(var i=fps.length-1;i>=0;i--){var o=fps[i];
 if(o.homing&&o.l<105){var tg=null,bd=380;targets().forEach(function(t){var d=dist(o.x,o.y,t.x+t.w/2,t.y+t.h/2);if(d<bd&&!t.faded){bd=d;tg=t}});if(tg){var a=Math.atan2(tg.y+tg.h/2-o.y,tg.x+tg.w/2-o.x);o.vx+=Math.cos(a)*1.1;o.vy+=Math.sin(a)*1.1;var sp=Math.hypot(o.vx,o.vy);if(sp>11){o.vx*=11/sp;o.vy*=11/sp}}}
 o.x+=o.vx;o.y+=o.vy;o.l--;if(fc%2)burst(o.x,o.y+Math.random()*12-6,o.kind=='ground'?'#ffd9a0':'#bfe3ff',1,1.5);
 var R=o.r,box={x:o.x-R,y:o.y-R*.9,w:R*2,h:R*1.8},list=targets();
 for(var j=0;j<list.length;j++){var t=list[j];if(t.dead||o.h.indexOf(t)>=0||!ovl2(box,t))continue;o.h.push(t);if(hitTarget(t,o.dmg,{type:'spell',soul:o.soul,breaker:o.breaker,dir:o.d,kb:6,keep:1})){addCombo();if(!o.pierce){o.l=0;break}}}
 if(o.kind!='rain'&&o.kind!='ground'&&o.kind!='blade'){var sol=solidAt(o.x,o.y);if(sol&&sol.t!='barrier')o.l=0}
 if(o.kind=='rain'&&solidAt(o.x,o.y))o.l=0;
 if(o.l<=0){fps.splice(i,1)}}}

/* ===== COMBAT: حركات بمراحل (تحضير → ضربة → تعافٍ) وشخصية لكل صنف سلاح ===== */
var WCLASS={w_swift:'fast',w_needle:'fast',w_fang:'fast',w_old:'blade',w_great:'heavy',w_anchor:'heavy',w_soul:'energy',w_sun:'energy',w_mirror:'energy',w_silence:'energy'};
var WCN={fast:'سيف سريع — ختامه دوّامة متعددة الضربات',blade:'نصل متوازن — ختامه موجة شقّ',heavy:'سلاح ثقيل — ختامه زلزال',energy:'شفرة طاقة — ختامها انفجار روحي'};
function wclass(){return WCLASS[weapon().id]||'blade'}
(function(){var base=sfx;sfx=function(n,a){if(n.slice(0,2)!='x_')return base(n,a);if(!AC||muted||AC.state!='running'||SET.vs<=0)return;
 if(n=='x_heavyUp'){tn(90,210,.22,'sawtooth',.12);ns(.2,.18,'lowpass',300,1400)}
 else if(n=='x_heavy'){tn(150,45,.28,'sawtooth',.22);ns(.22,.4,'lowpass',2200,200)}
 else if(n=='x_dive'){tn(900,180,.3,'triangle',.12);ns(.25,.25,'bandpass',2600,500)}
 else if(n=='x_guard'){tn(1300,1250,.08,'square',.09);tn(520,500,.14,'triangle',.14)}
 else if(n=='x_stun'){tn(700,350,.3,'triangle',.14);tn(1050,520,.3,'sine',.1,.08)}
 else if(n=='x_bless'){tn(520,780,.25,'sine',.12);tn(780,1170,.3,'sine',.09,.1)}
 else if(n=='x_notice'){tn(330,660,.09,'square',.07)}
 else if(n=='x_echo'){tn(220,880,.35,'sine',.12);tn(227,905,.35,'sine',.1,.05)}
 else if(n=='x_cloth'){ns(.12,.1,'bandpass',900,2200)}}})();
function setAct(kind,start,active,dur,o){var a={kind:kind,t:0,hitAt:start,active:active,dur:dur,seen:[],landed:0};if(o)for(var k in o)a[k]=o[k];P.act=a;P.ac=dur;P.acMax=dur;return a}
function baseCd(){return Math.max(6,Math.round(weapon().cd*(1-ST_.spd)))}
/* ---------- ضربة خفيفة (وأعلى/أسفل/اندفاع) ---------- */
function attack(){var w=weapon(),up=inp.y<-.55,dn=inp.y>.55&&!P.g,cd=baseCd();
 if(P.dt>0||P.dashAge<14&&P.g){P.dt=Math.min(P.dt,3);setAct('dashatk',2,8,cd+6,{dmg:1.4,kb:1.3,vx:9.5});P.comboI=-1;P.comboT=cd+22;return}
 if(up){P.comboI=-1;setAct('up',Math.max(2,Math.round(cd*.2)),4,cd,{dmg:1,kb:1});return}
 if(dn){P.comboI=-1;setAct('down',2,6,cd,{dmg:1,kb:1});return}
 P.comboI=P.comboT>0?(P.comboI+1)%w.combo:0;var fin=P.comboI==w.combo-1,dur=cd+(fin?6:0);
 setAct(fin?'fin':['l1','l2','l3'][P.comboI%3],Math.max(2,Math.round(cd*(fin?.3:.18))),3,dur,{dmg:fin?1.5+ST_.finisher:1,kb:fin?1.6:1,fin:fin,vx:P.g?(fin?6:2.6):0});P.comboT=dur+22}
/* ---------- ضربة ثقيلة (ومتفرعاتها) ---------- */
function heavyAttack(){var up=inp.y<-.55,dn=inp.y>.55&&!P.g,cd=baseCd(),hb=1+(ST_.heavyDmg||0);
 if(P.dt>0||P.dashAge<14){P.dt=Math.min(P.dt,2);setAct('lunge',5,9,Math.round(cd*1.3)+14,{dmg:2*hb,kb:1.8,vx:11.5,breaker:1});sfx('x_heavyUp');return}
 if(dn){setAct('plunge',7,999,80,{dmg:1.7*hb,kb:1.4,breaker:1});P.vy=-5;P.vx*=.3;sfx('x_heavyUp');return}
 if(up){setAct('launcher',8,5,Math.round(cd*1.2)+14,{dmg:1.5*hb,kb:.4,launch:1});sfx('x_heavyUp');return}
 /* ضربة الإعدام: ثقيلة بعد ضربتين متتاليتين أو بعد صدّ/تفادٍ مثالي مع مهارة الانقضاض */
 var chain=P.comboT>0&&P.comboI>=1,rip=ST_.riposte&&P.riposteT>0;
 if(chain||rip){setAct('cleave',rip?3:9,5,Math.round(cd*1.4)+18,{dmg:(2.4+ST_.finisher)*hb,kb:2,breaker:1,fin:1,cleave:1});P.comboI=-1;P.comboT=0;P.riposteT=0;sfx('x_heavyUp');return}
 setAct('heavy',Math.round(cd*.55)+5,4,Math.round(cd*1.7)+14,{dmg:2.2*hb,kb:2.1,breaker:1});P.comboI=-1;sfx('x_heavyUp')}
function actBox(a){var w=weapon(),reach=w.reach*(1+ST_.reach)*(a.fin?1.2:1),k=a.kind;
 if(k=='up')return[P.x+12-reach*.375,P.y-reach*.86+10,reach*.75,reach*.86];
 if(k=='launcher')return[P.d>0?P.x-6:P.x+P.w+6-reach,P.y-reach*.8,reach,reach*.8+P.h];
 if(k=='down')return[P.x+12-reach*.34,P.y+P.h-10,reach*.68,reach*.88];
 if(k=='plunge')return[P.x-18,P.y+8,P.w+36,P.h+22];
 var rw=reach*(k=='heavy'||k=='cleave'?1.18:k=='dashatk'||k=='lunge'?.9:1),ex=k=='heavy'||k=='cleave'?16:0;
 return[P.d>0?P.x+P.w-6:P.x-rw+6,P.y-12-ex,rw,P.h+28+ex]}
function actStartFx(a){var w=weapon(),k=a.kind,big=k=='heavy'||k=='cleave'||k=='lunge'||k=='launcher',reach=w.reach*(1+ST_.reach);
 sfx(big?'x_heavy':w.snd);if(big)sfx(w.snd);
 if(k!='plunge')sls.push({x:P.x+12,y:P.y+P.h/2,d:P.d,a:k=='up'?-1:k=='down'?1:0,l:11,k:reach/86*(big?1.3:a.fin?1.2:1),col:w.col,fin:a.fin||big,alt:P.comboI%2==1||k=='launcher'});
 var cl=wclass(),px=P.x+12,py=P.y+P.h;
 if(a.fin&&!a.cleave){if(w.wave)fps.push(mkShot(px+P.d*30,P.y+16,P.d*9,0,weaponDmg()*.8,34,{kind:'wave',soul:1}));
  if(w.quake&&P.g){shake=14;quakeWaves(1)}if(w.nova)novaAt(px,P.y+20,90,weaponDmg()*.9)}
 if(a.cleave){shake=14;
  if(cl=='fast'){P.act.multi=5;P.act.active=18;P.act.dur+=6;P.ac=P.act.dur;P.act.kind='spin';P.act.dmg*=.45}
  else if(cl=='blade')fps.push(mkShot(px+P.d*30,P.y+18,P.d*10,0,weaponDmg()*1.3,44,{kind:'wave',soul:0,breaker:1}));
  else if(cl=='heavy'){if(P.g)quakeWaves(1.3)}
  else novaAt(px+P.d*40,P.y+20,105,weaponDmg()*1.5)}
 if(k=='heavy'&&ST_.shockwave&&P.g)quakeWaves(.9)}
function quakeWaves(m){fps.push(mkShot(P.x+12,P.y+P.h-12,6.5,0,weaponDmg()*m,40,{kind:'ground'}),mkShot(P.x+12,P.y+P.h-12,-6.5,0,weaponDmg()*m,40,{kind:'ground'}))}
function actConnect(a,hit,pogo){if(!hit&&!pogo)return;var k=a.kind,big=k=='heavy'||k=='cleave'||k=='lunge'||k=='launcher'||k=='plunge';
 if(hit&&!a.landed){addCombo();P.so=Math.min(ST_.maxE,P.so+(big?20:14)+ST_.energyHit);
  hs=big?9:a.fin?6:3;shake=big?13:a.fin?9:4;if(SET.vib&&big&&navigator.vibrate)try{navigator.vibrate(25)}catch(e){}
  if(!P.g&&ST_.aerial&&k!='plunge'){P.vy=Math.min(P.vy,-3.2);P.jumps=Math.max(P.jumps,1)}}
 if(k=='down'&&!a.landed){sfx('pogo');P.vy=-11.5;P.jumps=1+ST_.jumps;P.dt=0;P.pound=0}
 else if(!a.landed&&(k=='l1'||k=='l2'||k=='l3'))P.vx=-P.d*3.2;
 a.landed=1}
function updateAct(){var a=P.act;if(!a)return;a.t++;var w=weapon();
 if(P.hurtT>10){P.act=null;return}
 if(a.kind=='plunge'){if(a.t<a.hitAt){P.vy=Math.min(P.vy,-1);return}
  if(a.t==a.hitAt)sfx('x_dive');if(!a.slam){P.vy=16;P.vx*=.8;afts.push({x:P.x,y:P.y,d:P.d,l:8})}}
 if(a.noHit){if(a.t>=a.dur)P.act=null;return}
 if(a.t==a.hitAt&&a.kind!='plunge')actStartFx(a);
 if(a.t>=a.hitAt&&a.t<a.hitAt+a.active){
  if(a.multi&&a.t%a.multi==0){a.seen=[];a.landed=0;sfx(w.snd)}
  if(a.kind=='dashatk'||a.kind=='lunge')P.vx=P.d*a.vx*(1-(a.t-a.hitAt)/(a.active+3));
  else if(a.t==a.hitAt&&a.vx&&P.g)P.vx=P.d*a.vx;
  var b=actBox(a);if(a.kind=='spin')b=[P.x-70,P.y-30,164,P.h+44];
  var before=a.seen.length;
  var hit=strike(b[0],b[1],b[2],b[3],weaponDmg()*a.dmg*(!P.g&&a.kind!='down'?1.1:1),{type:'melee',dir:P.d,kb:w.kb*a.kb,breaker:w.breaker||a.breaker,soul:w.soul,burn:w.burn,up:a.kind=='up',down:a.kind=='down'||a.kind=='plunge',move:a.kind,seen:a.seen});
  if(a.launch)for(var i=before;i<a.seen.length;i++){var t=a.seen[i];if(!t.isBoss&&!t.dead&&!EN[t.t].fly&&t.t!='t'){t.vy=-9.5;t.y-=6;t.g=0;t.stagger=Math.max(t.stagger,40)}}
  if(a.launch&&a.seen.length>before&&P.g){P.vy=-9;P.g=0}
  var pogo=0;if(a.kind=='down'){W_.haz.forEach(function(h){if(h.kind!='pit'&&ovl2({x:b[0],y:b[1],w:b[2],h:b[3]},h))pogo=1})}
  actConnect(a,hit,pogo)}
 if(a.kind=='plunge'&&a.t>=a.hitAt&&P.g&&!a.slam){a.slam=1;a.active=0;a.dur=a.t+14;P.ac=14;P.landT=12;shake=16;sfx('x_heavy');var R=80*(1+ST_.slam);burst(P.x+12,P.y+P.h,'#fff',30,7);
  strike(P.x+12-R,P.y+P.h-48,R*2,56,weaponDmg()*a.dmg*.8,{type:'melee',breaker:1,kb:12,dir:P.d,down:1,seen:a.seen})}
 if(a.kind=='plunge'&&!a.slam&&a.t>75){a.dur=a.t}
 if(a.t>=a.dur)P.act=null}
/* إلغاء بالاندفاع: الضربات الخفيفة دائماً، والثقيلة بعد لحظة الإصابة فقط */
function canDashCancel(){var a=P.act;if(!a)return true;if(a.kind=='heavy'||a.kind=='cleave'||a.kind=='launcher')return a.t>a.hitAt;return a.kind!='plunge'}
function actMoveScale(){var a=P.act;if(!a||!P.g||a.noHit)return 1;var k=a.kind;return k=='heavy'||k=='cleave'||k=='launcher'?.12:k=='spin'?.8:.45}
sk('aerial','atk','رقصة الهواء',1,2,'إصابة العدو في الهواء ترفعك قليلاً وتعيد لك قفزة',{aerial:1},{tempo:1},4);
sk('breaker','atk','يد ثقيلة',3,1,'+18% ضرر الضربات الثقيلة',{heavyDmg:.18},{blade:2},3);
sk('shockwave','atk','صدمة الأرض',1,3,'الضربة الثقيلة الأرضية تطلق موجتين على الأرض',{shockwave:1},{breaker:2},9);
sk('riposte','spc','انقضاض',1,2,'بعد صدّ أو تفادٍ مثالي تصبح ضربتك الثقيلة ضربة إعدام فورية',{riposte:1},{shadow:1},5);

/* ===== ENEMIES: ذكاء اصطناعي مستقل لكل نوع ===== */
function makeEnemy(sp,o){var d=EN[sp.t],reg=sp.reg,tier=reg;o=o||{};
 var hp=Math.round(d.hp*(1+.26*tier)*[.7,1,1.35][SET.df]*(1+.6*SV.ng));
 var e={t:sp.t,d:-1,x:sp.x-d.w/2,y:sp.y-d.h-(d.fly&&!sp.cave?90:d.fly?60:0),w:d.w,h:d.h,hp:hp,mhp:hp,v:d.v*(1+tier*.04)*[.8,1,1.2][SET.df],dmg:d.dmg+(SV.ng>1&&d.dmg?1:0),reg:reg,sp:sp.id,
  hx:sp.x,hy:sp.y,vx:0,vy:0,kx:0,b:Math.random()*6,hf:0,st:0,tm:40+Math.random()*60,alert:0,stagger:0,dodgeCd:0,g:0,faded:0,burn:0,burnD:0,atkBox:null,warnT:0,life:o.life||0,cave:sp.cave,st2:0,event:o.event||null};
 if(e.t=='l'){e.y=sp.y-190;e.hang=1}
 if(o.elite){e.elite=1;var keys=Object.keys(AFFIX);e.affix=o.affix||pick(keys);var a=AFFIX[e.affix];e.hp=e.mhp=Math.round(e.hp*2.2*(a.hp||1));e.v*=a.v||1;e.dmg+=a.dmg||0;e.x-=e.w*.12;e.y-=e.h*.25;e.w*=1.25;e.h*=1.25}
 return e}
function populate(reg,force){var now=playClock;var R=regState[reg];if(!R)R=regState[reg]={t:-1e9,dead:{}};
 if(!force&&ens.some(function(e){return e.reg==reg&&!e.event}))return;
 var purified=SV.bosses[reg]&&SV.bosses[reg].dead;
 var eliteCh=.05+reg*.008+(F('grove_burned')&&reg==1?.12:0);
 W_.spawns.forEach(function(s,i){if(s.reg!=reg||R.dead[s.id])return;if(purified&&i%3==0)return;if(F('grove_saved')&&reg==1&&i%4==1)return;
  ens.push(makeEnemy(s,{elite:Math.random()<eliteCh}))});
 if(Math.random()<.05&&SV.stats.kills>5){var s=pick(W_.spawns.filter(function(q){return q.reg==reg&&q.y%RH==900}));if(s){var m=makeEnemy({t:'moth',reg:reg,x:s.x,y:s.y,id:'moth'+reg},{life:1500,event:'moth'});ens.push(m);toast('عثة ذهبية نادرة في الجوار!','#ffd23f')}}}
var regState={},playClock=0;
function resetEnemies(){regState={};ens.length=0;corpses.length=0;projs.length=0;zones.length=0;fps.length=0;pickups.length=0}
function losClear(ax,ay,bx,by){var n=Math.ceil(dist(ax,ay,bx,by)/40);for(var i=1;i<n;i++){if(solidAt(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false}return true}
function eProj(x,y,vx,vy,o){var p={x:x,y:y,vx:vx,vy:vy,r:7,l:200,t:2,dmg:1,parry:1};if(o)for(var k in o)p[k]=o[k];projs.push(p);return p}
function warnAt(e,col){e.warnT=26;e.warnC=col||'#ff4d4d'}
function onGround(e,dx){var s=floorBelow(e.x+e.w/2+dx,e.y+e.h-2,30);return s<e.y+e.h+24}
function walk(e,spd){if(e.g&&!onGround(e,e.d*(e.w/2+6))){if(e.alert&&e.t=='j')return;e.d=-e.d;return}
 var front={x:e.x+(e.d>0?e.w:-4),y:e.y+e.h-14,w:4,h:10};for(var i=0;i<W_.haz.length;i++){var h=W_.haz[i];if(h.reg==e.reg&&h.kind!='pit'&&ovl2(front,h)){e.d=-e.d;return}}
 e.vx=spd*e.d}
function contactHurt(e,parry){if(e.faded)return;var ey=e.y+(e.t=='f'?Math.sin(e.b)*8:0);if(!ovl2(P,{x:e.x+3,y:ey+3,w:e.w-6,h:e.h-4}))return;if(!e.dmg)return;
 var r=hurt(e.dmg,e.x+e.w/2,{parry:parry});if(r=='parried'){doParrySuccess(e,true);e.stagger=75;e.kx=-e.d*9;e.st=0;e.st2=0;e.tm=60;e.atkBox=null;if(ST_.parryBurn){e.burn=150;e.burnD=Math.round(weaponDmg()*.2)}}}
function updateEnemy(e){var def=EN[e.t],px=P.x+12,py=P.y+21,cx=e.x+e.w/2,cy=e.y+e.h/2,dx=px-cx,dy=py-cy,ad=Math.abs(dx);
 if(e.hf>0)e.hf--;e.b+=.08;if(e.warnT>0)e.warnT--;if(e.dodgeCd>0)e.dodgeCd--;
 if(e.burn>0){e.burn--;if(e.burn%30==0){e.hp-=e.burnD;floatText(cx,e.y,''+e.burnD,'#ff9b62',11);if(e.hp<=0){killEnemy(e);return}}}
 if(e.life){if(--e.life<=0){e.dead=1;burst(cx,cy,'#ffd23f',20,4);return}}
 /* الإدراك */
 if(fc%10==0){if(ad<330&&Math.abs(dy)<170&&(def.fly||losClear(cx,cy,px,py)))e.alert=180}
 if(e.alert>0)e.alert--;
 var parryable=false;e.atkBox=null;
 if(e.stagger>0){e.stagger--;e.vx=0;if(def.fly){e.y+=Math.sin(e.b*4)*.3}}
 else switch(e.t){
 case'w':if(e.st==0){if(e.alert&&ad<220)e.d=sgn(dx);walk(e,e.v*(e.alert?1.25:1));if(e.alert&&ad<70&&Math.abs(dy)<30&&--e.tm<=0){e.st=1;e.tm=20;warnAt(e,'#ffd23f')}}
  else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=14;e.vy=-4;e.kx=sgn(dx)*7}}else{parryable=true;if(--e.tm<=0){e.st=0;e.tm=50}}
  if(e.hp<e.mhp*.3&&!e.elite&&e.alert&&ad<150){e.d=-sgn(dx);walk(e,e.v*1.3)}break;
 case'f':var hover=e.hy-(e.cave?60:100);if(e.st==0){if(e.alert){e.x+=sgn(dx)*e.v*.55;e.y+=(clamp(py-70,hover-60,e.hy-30)-e.y)*.02;e.d=sgn(dx);if(ad<150&&--e.tm<=0){e.st=1;e.tm=24;warnAt(e,'#ffd23f')}}else{e.x+=e.v*.5*e.d;e.y+=(hover-e.y)*.02;if(Math.abs(e.x-e.hx)>150)e.d=sgn(e.hx-e.x)}}
  else if(e.st==1){if(--e.tm<=0){var a=Math.atan2(dy,dx);e.sx=Math.cos(a)*5.4;e.sy=Math.sin(a)*5.4;e.st=2;e.tm=30}}else{parryable=true;e.x+=e.sx;e.y+=e.sy;e.sy-=.12;if(--e.tm<=0){e.st=0;e.tm=70+Math.random()*40}}break;
 case'r':if(e.alert){e.d=sgn(dx);if(ad<120){e.d=-sgn(dx);walk(e,e.v*1.3);e.d=sgn(dx)}else if(ad>300)walk(e,e.v);else e.vx=0;
   if(--e.tm<=26&&!e.warnT&&e.tm>0)warnAt(e,'#ffd23f');if(e.tm<=0&&ad<430){e.tm=115;sfx('e_shot');var a2=Math.atan2(dy,dx);eProj(cx,e.y+10,Math.cos(a2)*3.6,Math.sin(a2)*3.6,{owner:e})}}else walk(e,e.v*.7);break;
 case'h':if(e.st==0){if(e.alert){e.d=sgn(dx);walk(e,e.v*1.4);if(ad<150&&Math.abs(dy)<50&&--e.tm<=0){e.st=1;e.tm=28;warnAt(e,'#ffd23f');sfx('e_heavy')}}else walk(e,e.v*.6)}
  else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=22}}else if(e.st==2){parryable=true;e.vx=e.d*5.5;if(e.g&&!onGround(e,e.d*24))e.vx=0;if(--e.tm<=0){e.st=3;e.tm=40}}else{e.vx=0;if(--e.tm<=0){e.st=0;e.tm=30}}break;
 case'j':if(e.g){e.vx=0;if(--e.tm<=0){if(e.alert&&ad<260){e.d=sgn(dx);e.vy=-10;e.vx=clamp(dx/34,-5,5);e.st=1;sfx('e_jump')}else{e.vy=-7.5;e.vx=e.v*e.d;if(!onGround(e,e.d*60))e.d=-e.d,e.vx=-e.vx}e.tm=55+Math.random()*30}}else{parryable=e.st==1}break;
 case'c':if(e.st2==0){walk(e,e.v*.55);if(ad<260&&Math.abs(dy)<80&&--e.sc<=0||e.sc===undefined){if(e.sc===undefined)e.sc=60;else{e.st2=1;e.sc=30;e.d=sgn(dx);warnAt(e,'#ff4d4d');sfx('warn')}}}else if(e.st2==1){e.vx=0;if(--e.sc<=0){e.st2=2;e.sc=26;sfx('dash')}}else{e.vx=e.d*7.2;if(e.g&&!onGround(e,e.d*30))e.sc=0;if(--e.sc<=0){e.st2=0;e.sc=90;e.stagger=20}}break;
 case'b':var bl=Math.hypot(dx,dy)||1,rage=e.hp<e.mhp*.4?1.7:1;if(e.alert||ad<340){e.x+=dx/bl*e.v*.8*rage;e.y+=dy/bl*e.v*.65*rage;e.d=sgn(dx)}else{e.x+=e.v*e.d*.5;e.y+=Math.sin(e.b)*1.1;if(Math.abs(e.x-e.hx)>170)e.d=sgn(e.hx-e.x)}e.y=Math.min(e.y,e.hy-34);
  if(Math.hypot(dx,dy)<44){burst(cx,cy,'#ffb46b',26,7);sfx('wave');hurt(e.dmg,cx,{});e.dead=1}break;
 case's':if(e.st==0){if(e.alert){if(--e.tm<0||sgn(dx)==e.d)e.d=sgn(dx),e.tm=45;walk(e,ad>50?e.v:0);if(ad<64&&Math.abs(dy)<40&&e.tm<20){e.st=1;e.tm=30;warnAt(e,'#ffd23f')}}else walk(e,e.v*.6)}else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=12;e.kx=e.d*8;sfx('e_heavy')}}else{parryable=true;e.atkBox={x:e.d>0?e.x+e.w:e.x-26,y:e.y,w:26,h:e.h};if(--e.tm<=0){e.st=0;e.tm=60}}break;
 case't':e.d=sgn(dx)||1;if(e.alert&&--e.tm<=0){e.tm=130;warnAt(e,'#ff4d4d');sfx('e_spore');for(var q=-1;q<=1;q++)eProj(cx,e.y+4,dx/62+q*1.2,-8.2,{t:3,parry:0,l:150,r:8})}else if(e.tm==26)warnAt(e,'#ff4d4d');break;
 case'g':if(e.st==0){e.faded=1;if(e.alert){e.x+=sgn(dx)*e.v*1.1;e.y+=sgn(dy)*e.v*.7;e.d=sgn(dx);if(Math.hypot(dx,dy)<120&&--e.tm<=0){e.st=1;e.tm=30;e.faded=0;warnAt(e,'#ffd23f');sfx('e_ghost')}}else{e.y+=Math.sin(e.b)*.7;e.x+=e.d*.4;if(Math.abs(e.x-e.hx)>100)e.d=sgn(e.hx-e.x)}}else if(e.st==1){if(--e.tm<=0){e.st=2;e.tm=26;var a3=Math.atan2(dy,dx);e.sx=Math.cos(a3)*4.6;e.sy=Math.sin(a3)*4.6}}else{parryable=true;e.x+=e.sx;e.y+=e.sy;if(--e.tm<=0){e.st=0;e.tm=80}}break;
 case'k':if(e.st==0){if(e.alert){e.d=sgn(dx);walk(e,ad>60?e.v:0);if(ad<80&&Math.abs(dy)<50&&--e.tm<=0){e.st=1;e.tm=22;e.st2=0;warnAt(e,'#ffd23f')}}else walk(e,e.v*.5)}else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=10;e.kx=e.d*6;sfx('slash')}}else if(e.st==2){parryable=true;e.atkBox={x:e.d>0?e.x+e.w-6:e.x-44,y:e.y-4,w:50,h:e.h};if(--e.tm<=0){if(e.st2<1){e.st2++;e.st=1;e.tm=16;e.d=sgn(dx);warnAt(e,'#ffd23f')}else{e.st=3;e.tm=44}}}else{e.vx=-e.d*(e.tm>30?3:0);if(--e.tm<=0){e.st=0;e.tm=25}}break;
 case'm':if(e.st==0){e.y+=(e.hy-90+Math.sin(e.b)*10-e.y)*.05;if(e.alert){e.d=sgn(dx);if(--e.tm<=0){e.st=1;e.tm=34;warnAt(e,'#ffd23f')}if(ad<80&&e.tm>30){burst(cx,cy,'#c5a6ff',16,4);e.x=clamp(e.x-sgn(dx)*220,e.hx-260,e.hx+260);burst(e.x+14,cy,'#c5a6ff',16,4);sfx('e_ghost')}}}else if(--e.tm<=0){e.st=0;e.tm=150;sfx('e_shot');var a4=Math.atan2(dy,dx);[-.3,0,.3].forEach(function(z){eProj(cx,cy,Math.cos(a4+z)*3.4,Math.sin(a4+z)*3.4,{owner:e})})}break;
 case'l':if(e.hang){e.vx=0;e.vy=0;if(ad<60&&dy>0&&dy<240){e.hang=0;warnAt(e,'#ff4d4d');sfx('e_jump')}}else if(e.g){e.d=sgn(dx);walk(e,e.alert?e.v*1.3:e.v*.6);if(e.alert&&ad<90&&--e.tm<=0){e.vy=-7;e.vx=e.d*4;e.tm=60}}else parryable=true;break;
 case'p':updatePriest(e,dx,ad);break;
 case'x':parryable=updateEcho(e,dx,ad);break;
 case'moth':var away=-sgn(dx);if(ad<230){e.x+=away*e.v;e.y+=Math.sin(e.b*2)*2;e.d=away}else{e.x+=Math.sin(e.b*.3)*1.2;e.y+=Math.cos(e.b)*1}e.x=clamp(e.x,rox(e.reg)+60,rox(e.reg)+RW-90);e.y=clamp(e.y,e.hy-240,e.hy-40);if(fc%6==0)burst(cx,cy,'#ffd23f',1,1);break;
 }
 /* الحركة الفيزيائية */
 if(!def.fly&&e.t!='t'&&!e.hang){var vx=e.vx+e.kx;e.kx*=.8;var rx=moveBody(e,vx,0);if((rx.l||rx.r)&&e.t!='k'){e.d=-e.d;if(e.alert&&e.g&&e.t=='w')e.vy=-8}
  e.vy=Math.min(12,e.vy+.5);var ry=moveBody(e,0,e.vy);e.g=ry.g;if(ry.g){e.vy=0;if(e.t=='j'||e.t=='l'){if(e.st==1)e.st=0}}
  if(e.y>e.hy+140){e.x=e.hx;e.y=e.hy-e.h;e.vy=0}
  if(e.t!='j'&&e.t!='l')e.vx*=e.g?0:1}
 else{e.x+=e.kx;e.kx*=.8}
 var eL=rox(e.reg)+32,eR=rox(e.reg)+RW-32-e.w;if(e.x<eL){e.x=eL;e.d=1}if(e.x>eR){e.x=eR;e.d=-1}
 if(!e.stagger){if(e.atkBox&&ovl2(P,e.atkBox)){var r=hurt(e.dmg,cx,{parry:true});if(r=='parried'){doParrySuccess(e,true);e.stagger=80;e.kx=-e.d*7;e.st=0;e.tm=60}}contactHurt(e,parryable)}}
function killEnemy(e){if(e.dead)return;e.dead=1;addCorpse(e);var def=EN[e.t],cx=e.x+e.w/2,cy=e.y+e.h/2;
 burst(cx,cy,e.elite?'#ffd23f':L[e.reg].c,24,8);sfx('kill');sfx('die_'+e.t);
 if(regState[e.reg]&&e.sp)regState[e.reg].dead[e.sp]=playClock;
 SV.stats.kills++;if(e.elite)SV.stats.elite++;
 gainXP(def.xp*(1+.22*e.reg)*(e.elite?2.5:1));SV.score+=25*(e.elite?4:1);
 var coins=Math.round(def.c*(e.elite?3:1)*(F('grove_burned')&&e.reg==1?1.5:1));dropCoins(cx,cy,coins);
 if(ST_.energyKill||1)P.so=Math.min(ST_.maxE,P.so+6+ST_.energyKill);
 if(ST_.lifeSteal&&Math.random()<ST_.lifeSteal&&P.hp<P.mh){P.hp++;floatText(P.x+12,P.y,'+1','#ff8fa3',15)}
 if(Math.random()<(e.elite?.9:.22))dropItem(cx,cy,DROP_REG[e.reg]);
 if(Math.random()<(e.elite?.5:.035))dropItem(cx,cy,'ore');
 if(Math.random()<.04)dropItem(cx,cy,'potion');
 if(e.elite){var ess=1;SV.essence+=ess;floatText(cx,cy-16,'+'+ess+' روح','#d4b3ff',14);
  if(Math.random()<.18){var pool=['r_coin','r_soul','r_swift','a_leather','m_hunter','r_crit','r_reach','a_crystal'];var got=pool.filter(function(i){return!SV.inv[i]});if(got.length)pickups.push({x:cx,y:cy,vx:0,vy:-5,kind:'gear',id:pick(got),l:3000})}
  if(e.affix=='volatile')zones.push({kind:'circle',x:cx,y:cy,r:70,t:40,dur:8,dmg:1,color:'#ff7b1a'})}
 if(e.t=='moth'){dropCoins(cx,cy,60);SV.essence+=2;dropItem(cx,cy,'ore');toast('أمسكتَ بالعثة الذهبية!','#ffd23f')}
 Bus.emit('kill',{t:e.t,reg:e.reg,elite:e.elite,event:e.event})}
function dropCoins(x,y,n){var parts_=Math.min(8,Math.ceil(n/3));for(var i=0;i<parts_;i++)pickups.push({x:x,y:y,vx:(Math.random()-.5)*5,vy:-3-Math.random()*4,kind:'coin',n:Math.ceil(n/parts_),l:900})}
function dropItem(x,y,id){pickups.push({x:x,y:y,vx:(Math.random()-.5)*3,vy:-5,kind:'item',id:id,l:1500})}
function updatePickups(){for(var i=pickups.length-1;i>=0;i--){var p=pickups[i];p.l--;var dx=P.x+12-p.x,dy=P.y+21-p.y,d=Math.hypot(dx,dy);
 if(d<60+ST_.magnet&&p.l<880){p.vx+=dx/d*1.2;p.vy+=dy/d*1.2;p.vx*=.9;p.vy*=.9;p.x+=p.vx;p.y+=p.vy}
 else{p.vy=Math.min(9,p.vy+.4);var fy=floorBelow(p.x,p.y-10,40);p.x+=p.vx;p.y+=p.vy;if(p.y>fy-8){p.y=fy-8;p.vy*=-.35;p.vx*=.8;if(Math.abs(p.vy)<1)p.vy=0}}
 if(d<26){if(p.kind=='coin'){gainCoins(p.n);sfx('coin')}else if(p.kind=='item'){addCons(p.id,1);toast('+1 '+CONS[p.id].n,'#c6fffa');sfx('pickup')}else if(p.kind=='gear'){giveItem(p.id)}pickups.splice(i,1);continue}
 if(p.l<=0||p.y>3*RH){if(p.kind=='coin')gainCoins(p.n);if(p.kind=='gear')giveItem(p.id);pickups.splice(i,1)}}}
function addCons(id,n){SV.cons[id]=Math.min(CONS[id].max||999,(SV.cons[id]||0)+n);Bus.emit('collect',{id:id,n:n})}
function giveItem(id,quiet){var it_=IT[id];if(!it_)return;if(SV.inv[id]){var v=RAR[it_.rar].sell;SV.coins+=v;SV.essence+=it_.rar=='common'?0:1;toast('نسخة مكررة من '+it_.n+' ← '+v+' عملة','#cbd5e1');return}
 SV.inv[id]=1;if(!quiet){toast('حصلت على: '+it_.n+' ('+RAR[it_.rar].n+')',RAR[it_.rar].c);sfx(it_.rar=='legendary'||it_.rar=='mythic'?'legend':'pickup')}
 if(it_.s=='ring'&&!SV.equip.ring1)SV.equip.ring1=id;Bus.emit('item',{id:id})}

/* ===== AI: حالات واضحة، تعاون، دفاع، ذهول، موت متحرك، ونقاط ضعف ===== */
EN.p={n:'كاهن الرماد',hp:34,v:1.1,dmg:1,w:28,h:42,xp:24,c:10};
EN.x={n:'صدى الفارس',hp:110,v:3,dmg:1,w:28,h:42,xp:140,c:45,rare:1};
var WEAK={w:['fin','ضربة الختام'],f:['up','الضرب للأعلى'],r:['dashatk','ضربة الاندفاع'],h:['down','الضرب من فوق'],j:['launcher','الضربة الصاعدة'],c:['back','الضرب من الخلف'],b:['spell','الهجوم البعيد'],s:['heavy','الضربة الثقيلة'],t:['heavy','الضربة الثقيلة'],g:['spell','الهجوم الروحي'],k:['cleave','ضربة الإعدام'],m:['lunge','الانقضاض الثقيل'],l:['up','الضرب للأعلى'],p:['dashatk','ضربة الاندفاع'],x:['parry','الصدّ ثم الردّ']};
var AINAME={idle:'ساكن',patrol:'دورية',detect:'رصد',chase:'مطاردة',attack:'هجوم',defend:'دفاع',retreat:'تراجع',stunned:'مذهول',recover:'استعادة',defeated:'مهزوم'};
var corpses=[];
function attackingNow(e){return e.warnT>0||e.st>0&&'wfhskgxp'.indexOf(e.t)>=0&&e.st<3||e.t=='c'&&e.st2>0}
function aiWeakMult(t,info){var w=WEAK[t.t];if(!w)return 1;var k=w[0],m=info.move,ok=k=='back'?info.type=='melee'&&sgn((P.x+12)-(t.x+t.w/2))!=t.d:k=='spell'?info.type=='spell':k=='heavy'?m=='heavy'||m=='cleave'||m=='plunge':k=='fin'?m=='fin'||m=='cleave'||m=='spin':k=='down'?m=='down'||m=='plunge':k=='parry'?t.stagger>0:m==k;
 if(!ok)return 1;if(!SV.flags['weak_'+t.t]){SV.flags['weak_'+t.t]=1;toast('اكتشفت نقطة ضعف '+EN[t.t].n+': '+w[1],'#ffe08a')}floatText(t.x+t.w/2,t.y-18,'نقطة ضعف!','#ffe08a',12);return 1.5}
/* يرجع true إذا حُجبت الضربة */
function aiGuard(t,info){if(!(t.guard>0)||info.type!='melee'||sgn((P.x+12)-(t.x+t.w/2))!=t.d)return false;
 if(info.breaker||info.move=='down'){t.guard=0;t.stagger=55;floatText(t.x+t.w/2,t.y,'انكسر دفاعه!','#ffb86b',14);sfx('x_stun');return false}
 t.hf=4;sfx('x_guard');burst(t.x+t.w/2+t.d*t.w/2,t.y+t.h/2,'#ffe08a',8,4);floatText(t.x+t.w/2,t.y,'دفاع','#cbd5e1',12);P.vx=-P.d*5;t.guard=Math.min(t.guard,12);t.tm=Math.min(t.tm,8);return true}
function aiOnDamage(t,d){t.poise=(t.poise||0)+d;t.poiseT=150;if(t.poise>=t.mhp*.55&&t.hp>0&&!(t.stunCd>0)){t.poise=0;t.stagger=Math.max(t.stagger,95);t.stunCd=420;t.st=0;t.guard=0;sfx('x_stun');floatText(t.x+t.w/2,t.y-14,'مذهول!','#ffe08a',14)}}
var baseUpdateEnemy=updateEnemy;
updateEnemy=function(e){var was=e.alert>0,dx=P.x+12-(e.x+e.w/2),dist_=Math.abs(dx);
 if(e.poiseT>0&&--e.poiseT==0)e.poise=0;if(e.stunCd>0)e.stunCd--;if(e.guard>0)e.guard--;if(e.defCd>0)e.defCd--;
 if(e.det>0){/* رصد: ينتبه ثم يتحرك */e.det--;e.d=sgn(dx)||e.d;e.hf>0&&e.hf--;if(e.det&&e.stagger<=0){e.b+=.08;contactHurt(e,false);e.ai='detect';return}}
 var wasStun=e.stagger>0;
 /* تنسيق: لا يهاجم أكثر من اثنين في اللحظة نفسها */
 if(e.alert>0&&!attackingNow(e)&&dist_<260){var busy=0;for(var i=0;i<ens.length;i++){var o=ens[i];if(o!==e&&!o.dead&&Math.abs(o.x-e.x)<320&&Math.abs(o.y-e.y)<120&&attackingNow(o))busy++}if(busy>=2&&e.tm!==undefined)e.tm=Math.max(e.tm,14)}
 if(e.rec>0){e.rec--;if(e.tm!==undefined)e.tm=Math.max(e.tm,10)}
 /* دفاع: الفارس وحامل الدرع يقرآن هجومك */
 if((e.t=='k'||e.t=='s')&&e.alert>0&&e.stagger<=0&&!attackingNow(e)&&P.act&&P.act.t<=2&&dist_<110&&!(e.defCd>0)&&Math.random()<.45){e.guard=34;e.defCd=110;e.d=sgn(dx)||e.d}
 baseUpdateEnemy(e);if(e.dead)return;
 if(wasStun&&e.stagger<=0)e.rec=22;
 if(e.guard>0){e.vx=0;e.tm=Math.max(e.tm,10)}
 if(!was&&e.alert>0&&e.t!='l'&&e.t!='g'&&e.t!='moth'&&!e.seenOnce){e.seenOnce=1;e.det=22;sfx('x_notice');floatText(e.x+e.w/2,e.y-8,'!','#ffd23f',18);
  /* ينادي رفاقه */ens.forEach(function(o){if(o!==e&&!o.dead&&Math.abs(o.x-e.x)<260&&Math.abs(o.y-e.y)<110&&o.alert<=0)o.alert=150})}
 if(e.alert<=0)e.seenOnce=0;
 var low=e.hp<e.mhp*.35;
 e.ai=e.stagger>0?'stunned':e.rec>0?'recover':e.guard>0?'defend':attackingNow(e)?'attack':e.alert>0?(low&&(e.t=='w'||e.t=='r'||e.t=='p'||e.t=='m')?'retreat':'chase'):Math.abs(e.x-(e.px===undefined?e.x:e.px))>.1?'patrol':'idle';e.px=e.x;
 if(e.ai=='retreat'&&(e.t=='r'||e.t=='m')&&dist_<280&&e.t=='r'){e.d=-sgn(dx)||e.d;walk(e,e.v*.9);e.d=sgn(dx)||e.d}};
/* النوعان الجديدان */
function updatePriest(e,dx,ad){e.d=sgn(dx)||e.d;if(e.alert&&ad<170){e.d=-sgn(dx);walk(e,e.v*1.2);e.d=sgn(dx)}else e.vx=0;
 if(e.st==0){if(--e.tm<=0){var best=null,br=1;ens.forEach(function(o){if(o!==e&&!o.dead&&o.t!='p'&&Math.abs(o.x-e.x)<330&&Math.abs(o.y-e.y)<160){var r=o.hp/o.mhp-(o.alert>0?.01:0);if(r<br){br=r;best=o}}});
   if(best&&br<1){e.st=1;e.tm=44;e.ally=best;warnAt(e,'#8cffb0')}else if(e.alert&&ad<380){e.st=2;e.tm=30;warnAt(e,'#ffd23f')}else e.tm=50}}
 else if(e.st==1){e.vx=0;if(--e.tm<=0){var a=e.ally;if(a&&!a.dead){a.hp=Math.min(a.mhp,a.hp+Math.round(a.mhp*.3));a.guard=50;burst(a.x+a.w/2,a.y+a.h/2,'#8cffb0',22,4);floatText(a.x+a.w/2,a.y-8,'+شفاء ودرع','#8cffb0',12);sfx('x_bless')}e.st=0;e.tm=240}}
 else{e.vx=0;if(--e.tm<=0){var an=Math.atan2(P.y+20-e.y,dx);eProj(e.x+e.w/2,e.y+8,Math.cos(an)*3,Math.sin(an)*3,{owner:e});sfx('e_shot');e.st=0;e.tm=110}}}
function updateEcho(e,dx,ad){var parry=false;e.atkBox=null;
 if(e.st==0){if(e.alert){e.d=sgn(dx)||e.d;walk(e,ad>70?e.v:0);if(--e.tm<=0){if(ad>140){burst(e.x+14,e.y+20,'#b47bff',20,4);e.x=clamp(P.x-P.d*60,rox(e.reg)+40,rox(e.reg)+RW-70);burst(e.x+14,e.y+20,'#b47bff',20,4);sfx('x_echo');e.d=sgn(P.x-e.x)||1;e.tm=8}else{e.st=1;e.tm=18;e.n_=0;warnAt(e,'#ffd23f')}}}else walk(e,e.v*.4)}
 else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=10;e.kx=e.d*7;sfx('slash')}}
 else if(e.st==2){parry=true;e.atkBox={x:e.d>0?e.x+e.w-6:e.x-46,y:e.y-4,w:52,h:e.h};if(--e.tm<=0){if(++e.n_<3){e.st=1;e.tm=12;e.d=sgn(dx)||e.d;warnAt(e,'#ffd23f')}else{e.st=3;e.tm=55}}}
 else{e.vx=0;if(--e.tm<=0){e.st=0;e.tm=50}}return parry}
function spawnExtra(reg){var list=W_.spawns.filter(function(s){return s.reg==reg&&!s.cave&&'whk'.indexOf(s.t)>=0});
 if(reg>=1&&list.length&&Math.random()<.6){var s=pick(list);ens.push(makeEnemy({t:'p',reg:reg,x:s.x+90,y:s.y,id:'priest'+reg},{}))}
 var sec=W_.secrets.filter(function(o){return o.reg==reg&&SV.secrets[o.id]})[0];
 if(sec&&reg>=1&&Math.random()<.3){ens.push(makeEnemy({t:'x',reg:reg,x:sec.x+sec.w/2,y:sec.y+sec.h,id:'echo'+reg,cave:1},{}));toast('صدى غريب يتحرك في المخبأ...','#c5a6ff')}}
var basePopulate=populate;
populate=function(reg,force){var had=ens.some(function(e){return e.reg==reg&&!e.event});basePopulate(reg,force);if(force||!had)if(!(regState[reg]&&(regState[reg].dead['priest'+reg]||regState[reg].dead['echo'+reg])))spawnExtra(reg)};
/* جثث متحركة */
function addCorpse(e){var s={};for(var k in e)s[k]=e[k];s.hf=8;s.warnT=0;s.stagger=0;s.guard=0;s.elite=0;s.dead=0;corpses.push({e:s,t:0,vx:sgn((e.x+e.w/2)-(P.x+12))*3,vy:-4,y0:e.y});if(corpses.length>12)corpses.shift()}
function ageCorpses(){for(var i=corpses.length-1;i>=0;i--){var c=corpses[i],e=c.e;c.t++;c.vy+=.35;e.x+=c.vx;c.vx*=.9;e.y=Math.min(c.y0+6,e.y+c.vy);if(c.t==10)burst(e.x+e.w/2,e.y+e.h/2,'#e8e4ff',8,2.5);if(c.t>34)corpses.splice(i,1)}}
var baseFxOnly=updateFxOnly;updateFxOnly=function(){baseFxOnly();ageCorpses()};
function drawCorpses(){for(var i=corpses.length-1;i>=0;i--){var c=corpses[i],e=c.e;var k=Math.min(1,c.t/34);ctx.save();ctx.globalAlpha=1-k;ctx.translate(e.x+e.w/2,e.y+e.h);ctx.rotate(sgn(c.vx||1)*k*1.4);ctx.scale(1+k*.25,1-k*.6);ctx.translate(-(e.x+e.w/2),-(e.y+e.h));baseDrawEnemy(e);ctx.restore();ctx.globalAlpha=1;
  glow(c.e.x+c.e.w/2,c.e.y-k*46,9,'#bfe3ff',(1-k)*.9)}}
function drawAIEnemy(e){var cx=e.x+e.w/2,f=e.hf>0;
 if(e.t=='p'){ctx.save();ctx.translate(cx,e.y+e.h);ctx.scale(e.d,1);var b=Math.sin(e.b)*1.4,g=ctx.createLinearGradient(0,-40,0,0);g.addColorStop(0,f?'#fff':'#8a8f7a');g.addColorStop(1,f?'#fff':'#23261d');ctx.fillStyle=g;ctx.strokeStyle='#8cffb0';ctx.lineWidth=1.1;
  ctx.beginPath();ctx.moveTo(-13,0);ctx.quadraticCurveTo(-9,-30,0,-32+b);ctx.quadraticCurveTo(9,-30,12,0);ctx.lineTo(6,-4);ctx.lineTo(0,0);ctx.lineTo(-7,-5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#d8d2bd';ctx.beginPath();ctx.ellipse(1,-35+b,7,8,0,0,6.3);ctx.fill();ctx.fillStyle='#10120c';ctx.fillRect(1,-38+b,2,6);ctx.fillRect(5,-38+b,1.6,6);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-10,-34+b);ctx.quadraticCurveTo(0,-56+b,11,-34+b);ctx.quadraticCurveTo(0,-44+b,-10,-34+b);ctx.fill();ctx.stroke();
  var lift=e.st?-10:0;ctx.strokeStyle='#7c6a48';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(14,0+lift*.3);ctx.lineTo(14,-44+lift);ctx.stroke();glow(14,-48+lift,e.st?22:11,'#8cffb0',.9);ctx.fillStyle='#eaffef';ctx.beginPath();ctx.arc(14,-48+lift,3.4,0,6.3);ctx.fill();ctx.restore();
  if(e.st==1&&e.ally&&!e.ally.dead){ctx.strokeStyle='rgba(140,255,176,.6)';ctx.lineWidth=1.5;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(cx+e.d*14,e.y-8);ctx.quadraticCurveTo(cx,e.y-60,e.ally.x+e.ally.w/2,e.ally.y+e.ally.h/2);ctx.stroke();ctx.setLineDash([])}}
 else{var p=idlePose();if(Math.abs(e.vx)>.2){var w=Math.sin(fc*.32);p.lF=w*.8;p.lB=-w*.8;p.lean=.28}if(e.st==1){p.aF=-2.6;p.sw=-2.2;p.lean=-.2}if(e.st==2){p.aF=1.6;p.sw=1.9;p.lean=.4}if(e.st==3){p.bob=5;p.lean=.4;p.head=.4}
  glow(cx,e.y+22,52,'#9a6bff',.45);drawCloak(cloakFan(cx-e.d*2,e.y+19,e.d),e.d,PAL_SHADOW);ctx.globalAlpha=f?1:.88;drawRig(cx,e.y+e.h,e.d,p,PAL_SHADOW,{weapon:'w_mirror'});ctx.globalAlpha=1}}
/* حركة إجرائية لكل الأعداء: ترقّب قبل الهجوم، تمدد أثناءه، ترنّح عند الذهول */
var baseDrawEnemy=drawEnemy;
drawEnemy=function(e){var cx=e.x+e.w/2,by=e.y+e.h,sx=1,sy=1,rot=0;
 if(e.det>0){sy=1+Math.sin(e.det/22*Math.PI)*.18;sx=2-sy}
 else if(e.stagger>30){rot=Math.sin(fc*.18+e.b)*.14;sy=.92}
 else if(e.warnT>0){rot=-e.d*.14*(1-e.warnT/30);sy=.9;sx=1.1}
 else if(attackingNow(e)){rot=e.d*.13;sx=1.12;sy=.93}
 else if(e.hf>0){rot=-e.d*.1}
 else if(Math.abs(e.vx||0)>.3&&!EN[e.t].fly){sy=1+Math.sin(e.b*4)*.045;rot=e.d*.04}
 else{sy=1+Math.sin(e.b)*.02}
 ctx.save();ctx.translate(cx,by);ctx.rotate(rot);ctx.scale(sx,sy);ctx.translate(-cx,-by);baseDrawEnemy(e);ctx.restore();
 if(e.guard>0){ctx.strokeStyle='#cbd5e1';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx+e.d*4,e.y+e.h/2,e.w*.75,e.d>0?-1.1:2.05,e.d>0?1.1:4.25);ctx.stroke()}
 if(e.elite||e.hp<e.mhp){bar(cx-16,e.y-10,32,3.5,e.hp/e.mhp,e.ai=='stunned'?'#ffe08a':e.ai=='recover'?'#9ad0ff':'#ff6b6b','rgba(0,0,0,.55)')}};

/* ===== BOSSES: مراحل متعددة، تحذيرات، صد، لحظات ضعف ===== */
function arenaOf(i){for(var k=0;k<W_.arenas.length;k++)if(W_.arenas[k].boss==i)return W_.arenas[k]}
function shardCount(){var n=0;for(var i=0;i<9;i++)n+=SV.shards[i]?1:0;return n}
function bossAvailable(i){if(i<9)return true;if(i==9)return!!(SV.bosses[5]&&SV.bosses[5].dead)||SV.pl.level>=8;if(i==10)return!!(SV.bosses[1]&&SV.bosses[1].dead);if(i==11)return shardCount()>=5;return false}
function startBoss(i,rematch){var d=BOSS[i],a=arenaOf(i);a.active=true;
 var hp=Math.round(d.hp*[.7,1,1.35][SET.df]*(1+.6*SV.ng)*(rematch?1.15:1));
 boss={isBoss:1,id:i,def:d,arena:a,w:d.w,h:d.h,x:a.x+a.w-d.w-70,y:a.G-d.h-(d.fly?120:0),vx:0,vy:0,g:1,hp:hp,mhp:hp,active:true,phase:0,qi:0,mv:null,t:0,st:0,rest:70,hf:0,invul:40,stagger:0,weak:0,pressure:0,d:-1,art:d.art,rematch:rematch,hits:0,start:playClock,rageT:200,clones:[],burn:0,burnD:0,nodmg:1};
 ens=ens.filter(function(e){return!(e.x+e.w>a.x-40&&e.x<a.x+a.w+40&&e.y<a.G&&e.y>a.G-340)});
 shake=14;sfx('bossstart');sfx('roar_'+(i%6));Bus.emit('bossStart',{id:i});
 bossQuote=i<9?((STORY[i]&&STORY[i].bq)||''):['أنا أنت... قبل أن تنسى.','شش... أبنائي نائمون.','كل ما نسيتَه صار لي.'][i-9];bqT=bossQuote?170:0}
function endArena(){W_.arenas.forEach(function(a){a.active=false});boss=null;projs.length=0;zones.length=0}
var bossQuote='',bqT=0;
function bwave(x,G_,spd,h){sfx('wave');[-1,1].forEach(function(s){projs.push({x:x-14,y:G_-(h||18),w:28,h:h||18,vx:s*spd,vy:0,l:110,t:1,dmg:1,heavy:1,parry:0})})}
function bshot(b,a,sp,o){var p=eProj(b.x+b.w/2,b.y+b.h/2,Math.cos(a)*sp,Math.sin(a)*sp,{r:9,l:260,owner:b});if(o)for(var k in o)p[k]=o[k];return p}
function aimA(b){return Math.atan2(P.y+20-(b.y+b.h/2),P.x+12-(b.x+b.w/2))}
function tele(b,col,dur){b.tele={t:dur,max:dur,c:col||'#ff4d4d'}}
function zoneZ(o){zones.push(o);return o}
function inArenaX(a,x,m){return clamp(x,a.x+(m||14),a.x+a.w-(m||14))}
function gravityB(b){var a=b.arena;b.vy+=.62;b.y+=b.vy;b.g=0;if(b.y>=a.G-b.h){b.y=a.G-b.h;b.vy=0;b.g=1}}
function hover(b,yOff,k){var a=b.arena;b.y+=(a.G-yOff+Math.sin(fc*.045)*24-b.y)*(k||.07)}
function meleeBox(b,reach){return{x:b.d>0?b.x+b.w-8:b.x-reach+8,y:b.y-6,w:reach,h:b.h+8}}
function bossMelee(b,box,dmg){if(!ovl2(P,box))return;var r=hurt(dmg||1,b.x+b.w/2,{parry:true,heavy:1});if(r=='parried'){doParrySuccess(b,true);b.stagger=95;b.mv=null;b.atk=null;b.rest=30;b.tele=null;b.vx=0;floatText(b.x+b.w/2,b.y-14,'ترنّح!','#ffe08a',18)}else if(r=='hit')b.hits++}
/* كل حركة ترجع true عند انتهائها */
var MOVES={
charge:function(b,a,d){if(b.t==1){tele(b,'#ff4d4d',30);b.d=d;sfx('warn')}b.vx=0;if(b.t>30&&b.t<68){b.vx=b.d*(6.4+b.phase*.8);if(fc%3==0)burst(b.x+b.w/2,b.y+b.h-4,'#fff',2,2)}if(b.def.fly&&b.t<30)b.y+=(a.G-b.h-b.y)*.15;if(b.t>=68){if(b.t==68)b.weak=b.phase<2?30:18;b.vx=0;return b.t>86}},
leap:function(b,a,d){if(b.t==1){tele(b,'#ff4d4d',26);b.d=d;b.landed=0}if(b.t<26){b.vx=0;return}if(b.t==26){b.vy=-13.5;b.vx=clamp((P.x-b.x)/44,-7,7);b.g=0;return}gravityB(b);if(b.g&&!b.landed){b.landed=b.t;b.vx=0;shake=14;bwave(b.x+b.w/2,a.G,5.2);b.weak=30}b.noGrav=1;return b.landed&&b.t>b.landed+34},
swipe:function(b,a,d){if(b.t==1){tele(b,'#ffd23f',30);b.d=d}b.vx=0;if(b.def.fly)b.y+=(a.G-b.h-b.y)*.14;if(b.t>8&&b.t<30&&Math.abs(P.x-b.x)>110)b.vx=b.d*3.5;if(b.t==30){sfx('slash');b.atk=meleeBox(b,104)}if(b.t>=30&&b.t<40&&b.atk){b.atk=meleeBox(b,104);bossMelee(b,b.atk)}if(b.t>=40)b.atk=null;return b.t>58},
combo:function(b,a,d){var n=(b.t-1)/30|0,k=(b.t-1)%30;if(n>=3){b.atk=null;b.vx=0;if(n==3&&k==0)b.weak=36;return b.t>125}if(b.def.fly)b.y+=(a.G-b.h-b.y)*.14;if(k==0){b.d=d;tele(b,'#ffd23f',18)}b.vx=k>10&&k<24?b.d*4.2:0;if(k==18){sfx('slash')}if(k>=18&&k<25){b.atk=meleeBox(b,96);bossMelee(b,b.atk)}else b.atk=null},
thread:function(b,a,d){if(b.t==1){b.d=d;b.ty=clamp(P.y-20,a.G-260,a.G-b.h)}if(b.t<34){b.y+=(b.ty-b.y)*.15;b.vx=0;if(b.t==8)tele(b,'#ffd23f',26)}else if(b.t==34){sfx('dash')}else if(b.t<70){b.vx=b.d*9.5;b.atk={x:b.x-6,y:b.y+8,w:b.w+12,h:b.h-16};bossMelee(b,b.atk)}else{b.vx=0;b.atk=null;if(b.t==70)b.weak=28;return b.t>92}},
shock:function(b,a){if(b.t==1)tele(b,'#ff4d4d',34);if(b.def.fly)b.y+=(a.G-b.h-b.y)*.2;b.vx=0;if(b.t==34||b.t==56){shake=14;bwave(b.x+b.w/2,a.G,b.t==34?5.2:3.8)}return b.t>84},
wave:function(b,a){b.vx*=.88;hover(b,150);if(b.t==1)tele(b,'#ff4d4d',24);if(b.t==24){bwave(b.x+b.w/2,a.G,5.2);if(b.phase)[-.4,0,.4].forEach(function(z){bshot(b,Math.PI*(b.d<0?1:0)+z,3.8,{vy:-1.4,r:7})})}return b.t>60},
tele:function(b,a){if(b.t<20){b.vx*=.8;hover(b,150);return}if(b.t==20){burst(b.x+b.w/2,b.y+b.h/2,L[b.arena.reg].c,24,7);sfx('cast');b.x=inArenaX(a,P.x+(P.d>0?200:-200),14);b.y=a.G-230+Math.random()*90;tele(b,'#ffd23f',26)}b.vx=0;if(b.t==46){sfx('shot');var an=aimA(b);(b.phase?[-.3,0,.3]:[-.15,.15]).forEach(function(z){bshot(b,an+z,4.4)})}return b.t>76},
aim:function(b,a,d){b.vx=d*1.4;hover(b,210,.08);if(b.t==1)tele(b,'#ffd23f',34);if(b.t==34){sfx('shot');var an=aimA(b);(b.phase?[-.4,0,.4]:[0]).forEach(function(z){bshot(b,an+z,4)})}return b.t>64},
fan:function(b,a){b.vx*=.9;hover(b,200);if(b.t==1)tele(b,'#ffd23f',36);if(b.t==36||b.phase==2&&b.t==60){sfx('shot');var an=aimA(b)+(b.t==60?.14:0);for(var k=-2;k<=2;k++)bshot(b,an+k*.28,3.9)}return b.t>90},
orbs:function(b,a){b.vx*=.9;hover(b,190);if(b.t==1)tele(b,'#ffd23f',28);if(b.t>=28&&b.t<=64&&(b.t-28)%18==0){sfx('shot');bshot(b,-1.57+((b.t-28)/18-1)*1.1,3,{homing:.12,r:10,l:300})}return b.t>110},
dive:function(b,a){if(b.t<44){b.x+=(P.x-b.w/2-b.x)*.09;b.y+=(a.G-260-b.y)*.1;b.vx=0;if(b.t==14){tele(b,'#ff4d4d',30);sfx('warn')}return}if(!b.landed){b.y+=10;if(b.y>=a.G-b.h){b.y=a.G-b.h;b.landed=b.t;shake=14;bwave(b.x+b.w/2,a.G,5.2);b.weak=48}return}return b.t>b.landed+56},
slam:function(b,a,d){return MOVES.dive(b,a,d)},
rain:function(b,a){b.vx=(clamp(P.x-20,a.x+60,a.x+a.w-90)-b.x)*.04;if(b.def.fly)hover(b,230,.06);else b.vx=0;if(b.t==1||b.phase==2&&b.t==40){var cnt=b.phase?6:4;sfx('warn');for(var q=0;q<cnt;q++){var x=inArenaX(a,P.x+12+(q-(cnt-1)/2)*62+(Math.random()*24-12),20);zoneZ({kind:'mark',x:x-10,y:a.G-6,w:20,h:6,t:36,dur:1,dmg:0,color:'#ff4d4d'});eProj(x,a.G-330,0,0,{delay:36,fall:4+Math.random(),r:8,l:200,t:5,parry:0,dmg:1})}}return b.t>96},
beams:function(b,a){if(b.def.fly){hover(b,230,.06);b.vx=(a.x+a.w/2-b.w/2-b.x)*.03}else b.vx=0;if(b.t==1||b.phase==2&&b.t==46){sfx('warn');var cnt=b.phase?5:3;for(var q=0;q<cnt;q++){var x=inArenaX(a,P.x+12+(q-(cnt-1)/2)*(b.phase?118:150)+(Math.random()*30-15),18);zoneZ({kind:'beam',x:x-22,y:a.G-340,w:44,h:340,t:50,dur:22,dmg:1,color:L[a.reg].c,heavy:1})}}return b.t>112},
ring:function(b,a){b.vx=(a.x+a.w/2-b.w/2-b.x)*.03;hover(b,190,.06);if(b.t==1)tele(b,'#ffd23f',34);if(b.t==34||b.phase&&b.t==54){sfx('shot');for(var k=0;k<8;k++)bshot(b,k*.785+(b.t==54?.39:0),3.4,{r:8,l:230})}return b.t>92},
spiral:function(b,a){b.vx=(a.x+a.w/2-b.w/2-b.x)*.04;hover(b,190,.06);if(b.t==1){tele(b,'#ff4d4d',30);sfx('warn')}if(b.t>30&&b.t<110&&b.t%6==0){var an=b.t*.13;bshot(b,an,3,{parry:0,r:7});bshot(b,an+3.14,3,{parry:0,r:7})}if(b.t==110)b.weak=40;return b.t>150},
spikes:function(b,a){b.vx=0;if(b.def.fly)hover(b,170);if(b.t==1){tele(b,'#ff4d4d',30);var cnt=b.phase==2?9:6;for(var q=0;q<cnt;q++){var x=b.phase==2?a.x+30+q*78+(fc%2)*30:inArenaX(a,P.x+12+(q-(cnt-1)/2)*84,20);zoneZ({kind:'espike',x:x-14,y:a.G-52,w:28,h:52,t:40+(q%3)*7,dur:20,dmg:1,color:L[a.reg].c})}sfx('e_spore')}return b.t>100},
summon:function(b,a){b.vx=0;if(b.def.fly)hover(b,200);if(b.t==1)tele(b,'#c5a6ff',30);if(b.t==30){var adds=ens.filter(function(e){return e.event=='adds'}).length;var type=b.id==10?'w':b.id==2?'f':b.id==11?'g':pick(['f','w','j']);for(var i=adds;i<Math.min(adds+2,3);i++){var x=a.x+90+Math.random()*(a.w-180);var e=makeEnemy({t:type,reg:a.reg,x:x,y:a.G,cave:!!a.opt},{event:'adds'});e.hp=e.mhp=Math.round(e.hp*.6);e.alert=999;ens.push(e);burst(x,a.G-30,'#c5a6ff',18,4)}sfx('e_ghost')}return b.t>70},
silence:function(b,a){b.vx=0;if(b.def.fly)hover(b,200);if(b.t==1){sfx('warn');toast('الصمت يطبق... تفادَ الدائرة!','#e8e8ff')}if(b.t==1||b.t==40||b.phase==2&&b.t==80)zoneZ({kind:'circle',x:P.x+12,y:P.y+22,r:74,t:44,dur:10,dmg:2,color:'#c5a6ff',heavy:1});return b.t>140},
clones:function(b,a){b.vx*=.9;hover(b,180);if(b.t==20){b.clones=[];var slots=[.18,.5,.82],real=Math.random()*3|0;for(var i=0;i<3;i++){var x=a.x+a.w*slots[i]-b.w/2;if(i==real){burst(b.x+b.w/2,b.y+b.h/2,'#c6fffa',20,5);b.x=x}else b.clones.push({clone:1,x:x,y:b.y,w:b.w,h:b.h,hp:1,active:true,hf:0})}sfx('cast')}b.clones=b.clones.filter(function(c){return!c.dead});b.clones.forEach(function(c){c.y=b.y});
 if(b.t==58){tele(b,'#ffd23f',24)}if(b.t==82){sfx('shot');bshot(b,aimA(b),4.2);b.clones.forEach(function(c){var p=aimA(c);eProj(c.x+c.w/2,c.y+c.h/2,Math.cos(p)*4.2,Math.sin(p)*4.2,{r:9,l:240,ghost:1})})}if(b.t>160){b.clones.forEach(function(c){burst(c.x+c.w/2,c.y+c.h/2,'#c6fffa',12,4)});b.clones=[];return true}}};
function updateBoss(){var b=boss;if(!b||b.hp<=0)return;var a=b.arena,d=P.x+12<b.x+b.w/2?-1:1;
 if(b.hf>0)b.hf--;if(b.invul>0)b.invul--;if(b.weak>0)b.weak--;if(b.tele&&--b.tele.t<=0)b.tele=null;
 if(b.burn>0){b.burn--;if(b.burn%30==0){b.hp-=b.burnD;floatText(b.x+b.w/2,b.y,''+b.burnD,'#ff9b62',12);if(b.hp<=0){bossDefeated(b);return}}}
 var fr=b.hp/b.mhp,ph=fr<.33?2:fr<.66?1:0;
 if(ph>b.phase){b.phase=ph;b.mv=null;b.atk=null;b.tele=null;b.stagger=0;b.invul=60;b.rest=60;b.qi=0;b.clones=[];shake=24;sfx('roar_'+(b.id%6));burst(b.x+b.w/2,b.y+b.h/2,L[a.reg].c,50,9);toast(b.def.n+' — المرحلة '+(ph+1),'#ff8a8a');dropItem(b.x+b.w/2,a.G-60,'potion')}
 b.noGrav=0;
 if(b.stagger>0){b.stagger--;b.vx*=.8;if(b.def.fly)b.y+=(a.G-b.h-b.y)*.08}
 else if(b.rest>0){b.rest--;b.d=d;if(b.weak<=0){if(b.def.fly){hover(b,170,.05);b.vx=clamp((P.x-b.x)*.008,-2,2)}else b.vx=d*(1.2+b.phase*.35)}else b.vx=0}
 else{if(!b.mv){var list=b.def.ph[b.phase];b.mv=list[b.qi%list.length];b.qi++;if(Math.random()<.2)b.mv=pick(list);b.t=0;b.landed=0;b.atk=null}
  b.t++;if(MOVES[b.mv](b,a,d)){b.mv=null;b.atk=null;b.rest=Math.round([52,38,24][b.phase]*[1.25,1,.8][SET.df])}}
 if(!b.noGrav&&(!b.def.fly))gravityB(b);
 b.x+=b.vx;if(b.x<a.x+14){b.x=a.x+14;b.vx=Math.abs(b.vx)}if(b.x>a.x+a.w-b.w-14){b.x=a.x+a.w-b.w-14;b.vx=-Math.abs(b.vx)}
 if(b.y<a.G-360)b.y=a.G-360;if(b.y>a.G-b.h){b.y=a.G-b.h;b.vy=0}
 /* دائرة الغضب الأصلية */
 if(fr<.5){if(!b.rage){b.rage=1;toast('الزعيم غاضب! ابتعد عن الدائرة الحمراء','#ffe9a8')}if(--b.rageT<=0){b.rageT=[260,200,150][SET.df];zoneZ({kind:'circle',x:P.x+12,y:a.G-20,r:55,t:55,dur:8,dmg:1,color:'#ff5a5a',heavy:1})}}
 if(b.stagger<=0&&ovl2(P,{x:b.x+8,y:b.y+8,w:b.w-16,h:b.h-10})){if(hurt(1,b.x+b.w/2,{})=='hit')b.hits++}}
function bossDefeated(b){if(b.done)return;b.done=1;b.hp=0;var i=b.id,d=b.def,a=b.arena,first=!(SV.bosses[i]&&SV.bosses[i].dead),cx=b.x+b.w/2,cy=b.y+b.h/2;
 var secs=Math.round((playClock-b.start)/60);
 burst(cx,cy,L[a.reg].c,90,12);shake=30;sfx('bossdie');projs.length=0;zones.length=0;b.clones=[];b.atk=null;b.tele=null;
 ens.forEach(function(e){if(e.event=='adds'){e.dead=1;burst(e.x+14,e.y+14,'#fff',10,4)}});
 var rec=SV.bosses[i]=SV.bosses[i]||{};rec.kills=(rec.kills||0)+1;rec.best=rec.best?Math.min(rec.best,secs):secs;if(b.nodmg)rec.nohit=1;
 SV.stats.bossKills++;SV.score+=300;if(i<9)SV.best[i]=rec.best;
 var newItems=[],coins=d.coins,xp=d.xp,ess=d.ess;
 if(b.rematch&&!first){coins=Math.round(coins*.35);xp=Math.round(xp*.35);ess=1;addCons('ore',1)}else{rec.dead=1;d.items.forEach(function(id){newItems.push(id);giveItem(id,true)});addCons('ore',2)}
 var got=gainCoins(coins);SV.essence+=ess;gainXP(xp);
 bossResult={id:i,first:first,items:newItems,coins:got,xp:xp,ess:ess,ab:first&&d.ab,secs:secs,nohit:!!b.nodmg};
 state='VICTORY';victoryT=110;Bus.emit('boss',{id:i,first:first,nohit:!!b.nodmg,rematch:b.rematch});writeSave('boss')}
var bossResult=null,victoryT=0;
/* ---------- المقذوفات ومناطق الخطر ---------- */
function updateProjs(){var i,o;for(i=projs.length-1;i>=0;i--){o=projs[i];
 if(o.delay>0){o.delay--;if(o.delay==0){o.vy=o.fall;sfx('shot')}continue}
 if(o.homing&&o.l>150){var an=Math.atan2(P.y+20-o.y,P.x+12-o.x);o.vx+=Math.cos(an)*o.homing;o.vy+=Math.sin(an)*o.homing;var sp=Math.hypot(o.vx,o.vy);if(sp>3.4){o.vx*=3.4/sp;o.vy*=3.4/sp}}
 if(o.t==3)o.vy+=.24;o.x+=o.vx;o.y+=o.vy;o.l--;
 var box=o.t==1?{x:o.x,y:o.y,w:o.w,h:o.h}:{x:o.x-o.r*.7,y:o.y-o.r*.7,w:o.r*1.4,h:o.r*1.4};
 if(o.friendly){var list=targets();for(var j=0;j<list.length;j++){var t=list[j];if(!t.dead&&ovl2(box,t)){if(hitTarget(t,o.fdmg,{type:'spell',soul:1,breaker:1,kb:9,dir:sgn(o.vx),keep:1})){o.l=0;if(t.isBoss&&t.hp>0){t.stagger=Math.max(t.stagger,40)}break}}}}
 else if(ovl2(P,box)){var r=hurt(o.dmg,o.x-o.vx*4,{parry:!!o.parry,heavy:o.heavy});
  if(r=='parried'){doParrySuccess(o,false);var tg=o.owner&&o.owner.hp>0&&!o.owner.dead?o.owner:null,spd=9,a2=tg?Math.atan2(tg.y+tg.h/2-o.y,tg.x+tg.w/2-o.x):Math.atan2(-o.vy,-o.vx);o.friendly=1;o.homing=0;o.vx=Math.cos(a2)*spd;o.vy=Math.sin(a2)*spd;o.t=2;o.l=80;o.fdmg=weaponDmg()*(ST_.reflect?3.2:2)}
  else if(r=='hit'){if(boss&&o.owner===boss)boss.hits++;if(o.t!=1)o.l=0}else if(r=='blocked')o.l=0}
 if(o.t==2&&!o.friendly&&o.homing===undefined&&!o.ghost&&o.l<230&&solidAt(o.x,o.y))o.l=Math.min(o.l,1);
 if(o.t==3&&o.vy>0&&solidAt(o.x,o.y+4)){o.l=0;zones.push({kind:'cloud',x:o.x,y:o.y-10,r:26,t:0,dur:90,dmg:1,color:'#5cf29a'})}
 if(o.t==5&&solidAt(o.x,o.y+4)){o.l=0;burst(o.x,o.y,'#fff',8,4)}
 if(o.l<=0)projs.splice(i,1)}
 for(i=zones.length-1;i>=0;i--){o=zones[i];if(o.t>0){o.t--;if(o.t==0&&(o.kind=='beam'||o.kind=='rift'))sfx('beam');continue}o.dur--;
  if(o.kind=='pnova'||o.kind=='pspike'){if(o.follow){o.x=P.x+12;o.y=P.y+20}if(o.quake){shake=14;sfx('wave');o.quake=0}
   var tl=targets();for(var k=0;k<tl.length;k++){var e=tl[k];if(o.h_.indexOf(e)>=0||e.dead)continue;var hit=o.kind=='pnova'?dist(o.x,o.y,clamp(o.x,e.x,e.x+e.w),clamp(o.y,e.y,e.y+e.h))<o.r:ovl2(o,e);if(hit){o.h_.push(e);if(hitTarget(e,o.dmg,{type:'spell',soul:1,breaker:1,kb:11,dir:sgn(e.x+e.w/2-(o.x+(o.w||0)/2)),keep:1}))addCombo()}}
   if(o.kind=='pnova')for(k=0;k<projs.length;k++){var pr=projs[k];if(pr.t!=1&&!pr.friendly&&dist(o.x,o.y,pr.x,pr.y)<o.r)pr.l=0}}
  else if(o.dmg){var inside=o.kind=='circle'||o.kind=='cloud'?dist(o.x,o.y,P.x+12,P.y+22)<o.r+8:ovl2(P,o);if(inside){var r2=hurt(o.dmg,o.x+(o.w||0)/2,{heavy:o.heavy,env:o.kind=='cloud'});if(r2=='hit'&&boss)boss.hits++}}
  if(o.kind=='circle'&&o.dur==7){shake=12;burst(o.x,o.y,o.color,30,7)}
  if(o.dur<=0)zones.splice(i,1)}}

/* ===== SYSTEMS: المهام، الإنجازات، أحداث العالم، التحديات، التفاعل ===== */
/* ---------- المهام ---------- */
function Q(id){var q=SV.quests[id];return q||{st:'none',step:0,prog:0}}
function startQuest(id,quiet){var d=QU[id];if(!d||SV.quests[id])return;SV.quests[id]={st:'active',step:0,prog:0};if(!quiet){toast('مهمة جديدة: '+d.n,'#ffe9a8');sfx('quest_new')}questCheck()}
function stepGoal(d,q){return d.steps[q.step]}
/* تقدم الخطوة الحالية من حالة اللعبة (للأنواع القابلة للحساب) */
function stepValue(s,q){var t=s[0],g=s[1];switch(t){
 case'boss':return SV.bosses[g]&&SV.bosses[g].dead?1:0;
 case'discover':return g=='any'?Object.keys(SV.disc).length:(SV.disc[g]?1:0);
 case'chest':return Object.keys(SV.chests).filter(function(k){return k!='lantern'}).length;
 case'flag':return g=='shards5'?(shardCount()>=5?1:0):g=='relics5'?(RELICS.filter(function(r){return SV.inv[r]}).length>=5?1:0):(F(g)?1:0);
 case'collect':return Math.min(s[2],SV.cons[g]||0);
 case'challenge':return SV.stats.challenges;
 case'secret':return Object.keys(SV.notes).length;
 default:return q.prog}}
var qBusy=false;
function questCheck(){if(!SV||qBusy)return;qBusy=true;var again=true;while(again){again=false;
 for(var id in QU){var d=QU[id],q=SV.quests[id];
  if(!q){if(d.auto||d.after&&d.kind=='main'&&Q(d.after).st=='done'){SV.quests[id]={st:'active',step:0,prog:0};toast('مهمة جديدة: '+d.n,'#ffe9a8');again=true}
   else if(d.hidden&&d.steps[0][0]=='boss'&&SV.bosses[d.steps[0][1]]){SV.quests[id]={st:'active',step:0,prog:0};again=true}
   else if(id=='q_shadow'&&bossAvailable(9)){startQuest(id);again=true}else if(id=='q_collect'&&shardCount()>=2){startQuest(id);again=true}continue}
  if(q.st!='active')continue;var s=d.steps[q.step];if(!s)continue;if(s[0]=='talk')continue;
  var v=stepValue(s,q);if(s[0]!='kill')q.prog=Math.min(s[2],v);
  if(q.prog>=s[2]){q.step++;q.prog=0;again=true;if(q.step>=d.steps.length)completeQuest(id);else sfx('quest_step')}}}qBusy=false}
function completeQuest(id){var d=QU[id],q=SV.quests[id];q.st='done';q.step=d.steps.length;SV.stats.quests++;var r=d.rew;
 if(r.xp)gainXP(r.xp);if(r.coins)gainCoins(r.coins);if(r.ess)SV.essence+=r.ess;if(r.cons)for(var k in r.cons)addCons(k,r.cons[k]);if(r.items)r.items.forEach(function(i){giveItem(i)});
 toast('✔ اكتملت المهمة: '+d.n,'#8cffb0');sfx('quest');Bus.emit('questDone',{id:id});writeSave('quest')}
function talkStep(npc){for(var id in SV.quests){var q=SV.quests[id];if(q.st!='active')continue;var d=QU[id],s=d.steps[q.step];if(s&&s[0]=='talk'&&s[1]==npc){
  /* استهلاك العناصر المجموعة عند التسليم */
  var prev=d.steps[q.step-1];if(prev&&prev[0]=='collect'){if((SV.cons[prev[1]]||0)<prev[2])continue;SV.cons[prev[1]]-=prev[2]}
  q.step++;q.prog=0;if(q.step>=d.steps.length)completeQuest(id)}}questCheck()}
Bus.on('kill',function(e){for(var id in SV.quests){var q=SV.quests[id];if(q.st!='active')continue;var s=QU[id].steps[q.step];if(!s||s[0]!='kill')continue;var g=s[1];
  if(g=='elite'?e.elite:g.indexOf('@')>0?(g==e.t+'@'+e.reg):g==e.t){q.prog++;if(q.prog<s[2])floatText(P.x+12,P.y-20,QU[id].n+' '+q.prog+'/'+s[2],'#ffe9a8',12)}}questCheck()});
['boss','collect','item','flag','chest','note','region','challengeDone'].forEach(function(n){Bus.on(n,function(){questCheck()})});
function questPct(id){var d=QU[id],q=Q(id);if(q.st=='done')return 100;if(q.st!='active')return 0;var s=d.steps[q.step];var cur_=s?Math.min(1,(s[0]=='talk'?0:q.prog)/s[2]):0;return Math.round((q.step+cur_)/d.steps.length*100)}
function trackedQuest(){var ids=Object.keys(SV.quests).filter(function(i){return SV.quests[i].st=='active'&&QU[i]});if(!ids.length)return null;if(SV.tracked&&ids.indexOf(SV.tracked)>=0)return SV.tracked;var m=ids.filter(function(i){return QU[i].kind=='main'});return m[0]||ids[0]}
/* ---------- الإنجازات ---------- */
var ACH=[
['first_blood','أول انتصار','اهزم أول عدو',function(){return SV.stats.kills>=1}],
['coin_25','جامع الأرواح','اجمع 25 عملة',function(){return SV.stats.coinsTotal>=25}],
['combo_5','سلسلة خماسية','سلسلة ×5',function(){return SV.stats.comboBest>=5}],
['combo_12','إعصار القتال','سلسلة ×12',function(){return SV.stats.comboBest>=12}],
['boss_one','سقوط أول زعيم','اهزم زعيماً',function(){return SV.stats.bossKills>=1}],
['chapter_9','نهاية الصمت','اهزم الملك المجهول',function(){return!!(SV.bosses[8]&&SV.bosses[8].dead)}],
['no_damage','درع الظلال','اهزم زعيماً دون تلقي ضرر',function(){return Object.keys(SV.bosses).some(function(k){return SV.bosses[k].nohit})}],
['memory','ذاكرة كاملة','اجمع الشظايا التسع',function(){return shardCount()>=9}],
['secret_1','عين تبحث','اكتشف منطقة سرية',function(){return Object.keys(SV.secrets).length>=1}],
['secret_all','لا أسرار بعد الآن','اكتشف جميع الكهوف التسعة',function(){return Object.keys(SV.secrets).length>=9}],
['legend','حامل الأسطورة','احصل على سلاح أسطوري أو خرافي',function(){return Object.keys(SV.inv).some(function(i){var x=IT[i];return x&&x.s=='weapon'&&(x.rar=='legendary'||x.rar=='mythic')})}],
['lv10','المستوى العاشر','صل إلى المستوى 10',function(){return SV.pl.level>=10}],
['lv25','حارس متمرّس','صل إلى المستوى 25',function(){return SV.pl.level>=25}],
['quests_all','لا شيء معلّق','أكمل جميع المهام',function(){return Object.keys(QU).every(function(i){return Q(i).st=='done'})}],
['relics_all','تاج الآثار','اجمع جميع الآثار',function(){return RELICS.every(function(r){return SV.inv[r]})}],
['elite_10','صائد النخبة','اهزم 10 أعداء نخبة',function(){return SV.stats.elite>=10}],
['parry_20','حائط المرآة','نفّذ 20 صدّاً مثالياً',function(){return SV.stats.parries>=20}],
['dodge_15','ظلٌّ لا يُمس','نفّذ 15 تفادياً مثالياً',function(){return SV.stats.perfects>=15}],
['explorer','المملكة كلها','اكتشف المناطق التسع',function(){return Object.keys(SV.disc).length>=9}],
['chests_30','خازن المملكة','افتح 30 صندوقاً',function(){return SV.stats.chests>=30}],
['optional_all','سادة الظلال','اهزم الزعماء السريين الثلاثة',function(){return[9,10,11].every(function(i){return SV.bosses[i]&&SV.bosses[i].dead})}],
['smith_max','نصل مكتمل','رقِّ سلاحاً إلى أقصى مستوى',function(){return Object.keys(SV.up).some(function(i){return IT[i]&&SV.up[i]>=RAR[IT[i].rar].up})}],
['trial_5','سيد المذابح','اجتز 5 تحديات مذبح',function(){return SV.stats.challenges>=5}],
['ngplus','دورة جديدة','ابدأ New Game+',function(){return SV.ng>=1}]];
function achCheck(){if(!SV)return;
 /* مكافأة الاستكشاف الكامل لكل منطقة */
 var full=0;for(var r=0;r<NR;r++){if(SV.flags['full_'+r]){full++;continue}if(SV.disc[r]&&regionPct(r)>=100){SV.flags['full_'+r]=1;full++;gainCoins(250+r*50);SV.essence+=4;addCons('ore',3);toast('★ استكشاف كامل: '+L[r].n+' — مكافأة عملات و4 أرواح و3 خام','#ffd23f');sfx('legend')}}
 if(full>=NR&&!SV.flags.full_all){SV.flags.full_all=1;gainCoins(2000);SV.essence+=30;SV.pl.sp+=5;toast('★★ استكشفتَ المملكة كلها: +2000 عملة و30 روحاً و5 نقاط مهارة','#ffd23f')}
for(var i=0;i<ACH.length;i++){var a=ACH[i];if(!SV.ach[a[0]]&&a[3]()){SV.ach[a[0]]=Date.now();toast('✦ إنجاز جديد: '+a[1],'#ffe6a6');sfx('ach')}}}
/* ---------- التحديات اليومية والأسبوعية ومكافأة الدخول (دون إنترنت) ---------- */
var CH_POOL=[['kill','اهزم {n} عدواً',[25,40],'combat'],['elite','اهزم {n} من النخبة',[2,3],'combat'],['boss','اهزم {n} زعيماً (الإعادة تُحتسب)',[1,2],'boss'],['parry','نفّذ {n} صدّات مثالية',[5,8],'combat'],['perfect','نفّذ {n} تفاديات مثالية',[4,6],'combat'],['combo','حقّق سلسلة ×{n}',[10,15],'combat'],['coins','اجمع {n} عملة',[150,300],'explore'],['chest','افتح {n} صناديق',[2,3],'explore'],['region','زُر {n} مناطق مختلفة',[3,4],'explore'],['challenge','اجتز {n} تحدي مذبح',[1,2],'combat'],['rematch','أعد قتال زعيم {n} مرة',[1,1],'boss']];
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function weekKey(){var d=new Date(),a=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-W'+Math.ceil(((d-a)/864e5+a.getDay()+1)/7)}
function genCh(key,weekly){var r=rng(hashStr(key)),pool=CH_POOL.slice(),out=[];for(var i=0;i<3;i++){var c=pool.splice(r()*pool.length|0,1)[0],n=c[2][r()*c[2].length|0];if(weekly&&c[0]!='combo')n*=c[0]=='region'?2:4;else if(weekly)n+=5;if(c[0]=='region')n=Math.min(9,n);
 out.push({m:c[0],n:n,t:c[1].replace('{n}',n),cat:c[3],p:0,done:0,claimed:0,seen:{},rew:weekly?{coins:400,xp:350,ess:4,ore:4}:{coins:90,xp:80,ess:1,ore:1}})}return out}
function refreshChallenges(){var d=dayKey(),w=weekKey();if(SV.daily.key!==d)SV.daily={key:d,list:genCh('d'+d,false)};if(SV.weekly.key!==w)SV.weekly={key:w,list:genCh('w'+w,true)}}
function chProg(m,v,key){if(!SV)return;refreshChallenges();[SV.daily,SV.weekly].forEach(function(g){g.list.forEach(function(c){if(c.m!=m||c.done)return;if(m=='combo')c.p=Math.max(c.p,v);else if(key!==undefined){if(!c.seen[key]){c.seen[key]=1;c.p++}}else c.p+=v;if(c.p>=c.n){c.p=c.n;c.done=1;toast('اكتمل تحدٍّ: '+c.t+' — استلم مكافأتك من «التحديات»','#c6fffa');sfx('quest')}})})}
Bus.on('kill',function(e){chProg('kill',1);if(e.elite)chProg('elite',1)});Bus.on('boss',function(e){chProg('boss',1);if(e.rematch&&!e.first)chProg('rematch',1)});
Bus.on('parry',function(){chProg('parry',1)});Bus.on('perfect',function(){chProg('perfect',1)});Bus.on('combo',function(e){chProg('combo',e.n)});Bus.on('coins',function(e){chProg('coins',e.n)});Bus.on('chest',function(){chProg('chest',1)});Bus.on('region',function(e){chProg('region',1,e.r)});Bus.on('challengeDone',function(){chProg('challenge',1)});
function claimCh(which,i){var c=SV[which].list[i];if(!c||!c.done||c.claimed)return false;c.claimed=1;var r=c.rew;gainCoins(r.coins);gainXP(r.xp);SV.essence+=r.ess;addCons('ore',r.ore);sfx('chest');writeSave('claim');return true}
var LOGIN_R=[{coins:50},{coins:80,potion:1},{coins:100,ether:2},{coins:120,ore:2},{coins:150,ess:2},{coins:200,potion:2,ore:2},{coins:350,ess:5}];
function loginInfo(){var today=dayKey(),y=new Date();y.setDate(y.getDate()-1);if(SV.login.last===today)return null;var st=SV.login.last===dayKey(y)?SV.login.streak+1:1;return{day:(st-1)%7,streak:st,r:LOGIN_R[(st-1)%7]}}
function claimLogin(){var l=loginInfo();if(!l)return null;SV.login={last:dayKey(),streak:l.streak};var r=l.r;if(r.coins)gainCoins(r.coins);if(r.potion)addCons('potion',r.potion);if(r.ether)addCons('ether',r.ether);if(r.ore)addCons('ore',r.ore);if(r.ess)SV.essence+=r.ess;sfx('chest');writeSave('login');return l}
/* ---------- اكتشاف المناطق والأسرار ---------- */
var CELL_W=240,CELL_H=175,CX_=20,CY_=8;
function revealAt(x,y){var reg=regionAt(x,y),lx=x-rox(reg),ly=y-roy(reg),cx=clamp(lx/CELL_W|0,0,CX_-1),cy=clamp(ly/CELL_H|0,0,CY_-1);
 var s=SV.cells[reg]||new Array(CX_*CY_+1).join('0'),a=s.split(''),ch=false;for(var i=-2;i<=2;i++)for(var j=-1;j<=1;j++){var u=cx+i,v=cy+j;if(u<0||v<0||u>=CX_||v>=CY_)continue;var k=v*CX_+u;
  if(ly<930&&(v*CELL_H+CELL_H/2)>1000)continue;/* لا نكشف الكهوف من الأعلى */
  if(a[k]!='1'){a[k]='1';ch=true}}if(ch)SV.cells[reg]=a.join('')}
function cellSeen(reg,cx,cy){var s=SV.cells[reg];return!!s&&s.charAt(cy*CX_+cx)=='1'}
function discoverSecret(id){if(SV.secrets[id])return;var s=W_.secrets.filter(function(q){return q.id==id})[0];if(!s)return;SV.secrets[id]=1;toast('✧ منطقة سرية: '+s.n,'#d4b3ff');sfx('secret');gainXP(60+s.reg*20);Bus.emit('flag',{});writeSave('secret')}
var regionBanner={t:0,r:0};
function enterRegion(r,first){cur=r;regionBanner={t:200,r:r};var isNew=!SV.disc[r];SV.disc[r]=1;SV.pl.region=r;
 populate(r);Bus.emit('region',{r:r,isNew:isNew});
 if(isNew){gainXP(40+r*25);writeSave('region')}
 if(isNew&&STORY[r]&&!SV.seen['ch'+r]&&!first){SV.seen['ch'+r]=1;showStory(ART['ch'+r],(r+1)+' — '+STORY[r].n,STORY[r].ch,function(){state='PLAY'})}}
/* ---------- التفاعل ---------- */
var near=null;
function findNear(){var px=P.x+12,py=P.y+P.h,best=null,bd=52;function chk(o,kind,label,dx){var d=Math.abs(o.x-px);if(d<(dx||bd)&&Math.abs(o.y-py)<50){bd=d;best={o:o,k:kind,l:label}}}
 W_.npcs.forEach(function(n){chk(n,'npc','تحدّث: '+n.d.n,40)});W_.benches.forEach(function(b){chk(b,'bench','استرح على المقعد',46)});
 W_.chests.forEach(function(c){if(!SV.chests[c.id])chk(c,'chest','افتح الصندوق')});W_.notes.forEach(function(n){chk(n,'note',SV.notes[n.id]?'اقرأ الرسالة':'رسالة مخفية')});
 W_.altars.forEach(function(a){if(!trial)chk(a,'altar','تحدي المذبح',34)});W_.statues.forEach(function(s){if(SV.bosses[s.boss]&&SV.bosses[s.boss].dead)chk(s,'statue','أعد قتال '+BOSS[s.boss].n,40)});
 if(WEV.cur&&WEV.cur.kind=='rift'&&!WEV.cur.on)chk(WEV.cur,'rift','ادخل الصدع',60);if(WEV.cur&&WEV.cur.kind=='chest')chk(WEV.cur,'rchest','صندوق نادر!',50);
 return best}
function interact(){if(!near)return;var o=near.o;if(P){P.intT=18;P.vx=0;if(o&&o.x!==undefined)P.d=o.x<P.x+12?-1:1}switch(near.k){
 case'npc':openDialog(o.d.id);break;
 case'bench':restBench(o);break;
 case'chest':openChest(o);break;
 case'note':var first=!SV.notes[o.id];SV.notes[o.id]=1;if(first){gainXP(30);sfx('secret')}UI.note(o.text);Bus.emit('note',{});break;
 case'altar':UI.confirm('تحدي المذبح','ثلاث موجات من الأعداء في هذه المنطقة. انتصر لتكافأ. (منتصر سابقاً: '+(SV.flags['trial_'+o.reg]||0)+')',function(){startTrial(o)});break;
 case'statue':UI.confirm('إعادة المواجهة','هل تريد مواجهة '+BOSS[o.boss].n+' مجدداً؟ أفضل زمن: '+(SV.bosses[o.boss].best||'—')+'ث',function(){rematch(o.boss)});break;
 case'rift':o.on=1;o.wave=1;spawnWave(o.x,o.y,o.reg,3,true,'rift');toast('الصدع يفتح فاه!','#c5a6ff');sfx('s_nova');break;
 case'rchest':WEV.cur=null;var c=gainCoins(150+o.reg*40);SV.essence+=3;addCons('ore',3);toast('الصندوق النادر: +'+c+' عملة، +3 أرواح، +3 خام','#ffd23f');sfx('chest');burst(o.x,o.y-20,'#ffd23f',50,8);SV.stats.events++;break}}
function openChest(c){if(SV.chests[c.id])return;SV.chests[c.id]=1;if(c.id!='lantern')SV.stats.chests++;sfx('chest');burst(c.x,c.y-20,'#ffe08a',34,7);var l=c.loot,msg=[];
 if(l.coins){msg.push(gainCoins(l.coins)+' عملة')}if(l.ess){SV.essence+=l.ess;msg.push(l.ess+' روح')}if(l.cons)for(var k in l.cons){addCons(k,l.cons[k]);msg.push(l.cons[k]+'× '+CONS[k].n)}
 if(msg.length)toast('الصندوق: '+msg.join('، '),'#ffe08a');if(l.item)giveItem(l.item);if(l.flag){setFlag(l.flag);toast('وجدتَ فانوس الطفل!','#ffe9a8')}
 gainXP(20+c.reg*8);Bus.emit('chest',{id:c.id});writeSave('chest')}
function restBench(b){P.hp=P.mh;P.so=Math.max(P.so,66);P.revived=0;SV.benches[b.reg]=1;SV.pl.bench=b.reg;P.safeX=b.x-12;P.safeY=b.y-44;
 regState={};ens=ens.filter(function(e){return e.event});projs.length=0;zones.length=0;populate(cur,true);sfx('bench');burst(b.x,b.y-30,'#c6e2ff',30,5);writeSave('bench');toast('استرحت. تم حفظ اللعبة.','#c6e2ff');UI.open('bench')}
/* ---------- الانتقال السريع واختيار المستوى ---------- */
function canTravel(r){return!!SV.disc[r]}
function teleport(x,y){P.x=x-12;P.y=y-P.h-1;P.vx=P.vy=0;P.safeX=P.x;P.safeY=P.y;P.iv=60;P.dt=0;P.pound=0;cam=clamp(P.x-VW*.45,0,3*RW-VW);camY=P.y-280;
 endArena();trial=null;WEV.cur=null;ens.length=0;pickups.length=0;fps.length=0;regState={}}
function travelTo(r){if(!canTravel(r))return false;var b=W_.benches.filter(function(q){return q.reg==r})[0];teleport(b.x,b.y);cur=r;enterRegion(r,true);state='PLAY';paused=false;sfx('travel');burst(P.x+12,P.y+20,'#c6e2ff',30,6);writeSave('travel');return true}
function rematch(i){var a=arenaOf(i);if(!a)return false;var reg=a.reg;if(!SV.bosses[i]||!SV.bosses[i].dead)return false;teleport(a.x+110,a.G);cur=reg;SV.disc[reg]=1;state='PLAY';paused=false;populate(reg);startBoss(i,true);return true}
/* ---------- الحوار ---------- */
var dlg=null;
function openDialog(npcId){var d=DLG[npcId];var n=NPC.filter(function(q){return q.id==npcId})[0];dlg={id:npcId,n:n,node:typeof d.start=='function'?d.start():d.start};sfx('talk');talkStep(npcId);dlg.node=typeof d.start=='function'?d.start():d.start;UI.open('dialog')}
function dlgChoose(i){var d=DLG[dlg.id],node=d[dlg.node],o=node.o[i];if(!o)return;var shop=null;(o[2]||[]).forEach(function(a){var p=a.split(':');
  if(p[0]=='quest')startQuest(p[1]);else if(p[0]=='flag'){setFlag(p[1]);if(p[1].indexOf('grove')==0)toast('قرارك غيّر المسار الأخضر','#8cffb0')}else if(p[0]=='coins'){gainCoins(+p[1])}else if(p[0]=='xp')gainXP(+p[1]);else if(p[0]=='give')giveItem(p[1]);else if(p[0]=='talk')talkStep(dlg.id);else if(p[0]=='shop')shop=p[1]});
 questCheck();writeSave();if(shop){UI.open('shop',shop);return}if(o[1]){dlg.node=o[1];UI.open('dialog')}else UI.close()}
/* ---------- المتاجر ---------- */
function bossesDown(){var n=0;for(var i=0;i<9;i++)if(SV.bosses[i]&&SV.bosses[i].dead)n++;return n}
function discount(){return F('grove_saved')?.85:1}
function goodInfo(g){var id=Array.isArray(g)?g[0]:g,need=Array.isArray(g)?g[1]:0,ess=Array.isArray(g)&&g[2]=='e';var c=CONS[id],t=IT[id],price=Math.round((c?c.p:t.p)*discount());return{id:id,need:need,locked:bossesDown()<need,price:price,cons:!!c,ess:ess?Math.max(5,Math.round(price/120)):0}}
function buyGood(shop,i){var g=goodInfo(SHOPS[shop].goods[i]);if(g.locked)return'locked';if(!g.cons&&SV.inv[g.id])return'owned';if(g.cons&&(SV.cons[g.id]||0)>=CONS[g.id].max)return'max';
 if(SHOPS[shop].essence&&!g.cons){var e=g.ess||Math.max(3,Math.round(IT[g.id].p/100));if(SV.essence<e)return'poor';SV.essence-=e}else{if(SV.coins<g.price)return'poor';SV.coins-=g.price}
 if(g.cons)addCons(g.id,1);else giveItem(g.id);sfx('buy');writeSave();return'ok'}
function buyUpg(k){var o=SH.filter(function(s){return s.k==k})[0];if(!o||UP[o.k]>=o.m)return'max';var price=Math.round(o.c*(1+UP[o.k]*.8)*discount()*2);if(SV.coins<price)return'poor';SV.coins-=price;UP[o.k]++;sfx('heal');refreshStats();writeSave();return'ok'}
function upgPrice(o){return Math.round(o.c*(1+UP[o.k]*.8)*discount()*2)}
function smithCost(id){var lv=SV.up[id]||0;return{ore:lv+1,coins:60*(lv+1)*(1+Object.keys(RAR).indexOf(IT[id].rar)*.4)|0}}
function upgradeWeapon(id){if(!SV.inv[id]||IT[id].s!='weapon')return'no';var lv=SV.up[id]||0;if(lv>=RAR[IT[id].rar].up)return'max';var c=smithCost(id);if((SV.cons.ore||0)<c.ore||SV.coins<c.coins)return'poor';SV.cons.ore-=c.ore;SV.coins-=c.coins;SV.up[id]=lv+1;sfx('anvil');writeSave();achCheck();return'ok'}
function sellPrice(id){var c=CONS[id];if(c)return c.sell||Math.round((c.p||0)*.4);return RAR[IT[id].rar].sell}
function equippedSomewhere(id){for(var s in SV.equip)if(SV.equip[s]==id)return true;return false}
function canSell(id){if(CONS[id])return(SV.cons[id]||0)>0;return SV.inv[id]&&!equippedSomewhere(id)&&IT[id].s!='relic'&&['w_old','s_bolt','m_empty','a_cloak'].indexOf(id)<0}
function sell(id){if(!canSell(id))return false;var v=sellPrice(id);if(CONS[id])SV.cons[id]--;else delete SV.inv[id];SV.coins+=v;sfx('buy');writeSave();return true}
function equip(slot_,id){if(id&&(!SV.inv[id]))return false;if(id){var s=IT[id].s;if(s=='ring'){if(slot_!='ring1'&&slot_!='ring2')return false}else if(s!=slot_)return false}
 if(slot_=='ring1'&&SV.equip.ring2==id&&id)SV.equip.ring2=null;if(slot_=='ring2'&&SV.equip.ring1==id&&id)SV.equip.ring1=null;
 if(!id&&(slot_=='weapon'||slot_=='spell'||slot_=='mask'||slot_=='armor'))return false;SV.equip[slot_]=id;refreshStats();sfx('equip');writeSave();return true}
/* ---------- المهارات ---------- */
function skillState(id){var s=SK[id],lv=SV.skills[id]||0,why='';if(lv>=s.max)why='max';else if(SV.pl.level<s.lv)why='يتطلب المستوى '+s.lv;else{for(var r in s.req)if((SV.skills[r]||0)<s.req[r]){why='يتطلب «'+SK[r].n+'» '+s.req[r];break}}if(!why&&SV.pl.sp<s.cost)why='نقاط غير كافية';return{lv:lv,why:why}}
function learnSkill(id){var st=skillState(id);if(st.why)return false;SV.pl.sp-=SK[id].cost;SV.skills[id]=st.lv+1;refreshStats();if(P&&SK[id].st.hp)P.hp++;sfx('skill');writeSave();return true}
function respecCost(){return 40+SV.pl.level*15}
function respec(){var c=respecCost();if(SV.coins<c)return false;var back=0;for(var id in SV.skills)back+=SV.skills[id]*(SK[id]?SK[id].cost:0);if(!back)return false;SV.coins-=c;SV.pl.sp+=back;SV.skills={};refreshStats();writeSave();return true}
/* ---------- تحديات المذابح ---------- */
var trial=null;
function spawnWave(x,y,reg,n,elite,ev){var pool=REG_EN[reg].filter(function(t){return t!='t'&&t!='l'});for(var i=0;i<n;i++){var sx=clamp(x+(i%2?1:-1)*(120+i*45),rox(reg)+60,rox(reg)+RW-80);var e=makeEnemy({t:pick(pool),reg:reg,x:sx,y:y},{elite:elite&&i==0,event:ev});e.alert=600;e.hy=y;ens.push(e);burst(sx,y-30,'#ff6b6b',20,5)}}
function startTrial(a){trial={a:a,wave:0,t:40,reg:a.reg};toast('التحدي يبدأ!','#ff8a8a');sfx('bossstart');state='PLAY'}
function updateTrial(){if(!trial)return;var a=trial.a;if(Math.abs(P.x-a.x)>900||Math.abs(P.y+P.h-a.y)>500){toast('غادرتَ ساحة التحدي','#94a3b8');ens=ens.filter(function(e){return e.event!='trial'});trial=null;return}
 if(ens.some(function(e){return e.event=='trial'&&!e.dead}))return;if(--trial.t>0)return;
 if(trial.wave>=3){var reg=trial.reg;var n=SV.flags['trial_'+reg]||0;SV.flags['trial_'+reg]=n+1;SV.stats.challenges++;var c=gainCoins((n?40:120)+reg*20);gainXP((n?40:150)+reg*30);if(!n){SV.essence+=2;addCons('ore',2)}
  toast('✔ اجتزتَ التحدي! +'+c+' عملة','#8cffb0');sfx('clear');trial=null;Bus.emit('challengeDone',{});writeSave('trial');return}
 trial.wave++;trial.t=60;toast('الموجة '+trial.wave+' / 3','#ffb4b4');spawnWave(a.x,a.y,trial.reg,1+trial.wave,trial.wave==3,'trial')}
/* ---------- أحداث العالم ---------- */
var WEV={cur:null,next:45*60,moon:0,moonNext:8*60*60};
function safeZone(x){var l=x%RW;return l<820}
function triggerEvent(kind){var reg=cur,y=P.y+P.h,px=P.x+12;var fy=floorBelow(px,y-10,300);if(fy<1e8)y=fy;
 if(!kind){var opts=['ambush','ambush','moth','chest','rift','bounty'];kind=pick(opts)}
 var sx=clamp(px+(P.d>0?260:-260),rox(reg)+850,rox(reg)+RW-150);
 if(kind=='ambush'){toast('⚠ كمين! أعداء يقتربون','#ff8a8a');sfx('warn');spawnWave(px,y,reg,3,Math.random()<.35,'ambush');WEV.cur={kind:'ambush',t:2400,reg:reg}}
 else if(kind=='moth'){var m=makeEnemy({t:'moth',reg:reg,x:sx,y:y,id:'evm'},{life:1300,event:'moth'});ens.push(m);toast('✧ ظهر عدو نادر: العثة الذهبية','#ffd23f');sfx('secret');WEV.cur={kind:'moth',t:1300,reg:reg}}
 else if(kind=='chest'){var gy=floorBelow(sx,y-200,600);if(gy>1e8)gy=y;WEV.cur={kind:'chest',t:1800,x:sx,y:gy,reg:reg};toast('✧ صندوق نادر ظهر قريباً (يختفي بعد 30 ثانية)','#ffd23f');sfx('secret')}
 else if(kind=='rift'){var gy2=floorBelow(sx,y-200,600);if(gy2>1e8)gy2=y;WEV.cur={kind:'rift',t:2700,x:sx,y:gy2,reg:reg,on:0};toast('⌬ صدع مؤقت انفتح — ادخله قبل أن يُغلق','#c5a6ff');sfx('s_nova')}
 else if(kind=='bounty'){var e=makeEnemy({t:pick(['k','h','c','s']),reg:reg,x:sx,y:y},{elite:true,event:'bounty'});e.hp=e.mhp=Math.round(e.hp*1.5);e.alert=900;e.hy=y;ens.push(e);toast('☠ هدف مكافأة: '+EN[e.t].n+' '+AFFIX[e.affix].n,'#ffb46b');sfx('roar_1');WEV.cur={kind:'bounty',t:2700,reg:reg}}
 return kind}
function updateEvents(){if(WEV.moon>0){WEV.moon--;if(WEV.moon==0)toast('انقشع الخسوف','#cbd5e1')}
 if(--WEV.moonNext<=0){WEV.moonNext=10*60*60;WEV.moon=90*60;toast('🌒 خسوف المملكة: العملات مضاعفة والأعداء أشرس (90ث)','#ff8a8a');sfx('roar_0');ens.forEach(function(e){if(!e.event&&Math.random()<.4&&!e.elite){var k=makeEnemy({t:e.t,reg:e.reg,x:e.x+e.w/2,y:e.hy,id:e.sp},{elite:true});for(var q in k)e[q]=k[q]}})}
 var c=WEV.cur;if(c){c.t--;
  if(c.kind=='rift'&&c.on){if(!ens.some(function(e){return e.event=='rift'&&!e.dead})){if(c.wave<2){c.wave++;spawnWave(c.x,c.y,c.reg,4,true,'rift');toast('الموجة الثانية!','#c5a6ff')}else{var coins=gainCoins(120+c.reg*30);SV.essence+=3;gainXP(120+c.reg*30);addCons('ore',2);toast('أُغلق الصدع: +'+coins+' عملة و3 أرواح','#c5a6ff');sfx('clear');SV.stats.events++;WEV.cur=null}}}
  else if((c.kind=='ambush'||c.kind=='bounty')&&!ens.some(function(e){return e.event==c.kind&&!e.dead})){var cc=gainCoins(c.kind=='bounty'?90+c.reg*20:35+c.reg*10);if(c.kind=='bounty')SV.essence+=2;toast('صمدتَ في الحدث: +'+cc+' عملة','#8cffb0');SV.stats.events++;WEV.cur=null}
  else if(c.t<=0||c.reg!=cur){if(c.kind=='rift'||c.kind=='chest')toast('اختفت فرصة الحدث','#94a3b8');ens=ens.filter(function(e){return e.event!=c.kind&&e.event!='rift'});WEV.cur=null}}
 else if(!boss&&!trial&&!safeZone(P.x)&&P.g&&(P.y+P.h)%RH==FLOOR){if(--WEV.next<=0){WEV.next=(55+Math.random()*50)*60;triggerEvent()}}
 /* أشعة المناطق (ميكانيكا اللعبة الأصلية) */
 var m=L[cur].mc;if(m=='beam'&&!boss&&!safeZone(P.x)&&!(SV.bosses[cur]&&SV.bosses[cur].dead)&&fc%200==0){sfx('warn');zones.push({kind:'beam',x:P.x+12+P.vx*18-22,y:roy(cur)+300,w:44,h:620,t:50,dur:22,dmg:1,color:L[cur].c,heavy:1})}}
/* ---------- NG+ ---------- */
function startNGPlus(){if(!(SV.bosses[8]&&SV.bosses[8].dead))return false;var keep={skills:SV.skills,inv:SV.inv,up:SV.up,equip:SV.equip,pl:SV.pl,coins:SV.coins,essence:SV.essence,stats:SV.stats,ach:SV.ach,cons:SV.cons,UP:UP,login:SV.login,daily:SV.daily,weekly:SV.weekly,playtime:SV.playtime,created:SV.created,score:SV.score,best:SV.best,ng:SV.ng+1,seen:{pro:1}};
 var s=blankSave();for(var k in keep)s[k]=keep[k];s.pl.x=320;s.pl.region=0;s.pl.bench=0;s.disc={0:1};s.benches={0:1};s.flags={met_elder:1,ng:1};SV=s;UP=SV.UP;
 SV.essence+=10;loadWorldFromSave();toast('New Game+ '+SV.ng+': المملكة أشد قسوة، والمكافآت أكبر','#ffd23f');achCheck();writeSave('ng');return true}
/* ---------- نسبة الإكمال ---------- */
function regionPct(r){var chs=W_.chests.filter(function(c){return c.reg==r&&c.id!='lantern'}),open=chs.filter(function(c){return SV.chests[c.id]}).length;
 var bossD=SV.bosses[r]&&SV.bosses[r].dead?1:0,shard=SV.shards[r]?1:0,sec=SV.secrets['cave'+r]?1:0,tr=SV.flags['trial_'+r]?1:0,note=SV.notes['n'+r]?1:0;
 return Math.round(bossD*40+shard*10+(chs.length?open/chs.length*25:25)+sec*10+tr*10+note*5)}
function regionStatus(r){if(!SV.disc[r])return'locked';return SV.bosses[r]&&SV.bosses[r].dead?'done':'found'}
/* بدء/تحميل */
function loadWorldFromSave(){UP=SV.UP;buildWorld();resetEnemies();endArena();trial=null;WEV={cur:null,next:45*60,moon:0,moonNext:8*60*60};combo=0;parts.clear();nums.clear();
 var r=SV.pl.region||0,x=SV.pl.x,y=SV.pl.y;var b=W_.benches.filter(function(q){return q.reg==SV.pl.bench})[0]||W_.benches[0];
 if(!y||!SV.disc[r]||regionAt(x+12,y)!=r){x=b.x-12;y=b.y-44;r=b.reg}
 makePlayer(x,y);if(P.hp<=0)P.hp=P.mh;cur=r;cam=clamp(P.x-VW*.45,0,3*RW-VW);camY=P.y-280;
 /* لا نعيد اللاعب داخل جدار */
 var inside=query(P.x,P.y,P.w,P.h).some(function(s){return s.t!='oneway'&&solidActive(s)&&ovl2(P,s)});if(inside){P.x=b.x-12;P.y=b.y-44;cur=b.reg;P.safeX=P.x;P.safeY=P.y}
 W_.coins=W_.coins.filter(function(c){return!SV.got[c.id]});SV.disc[cur]=1;SV.benches[SV.pl.bench]=1;refreshChallenges();populate(cur);regionBanner={t:180,r:cur};questCheck()}
function respawn(){var b=W_.benches.filter(function(q){return q.reg==SV.pl.bench})[0]||W_.benches[0];var reg=b.reg;
 /* نقطة التفتيش: إن مات قرب قاعة زعيم يعود قربها */
 if(deathAt&&deathAt.boss!=null&&!deathAt.opt){var a=arenaOf(deathAt.boss);teleport(rox(a.reg)+3330,roy(a.reg)+FLOOR);reg=a.reg}else teleport(b.x,b.y);
 cur=reg;P.hp=P.mh;P.so=Math.max(33,P.so);P.revived=0;P.iv=90;state='PLAY';populate(reg,true);writeSave('respawn')}
var deathAt=null;
Bus.on('death',function(){deathAt=boss?{boss:boss.id,opt:boss.def.opt}:null;if(boss)endArena();if(trial){ens=ens.filter(function(e){return e.event!='trial'});trial=null}writeSave('death')});
Bus.on('hurt',function(){if(boss)boss.nodmg=0});
/* ---------- التحديث الرئيسي ---------- */
var autoT=0;
function update(){
 if(state=='VICTORY'){fc++;updateFxOnly();if(--victoryT<=0){var br=bossResult,i=br.id;endArena();state='PLAY';
   if(br.first&&i<9&&STORY[i]){showStory(({2:ART.plague,4:ART.gcit,5:ART.mask,6:ART.ghar,7:ART.gsky})[i]||ART['ch'+i],STORY[i].n+' — ما بعد الزعيم',STORY[i].ep,function(){if(i==8)showEnding();else UI.open('reward')})}else UI.open('reward')}return}
 if(state!='PLAY')return;
 if(slowT>0){slowT--;if(slowT%2)return}
 fc++;playClock++;SV.playtime++;if(hs>0){hs--;return}
 updatePlayer();if(state!='PLAY')return;
 /* لا يغادر اللاعب قاعة الزعيم أثناء القتال */
 if(boss&&boss.active){var ba=boss.arena;if(P.x<ba.x){P.x=ba.x;P.vx=0}else if(P.x>ba.x+ba.w-P.w){P.x=ba.x+ba.w-P.w;P.vx=0}}
 var r=regionAt(P.x+12,P.y+20);if(r!=cur&&!boss)enterRegion(r);
 /* تفعيل الزعماء */
 if(!boss)for(var k=0;k<W_.arenas.length;k++){var a=W_.arenas[k];if(P.x>a.trig&&P.x<a.x+a.w&&P.y+P.h<=a.G+4&&P.y+P.h>a.G-300&&P.y>(a.ymin||-1e9)){var rec=SV.bosses[a.boss];if(!(rec&&rec.dead)&&bossAvailable(a.boss)){startBoss(a.boss,false);break}}}
 /* أسرار وشظايا وعملات */
 if(fc%8==0){revealAt(P.x+12,P.y+20);W_.secrets.forEach(function(s){if(!SV.secrets[s.id]&&ovl2(P,s))discoverSecret(s.id)})}
 W_.shards.forEach(function(s){if(!SV.shards[s.reg]&&Math.hypot(P.x+12-s.x,P.y+21-s.y)<38){SV.shards[s.reg]=1;sfx('heal');burst(s.x,s.y,'#fff',34,8);toast('شظية ذاكرة ('+shardCount()+'/9)','#eaf6ff');gainXP(80);Bus.emit('flag',{});writeSave('shard')}});
 for(var c=0;c<W_.coins.length;c++){var q=W_.coins[c];if(Math.abs(q.x-P.x)>60)continue;if(Math.hypot(P.x+12-q.x,P.y+21-q.y)<28+ST_.magnet*.3)q.taken=1}
 for(c=W_.coins.length-1;c>=0;c--)if(W_.coins[c].taken){var qq=W_.coins[c];W_.coins.splice(c,1);gainCoins(1);sfx('coin');SV.score+=5;P.so=Math.min(ST_.maxE,P.so+4);burst(qq.x,qq.y,'#fff',6,3)}
 /* المنصات المتحركة */
 for(var m=0;m<W_.movers.length;m++){var mv=W_.movers[m];var nx=mv.x0+Math.sin(fc*mv.spd+mv.phase)*mv.range;mv.dx=nx-mv.x;mv.x=nx}
 /* الأعداء (فقط القريبون) */
 for(var i=0;i<ens.length;i++){var e=ens[i];if(e.dead)continue;if(Math.abs(e.x-P.x)>1100||Math.abs(e.y-P.y)>700){e.alert=0;continue}updateEnemy(e);if(state!='PLAY')return}
 ens=ens.filter(function(e){return!e.dead&&(e.event||Math.abs(e.x-P.x)<2600)});
 if(boss)updateBoss();if(state!='PLAY')return;
 updateShots();updateProjs();updatePickups();updateTrial();updateEvents();
 updateFxOnly();
 if(comboTime>0)comboTime--;else combo=0;
 if(bqT>0)bqT--;if(regionBanner.t>0)regionBanner.t--;
 near=findNear();if(inp.interact&&!pv.interact&&near)interact();else if(inp.y<-.8&&!pv.upI&&near&&P.g&&!inp.atk)interact();
 pv.upI=inp.y<-.8;
 /* إعادة ملء المنطقة */
 if(fc%600==0&&!boss){var R=regState[cur];if(R){for(var id in R.dead)if(playClock-R.dead[id]>3600*1.5){var sp=W_.spawns.filter(function(s){return s.id==id})[0];if(sp&&Math.abs(sp.x-P.x)>700){ens.push(makeEnemy(sp,{elite:Math.random()<.08}));delete R.dead[id]}}}}
 if(fc%90==0){achCheck();questCheck()}
 if(++autoT>=60*20){autoT=0;writeSave('auto')}
 camUpdate()}
function updateFxOnly(){parts.sweep(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;return--p.l>0});nums.sweep(function(n){n.y-=.8;return--n.l>0});
 for(var i=sls.length-1;i>=0;i--)if(--sls[i].l<=0)sls.splice(i,1);for(i=afts.length-1;i>=0;i--)if(--afts[i].l<=0)afts.splice(i,1);for(i=fx.length-1;i>=0;i--)if(--fx[i].l<=0)fx.splice(i,1);zp*=.88}
function camUpdate(){var tx,ty;if(boss&&boss.active){var a=boss.arena;tx=VW<a.w+60?clamp(P.x-VW*.5,a.x-30,a.x+a.w+30-VW):a.x+a.w/2-VW/2;ty=a.G-380}else{tx=P.x+12-VW*.45+P.d*40;ty=P.y+P.h-340;if(inp.y>.7&&P.g&&Math.abs(inp.x)<.2)ty+=110}
 tx=clamp(tx,0,Math.max(0,3*RW-VW));ty=clamp(ty,0,3*RH-460);cam+=(tx-cam)*.12;camY+=(ty-camY)*.14;if(Math.abs(ty-camY)>900)camY=ty}
function showEnding(){var all=shardCount()>=9,pages=all?ENDT.slice():ENDN.slice();if(!all)pages.push(ENDN2);pages.push('اكتملت القصة! فُتح نظام New Game+ من القائمة الرئيسية أو من المقعد: تحتفظ بمعداتك ومهاراتك، ويشتد التحدي.');showStory(all?ART.endt:ART.endn,'النهاية',pages,function(){state='PLAY';writeSave('ending');UI.open('reward')})}

/* ===== RENDER: العالم (يعيد استخدام رسم اللعبة الأصلية) ===== */
EP.push(["#c8683a","#1f0c06"],["#3fc4ba","#062024"],["#8d6bd6","#120a24"]);
var PATS={},fadeR=0,fadeT=0,lastR=0;
function patFor(i){if(!PATS[i]){var s=cur;cur=i;PATS[i]=mkPat(L[i]);cur=s}return PATS[i]}
var vis={x:0,y:0,w:0,h:0};
function onScreen(x,y,w,h){return x+w>vis.x&&x<vis.x+vis.w&&y+h>vis.y&&y<vis.y+vis.h}
function drawBG(r){var c=L[r],i,j,g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c.a);g.addColorStop(1,c.b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.scale(S,S);var saveG=370;
 if(c.orb){var ox=VW*.68-((cam*.02)%200),oy=120;glow(ox,oy,300,c.orb,.35);if(QLV<2){ctx.save();ctx.translate(ox,oy);ctx.rotate(fc*.002);ctx.globalCompositeOperation="lighter";ctx.fillStyle=c.orb;ctx.globalAlpha=.07;for(j=0;j<12;j++){ctx.rotate(.5236);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(500,-30);ctx.lineTo(500,30);ctx.fill()}ctx.restore()}ctx.fillStyle=c.orb;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(ox,oy,r==4?54:34,0,6.3);ctx.fill();ctx.globalAlpha=1}
 if(r!=4){ctx.fillStyle="#fff";for(i=0;i<(QLV?30:70);i++){ctx.globalAlpha=.3+.4*Math.abs(Math.sin(fc*.03+i*1.7));ctx.fillRect((i*97)%VW,(i*53)%230,i%4?1:1.8,i%4?1:1.8)}ctx.globalAlpha=1}
 if(!bgl(r)){ridge(.05,310,130,c.m,r,.4);if(QLV<2)fogb(150,200,.1,c.c);ridge(.12,340,100,c.m,r*2+1,.55);if(QLV<2)fogb(200,170,.12,c.e);ridge(.22,365,80,c.f,r*3+2,.8)}
 ctx.fillStyle=c.f;for(i=-1;i<VW/70+2;i++){var sx=i*70-((cam*.2)%70),hh=40+((i*37)%5+5)*14;ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx+40,0);ctx.lineTo(sx+20,hh);ctx.fill()}
 var R=rng(r*977+13);
 ctx.fillStyle=c.f;var off=cam*.4,first=Math.floor(off/190)-1;for(i=first;i<first+VW/190+3;i++){var R2=rng(r*131+i*7+999),h=90+R2()*150,w=22+R2()*26,x=i*190+R2()*80-off;sil(c.k,x,saveG+10,h*.8,w*.8)}
 off=cam*.7;first=Math.floor(off/230)-1;ctx.fillStyle=c.m;for(i=first;i<first+VW/230+3;i++){var R3=rng(r*53+i*11+7),h2=90+R3()*150,w2=22+R3()*26,x2=i*230+R3()*90-off;sil(c.k,x2,saveG+10,h2,w2);if(R3()<.5&&(c.k=='lamp'||c.k=='crystal')){glow(x2+w2*.15,saveG-h2*.8,50,c.c,.22);ctx.fillStyle=c.m}}
 var fg=ctx.createLinearGradient(0,saveG-120,0,saveG+90);fg.addColorStop(0,"rgba(0,0,0,0)");fg.addColorStop(1,c.b);ctx.fillStyle=fg;ctx.fillRect(0,saveG-120,VW,210);
 ctx.restore()}
function drawSolid(p){if(p.invis)return;var c=L[p.reg],j,i;if(p.t=='door'){if(p.arena.active){ctx.fillStyle=c.e;ctx.globalAlpha=.55+.2*Math.sin(fc*.2);ctx.fillRect(p.x+8,p.y,p.w-16,p.h);ctx.globalAlpha=1;glow(p.x+15,p.y+p.h/2,90,c.c,.5)}return}
 if(p.t=='gate'){if(gateOpen(p.req)){ctx.fillStyle=c.e;ctx.globalAlpha=.2;ctx.fillRect(p.x,p.y,4,p.h);ctx.fillRect(p.x+p.w-4,p.y,4,p.h);ctx.globalAlpha=1;return}ctx.fillStyle='#0c1020';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle=c.c;ctx.lineWidth=2;if(p.w>p.h){for(i=p.x+10;i<p.x+p.w;i+=22){ctx.beginPath();ctx.moveTo(i,p.y);ctx.lineTo(i,p.y+p.h);ctx.stroke()}}else for(i=p.y+12;i<p.y+p.h;i+=22){ctx.beginPath();ctx.moveTo(p.x,i);ctx.lineTo(p.x+p.w,i);ctx.stroke()}mask(p.x+p.w/2,p.y+p.h/2,11,true);glow(p.x+p.w/2,p.y+p.h/2,60,c.e,.4);return}
 if(p.t=='barrier'){ctx.globalAlpha=.55+.25*Math.sin(fc*.12);var g=ctx.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,'rgba(160,90,255,0)');g.addColorStop(.5,'#b47bff');g.addColorStop(1,'rgba(160,90,255,0)');ctx.fillStyle=g;ctx.fillRect(p.x-6,p.y,p.w+12,p.h);ctx.globalAlpha=1;return}
 if(p.t=='break'){if(SV.broken[p.id])return;ctx.fillStyle=patFor(p.reg);ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2;ctx.beginPath();for(i=p.x+12;i<p.x+p.w;i+=34){ctx.moveTo(i,p.y);ctx.lineTo(i+9,p.y+10);ctx.lineTo(i-2,p.y+18);ctx.lineTo(i+10,p.y+p.h)}ctx.stroke();return}
 var x0=Math.max(p.x,vis.x-20),x1=Math.min(p.x+p.w,vis.x+vis.w+20),ww=x1-x0;if(ww<=0)return;
 ctx.fillStyle=patFor(p.reg);ctx.fillRect(x0,p.y,ww,p.h);
 if(p.h>30&&p.w>100){var sg=ctx.createLinearGradient(0,p.y,0,p.y+Math.min(p.h,170));sg.addColorStop(0,"rgba(0,0,0,0)");sg.addColorStop(1,c.a);ctx.globalAlpha=.9;ctx.fillStyle=sg;ctx.fillRect(x0,p.y,ww,p.h);ctx.globalAlpha=1}
 if(p.climb){ctx.fillStyle='#c5a6ff';ctx.globalAlpha=.8;ctx.fillRect(p.x,p.y,4,p.h);ctx.fillRect(p.x+p.w-4,p.y,4,p.h);for(i=p.y+14;i<p.y+p.h;i+=28){ctx.fillRect(p.x+5,i,p.w-10,3)}ctx.globalAlpha=1;return}
 if(p.h>p.w*2){ctx.strokeStyle=c.e;ctx.globalAlpha=.35;ctx.lineWidth=2;ctx.strokeRect(p.x+1,p.y,p.w-2,p.h);ctx.globalAlpha=1;return}
 ctx.fillStyle=c.e;ctx.globalAlpha=.95;ctx.fillRect(x0,p.y,ww,p.plank?3:4);ctx.globalAlpha=.3;ctx.fillRect(x0,p.y+4,ww,5);ctx.globalAlpha=1;
 if(p.plank){/* ألواح متشققة: تلميح خفي لمدخل سري */ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x+40,p.y);ctx.lineTo(p.x+46,p.y+8);ctx.lineTo(p.x+42,p.y+14);ctx.moveTo(p.x+78,p.y);ctx.lineTo(p.x+72,p.y+14);ctx.stroke();return}
 if(QLV<2){ctx.strokeStyle=c.e;ctx.lineWidth=1.4;ctx.globalAlpha=.7;ctx.beginPath();for(j=p.x+3+Math.ceil((x0-p.x)/9)*9;j<x1-3;j+=9){var bh=3+((j*13)%7)*1.4,sw=Math.sin(fc*.04+j*.3)*1.8;ctx.moveTo(j,p.y+1);ctx.quadraticCurveTo(j+sw*.5,p.y-bh*.6,j+sw+((j*7)%5-2),p.y-bh)}ctx.stroke();ctx.globalAlpha=1;
  if(p.t=='oneway'&&!p.step){ctx.fillStyle=c.a;for(j=p.x+8;j<p.x+p.w-6;j+=19){var dl=6+((j*11)%5)*3;ctx.beginPath();ctx.moveTo(j,p.y+p.h);ctx.lineTo(j+4,p.y+p.h+dl);ctx.lineTo(j+8,p.y+p.h);ctx.fill()}}
  if(p.h>=40&&p.w>200&&!p.arena)for(j=p.x+30+Math.ceil((x0-p.x)/157)*157;j<x1-24;j+=157){var fh=10+((j*5)%4)*4,fs=Math.sin(fc*.03+j)*2;ctx.strokeStyle=c.e;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(j,p.y);ctx.quadraticCurveTo(j+fs,p.y-fh*.6,j+fs*1.5,p.y-fh);ctx.stroke();ctx.globalAlpha=1;glow(j+fs*1.5,p.y-fh,14,c.c,.8)}}}
function drawNPC(n){var x=n.x,y=n.y,d=n.d,s=d.small?.7:1,b=Math.sin(fc*.04+x)*1.5;ctx.save();ctx.translate(x,y);ctx.scale(s,s);glow(0,-26,44,d.col,.3);
 ctx.fillStyle='#0d1226';ctx.strokeStyle=d.col;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-12,-28+b,0,-30+b);ctx.quadraticCurveTo(12,-28+b,15,0);ctx.closePath();ctx.fill();ctx.stroke();
 mask(0,-36+b,10,true);if(d.id=='smith'){ctx.fillStyle=d.col;ctx.fillRect(14,-22,4,22);ctx.fillRect(9,-28,14,8)}if(d.id=='merchant'||d.id=='keeper'){ctx.fillStyle='#5a4520';ctx.beginPath();ctx.arc(-16,-16,9,0,6.3);ctx.fill();ctx.stroke()}if(d.id=='pip'){glow(16,-14,22,'#ffd23f',F('pip_kept')?1:.3)}
 ctx.restore();var q=false;for(var id in SV.quests){var Qd=SV.quests[id];if(Qd.st=='active'){var st=QU[id].steps[Qd.step];if(st&&st[0]=='talk'&&st[1]==d.id)q=true}}
 txt(q?'❗':d.shop?'◈':'…',x,y-62*s+Math.sin(fc*.1)*2,15,q?'#ffd23f':d.col)}
function drawChest(x,y,open,rare){ctx.save();ctx.translate(x,y);var col=rare?'#ffd23f':'#c8a86a';if(!open)glow(0,-12,34,col,.4+.2*Math.sin(fc*.08));ctx.fillStyle='#2a1c10';ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(-16,-18,32,18,3);ctx.fill();ctx.stroke();
 ctx.beginPath();if(open){ctx.moveTo(-16,-18);ctx.lineTo(-18,-32);ctx.lineTo(14,-34);ctx.lineTo(16,-18)}else{ctx.moveTo(-16,-18);ctx.quadraticCurveTo(0,-32,16,-18)}ctx.closePath();ctx.fill();ctx.stroke();if(!open){ctx.fillStyle=col;ctx.fillRect(-3,-19,6,8)}ctx.restore()}
function drawWorldObjects(){var i,o;
 for(i=0;i<W_.rocks.length;i++){o=W_.rocks[i];if(!onScreen(o.x,o.y,o.w,o.h))continue;ctx.fillStyle=L[regionAt(o.x,o.y)].a;ctx.fillRect(o.x,o.y,o.w,o.h)}
 /* داخل الكهف أغمق؛ ويبقى مخفياً حتى يُكتشف */
 for(i=0;i<W_.secrets.length;i++){o=W_.secrets[i];if(!onScreen(o.x,o.y,o.w,o.h))continue;if(SV.secrets[o.id]){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(o.x,o.y-30,o.w,o.h+30)}}
 var list=query(vis.x-10,vis.y-10,vis.w+20,vis.h+20);for(i=0;i<list.length;i++)if(list[i].x0===undefined&&onScreen(list[i].x-10,list[i].y-20,list[i].w+20,list[i].h+40))drawSolid(list[i]);
 for(i=0;i<W_.movers.length;i++){o=W_.movers[i];if(onScreen(o.x,o.y,o.w,o.h)){drawSolid(o);glow(o.x+o.w/2,o.y+14,40,L[o.reg].c,.35)}}
 /* إخفاء الكهف غير المكتشف */
 for(i=0;i<W_.secrets.length;i++){o=W_.secrets[i];if(SV.secrets[o.id]||!onScreen(o.x,o.y,o.w,o.h))continue;ctx.fillStyle=patFor(o.reg);ctx.fillRect(o.x,o.y-30,o.w,o.h+30);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(o.x,o.y-30,o.w,o.h+30)}
 /* أبواب مقفلة: لافتة الشرط */
 for(i=0;i<W_.doors.length;i++){o=W_.doors[i];if(gateOpen(o.req)||!onScreen(o.x-100,o.y-60,200,100))continue;var rq=o.req.split(':');if(Math.abs(o.x-P.x)<300)txt('🔒 '+(rq[0]=='boss'?'يُفتح بهزيمة '+BOSS[rq[1]].n:'يتطلب '+ABIL[rq[1]].n),clamp(o.x,vis.x+130,vis.x+vis.w-130),o.y-(o.down?30:130),13,'#ffe9a8')}
 for(i=0;i<W_.haz.length;i++){o=W_.haz[i];if(!onScreen(o.x,o.y-40,o.w,o.h+60))continue;var c=L[o.reg];
  if(o.kind=='pit'){var pg=ctx.createLinearGradient(0,o.y-50,0,o.y+30);pg.addColorStop(0,'rgba(0,0,0,0)');pg.addColorStop(1,c.e);ctx.globalAlpha=.35;ctx.fillStyle=pg;ctx.fillRect(o.x,o.y-50,o.w,80);ctx.globalAlpha=1}
  ctx.fillStyle="#0b0f1a";ctx.strokeStyle=c.e;ctx.lineWidth=1.4;
  if(o.kind=='thorn'){ctx.save();ctx.translate(o.x+o.w/2,o.y+o.h/2);ctx.rotate(fc*.02);ctx.beginPath();for(var s=0;s<16;s++){var rr=s%2?9:19,a=s*.3927;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
  else for(var j=o.x;j<o.x+o.w-2;j+=13){ctx.beginPath();ctx.moveTo(j,o.y+16);ctx.lineTo(j+6.5,o.y-4);ctx.lineTo(j+13,o.y+16);ctx.fill();ctx.stroke()}}
 for(i=0;i<W_.pads.length;i++){o=W_.pads[i];if(!onScreen(o.x,o.y-30,60,40))continue;var c2=L[o.reg],sq=Math.sin(fc*.08+i)*2;glow(o.x+22,o.y-10,50,c2.c,.5);ctx.fillStyle="#1a0d2e";ctx.strokeStyle=c2.c;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(o.x+22,o.y-8,26,12+sq,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillStyle=c2.c;for(var k=0;k<4;k++){ctx.beginPath();ctx.arc(o.x+8+k*10,o.y-14,2,0,6.3);ctx.fill()}ctx.fillRect(o.x+19,o.y-8,6,8)}
 for(i=0;i<W_.coins.length;i++){o=W_.coins[i];if(!onScreen(o.x-10,o.y-10,20,20)||hidden(o.x,o.y))continue;var cs=Math.abs(Math.cos(fc*.06+o.x*.1));coinShape(o.x,o.y+Math.sin(fc*.07+o.x)*2.5,cs)}
 for(i=0;i<W_.benches.length;i++){o=W_.benches[i];if(!onScreen(o.x-40,o.y-50,80,50))continue;var on=SV.benches[o.reg];glow(o.x,o.y-20,60,on?'#ffe9a8':'#8899bb',on?.5:.25);ctx.fillStyle='#232b45';ctx.fillRect(o.x-24,o.y-12,48,5);ctx.fillRect(o.x-20,o.y-7,5,7);ctx.fillRect(o.x+15,o.y-7,5,7);ctx.fillRect(o.x-24,o.y-28,48,4);ctx.fillStyle=on?'#ffe9a8':'#64748b';ctx.beginPath();ctx.arc(o.x+34,o.y-44,5,0,6.3);ctx.fill();ctx.fillRect(o.x+33,o.y-40,2,40)}
 for(i=0;i<W_.altars.length;i++){o=W_.altars[i];if(!onScreen(o.x-30,o.y-60,60,60))continue;var done=SV.flags['trial_'+o.reg];glow(o.x,o.y-30,40,done?'#8cffb0':'#ff6b6b',.45);ctx.fillStyle='#1a0e14';ctx.strokeStyle=done?'#8cffb0':'#ff6b6b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x-18,o.y);ctx.lineTo(o.x-10,o.y-24);ctx.lineTo(o.x+10,o.y-24);ctx.lineTo(o.x+18,o.y);ctx.closePath();ctx.fill();ctx.stroke();txt('⚔',o.x,o.y-30+Math.sin(fc*.05)*2,18,done?'#8cffb0':'#ff9a9a')}
 for(i=0;i<W_.statues.length;i++){o=W_.statues[i];if(!onScreen(o.x-30,o.y-70,60,70))continue;var dead=SV.bosses[o.boss]&&SV.bosses[o.boss].dead;ctx.fillStyle='#1a2036';ctx.fillRect(o.x-16,o.y-14,32,14);ctx.fillRect(o.x-8,o.y-44,16,30);mask(o.x,o.y-50,12,!!dead);if(dead)glow(o.x,o.y-50,30,L[o.reg].c,.5);else txt('↗ قاعة '+BOSS[o.boss].n,o.x,o.y-70,11,'rgba(226,232,240,.6)')}
 for(i=0;i<W_.notes.length;i++){o=W_.notes[i];if(!onScreen(o.x-20,o.y-30,40,30)||hidden(o.x,o.y-4))continue;glow(o.x,o.y-12,24,'#d4b3ff',SV.notes[o.id]?.2:.6);ctx.fillStyle='#e8dcc0';ctx.fillRect(o.x-7,o.y-16,14,16);ctx.fillStyle='#6b5a40';for(var l=0;l<3;l++)ctx.fillRect(o.x-4,o.y-13+l*4,8,1.5)}
 for(i=0;i<W_.chests.length;i++){o=W_.chests[i];if(!onScreen(o.x-20,o.y-40,40,40)||hidden(o.x,o.y-4))continue;drawChest(o.x,o.y,SV.chests[o.id],o.loot.item)}
 for(i=0;i<W_.shards.length;i++){o=W_.shards[i];if(SV.shards[o.reg]||!onScreen(o.x-40,o.y-70,80,100))continue;var pu=.75+.25*Math.sin(fc*.06);glow(o.x,o.y,44,'#bfe3ff',.55*pu);ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.sin(fc*.02)*.2);ctx.fillStyle='#eaf6ff';ctx.strokeStyle='#9ad0ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,0);ctx.lineTo(0,16);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();txt('✦',o.x,o.y-26,13,'#fff')}
 for(i=0;i<W_.npcs.length;i++){o=W_.npcs[i];if(onScreen(o.x-40,o.y-80,80,80))drawNPC(o)}
 var e=WEV.cur;if(e&&e.kind=='chest')drawChest(e.x,e.y,false,true);if(e&&e.kind=='rift'){ctx.save();ctx.translate(e.x,e.y-42);glow(0,0,80,'#b47bff',.6);ctx.rotate(fc*.04);ctx.strokeStyle='#d4b3ff';ctx.lineWidth=3;for(var q=0;q<3;q++){ctx.beginPath();ctx.ellipse(0,0,30-q*8,42-q*11,q,0,6.3);ctx.stroke()}ctx.restore()}
 if(trial){glow(trial.a.x,trial.a.y-20,120,'#ff6b6b',.35)}}
function hidden(x,y){for(var i=0;i<W_.secrets.length;i++){var s=W_.secrets[i];if(!SV.secrets[s.id]&&x>s.x&&x<s.x+s.w&&y>s.y-30&&y<=s.y+s.h)return true}return false}
function coinShape(x,y,cs){glow(x,y,22,"#bfe3ff",.45);ctx.fillStyle="#f1f5f9";ctx.strokeStyle="#7aa7d8";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+5*cs+1,y);ctx.lineTo(x,y+7);ctx.lineTo(x-5*cs-1,y);ctx.closePath();ctx.fill();ctx.stroke()}
/* ---------- الأعداء الجدد ---------- */
function drawNewEnemy(e,c){var f=e.hf>0,pa=EP[e.reg],t=fc,w=e.w,h=e.h;ctx.save();ctx.translate(e.x+w/2,e.y+h/2);ctx.scale(e.d,1);var g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,f?'#fff':pa[0]);g.addColorStop(1,f?'#fff':pa[1]);ctx.fillStyle=g;ctx.strokeStyle=c.c;ctx.lineWidth=1.4;
 var eye=function(x,y,col){glow(x,y,14,col||'#fde68a',.8);ctx.fillStyle='#fff7c2';ctx.beginPath();ctx.arc(x,y,2.6,0,6.3);ctx.fill();ctx.fillStyle=g};
 if(e.t=='s'){ctx.beginPath();ctx.roundRect(-w/2+2,-h/2+6,w-12,h-12,8);ctx.fill();ctx.stroke();ctx.fillRect(-10,h/2-8,6,8);ctx.fillRect(2,h/2-8,6,8);mask(-4,-h/2+6,9,true);var lift=e.st==1?-6:0;ctx.fillStyle=f?'#fff':'#64748b';ctx.beginPath();ctx.moveTo(8,-h/2+4+lift);ctx.quadraticCurveTo(22,-h/2+8+lift,20,h/2-10+lift);ctx.lineTo(12,h/2-2+lift);ctx.lineTo(7,h/2-10+lift);ctx.closePath();ctx.fill();ctx.stroke()}
 else if(e.t=='t'){ctx.fillRect(-4,0,8,h/2);var op=e.tm<30?10:3;for(var i=0;i<6;i++){ctx.save();ctx.translate(0,-4);ctx.rotate(i*1.047+Math.sin(t*.03)*.1);ctx.beginPath();ctx.ellipse(12+op/2,0,10,5,0,0,6.3);ctx.fill();ctx.stroke();ctx.restore()}eye(0,-4,'#5cf29a')}
 else if(e.t=='g'){ctx.globalAlpha=e.faded?.28:.9;ctx.beginPath();ctx.moveTo(-14,h/2);for(var k=0;k<4;k++)ctx.quadraticCurveTo(-11+k*7,h/2+(k%2?7:-5)+Math.sin(t*.2+k)*3,-7+k*7,h/2);ctx.quadraticCurveTo(18,-h/2,0,-h/2);ctx.quadraticCurveTo(-18,-h/2,-14,h/2);ctx.fill();ctx.stroke();eye(-4,-6,'#d4f0ff');eye(6,-6,'#d4f0ff')}
 else if(e.t=='k'){ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(10,-6);ctx.lineTo(13,h/2-4);ctx.lineTo(-13,h/2-4);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillRect(-9,h/2-5,5,6);ctx.fillRect(4,h/2-5,5,6);mask(0,-14,10,true);ctx.save();ctx.translate(8,2);ctx.rotate(e.st==1?-1.6:e.st==2?.5:.9);ctx.fillStyle='#dbe4f5';ctx.fillRect(2,-2,32,3);ctx.restore()}
 else if(e.t=='m'){ctx.beginPath();ctx.moveTo(0,-h/2-6);ctx.lineTo(14,h/2);ctx.quadraticCurveTo(0,h/2-8,-14,h/2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#05060c';ctx.beginPath();ctx.ellipse(1,-8,7,8,0,0,6.3);ctx.fill();eye(3,-8,'#c5a6ff');var a=e.st==1?1:.4;glow(14,-2+Math.sin(t*.1)*4,18,'#c5a6ff',a)}
 else if(e.t=='l'){if(e.hang){ctx.strokeStyle='rgba(226,232,240,.4)';ctx.beginPath();ctx.moveTo(0,-h/2);ctx.lineTo(0,-h/2-30);ctx.stroke();ctx.strokeStyle=c.c}for(var n=-2;n<=2;n++){if(!n)continue;ctx.beginPath();ctx.moveTo(0,0);var s=Math.sin(t*.3+n)*3;ctx.lineTo(n*9,-8+s);ctx.lineTo(n*11,h/2);ctx.stroke()}ctx.beginPath();ctx.ellipse(0,0,12,10,0,0,6.3);ctx.fill();ctx.stroke();eye(5,-2,'#ff6b6b');eye(10,-1,'#ff6b6b')}
 else if(e.t=='moth'){var fl=Math.sin(t*.7)*9;glow(0,0,46,'#ffd23f',.6);ctx.fillStyle='rgba(255,224,130,.75)';ctx.strokeStyle='#fff3c0';[-1,1].forEach(function(q){ctx.beginPath();ctx.moveTo(-2,0);ctx.quadraticCurveTo(-22,q*(18+fl*q),-20,q*4);ctx.quadraticCurveTo(-12,q*2,-2,0);ctx.fill();ctx.stroke()});ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.ellipse(3,0,11,6,0,0,6.3);ctx.fill();ctx.fillStyle='#3a2a00';ctx.fillRect(8,-3,3,3)}
 ctx.restore()}
function drawEnemy(e){var c=L[e.reg];if(hidden(e.x+e.w/2,e.y+e.h/2))return;var s=cur;cur=e.reg;
 if(e.elite){glow(e.x+e.w/2,e.y+e.h/2,e.w*1.3,'#ffd23f',.4+.15*Math.sin(fc*.15))}
 var ey=e.y+(e.t=='f'?Math.sin(e.b)*8:0);
 if('wfrhjcb'.indexOf(e.t)>=0&&e.t.length==1){var o={t:e.t,x:e.x,y:e.y,w:e.w,h:e.h,d:e.d,hf:e.hf,b:e.b,st2:e.t=='c'?e.st2:0};if(e.elite){ctx.save();ctx.translate(e.x+e.w/2,e.y+e.h);ctx.scale(1.25,1.25);o.w/=1.25;o.h/=1.25;o.x=-o.w/2;o.y=-o.h;enemy(o,c);ctx.restore()}else enemy(o,c);if(e.t=='r'||e.t=='j')glow(e.x+e.w/2,e.y-6,22,e.t=='r'?"#ff5a5a":"#5aff9a",.7+.2*Math.sin(fc*.2))}
 else if(e.t=='p'||e.t=='x')drawAIEnemy(e);else drawNewEnemy(e,c);cur=s;
 if(e.warnT>0)txt('!',e.x+e.w/2,ey-16,20+e.warnT*.2,e.warnC);
 if(e.stagger>30)txt('✶ ✶',e.x+e.w/2,ey-6,12,'#ffe08a');

 if(e.elite)txt('★ '+AFFIX[e.affix].n,e.x+e.w/2,ey-14,10,'#ffd23f');if(e.burn>0&&fc%5==0)burst(e.x+e.w/2,ey+4,'#ff9b62',2,2)}
function drawBossAt(b){var c=L[b.arena.reg],s=cur;cur=b.arena.reg;
 if(typeof b.art=='number'){var dummy={x:b.x,y:b.y,w:b.w,h:b.h,hf:b.hf,st:(b.mv=='charge'&&b.t>30)?2:0,art:b.art};if(b.art==1){ctx.save();bossDraw(dummy,c);ctx.restore()}else bossDraw(dummy,c)}
 else if(b.art=='shadow'){ctx.save();glow(b.x+15,b.y+23,70,'#9a6bff',.6);var sp=idlePose(),dd=P.x<b.x?-1:1;if(Math.abs(b.vx)>1){var wv=Math.sin(fc*.3);sp.lF=wv*.8;sp.lB=-wv*.8;sp.lean=.3}if(b.tele){sp.aF=-2.4;sp.sw=-2;sp.lean=-.2}ctx.globalAlpha=b.hf>0?.6:1;drawCloak(cloakFan(b.x+15-dd*2,b.y+18,dd),dd,PAL_SHADOW,1.1);drawRig(b.x+15,b.y+b.h,dd*1,sp,PAL_SHADOW,{weapon:'w_old'});ctx.globalAlpha=1;ctx.restore()}
 else if(b.art=='spore'){var cx=b.x+b.w/2,sw=Math.sin(fc*.05)*4;glow(cx,b.y+30,110,'#5cf29a',.4);ctx.fillStyle=b.hf>0?'#fff':'#14402a';ctx.strokeStyle='#8cffb0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-22,b.y+b.h);ctx.quadraticCurveTo(cx-14,b.y+44,cx-18,b.y+32);ctx.lineTo(cx+18,b.y+32);ctx.quadraticCurveTo(cx+14,b.y+44,cx+22,b.y+b.h);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(cx,b.y+34,b.w/2+sw,34,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillStyle='#b6ffd0';[[-30,16],[0,8],[28,18],[-10,24],[14,26]].forEach(function(p){ctx.beginPath();ctx.arc(cx+p[0],b.y+p[1],4,0,6.3);ctx.fill()});mask(cx,b.y+52,12,true)}
 else{var x=b.x+b.w/2,y=b.y,fl=Math.sin(fc*.06)*5;glow(x,y+44,100,'#c5a6ff',.45);ctx.fillStyle=b.hf>0?'#fff':'#120c24';ctx.strokeStyle='#c5a6ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+34,y+18,x+32,y+b.h+fl);ctx.lineTo(x+12,y+b.h-14);ctx.lineTo(x,y+b.h+6);ctx.lineTo(x-12,y+b.h-14);ctx.lineTo(x-32,y+b.h-fl);ctx.quadraticCurveTo(x-34,y+18,x,y);ctx.fill();ctx.stroke();mask(x,y+28,13,true);for(var i=0;i<5;i++){var a=fc*.03+i*1.256;mask(x+Math.cos(a)*48,y+44+Math.sin(a)*22,5,true)}}
 cur=s;
 if(b.clones)for(var k=0;k<b.clones.length;k++){var cl=b.clones[k],ss=cur;cur=b.arena.reg;ctx.globalAlpha=.8;bossDraw({x:cl.x,y:cl.y,w:cl.w,h:cl.h,hf:0,st:0,art:b.art===7?7:b.art},c);ctx.globalAlpha=1;cur=ss}
 if(b.tele){var tc=b.tele.c;var pr=1-b.tele.t/b.tele.max;ctx.strokeStyle=tc;ctx.lineWidth=3;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)*(1.25-pr*.55),0,6.3);ctx.stroke();ctx.globalAlpha=1;txt(tc=='#ffd23f'?'⚠ صُدَّها':tc=='#c5a6ff'?'✦':'‼ تفادَ',b.x+b.w/2,b.y-18,16,tc)}
 if(b.atk){ctx.globalAlpha=.35;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(b.atk.x+b.atk.w/2,b.atk.y+b.atk.h/2,b.atk.w/2,b.atk.h/2.6,0,0,6.3);ctx.fill();ctx.globalAlpha=1}
 if(b.weak>0&&!b.stagger)txt('◎ نقطة ضعف',b.x+b.w/2,b.y-34,13,'#8cffb0');if(b.stagger>0)txt('✶ مترنّح ✶',b.x+b.w/2,b.y-34,14,'#ffe08a');if(b.invul>0){ctx.strokeStyle='rgba(200,220,255,.5)';ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,b.h*.7,0,6.3);ctx.stroke()}}
function drawProjs(){var i,o,c=L[cur],j;
 for(i=0;i<zones.length;i++){o=zones[i];var warn=o.t>0;ctx.save();
  if(o.kind=='beam'){if(warn){ctx.globalAlpha=.25+.3*Math.abs(Math.sin(o.t*.3));ctx.fillStyle=o.color;ctx.fillRect(o.x+o.w/2-1.5,o.y,3,o.h);ctx.fillStyle='#ff5a5a';ctx.fillRect(o.x,o.y+o.h-5,o.w,5)}else{ctx.globalCompositeOperation='lighter';var bg=ctx.createLinearGradient(o.x,0,o.x+o.w,0);bg.addColorStop(0,'rgba(255,200,60,0)');bg.addColorStop(.5,'#fff');bg.addColorStop(1,'rgba(255,200,60,0)');ctx.fillStyle=bg;ctx.fillRect(o.x,o.y,o.w,o.h)}}
  else if(o.kind=='circle'){ctx.globalAlpha=warn?.35+.35*Math.abs(Math.sin(o.t*.3)):.75;ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(o.x,o.y,warn?o.r*(1-o.t/80):o.r,0,6.3);ctx.fill();ctx.strokeStyle=o.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.3);ctx.stroke()}
  else if(o.kind=='mark'){ctx.globalAlpha=.4+.4*Math.abs(Math.sin(o.t*.3));ctx.fillStyle=o.color;ctx.fillRect(o.x,o.y,o.w,o.h)}
  else if(o.kind=='espike'||o.kind=='pspike'){if(warn){ctx.globalAlpha=.5;ctx.fillStyle=o.kind=='espike'?'#ff5a5a':'#bfe3ff';ctx.fillRect(o.x,o.y+o.h-4,o.w,4)}else{ctx.fillStyle=o.kind=='espike'?o.color:'#eaf6ff';for(j=0;j<3;j++){ctx.beginPath();ctx.moveTo(o.x+j*o.w/3,o.y+o.h);ctx.lineTo(o.x+j*o.w/3+o.w/6,o.y+(j==1?0:18));ctx.lineTo(o.x+(j+1)*o.w/3,o.y+o.h);ctx.fill()}}}
  else if(o.kind=='cloud'){ctx.globalAlpha=Math.min(.45,o.dur/60);glow(o.x,o.y,o.r*1.6,'#5cf29a',.6)}
  else if(o.kind=='pnova'&&!warn){var k=1-o.dur/14;ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#bfe3ff';ctx.lineWidth=8*(1-k)+2;ctx.globalAlpha=1-k*.7;ctx.beginPath();ctx.arc(o.x,o.y,o.r*(.3+.7*Math.min(1,k*1.4)),0,6.3);ctx.stroke()}
  ctx.restore()}
 for(i=0;i<projs.length;i++){o=projs[i];if(o.delay>0)continue;if(o.t==1){var wg=ctx.createLinearGradient(0,o.y,0,o.y+o.h);wg.addColorStop(0,"rgba(255,255,255,.95)");wg.addColorStop(1,c.c);ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(o.x,o.y+o.h);ctx.lineTo(o.x+o.w/2,o.y);ctx.lineTo(o.x+o.w,o.y+o.h);ctx.fill()}
  else{var col=o.friendly?'#ffe08a':o.parry?c.e:'#ff4d4d';glow(o.x,o.y,o.r*2.6,col,.85);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x,o.y,o.r*.55,0,6.3);ctx.fill();if(o.parry&&!o.friendly){ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.3);ctx.stroke()}}}
 for(i=0;i<fps.length;i++){o=fps[i];ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(o.x,o.y);var ang=Math.atan2(o.vy,o.vx);ctx.rotate(ang);
  if(o.kind=='ground'){glow(0,0,26,'#ffd9a0',.9);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-10,12);ctx.lineTo(4,-14);ctx.lineTo(10,12);ctx.fill()}
  else if(o.kind=='blade'){glow(0,0,20,'#c6fffa',.8);ctx.fillStyle='#eaffff';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-6,-4);ctx.lineTo(-2,0);ctx.lineTo(-6,4);ctx.fill()}
  else if(o.kind=='rain'){ctx.fillStyle='#eaf6ff';ctx.fillRect(-20,-2,34,4);glow(8,0,16,'#bfe3ff',.9)}
  else{glow(0,0,46,'#9ad0ff',.7);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(30,0);ctx.quadraticCurveTo(0,-17,-34,0);ctx.quadraticCurveTo(0,17,30,0);ctx.fill();if(o.kind=='wave'){ctx.strokeStyle='#bfe3ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-6,0,26,-1.2,1.2);ctx.stroke()}}ctx.restore()}}
function drawPlayerFx(){var i,j;for(i=0;i<afts.length;i++){var a=afts[i];drawGhost(a.x,a.y,a.d,a.l/11)}
 if(state!='DEAD'){if(P.iv>0&&Math.floor(P.iv/5)%2&&state=='PLAY'){}else drawHero();
  if(P.parry>0||P.parryFx>0){ctx.strokeStyle='#ffe08a';ctx.lineWidth=P.parryFx?4:2.5;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(P.x+12+P.d*8,P.y+20,26+(16-P.parryFx)*(P.parryFx?1.5:0),P.d>0?-1.2:1.95,P.d>0?1.2:4.35);ctx.stroke();ctx.globalAlpha=1}
  if(P.critBuff>0)glow(P.x+12,P.y+18,30,'#ffd23f',.3);if(P.hc>0){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(P.x+12,P.y+20,34-P.hc*.4,0,6.3);ctx.stroke()}}
 for(i=0;i<sls.length;i++){var sl=sls[i],pr=1-sl.l/11,ea=1-Math.pow(1-pr,3);ctx.save();ctx.translate(sl.x,sl.y);ctx.rotate(sl.a*1.57);ctx.scale((sl.a?1:sl.d)*sl.k,sl.k*(sl.alt?-1:1));ctx.globalCompositeOperation="lighter";
  for(j=0;j<(QLV?2:3);j++){var R2=48+j*13+ea*16,sA=-1.1,eA=sA+2.2*ea,gr=ctx.createRadialGradient(0,0,R2-30,0,0,R2);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(1,j?sl.col:"#fff");ctx.globalAlpha=(1-pr)*(j?.5:1);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,R2,sA,eA);ctx.arc(-14,0,R2-22+j*3,eA,sA,true);ctx.closePath();ctx.fill()}
  if(sl.fin){ctx.globalAlpha=1-pr;ctx.strokeStyle="#fff";ctx.lineWidth=2;for(j=0;j<5;j++){var an=-.9+j*.45+ea*.35;ctx.beginPath();ctx.moveTo(Math.cos(an)*(54+ea*18),Math.sin(an)*(54+ea*18));ctx.lineTo(Math.cos(an)*(80+ea*44),Math.sin(an)*(80+ea*44));ctx.stroke()}}ctx.restore()}
 for(i=0;i<fx.length;i++){var f=fx[i],k=1-f.l/14;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-k;ctx.strokeStyle="#fff";ctx.lineWidth=3*(1-k);ctx.beginPath();ctx.moveTo(-14-k*50,0);ctx.lineTo(14+k*50,0);ctx.moveTo(0,-8-k*30);ctx.lineTo(0,8+k*30);ctx.stroke();ctx.lineWidth=2*(1-k);ctx.beginPath();ctx.arc(0,0,8+k*34,0,6.3);ctx.stroke();ctx.restore()}}
function drawPickups(){for(var i=0;i<pickups.length;i++){var p=pickups[i];if(!onScreen(p.x-10,p.y-10,20,20))continue;if(p.kind=='coin')coinShape(p.x,p.y,.8);else{var col=p.kind=='gear'?RAR[IT[p.id].rar].c:p.id=='potion'?'#8cffb0':p.id=='ore'?'#cbd5e1':'#ffd9a0';glow(p.x,p.y-4,20,col,.8);ctx.fillStyle=col;ctx.beginPath();if(p.id=='potion'){ctx.roundRect(p.x-5,p.y-10,10,12,3);ctx.rect(p.x-2,p.y-14,4,4)}else{ctx.moveTo(p.x,p.y-11);ctx.lineTo(p.x+7,p.y-3);ctx.lineTo(p.x,p.y+3);ctx.lineTo(p.x-7,p.y-3)}ctx.fill()}}}
function drawWorld(){var r=cur,c=L[r],i;
 if(r!=lastR){fadeR=lastR;fadeT=40;lastR=r}
 drawBG(r);if(fadeT>0){ctx.globalAlpha=fadeT/40;drawBG(fadeR);ctx.globalAlpha=1;fadeT--}
 ctx.save();if(shake>0){if(state=='PLAY')shake--;if(SET.shk)ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8)}if(zp>.002&&SET.shk){ctx.translate(W/2,H/2);ctx.scale(1+zp,1+zp);ctx.translate(-W/2,-H/2)}
 ctx.scale(S,S);ctx.translate(-Math.round(cam*S)/S,-Math.round(camY*S)/S);vis={x:cam,y:camY,w:VW,h:460};ctx.textBaseline='alphabetic';
 drawWorldObjects();
 for(i=0;i<ens.length;i++){var e=ens[i];if(!e.dead&&onScreen(e.x-30,e.y-30,e.w+60,e.h+60)){var fy=floorBelow(e.x+e.w/2,e.y+e.h-4,200);if(fy<1e8&&!hidden(e.x,e.y)){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(e.x+e.w/2,fy+1,e.w*.5,4,0,0,6.3);ctx.fill()}drawEnemy(e)}}
 drawCorpses();if(boss&&boss.hp>0)drawBossAt(boss);
 drawProjs();drawPickups();drawPlayerFx();
 ctx.globalCompositeOperation="lighter";
 var a=parts.live;for(i=0;i<a.length;i++){var p=a[i];ctx.globalAlpha=p.l/p.m;ctx.fillStyle=p.c;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
 if(QLV<2){var mc=SV.bosses[r]&&SV.bosses[r].dead?'#ffe9a8':c.c;ctx.fillStyle=mc;for(i=0;i<(QLV?16:36);i++){var mx=((i*211.7+Math.sin(fc*.01+i)*30-cam)%(VW+40)+VW+40)%(VW+40)+cam-20,my=((i*97.3-fc*(.1+i%4*.08)-camY)%460+460)%460+camY;ctx.globalAlpha=.25+.2*Math.sin(fc*.05+i);ctx.fillRect(mx,my,2,2)}ctx.globalAlpha=1}
 var n=nums.live;for(i=0;i<n.length;i++){var t=n[i];ctx.globalAlpha=Math.min(1,t.l/20);ctx.font='bold '+t.s+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(t.t,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.t,t.x,t.y)}ctx.globalAlpha=1;
 if(near&&state=='PLAY'){var o=near.o;txt('▲ '+near.l,o.x,o.y-(near.k=='npc'?80:54),13,'#fff')}
 ctx.restore();
 if(fl>0){ctx.fillStyle="rgba(255,60,60,"+fl/50+")";ctx.fillRect(0,0,W,H);fl--}
 if(slowT>0){ctx.fillStyle='rgba(120,200,255,.08)';ctx.fillRect(0,0,W,H)}
 if(WEV.moon>0){ctx.fillStyle='rgba(120,0,20,.14)';ctx.fillRect(0,0,W,H)}
 var under=isUnder(r);
 if(QLV<2&&!under)wxf(c);if(QLV==0)bloom();ovl(c);
 var dark=c.mc=='dark'&&!(SV.bosses[r]&&SV.bosses[r].dead)||under;
 if(dark){var big=hasAb('lantern')||ST_.light,dx=(P.x+12-cam)*S,dy=(P.y+20-camY)*S,dg=ctx.createRadialGradient(dx,dy,H*(big?.3:.14),dx,dy,H*(big?1.3:.8));dg.addColorStop(0,"rgba(6,0,12,0)");dg.addColorStop(.55,"rgba(6,0,12,"+(big?.3:.68)+")");dg.addColorStop(1,"rgba(4,0,8,"+(big?.6:.94)+")");ctx.fillStyle=dg;ctx.fillRect(0,0,W,H)}}

/* ===== HERO: الشخصية الرئيسية — هيكل مفصلي، عباءة فيزيائية، ومتحكم أنيميشن ===== */
var HERO={pose:null,cloak:null,state:'idle',t:0,last:''};
var WSHAPE={w_old:{k:'sword',len:25,c:'#e8f0ff',g:'#9ec5ff'},w_swift:{k:'curve',len:22,c:'#e6fff0',g:'#7dffb0'},w_great:{k:'hammer',len:27,c:'#d9c3a0',g:'#ffb86b'},w_soul:{k:'sword',len:27,c:'#dff0ff',g:'#5fb4ff',aura:1},w_needle:{k:'needle',len:40,c:'#f0fff6',g:'#b6ffd0'},w_fang:{k:'fang',len:14,c:'#ffe4ff',g:'#ff8ae8'},w_anchor:{k:'anchor',len:29,c:'#b9a39a',g:'#ff8a4d'},w_sun:{k:'sword',len:29,c:'#fff1c0',g:'#ffc02e',aura:1},w_mirror:{k:'crystal',len:28,c:'#e2fffb',g:'#4fe6d6'},w_silence:{k:'great',len:33,c:'#ffffff',g:'#c9b8ff',aura:1}};
/* وضعية: lean ميل الجذع، bob ارتفاع الحوض، aF/eF ذراع أمامية، aB/eB خلفية، lF/kF و lB/kB الساقان، sw زاوية السلاح، head ميل الرأس */
function P0(){return{lean:.06,bob:0,aF:.45,eF:.5,aB:-.3,eB:.4,lF:.12,kF:-.1,lB:-.14,kB:-.08,sw:1.0,head:0,sx:1,sy:1,rot:0}}
function heroState(){
 if(state=='DEAD')return'death';if(state=='VICTORY')return'victory';
 if(P.hurtT>0)return P.hurtT>10?'knockback':'hurt';
 if(P.act)return P.act.kind;
 if(P.pound)return'plunge';
 if(P.dt>0)return P.g?'dash':'airdash';
 if(P.cc>0)return'cast';
 if(P.hc>0)return'heal';
 if(P.intT>0)return'interact';
 if(P.parry>0||P.parryFx>0)return'parry';
 if(P.wall&&P.vy>0)return'wallslide';
 if(P.wjT>0)return'walljump';
 if(!P.g){if(P.djT>0)return'djump';return P.vy<0?'jump':'fall'}
 if(P.landT>0)return'land';if(P.stopT>0&&Math.abs(inp.x)<.01)return'stop';
 var s=Math.abs(P.vx);
 if(s>.6){if(P.runT<9)return'start';return Math.abs(inp.x)<.55&&s<3?'walk':'run'}
 if(P.stopT>0)return'stop';
 return'idle'}
var SLASH_ANIM={l1:[-2.5,1.5],l2:[1.7,-2.0],l3:[-2.2,1.9],fin:[-3.2,2.1],heavy:[-3.4,1.6],up:[1.2,-3.0],launcher:[.9,-3.1],down:[2.6,.1],plunge:[.05,.05],dashatk:[1.55,1.55],lunge:[1.57,1.57],spin:[-3,3.3],ult:[-3,3.3],cleave:[-3.3,1.4]};
function heroPose(st,t){var p=P0(),s=Math.sin,br=s(fc*.055),low=P.hp<=Math.max(1,P.mh*.3);
 switch(st){
 case'idle':p.bob=br*.6;p.aF=.42+br*.04;p.aB=-.28-br*.04;p.head=s(fc*.021)*.05;if(low){p.lean=.3;p.head=.18;p.bob=1.5+s(fc*.14)*1.1;p.kF=-.3;p.kB=-.3;p.sw=.45}break;
 case'walk':case'run':case'start':{var w=P.wa*(st=='walk'?.75:1),amp=st=='walk'?.45:.85,c=s(w),c2=Math.cos(w);p.lean=st=='walk'?.1:st=='start'?.42:.27;p.bob=-Math.abs(c2)*(st=='walk'?.8:1.8)+1;p.lF=c*amp;p.kF=-Math.max(0,-c2)*amp*1.4-.08;p.lB=-c*amp;p.kB=-Math.max(0,c2)*amp*1.4-.08;p.aB=c*amp*.9;p.eB=.7;p.aF=.5-c*amp*.35;p.eF=.8;p.sw=st=='walk'?1.1:1.9;break}
 case'stop':p.lean=-.16;p.lF=.6;p.kF=-.1;p.lB=-.1;p.kB=-.6;p.bob=2.2;p.aB=.6;p.aF=.9;break;
 case'jump':p.lean=.12;p.lF=.75;p.kF=-1.3;p.lB=-.2;p.kB=-.5;p.aF=1.2;p.eF=.5;p.aB=-1.1;p.sy=1.07;p.sx=.95;p.head=-.1;break;
 case'djump':{var k=1-P.djT/22;p.rot=k*6.283;p.lF=1.3;p.kF=-2.1;p.lB=.9;p.kB=-2;p.aF=1.6;p.aB=1.2;p.bob=-2;break}
 case'fall':p.lean=-.04;p.lF=.35;p.kF=-.5;p.lB=-.4;p.kB=-.25;p.aF=1.9+s(fc*.4)*.08;p.eF=.4;p.aB=-1.9;p.eB=-.3;p.head=.14;p.sw=.7;break;
 case'land':{var q=P.landT/12;p.bob=6*q;p.lF=.7*q+.12;p.kF=-1.3*q-.1;p.lB=-.3*q;p.kB=-1.1*q;p.lean=.34*q;p.head=.2*q;p.sx=1+.14*q;p.sy=1-.12*q;p.aB=-1*q;break}
 case'dash':case'airdash':p.lean=st=='dash'?.95:1.2;p.bob=st=='dash'?3:-1;p.lF=st=='dash'?1.1:-.6;p.kF=-1.2;p.lB=-1.1;p.kB=-.3;p.aF=-.9;p.eF=-.3;p.aB=-1.4;p.sw=-1.5;p.sx=1.14;p.sy=.9;p.head=-.5;break;
 case'wallslide':p.lean=-.22;p.lF=.9;p.kF=-1.3;p.lB=.25;p.kB=-.6;p.aB=2.5;p.eB=.3;p.aF=.6;p.sw=.5;p.head=-.15;break;
 case'walljump':p.lean=.45;p.lF=-.7;p.kF=-.2;p.lB=1;p.kB=-1.6;p.aF=2.2;p.aB=-1.3;p.sy=1.08;break;
 case'cast':{var e=1-P.cc/22;p.lean=-.12+e*.2;p.aF=1.57;p.eF=0;p.aB=1.4;p.eB=.2;p.sw=1.57;p.lF=.5;p.lB=-.5;p.bob=1.5;break}
 case'heal':p.bob=6+s(fc*.25)*.5;p.lF=1.35;p.kF=-1.5;p.lB=-.35;p.kB=-1.9;p.lean=.12;p.head=.3;p.aF=1.1;p.eF=1.6;p.aB=1;p.eB=1.7;p.sw=.2;break;
 case'interact':p.lean=.22;p.aB=1.5+s(fc*.2)*.1;p.eB=.2;p.head=.12;p.aF=.3;break;
 case'parry':p.lean=-.08;p.aF=1.45;p.eF=.5;p.sw=3.0;p.aB=.8;p.eB=1.2;p.lF=.55;p.kF=-.5;p.lB=-.55;p.kB=-.3;p.bob=2;break;
 case'hurt':p.lean=-.35;p.head=-.35;p.aF=-.6;p.aB=-1.4;p.lF=.5;p.kF=-.4;p.bob=1;break;
 case'knockback':p.lean=-.6;p.head=-.55;p.aF=-1.6;p.aB=-2.1;p.lF=1;p.kF=-.7;p.lB=.4;p.kB=-1;p.rot=-.18;p.sw=-.4;break;
 case'victory':{p.lean=-.06;p.aF=2.85;p.eF=.1;p.sw=3.14;p.aB=-.5;p.lF=.3;p.lB=-.3;p.head=-.22;p.bob=br*.5;break}
 case'death':{var k2=Math.min(1,t/55);p.bob=13*k2;p.lF=1.5*k2;p.kF=-1.7*k2;p.lB=-.2;p.kB=-2*k2;p.lean=.2+.75*k2;p.head=.7*k2;p.aF=.2;p.aB=.3;p.sw=.1;break}
 default:{/* الهجمات: تحضير ثم ضربة ثم تعافٍ */var a=P.act,A=SLASH_ANIM[st]||SLASH_ANIM.l1;if(!a)break;var f=a.t,h=a.hitAt,k3;
   if(f<h){k3=f/Math.max(1,h);p.aF=A[0]*(.55+.45*k3)}else{k3=Math.min(1,(f-h+1)/5);k3=1-Math.pow(1-k3,3);p.aF=A[0]+(A[1]-A[0])*k3}
   p.eF=.12;p.sw=p.aF+(st=='plunge'||st=='down'?0:.35);p.aB=-p.aF*.35-.3;var fwd=f>=h;p.lean=fwd?.3:-.12;p.lF=fwd?.65:.2;p.kF=-.45;p.lB=-.55;p.kB=-.15;
   if(st=='heavy'||st=='cleave'){p.bob=fwd?4:-2;p.lean=fwd?.55:-.3}
   if(st=='up'||st=='launcher'){p.lean=-.15;p.head=-.3;p.sy=fwd?1.06:.95}
   if(st=='down'){p.lF=.9;p.kF=-1.6;p.lB=.3;p.kB=-1.4;p.lean=.2;p.head=.25}
   if(st=='plunge'){p.aF=.15;p.sw=0;p.aB=.5;p.lF=.6;p.kF=-1.6;p.lB=-.1;p.kB=-1.2;p.lean=.06;p.sy=1.12;p.sx=.9}
   if(st=='dashatk'||st=='lunge'){p.lean=.75;p.sw=1.57;p.aF=1.45;p.lF=1;p.kF=-.9;p.lB=-1;p.kB=-.2;p.bob=3;p.aB=-1.2}
   if(st=='spin'||st=='ult'){p.rot=0;p.sx=Math.cos(f*.75)<0?-1:1;p.lean=.15}
   if(!P.g&&st!='plunge'&&st!='down'){p.lF=.6;p.kF=-1;p.lB=-.3;p.kB=-.5}}}
 return p}
/* مزج ناعم بين الوضعيات حتى لا تقفز الأطراف */
function heroAnimate(){var st=heroState();if(st!=HERO.state){HERO.last=HERO.state;HERO.state=st;HERO.t=0}HERO.t++;
 var tg=heroPose(st,HERO.t),p=HERO.pose;if(!p)p=HERO.pose=tg;
 var fast=!!P.act||st=='hurt'||st=='dash'||st=='airdash',k=fast?.62:.34;
 for(var n in tg){if(n=='rot'){p.rot=tg.rot;continue}if(n=='sx'&&(st=='spin'||st=='ult')){p.sx=tg.sx;continue}p[n]+=(tg[n]-p[n])*k}
 return p}
/* ---------- العباءة: سلسلة نقاط بفيزياء بسيطة (إحداثيات العالم) ---------- */
function cloakStep(ax,ay,d){var c=HERO.cloak;if(!c||Math.abs(c[0].x-ax)>90||Math.abs(c[0].y-ay)>90){c=HERO.cloak=[];for(var i=0;i<7;i++)c.push({x:ax-d*i*2,y:ay+i*4.4,px:ax-d*i*2,py:ay+i*4.4})}
 c[0].x=ax;c[0].y=ay;var wind=-d*.11+Math.sin(fc*.05)*.07+(L[cur].wx=='rain'?-.08:0);
 for(var j=1;j<c.length;j++){var q=c[j],vx=(q.x-q.px)*.82,vy=(q.y-q.py)*.82;q.px=q.x;q.py=q.y;q.x+=vx+wind*(j/7)-P.vx*.05;q.y+=vy+.42+Math.sin(fc*.11+j)*.07}
 for(var it_=0;it_<3;it_++)for(j=1;j<c.length;j++){var a=c[j-1],b=c[j],dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1,len=4.7,o=(m-len)/m;if(j==1){b.x-=dx*o;b.y-=dy*o}else{b.x-=dx*o*.65;b.y-=dy*o*.65;a.x+=dx*o*.35;a.y+=dy*o*.35}
  /* تبقى العباءة خلف الجسد */var back=(b.x-ax)*d;if(back>3)b.x=ax+3*d}
 return c}
function drawCloak(c,d,pal,wide){var i,n=c.length,L_=[],R_=[];for(i=0;i<n;i++){var w=(4+i*1.55)*(wide||1),a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1,nx=-dy/m,ny=dx/m;L_.push([c[i].x+nx*w*.62,c[i].y+ny*w*.62]);R_.push([c[i].x-nx*w*.62,c[i].y-ny*w*.62])}
 var g=ctx.createLinearGradient(c[0].x,c[0].y,c[n-1].x,c[n-1].y+6);g.addColorStop(0,pal.c1);g.addColorStop(1,pal.c2);ctx.fillStyle=g;ctx.strokeStyle=pal.edge;ctx.lineWidth=.9;
 ctx.beginPath();ctx.moveTo(L_[0][0],L_[0][1]);for(i=1;i<n;i++)ctx.lineTo(L_[i][0],L_[i][1]);
 /* حافة ممزقة */var e=L_[n-1],f=R_[n-1];for(i=1;i<=5;i++){var t=i/5,x=e[0]+(f[0]-e[0])*t,y=e[1]+(f[1]-e[1])*t,tx=(c[n-1].x-c[n-2].x),ty=(c[n-1].y-c[n-2].y),dip=i%2?1.25+Math.sin(fc*.13+i)*.35:-.2;ctx.lineTo(x+tx*dip,y+ty*dip)}
 for(i=n-2;i>=0;i--)ctx.lineTo(R_[i][0],R_[i][1]);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle=pal.fold;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(c[1].x,c[1].y);for(i=2;i<n;i++)ctx.lineTo(c[i].x+1,c[i].y);ctx.stroke()}
var PAL_HERO={c1:'#8e1f31',c2:'#3a0a16',edge:'rgba(255,120,130,.55)',fold:'rgba(30,0,8,.55)',suit:'#101019',suit2:'#1c1c2a',line:'rgba(150,160,205,.42)',armor:'#59617c',armorL:'#aab4d4',mask:'#f6f4ee',mask2:'#c4c0c9',eye:'#07070c',glow:null,mark:'#a3273c'};
var PAL_SHADOW={c1:'#2b1650',c2:'#0c0518',edge:'rgba(176,123,255,.7)',fold:'rgba(0,0,0,.6)',suit:'#0b0714',suit2:'#150d24',line:'rgba(176,123,255,.55)',armor:'#2d2150',armorL:'#6b52a8',mask:'#cbb8ff',mask2:'#7a62b8',eye:'#12001f',glow:'#ff5ad0',mark:'#ff5ad0'};
function seg(x,y,a,l){return[x+Math.sin(a)*l,y+Math.cos(a)*l]}
function limb(x0,y0,x1,y1,x2,y2,w,col,line){ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=line;ctx.lineWidth=w+1.6;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
function drawBlade(shape,gleam){var s=shape,len=s.len;ctx.lineJoin='round';
 ctx.strokeStyle='#2a2233';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(0,3);ctx.stroke();
 if(s.aura){glow(0,len*.55,len*.55,s.g,.38)}
 var g=ctx.createLinearGradient(-3,0,3,len);g.addColorStop(0,s.g);g.addColorStop(.35,s.c);g.addColorStop(1,'#fff');ctx.fillStyle=g;ctx.strokeStyle='rgba(10,12,25,.8)';ctx.lineWidth=.8;ctx.beginPath();
 if(s.k=='hammer'){ctx.rect(-1.4,3,2.8,len-9);ctx.fill();ctx.stroke();ctx.beginPath();ctx.roundRect(-8,len-9,16,11,2)}
 else if(s.k=='anchor'){ctx.rect(-1.3,3,2.6,len-4);ctx.fill();ctx.beginPath();ctx.lineWidth=3;ctx.strokeStyle=s.c;ctx.arc(0,len-9,10,.25,2.9);ctx.stroke();ctx.lineWidth=.8;ctx.strokeStyle='#111';ctx.beginPath();ctx.moveTo(-4,len-1);ctx.lineTo(0,len+5);ctx.lineTo(4,len-1)}
 else if(s.k=='needle'){ctx.moveTo(-1,3);ctx.lineTo(0,len);ctx.lineTo(1,3);ctx.arc(0,3,3.4,0,Math.PI)}
 else if(s.k=='curve'){ctx.moveTo(-1.6,3);ctx.quadraticCurveTo(-4,len*.6,4,len);ctx.quadraticCurveTo(2.6,len*.55,1.8,3)}
 else if(s.k=='fang'){ctx.moveTo(-2,3);ctx.quadraticCurveTo(-3,len*.8,3,len);ctx.lineTo(2.4,3)}
 else if(s.k=='crystal'){ctx.moveTo(-2,3);ctx.lineTo(-4.5,len*.45);ctx.lineTo(-2,len*.6);ctx.lineTo(0,len);ctx.lineTo(3.6,len*.55);ctx.lineTo(2,3)}
 else if(s.k=='great'){ctx.moveTo(-3.6,4);ctx.lineTo(-2.6,len-7);ctx.lineTo(0,len);ctx.lineTo(2.6,len-7);ctx.lineTo(3.6,4)}
 else{ctx.moveTo(-2,3);ctx.lineTo(-1.8,len-5);ctx.lineTo(0,len);ctx.lineTo(2.2,len-6);ctx.lineTo(2,3)}
 ctx.closePath();ctx.fill();ctx.stroke();
 /* الواقية والجوهرة */ctx.fillStyle='#8b93ad';ctx.beginPath();ctx.moveTo(-5.5,2);ctx.quadraticCurveTo(0,6,5.5,2);ctx.lineTo(4,4.6);ctx.lineTo(-4,4.6);ctx.closePath();ctx.fill();ctx.fillStyle='#c22f46';ctx.fillRect(-1,2.4,2,2);
 if(gleam>0&&gleam<1){var gy=4+(len-6)*gleam;glow(0,gy,6,'#ffffff',.9*Math.sin(gleam*3.14))}}
/* رسم كامل للبطل؛ (ox,oy) منتصف القدمين */
function drawRig(ox,oy,d,p,pal,o){o=o||{};var w=WSHAPE[o.weapon]||WSHAPE.w_old;
 ctx.save();ctx.translate(ox,oy);ctx.scale(d*p.sx,p.sy);
 if(p.rot){ctx.translate(0,-22);ctx.rotate(p.rot);ctx.translate(0,22)}
 var hipY=-17+p.bob,hx=0,sh=seg(hx,hipY,Math.PI-p.lean,13.5),hd=seg(sh[0],sh[1],Math.PI-p.lean-p.head,8.5);
 /* الساق والذراع الخلفيتان */
 function leg(a,k,off,col){var kn=seg(hx+off,hipY,a,8.8),ft=seg(kn[0],kn[1],a+k,8.8);limb(hx+off,hipY,kn[0],kn[1],ft[0],ft[1],3.8,col,pal.line);ctx.fillStyle=pal.armor;ctx.beginPath();ctx.ellipse(ft[0]+1.6,ft[1]+.4,3.8,2,(a+k)*-.25,0,6.3);ctx.fill();ctx.fillStyle=pal.armorL;ctx.beginPath();ctx.arc(kn[0],kn[1],1.7,0,6.3);ctx.fill()}
 function arm(a,e,off,col,blade){var el=seg(sh[0]+off,sh[1]+1.5,a-e*.5,7),ha=seg(el[0],el[1],a+e*.5,7);limb(sh[0]+off,sh[1]+1.5,el[0],el[1],ha[0],ha[1],3.1,col,pal.line);
  if(blade!==null){ctx.save();ctx.translate(ha[0],ha[1]);ctx.rotate(-blade);drawBlade(w,o.gleam);ctx.restore()}ctx.fillStyle='#3a3347';ctx.beginPath();ctx.arc(ha[0],ha[1],2.2,0,6.3);ctx.fill();return ha}
 leg(p.lB,p.kB,-1.6,pal.suit);arm(p.aB,p.eB,-1.5,pal.suit,w.k=='fang'?p.sw*.7-.5:null);
 /* الجذع */
 var nx=Math.cos(p.lean),ny=Math.sin(p.lean);var tg=ctx.createLinearGradient(-7,sh[1],7,hipY+4);tg.addColorStop(0,pal.suit2);tg.addColorStop(1,pal.suit);ctx.fillStyle=tg;ctx.strokeStyle=pal.line;ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(sh[0]-5.5*nx,sh[1]-5.5*ny);ctx.lineTo(sh[0]+5.5*nx,sh[1]+5.5*ny);ctx.lineTo(hx+4.6,hipY+1);ctx.lineTo(hx+6.5,hipY+6);ctx.lineTo(hx+1,hipY+3.5);ctx.lineTo(hx-6.5,hipY+6.5);ctx.lineTo(hx-4.6,hipY+1);ctx.closePath();ctx.fill();ctx.stroke();
 /* درع الصدر والحزام */
 var mx=(sh[0]+hx)/2,my=(sh[1]+hipY)/2;ctx.fillStyle=pal.armor;ctx.beginPath();ctx.moveTo(sh[0]-3.6,sh[1]+2);ctx.lineTo(sh[0]+4.6,sh[1]+2.6);ctx.lineTo(mx+2.6,my+2);ctx.lineTo(mx-1,my+4.4);ctx.closePath();ctx.fill();ctx.strokeStyle=pal.armorL;ctx.lineWidth=.7;ctx.stroke();
 ctx.strokeStyle='#4b3940';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(hx-4.8,hipY);ctx.lineTo(hx+4.8,hipY-.4);ctx.stroke();ctx.fillStyle='#d9b36a';ctx.fillRect(hx+.6,hipY-2,3,3.4);
 leg(p.lF,p.kF,1.8,pal.suit2);
 /* ياقة العباءة وشريطها الأمامي */
 ctx.fillStyle=pal.c1;ctx.strokeStyle=pal.edge;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(sh[0]-7,sh[1]-1.5);ctx.quadraticCurveTo(sh[0],sh[1]+5.5,sh[0]+6.6,sh[1]-1);ctx.quadraticCurveTo(sh[0],sh[1]+1,sh[0]-7,sh[1]-1.5);ctx.fill();ctx.stroke();
 ctx.fillStyle='#e8c87a';ctx.beginPath();ctx.arc(sh[0]+2.4,sh[1]+2.4,1.5,0,6.3);ctx.fill();
 /* الرأس والقناع بقرنيه */
 ctx.save();ctx.translate(hd[0],hd[1]);ctx.rotate(p.head*.8+(o.shake||0));
 var mg=ctx.createRadialGradient(-2.5,-4,1,0,-1,13);mg.addColorStop(0,'#fff');mg.addColorStop(.55,pal.mask);mg.addColorStop(1,pal.mask2);ctx.fillStyle=mg;ctx.strokeStyle='rgba(30,26,44,.75)';ctx.lineWidth=.9;
 /* القرن الخلفي منحنٍ، والأمامي ذو شوكة صغيرة */
 ctx.beginPath();ctx.moveTo(-6.4,-4);ctx.bezierCurveTo(-13,-9,-13.5,-18,-8.2,-24);ctx.bezierCurveTo(-9.4,-17,-6,-13,-2,-8);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(3,-8);ctx.bezierCurveTo(7,-12,8.6,-17,7.6,-23);ctx.bezierCurveTo(10.4,-19.5,11.4,-16,10.6,-13.4);ctx.lineTo(13.4,-15.6);ctx.bezierCurveTo(13,-9.6,10.6,-6,7,-3.6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-8.6,-2);ctx.bezierCurveTo(-9.5,-12.5,10.4,-12.8,9.6,-1.6);ctx.bezierCurveTo(9.2,3.8,4.8,8.4,1.6,9.2);ctx.bezierCurveTo(-3,8.6,-8,4,-8.6,-2);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle=pal.eye;ctx.beginPath();ctx.ellipse(-1.7,.2,2.3,3.9,.22,0,6.3);ctx.ellipse(5.3,0,2,3.7,-.2,0,6.3);ctx.fill();
 /* علامة الجبين الخاصة */
 ctx.strokeStyle=pal.mark;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(1.8,-8.6);ctx.lineTo(2.3,-4);ctx.moveTo(.2,-6.6);ctx.lineTo(2.1,-5.4);ctx.lineTo(4,-6.8);ctx.stroke();
 var eg=o.eyeGlow||pal.glow;if(eg){glow(-1.7,.2,8,eg,.85);glow(5.3,0,7,eg,.85);ctx.fillStyle='#fff';ctx.fillRect(-2.3,-.6,1.4,1.8);ctx.fillRect(4.7,-.8,1.4,1.8)}else{ctx.fillStyle='rgba(190,210,255,.75)';ctx.fillRect(-1.2,-2,1,1.2);ctx.fillRect(5.6,-2.2,1,1.2)}
 if(o.crack){ctx.strokeStyle='#5a1020';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-7,-5);ctx.lineTo(-3.5,-3);ctx.lineTo(-4.8,.5);ctx.lineTo(-2.5,3.5);ctx.moveTo(-3.5,-3);ctx.lineTo(-1,-4.6);ctx.stroke()}
 ctx.restore();
 /* واقية الكتف ثم الذراع الأمامية بالسلاح */
 var ha=arm(p.aF,p.eF,2,pal.suit2,p.sw);
 ctx.fillStyle=pal.armor;ctx.strokeStyle=pal.armorL;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(sh[0]+3,sh[1]+1.4,4.6,3.5,p.lean*.5,Math.PI*.85,Math.PI*2.15);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore()}
/* أعلى نقطة الكتف في إحداثيات العالم (مرساة العباءة) */
function shoulderAt(ox,oy,d,p){var hipY=-17+p.bob;return[ox+d*p.sx*(Math.sin(Math.PI-p.lean)*13.5-2.2),oy+p.sy*(hipY+Math.cos(Math.PI-p.lean)*13.5+1)]}
function drawHero(){var p=heroAnimate(),ox=P.x+12,oy=P.y+P.h+1,d=P.d,low=P.hp<=Math.max(1,P.mh*.3),full=P.so>=ST_.maxE-.5;
 if(P.wall&&!P.g)d=-P.wall;
 var a=shoulderAt(ox,oy,d,p),c=cloakStep(a[0],a[1],d);
 if(full&&P.hp>0){glow(ox,oy-22,36,'#9ad0ff',.2+.08*Math.sin(fc*.1));if(fc%9==0)burst(ox+Math.random()*16-8,oy-6,'#bfe3ff',1,1)}
 if(P.ult>=100)glow(ox,oy-20,40,'#ff4d6a',.22+.1*Math.sin(fc*.14));
 if(low&&P.hp>0){glow(ox,oy-22,30,'#ff2b45',.18+.14*Math.sin(fc*.12));if(fc%22==0)burst(ox,oy-24,'#a3273c',2,1.5)}
 drawCloak(c,d,PAL_HERO);
 var glowE=P.cc>0||P.act&&P.act.kind=='ult'?'#ff4d6a':P.healHold>14&&P.hc>0?'#bfe3ff':full?'#9ad0ff':null;
 ctx.globalAlpha=state=='DEAD'?Math.max(.25,1-HERO.t/110):1;
 drawRig(ox,oy,d,p,PAL_HERO,{weapon:SV.equip.weapon,eyeGlow:glowE,crack:low,gleam:(fc%200)/40,shake:P.landT>7?(fc%2?.09:-.09):0});
 ctx.globalAlpha=1;
 if(HERO.state=='heal'){ctx.strokeStyle='rgba(190,227,255,.7)';ctx.lineWidth=1.5;for(var i=0;i<3;i++){var r=(fc*1.2+i*14)%42;ctx.globalAlpha=1-r/42;ctx.beginPath();ctx.ellipse(ox,oy-2-r,16-r*.2,5,0,0,6.3);ctx.stroke()}ctx.globalAlpha=1}
 if(HERO.state=='wallslide'&&fc%4==0)burst(ox+P.wall*12,oy-6,'#c5a6ff',1,1.2)}
/* شبح الاندفاع: ظل قرمزي مبسط بقرني القناع */
function drawGhost(x,y,d,al){ctx.save();ctx.translate(x+12,y+43);ctx.scale(d,1);ctx.globalAlpha=al*.55;ctx.fillStyle='#c22f46';ctx.beginPath();ctx.moveTo(8,-30);ctx.quadraticCurveTo(-10,-34,-26,-12);ctx.lineTo(-19,-13);ctx.lineTo(-22,-5);ctx.lineTo(-8,-11);ctx.lineTo(2,-3);ctx.lineTo(9,-18);ctx.closePath();ctx.fill();
 ctx.fillStyle='#e8e4ff';ctx.beginPath();ctx.ellipse(8,-33,7,8,.4,0,6.3);ctx.moveTo(2,-37);ctx.quadraticCurveTo(-4,-44,-2,-53);ctx.quadraticCurveTo(0,-44,7,-40);ctx.moveTo(10,-40);ctx.quadraticCurveTo(17,-46,16,-53);ctx.quadraticCurveTo(20,-44,13,-36);ctx.fill();ctx.restore();ctx.globalAlpha=1}
/* البطل كزينة (القائمة الرئيسية) وظل الفارس */
function idlePose(){var p=P0(),br=Math.sin(fc*.05);p.bob=br*.7;p.aF=.5+br*.04;p.aB=-.3;p.sw=.55;p.head=Math.sin(fc*.02)*.07;p.lF=.22;p.lB=-.24;return p}
var MENU_CLOAK=null;
function drawMenuHero(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);var p=idlePose(),i,c=[],ax=-3,ay=-29+p.bob;for(i=0;i<7;i++){var w=Math.sin(fc*.045-i*.7)*i*.9;c.push({x:ax-i*3.3-(i>2?w*.4:0),y:ay+i*4.1+w*.55-i*i*.14})}
 glow(0,-26,62,'#7d3dff',.3);glow(2,-30,40,'#ff4d6a',.14);drawCloak(c,1,PAL_HERO,1.1);drawRig(0,0,1,p,PAL_HERO,{weapon:SV&&SV.equip.weapon,gleam:(fc%160)/40});ctx.restore()}
/* عباءة ساكنة لرسم ظلّ الفارس */
function cloakFan(x,y,d){var c=[];for(var i=0;i<7;i++){var w=Math.sin(fc*.07-i*.8)*i*.8;c.push({x:x-d*(i*3.6-w*.3),y:y+i*3.9+w*.5})}return c}

/* ===== HUD + INPUT ===== */
var ART={};(function(){for(var k in ARTS)(function(key){var im=null;Object.defineProperty(ART,key,{enumerable:true,get:function(){if(!im){im=new Image();im.src=ARTS[key]}return im}}) })(k)})();
var heartP=null;
function bar(x,y,w,h,f,col,bg){ctx.fillStyle=bg||'rgba(255,255,255,.14)';ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();if(f>0){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,Math.max(h,w*Math.min(1,f)),h,h/2);ctx.fill()}}
function wrapF(t,maxW,font){ctx.font=font;var words=String(t).split(' '),lines=[],c='';for(var i=0;i<words.length;i++){var test=c?c+' '+words[i]:words[i];if(ctx.measureText(test).width>maxW&&c){lines.push(c);c=words[i]}else c=test}if(c)lines.push(c);return lines}
function hudScale(){return clamp(Math.min(W/760,H/390),.72,1.35)}
function drawHUD(){var k=hudScale(),i,c=L[cur];ctx.save();ctx.textBaseline='alphabetic';
 var sx=Math.max(10,SAFE.l+8),sy=Math.max(8,SAFE.t+6);ctx.translate(sx,sy);ctx.scale(k,k);
 var per=10;for(i=0;i<P.mh;i++){var hx=12+(i%per)*23,hy=13+(i/per|0)*24;mask(hx,hy,9,i<P.hp)}
 var y=(P.mh>per?52:30);bar(3,y,150,9,P.so/ST_.maxE,P.so>=HC()?'#dff1ff':'#7ea0d6');
 ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(3+150*HC()/ST_.maxE,y,1.5,9);
 bar(3,y+12,150,5,SV.pl.level>=MAXLV?1:SV.pl.xp/xpNeed(SV.pl.level),'#ffd76a');
 txt('مستوى '+SV.pl.level,160,y+17,11,'#ffe9a8','left');if(SV.pl.sp>0)txt('● '+SV.pl.sp+' نقاط مهارة',215,y+17,11,'#8cffb0','left');
 coinShape(10,y+32,1);txt(''+SV.coins,20,y+36,13,'#f1f5f9','left');txt('◆ '+SV.essence,70,y+36,13,'#d4b3ff','left');txt('⚱ '+(SV.cons.potion||0)+'  ✚ '+(SV.cons.ether||0),118,y+36,12,'#9ae6b4','left');
 ctx.restore();
 /* المهمة المتتبعة */
 if(SET.tracker&&!boss){var id=trackedQuest();if(id){var d=QU[id],q=SV.quests[id],s=d.steps[q.step];if(s){ctx.save();ctx.translate(sx,sy+(y+50)*k);ctx.scale(k,k);var t=s[3]+(s[2]>1?' ('+q.prog+'/'+s[2]+')':'');ctx.direction='rtl';ctx.textAlign='right';
   ctx.font='bold 11px sans-serif';var w=Math.min(250,Math.max(ctx.measureText(t).width,ctx.measureText(d.n).width)+16);ctx.fillStyle='rgba(5,8,16,.55)';ctx.beginPath();ctx.roundRect(0,0,w,34,8);ctx.fill();ctx.fillStyle='#ffd76a';ctx.fillText(d.n,w-8,13,w-12);ctx.fillStyle='#e2e8f0';ctx.fillText(t,w-8,28,w-12);ctx.restore()}}}
 if(SET.minimap&&!(boss&&boss.active))drawMinimap(k);
 if(combo>1){ctx.globalAlpha=Math.min(1,comboTime/25);var cs=20+Math.min(10,combo*.6);txt('×'+combo+' سلسلة',W*.5,H*.4,cs*k,'#ffe3a1');bar(W*.5-40,H*.4+6,80,4,comboTime/110,'#ffe3a1');ctx.globalAlpha=1}
 if(WEV.moon>0)txt('🌒 خسوف '+Math.ceil(WEV.moon/60),W*.5,H*.12+34*k,13*k,'#ff9a9a');
 if(trial)txt('تحدي المذبح — الموجة '+Math.max(1,trial.wave)+'/3',W*.5,H*.12,14*k,'#ffb4b4');
 if(boss&&boss.active&&boss.hp>0){var bw=Math.min(460,W*.5),bx=(W-bw)/2,by=SAFE.t+22*k;txt(boss.def.n+(boss.rematch?' (إعادة)':''),W/2,by-4,13*k,'#f8fafc');bar(bx,by+2,bw,9,boss.hp/boss.mhp,boss.phase==2?'#ff4d4d':boss.phase?'#ff9b4d':L[boss.arena.reg].c,'rgba(0,0,0,.6)');ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(bx+bw*.33,by+2,2,9);ctx.fillRect(bx+bw*.66,by+2,2,9)}
 if(bqT>0&&bossQuote){var a=clamp(Math.min(bqT/55,(170-bqT)/30),0,1);ctx.globalAlpha=a;var fnt=Math.min(16,W*.03),lines=wrapF(bossQuote,W*.6,'bold '+fnt+'px sans-serif'),ph=lines.length*(fnt+7)+18,py=touchUsed?H*.13:H*.87;ctx.fillStyle='rgba(6,10,20,.82)';ctx.beginPath();ctx.roundRect(W*.18,py,W*.64,ph,12);ctx.fill();ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle='#e8eefc';lines.forEach(function(l,n){ctx.fillText(l,W/2,py+fnt+8+n*(fnt+7))});ctx.direction='inherit';ctx.globalAlpha=1}
 if(regionBanner.t>0&&!boss){var al=clamp(Math.min(regionBanner.t/40,(200-regionBanner.t)/25),0,1);ctx.globalAlpha=al;txt(L[regionBanner.r].n,W/2,H*.3,Math.min(30,W*.045),'#f8fafc');ctx.fillStyle=L[regionBanner.r].c;ctx.fillRect(W/2-50,H*.3+10,100,2);ctx.globalAlpha=1}
 ctx.restore()}
function drawToasts(){for(var i=toasts.length-1;i>=0;i--){if(--toasts[i].l<=0)toasts.splice(i,1)}var k=hudScale();for(i=0;i<toasts.length;i++){var t=toasts[i];ctx.globalAlpha=Math.min(1,t.l/30);ctx.font='bold '+(12.5*k)+'px sans-serif';ctx.direction='rtl';var w=Math.min(W*.8,ctx.measureText(t.t).width+26),y=SAFE.t+H*.17+i*26*k;ctx.fillStyle='rgba(5,8,16,.78)';ctx.beginPath();ctx.roundRect(W/2-w/2,y-17*k,w,23*k,9);ctx.fill();ctx.textAlign='center';ctx.fillStyle=t.c;ctx.fillText(t.t,W/2,y,w-14);ctx.direction='inherit'}ctx.globalAlpha=1}
/* ---------- خريطة مصغرة ---------- */
function miniRect(){var k=hudScale(),w=124*k,h=72*k;return{x:W-w-Math.max(8,SAFE.r+6),y:Math.max(8,SAFE.t+6)+38*k,w:w,h:h}}
function drawMinimap(k){var r=miniRect(),sc=r.w/1800,px=P.x+12,py=P.y+20,ox=px-r.w/sc/2,oy=py-r.h/sc/2;ctx.save();ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,8);ctx.fillStyle='rgba(4,7,14,.72)';ctx.fill();ctx.clip();
 var list=query(Math.max(0,ox),Math.max(0,oy),r.w/sc,r.h/sc);for(var i=0;i<list.length;i++){var s=list[i];if(!solidActive(s))continue;if(!seenAt(clamp(px,s.x,s.x+s.w),s.y+2))continue;var x0=Math.max(s.x,ox),x1=Math.min(s.x+s.w,ox+r.w/sc);if(x1<=x0)continue;ctx.fillStyle=s.t=='gate'?'#ff6b6b':L[s.reg].e;ctx.globalAlpha=.75;ctx.fillRect(r.x+(x0-ox)*sc,r.y+(s.y-oy)*sc,(x1-x0)*sc,Math.max(1.2,s.h*sc))}ctx.globalAlpha=1;
 function dot(x,y,c,z){if(Math.abs(x-px)<900&&Math.abs(y-py)<520&&seenAt(x,y-10)){ctx.fillStyle=c;ctx.fillRect(r.x+(x-ox)*sc-z/2,r.y+(y-oy)*sc-z,z,z)}}
 W_.benches.forEach(function(b){dot(b.x,b.y,'#ffe9a8',5)});W_.npcs.forEach(function(n){dot(n.x,n.y,'#8cffb0',4)});W_.chests.forEach(function(c){if(!SV.chests[c.id])dot(c.x,c.y,'#ffd23f',3.5)});
 ens.forEach(function(e){if(e.elite||e.t=='moth')dot(e.x,e.y+e.h,'#ff6b6b',3.5)});ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r.x+r.w/2,r.y+r.h/2,3+Math.sin(fc*.15),0,6.3);ctx.fill();ctx.restore();ctx.strokeStyle='rgba(154,208,255,.4)';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,8);ctx.stroke()}
function seenAt(x,y){var reg=regionAt(x,y),cx=clamp((x-rox(reg))/CELL_W|0,0,CX_-1),cy=clamp((y-roy(reg))/CELL_H|0,0,CY_-1);return cellSeen(reg,cx,cy)}
/* ---------- المناطق الآمنة للشاشة (النوتش) ---------- */
var SAFE={l:0,r:0,t:0,b:0};
function readSafe(){try{var d=document.getElementById('safe');var s=getComputedStyle(d);SAFE={l:parseFloat(s.paddingLeft)||0,r:parseFloat(s.paddingRight)||0,t:parseFloat(s.paddingTop)||0,b:parseFloat(s.paddingBottom)||0}}catch(e){}}
addEventListener('resize',function(){readSafe()});
/* ---------- الإدخال ---------- */
var kb={},latch={},T={},touchUsed=('ontouchstart' in window)||navigator.maxTouchPoints>0,stickC=null;
var ACTS=['jump','atk','heavy','dash','parry','special','heal','interact','item'];
function BR(){return clamp(Math.min(W,H)*.082,25,44)*SET.btn}
var BTN_DEF={jump:{l:'قفز',dx:1.2,dy:1.2,r:1.12},atk:{l:'ضرب',dx:3.7,dy:1.05,r:1.06},heavy:{l:'ثقيلة',dx:5.3,dy:4.95,r:.8},dash:{l:'اندفاع',dx:1.25,dy:3.7,r:.92},heal:{l:'روح',dx:3.55,dy:3.3,r:.86},parry:{l:'صدّ',dx:5.9,dy:1.0,r:.86},special:{l:'قدرة',dx:5.6,dy:2.95,r:.8},item:{l:'قارورة',dx:1.0,dy:5.7,r:.62},interact:{l:'تفاعل',dx:3.1,dy:5.3,r:.8}};
function btnPos(id){var R=BR(),d=BTN_DEF[id],o=SET.layout[id];if(o)return{x:o.x*W,y:o.y*H,r:R*d.r,id:id,l:d.l};return{x:W-SAFE.r-12-d.dx*R,y:H-SAFE.b-10-d.dy*R,r:R*d.r,id:id,l:d.l}}
function btns(){var a=[];for(var id in BTN_DEF){if(id=='interact'&&!near)continue;a.push(btnPos(id))}return a}
function SR(){return BR()*1.45}
function defStick(){var o=SET.layout.stick;if(o)return{x:o.x*W,y:o.y*H};return{x:SAFE.l+26+SR(),y:H-SAFE.b-20-SR()}}
function sysBtns(){var k=hudScale(),x=W-Math.max(8,SAFE.r+6),y=Math.max(8,SAFE.t+6),s=32*k;return[{id:'pause',l:'❚❚',x:x-s,y:y,w:s,h:s},{id:'map',l:'🗺',x:x-s*2-8,y:y,w:s,h:s},{id:'mute',l:muted?'🔇':'🔊',x:x-s*3-16,y:y,w:s,h:s}]}
function sysHit(x,y){var a=sysBtns();for(var i=0;i<a.length;i++){var b=a[i];if(x>=b.x-4&&x<=b.x+b.w+4&&y>=b.y-6&&y<=b.y+b.h+6)return b.id}if(SET.minimap&&!(boss&&boss.active)){var r=miniRect();if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return'map'}return null}
function sysAct(id){if(id=='pause')UI.open('pause');else if(id=='map')UI.open('map');else toggleMute()}
function drawControls(){var a=sysBtns(),i;ctx.save();ctx.textBaseline='middle';for(i=0;i<a.length;i++){var b=a[i];ctx.fillStyle='rgba(8,12,24,.55)';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,9);ctx.fill();ctx.strokeStyle='rgba(190,215,255,.4)';ctx.lineWidth=1;ctx.stroke();txt(b.l,b.x+b.w/2,b.y+b.h/2+1,b.h*.46,'#e2e8f0')}
 if(touchUsed){var st=null;for(var id in T)if(T[id].s)st=T[id];var sr=SR(),o=st?{x:st.ox,y:st.oy}:defStick();ctx.globalAlpha=st?.55:.3;ctx.strokeStyle='#cfe0ff';ctx.lineWidth=2;ctx.fillStyle='rgba(20,30,55,.6)';ctx.beginPath();ctx.arc(o.x,o.y,sr,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#cfe0ff';ctx.beginPath();ctx.arc(st?st.kx:o.x,st?st.ky:o.y,sr*.42,0,6.3);ctx.fill();ctx.globalAlpha=1;
  var B=btns();for(i=0;i<B.length;i++){var q=B[i],on=inp[q.id],dim=q.id=='special'&&P.so<30||q.id=='item'&&!(SV.cons.potion>0||SV.cons.ether>0);ctx.globalAlpha=Math.min(1,(on?.85:dim?.28:.5)*SET.op);ctx.fillStyle=on?'#9ec5ff':q.id=='interact'?'#5a4a18':'rgba(18,28,52,.85)';ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,6.3);ctx.fill();ctx.strokeStyle=q.id=='parry'?'#ffe08a':q.id=='special'?'#c6fffa':'#cfe0ff';ctx.lineWidth=1.8;ctx.stroke();if(q.id=='dash'&&P.dc>0){ctx.beginPath();ctx.arc(q.x,q.y,q.r-4,-1.57,-1.57+6.28*(1-P.dc/30));ctx.stroke()}ctx.globalAlpha=Math.min(1,ctx.globalAlpha+.35);txt(q.l,q.x,q.y+1,q.r*(q.l.length>4?.42:.52),on?'#04060c':'#f1f5f9')}ctx.globalAlpha=1}
 ctx.restore()}
function clearInput(){kb={};T={};latch={};for(var i in inp)inp[i]=0;pv={}}
function readInput(){var i,a;inp.x=inp.y=0;ACTS.forEach(function(k){inp[k]=0});
 for(var id in T){var t=T[id];if(t.s){var sr=SR()/clamp(SET.sens,.5,2),dx=t.x-t.ox,dy=t.y-t.oy,m=Math.hypot(dx,dy)||1,f=Math.min(1,m/sr),R=SR();t.kx=t.ox+dx/m*Math.min(m,R);t.ky=t.oy+dy/m*Math.min(m,R);inp.x=dx/m*f;inp.y=dy/m*f;if(Math.abs(inp.x)<SET.dead)inp.x=0;if(Math.abs(inp.y)<SET.dead*1.6)inp.y=0}else if(t.b)inp[t.b]=1}
 if(kb.left)inp.x=-1;if(kb.right)inp.x=1;if(kb.up)inp.y=-1;if(kb.down)inp.y=1;ACTS.forEach(function(k){if(kb[k]||latch[k])inp[k]=1})}
function consumeInput(){for(var k in inp)pv[k]=inp[k];pv.upI=inp.y<-.8;latch={}}
function btnAt(x,y){var B=btns(),best=null,d=1e9;for(var i=0;i<B.length;i++){var b=B[i],q=Math.hypot(x-b.x,y-b.y);if(q<b.r*1.28&&q<d){d=q;best=b}}return best}
function touchStart(id,x,y){var s=sysHit(x,y);if(s){sysAct(s);return}var b=btnAt(x,y);if(b){T[id]={x:x,y:y,b:b.id};latch[b.id]=1;if(SET.vib&&navigator.vibrate)try{navigator.vibrate(8)}catch(e){}return}
 if(x<W*.5){var sr=SR(),ox=clamp(x,sr+8,W*.5),oy=clamp(y,sr+8,H-sr-8);T[id]={x:x,y:y,s:1,ox:ox,oy:oy,kx:x,ky:y}}else T[id]={x:x,y:y}}
function tev(e){if(state!='PLAY'||paused)return;e.preventDefault();aUnlock();if(!touchUsed){touchUsed=true}for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];
 if(e.type=='touchstart')touchStart(t.identifier,t.clientX,t.clientY);else if(e.type=='touchmove'){var q=T[t.identifier];if(q){q.x=t.clientX;q.y=t.clientY;if(!q.s&&q.b!=='jump'){var b=btnAt(q.x,q.y);if(b&&b.id!=q.b){q.b=b.id;latch[b.id]=1}}}}else delete T[t.identifier]}}
['touchstart','touchmove','touchend','touchcancel'].forEach(function(n){cv.addEventListener(n,tev,{passive:false})});
cv.addEventListener('mousedown',function(e){aUnlock();if(state!='PLAY'||paused)return;var s=sysHit(e.clientX,e.clientY);if(s){sysAct(s);return}var b=btnAt(e.clientX,e.clientY);if(touchUsed&&b){T.m={x:e.clientX,y:e.clientY,b:b.id};latch[b.id]=1}else if(e.button==0){kb.atk=1;latch.atk=1}else if(e.button==1){e.preventDefault();kb.heavy=1;latch.heavy=1}else if(e.button==2){kb.parry=1;latch.parry=1}});
addEventListener('mouseup',function(e){delete T.m;if(e.button==0)kb.atk=0;if(e.button==2)kb.parry=0;if(e.button==1)kb.heavy=0});
cv.addEventListener('contextmenu',function(e){e.preventDefault()});
function actionOf(code){for(var a in SET.keys)if(SET.keys[a]==code)return a;return ALT_KEYS[code]||null}
addEventListener('keydown',function(e){aUnlock();if(UI.capture){e.preventDefault();UI.capture(e.code);return}if(e.target&&/TEXTAREA|INPUT/.test(e.target.tagName))return;
 if(e.code=='KeyM'&&!e.repeat){toggleMute();return}var a=actionOf(e.code);
 if(UI.cur){if(state=='STORY'&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();if(!e.repeat)storyAdv()}else if(e.code=='Escape'||a=='pause'||a=='map'&&UI.cur=='map'||a=='inv'&&UI.cur=='inventory'){e.preventDefault();UI.back()}return}
 if(state!='PLAY')return;if(!a)return;e.preventDefault();if(a=='pause'){UI.open('pause');return}if(a=='map'){UI.open('map');return}if(a=='inv'){UI.open('inventory');return}
 if(!e.repeat){kb[a]=1;latch[a]=1}});
addEventListener('keyup',function(e){var a=actionOf(e.code);if(a)kb[a]=0});
addEventListener('blur',function(){clearInput()});
document.addEventListener('visibilitychange',function(){if(document.hidden){clearInput();if(state=='PLAY'&&!paused){writeSave('hide');UI.open('pause')}}});
addEventListener('pagehide',function(){if(SV&&state!='MENU')writeSave('exit')});

/* ===== UI: القوائم (طبقة DOM فوق اللوحة) ===== */
var UI={cur:null,arg:null,stack:[],capture:null};
var uiEl=document.getElementById('ui');
function h(tag,attrs){var e=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v===null||v===undefined||v===false)continue;if(k=='on')e.onclick=function(f){return function(ev){ev.stopPropagation();aUnlock();sfx('ui');f(ev)}}(v);else if(k=='cls')e.className=v;else if(k=='style')e.style.cssText=v;else if(k in e&&k!='list')e[k]=v;else e.setAttribute(k,v)}
 for(var i=2;i<arguments.length;i++)addKid(e,arguments[i]);
 return e}
function addKid(e,c){if(c===null||c===undefined||c===false)return;if(Array.isArray(c))c.forEach(function(x){addKid(e,x)});else e.appendChild(typeof c=='object'?c:document.createTextNode(c))}
function B(label,fn,cls,dis){return h('button',{cls:'b '+(cls||''),on:fn,disabled:!!dis},label)}
var SCREENS={};
UI.open=function(name,arg,replace){if(UI.cur&&UI.cur!=name&&!replace&&UI.cur!='dialog'&&UI.cur!='confirm')UI.stack.push([UI.cur,UI.arg]);if(UI.cur!=name)UI.scroll=0;UI.cur=name;UI.arg=arg;if(state=='PLAY'){paused=true;clearInput()}UI.render()};
UI.render=function(){if(!UI.cur)return;var old=uiEl.querySelector('.body'),sc=old&&uiEl.dataset.s==UI.cur?old.scrollTop:0;uiEl.innerHTML='';uiEl.className='on s-'+UI.cur;uiEl.dataset.s=UI.cur;var n=SCREENS[UI.cur](UI.arg);if(n)uiEl.appendChild(n);var nb=uiEl.querySelector('.body');if(nb)nb.scrollTop=sc};
UI.close=function(){UI.cur=null;UI.stack.length=0;UI.capture=null;uiEl.className='';uiEl.innerHTML='';if(state=='PLAY'){paused=false;clearInput()}else if(state=='MENU')UI.open('menu')};
UI.back=function(){if(UI.cur=='menu'||UI.cur=='story'||UI.cur=='dead')return;if(UI.cur=='reward'){UI.close();return}var p=UI.stack.pop();if(p){UI.cur=p[0];UI.arg=p[1];UI.render()}else UI.close()};
function panel(title,body,o){o=o||{};return h('div',{cls:'panel '+(o.cls||'')},h('div',{cls:'head'},o.noBack?null:B('‹ رجوع',UI.back,'sm back'),h('h2',null,title),h('div',{cls:'hr'},o.right||null)),o.tabs||null,h('div',{cls:'body'},body))}
function tabs(list,cur_,fn){return h('div',{cls:'tabs'},list.map(function(t){return B(t[1],function(){fn(t[0])},'sm'+(t[0]==cur_?' sel':''))}))}
function pbar(p,col){return h('div',{cls:'pb'},h('i',{style:'width:'+clamp(p,0,100)+'%;'+(col?'background:'+col:'')}))}
UI.confirm=function(title,text,yes,no){UI.open('confirm',{t:title,x:text,y:yes,n:no})};
UI.note=function(text){UI.open('note',text)};
SCREENS.confirm=function(a){return h('div',{cls:'panel small'},h('div',{cls:'body'},h('h2',null,a.t),h('p',null,a.x),h('div',{cls:'row center'},B('نعم',function(){UI.cur='x';UI.back();a.y()},'pri'),B('لا',function(){UI.cur='x';UI.back();if(a.n)a.n()}))))};
SCREENS.note=function(t){return h('div',{cls:'panel small'},h('div',{cls:'body'},h('h2',null,'رسالة قديمة'),h('p',{cls:'letter'},t),h('p',{cls:'dim'},'قُرئت '+Object.keys(SV.notes).length+' من 9 رسائل'),B('إغلاق',UI.back,'pri')))};
/* ---------- القائمة الرئيسية والخانات ---------- */
function lastSlot(){var l=+Store.get('hr3_last')||0;var o=readSlot(l);if(o&&!o._corrupt&&!o._newer)return l;for(var i=0;i<NSLOTS;i++){o=readSlot(i);if(o&&!o._corrupt&&!o._newer)return i}return-1}
function loadSlot(i){var o=readSlot(i);if(!o){toast('الخانة فارغة','#ff8a8a');return false}if(o._corrupt){toast('بيانات الخانة تالفة ولا توجد نسخة احتياطية','#ff8a8a');return false}if(o._newer){toast('هذا الحفظ من إصدار أحدث','#ff8a8a');return false}
 var bak=o._bak;delete o._bak;SV=o;slot=i;P=null;loadWorldFromSave();Store.set('hr3_last',i);if(bak)toast('استُعيدت النسخة الاحتياطية للخانة','#ffd23f');return true}
function play(){state='PLAY';UI.close();aUnlock()}
function newGame(i){SV=blankSave();slot=i;P=null;UP=SV.UP;loadWorldFromSave();SV.seen.pro=1;SV.seen.ch0=1;SV.disc[0]=1;writeSave('new');
 showStory(ART.pro,'المملكة المجوّفة',PRO,function(){showStory(ART.vessels,'الأوعية السبعة',["حين بدأ النور يأكل نفسه، ركع سبعةُ فرسانٍ تحت الوهج وأقسموا أن يحملوا المملكة على سيوفهم. سمّوهم «الأوعية» — كلٌّ منهم وعاءٌ لذكرى المدينة التي أحبّها.","ستةٌ منهم صاروا أسماءً على القبور... والسابع استيقظ في مفترق الطرق المنسي، قناعُه فارغ، ولا يعرف أنه كان واحداً منهم."],function(){showStory(ART.ch0,'1 — '+STORY[0].n,STORY[0].ch,function(){state='PLAY';sfx('start');toast(touchUsed?'تحدّث مع الحكيمة قرب المقعد: زر «تفاعل»':'تحدّث مع الحكيمة قرب المقعد: المفتاح E','#c6fffa')})})})}
function quitToMenu(){writeSave('menu');state='MENU';paused=false;endArena();trial=null;UI.stack.length=0;UI.cur=null;UI.open('menu')}
SCREENS.menu=function(){var has=!!SV;return h('div',{cls:'menu'},h('h1',null,'HOLLOW RUNNER'),h('div',{cls:'sub'},'المملكة المجوّفة'),
 has?h('div',{cls:'dim'},'الخانة '+(slot+1)+' · مستوى '+SV.pl.level+' · '+L[SV.pl.region].n+(SV.ng?' · NG+'+SV.ng:'')):null,
 h('div',{cls:'mgrid'},has?B('▶ متابعة',function(){play()},'pri wide'):null,B('✦ لعبة جديدة',function(){UI.open('slots','new')},has?'':'pri wide'),B('💾 خانات الحفظ',function(){UI.open('slots','load')}),
 has?B('⛰ اختيار المرحلة',function(){UI.open('levels')}):null,has?B('🗺 خريطة العالم',function(){UI.open('map')}):null,has?B('⚔ المعدات',function(){UI.open('inventory')}):null,has?B('✧ المهارات',function(){UI.open('skills')}):null,has?B('📜 المهام',function(){UI.open('quests')}):null,
 has?B('☀ التحديات',function(){UI.open('challenges')}):null,has?B('🏆 الإنجازات',function(){UI.open('ach')}):null,has?B('📊 الإحصائيات',function(){UI.open('stats')}):null,has?B('📖 السجلات',function(){UI.open('codex')}):null,B('⚙ الإعدادات',function(){UI.open('settings')}),
 has&&SV.bosses[8]&&SV.bosses[8].dead?B('♛ New Game+ '+(SV.ng+1),function(){askNG()},'gold wide'):null),
 has&&loginInfo()?B('🎁 مكافأة الدخول اليومية — اليوم '+(loginInfo().day+1),function(){var l=claimLogin();if(l)toast('استلمت مكافأة اليوم '+(l.day+1),'#8cffb0');UI.render()},'gold'):null)};
function askNG(){UI.confirm('New Game+','تبدأ المملكة من جديد وأقوى، مع الاحتفاظ بمستواك ومعداتك ومهاراتك وعملاتك. المهام والزعماء والصناديق تعود. متابعة؟',function(){if(startNGPlus()){play()}})}
SCREENS.slots=function(mode){var list=[];for(var i=0;i<NSLOTS;i++)(function(i){var o=readSlot(i),ok=o&&!o._corrupt&&!o._newer;
 list.push(h('div',{cls:'card'},h('b',null,'الخانة '+(i+1)+(SV&&slot==i?' (الحالية)':'')),
  h('div',{cls:'dim'},!o?'فارغة':o._corrupt?'تالفة':o._newer?'من إصدار أحدث':'مستوى '+o.pl.level+' · '+L[o.pl.region].n+' · '+fmtTime(o.playtime)+' · زعماء '+Object.keys(o.bosses).filter(function(k){return o.bosses[k].dead}).length+(o.ng?' · NG+'+o.ng:'')+' · '+new Date(o.updated).toLocaleDateString('ar')),
  h('div',{cls:'row'},mode=='new'?B('ابدأ هنا',function(){if(o)UI.confirm('استبدال الخانة','سيُحذف حفظ هذه الخانة فقط. متأكد؟',function(){deleteSlot(i);newGame(i)});else newGame(i)},'pri sm'):B('تحميل',function(){if(loadSlot(i))play()},'pri sm',!ok),
   o?B('حذف',function(){UI.confirm('حذف الحفظ','حذف الخانة '+(i+1)+' نهائياً؟',function(){deleteSlot(i);if(SV&&slot==i){SV=null;P=null;state='MENU';UI.stack.length=0;UI.cur=null;UI.open('menu')}else UI.render()})},'sm danger'):null)))})(i);
 return panel(mode=='new'?'لعبة جديدة — اختر خانة':'خانات الحفظ',h('div',{cls:'grid g3'},list))};
function fmtTime(f){var s=Math.floor(f/60),m=Math.floor(s/60)%60;return Math.floor(s/3600)+'س '+m+'د'}
/* ---------- الإيقاف المؤقت ---------- */
SCREENS.pause=function(){return h('div',{cls:'panel small'},h('div',{cls:'body'},h('h2',null,'إيقاف مؤقت'),h('div',{cls:'dim'},L[cur].n+' · إكمال '+regionPct(cur)+'%'),h('div',{cls:'mgrid'},
 B('▶ استئناف',UI.close,'pri wide'),B('↺ عالق؟ العودة لآخر مقعد',returnToBench,'wide'),B('🗺 الخريطة',function(){UI.open('map')}),B('⚔ المعدات',function(){UI.open('inventory')}),B('✧ المهارات',function(){UI.open('skills')}),B('📜 المهام',function(){UI.open('quests')}),B('☀ التحديات',function(){UI.open('challenges')}),B('⛰ المراحل',function(){UI.open('levels')}),
 B('💾 حفظ',function(){if(boss&&boss.active){toast('لا يمكن الحفظ أثناء قتال زعيم','#ff8a8a')}else toast(writeSave('manual')?'تم الحفظ':'تعذّر الحفظ: صدّر الحفظ من الإعدادات',saveWarn?'#ff8a8a':'#8cffb0');UI.render()}),B('⚙ الإعدادات',function(){UI.open('settings')}),B('⌂ القائمة الرئيسية',quitToMenu,'wide'))))};
/* مخرج من أي تعليق: يعيد اللاعب لمقعد المنطقة أو بدايتها دون خسارة */
function returnToBench(){if(boss&&boss.active){toast('لا يمكن أثناء قتال زعيم','#ff8a8a');return}UI.confirm('العودة لآخر مقعد','ستعود إلى مقعد هذه المنطقة (أو أقرب مقعد زرته) دون خسارة أي تقدم.',function(){var b=W_.benches.filter(function(o){return o.reg==cur})[0]||W_.benches.filter(function(o){return SV.benches[o.reg]})[0]||W_.benches[0];teleport(b.x,b.y);P.act=null;P.ac=0;P.iv=90;cur=b.reg;UI.stack=[];UI.close()})}
/* ---------- اختيار المرحلة ---------- */
SCREENS.levels=function(){var cards=[];for(var i=0;i<NR;i++)(function(i){var st=regionStatus(i),lock=st=='locked',rec=SV.bosses[i]||{};
 var chs=W_.chests.filter(function(c){return c.reg==i&&c.id!='lantern'}),op=chs.filter(function(c){return SV.chests[c.id]}).length;
 var sec=(SV.secrets['cave'+i]?1:0)+(SV.shards[i]?1:0)+(SV.notes['n'+i]?1:0),coinsGot=Object.keys(SV.got).filter(function(k){return k.indexOf(i+'_')==0}).length,coinsAll=coinsGot+W_.coins.filter(function(c){return c.reg==i}).length;
 var pct=regionPct(i),art=ART['ch'+i];
 cards.push(h('div',{cls:'card lvl '+st},h('div',{cls:'thumb',style:lock?'':'background-image:url('+(art?art.src:'')+')'},lock?'🔒':''),h('b',null,(i+1)+'. '+(lock?'؟؟؟':L[i].n)),
  h('span',{cls:'tag '+st},lock?'مقفلة':st=='done'?'✔ مكتملة':'مكتشفة'),SV.flags['full_'+i]?h('span',{cls:'tag done'},'★ 100%'):null,
  lock?h('div',{cls:'dim'},'استكشف المملكة لتصل إليها.'):h('div',null,pbar(pct,L[i].c),h('div',{cls:'dim'},'الإكمال '+pct+'% · الزعيم '+(rec.dead?'مهزوم ✔':'لم يُهزم')),h('div',{cls:'dim'},'الأسرار '+sec+'/3 · الصناديق '+op+'/'+chs.length+' · العملات '+coinsGot+'/'+coinsAll),h('div',{cls:'dim'},'أفضل زمن للزعيم: '+(rec.best?rec.best+'ث':'—')+(rec.nohit?' · دون ضرر ★':''))),
  lock?null:h('div',{cls:'row'},B('العب',function(){if(boss&&boss.active){toast('لا يمكن الانتقال أثناء قتال زعيم','#ff8a8a');return}travelTo(i);UI.close()},'pri sm'),rec.dead?B('أعد قتال الزعيم',function(){rematch(i);UI.close()},'sm'):null)))})(i);
 var opt=[9,10,11].filter(function(i){return SV.bosses[i]&&SV.bosses[i].dead}).map(function(i){return B('↻ '+BOSS[i].n+' ('+SV.bosses[i].best+'ث)',function(){rematch(i);UI.close()},'sm')});
 return panel('اختيار المرحلة',[h('div',{cls:'grid g3'},cards),opt.length?h('h3',null,'إعادة الزعماء السريين'):null,h('div',{cls:'row'},opt)])};
/* ---------- المعدات ---------- */
function statLines(st){var N={dmg:['ضرر','%'],spd:['سرعة هجوم','%'],reach:['مدى','%'],crit:['حرج','%'],critDmg:['ضرر حرج','%'],hp:['قلوب',''],energy:['طاقة',''],move:['سرعة','%'],iframes:['مناعة',' إطار'],parry:['نافذة صد',' إطار'],spellDmg:['ضرر تعاويذ','%'],energyHit:['طاقة/ضربة',''],coinMult:['عملات','%'],xpMult:['خبرة','%'],heavyRes:['مقاومة ثقيلة','%'],block:['صدّ تلقائي','%'],dashLen:['طول الاندفاع',''],dashCd:['تعافي الاندفاع',''],healSpeed:['سرعة الشفاء','%'],perfect:['نافذة التفادي',''],lifeSteal:['امتصاص حياة','%']};var SP={compass:'تكشف الصناديق',light:'ضوء أوسع',revive:'بعث مرة',parryBurn:'حرق عند الصد',reflect:'عكس مضاعف'};
 var o=[];for(var k in st){if(SP[k])o.push(SP[k]);else if(N[k])o.push(N[k][0]+' +'+(N[k][1]=='%'?Math.round(st[k]*100)+'%':st[k]+N[k][1]))}return o.join(' · ')}
function itemInfo(id){var x=IT[id],r=RAR[x.rar],u=SV.up[id]||0,extra='';if(x.s=='weapon')extra='الضرر '+Math.round(x.dmg*(1+.15*u))+' · سرعة '+(x.cd<=11?'سريعة':x.cd>=28?'بطيئة':'متوازنة')+' · مدى '+x.reach+' · سلسلة '+x.combo+(u?' · ترقية +'+u:'')+' · '+WCN[WCLASS[id]||'blade'];if(x.s=='spell')extra='التكلفة '+x.cost+' طاقة';
 var all={};for(var k in x.st)all[k]=x.st[k];for(k in r.b)all[k]=(all[k]||0)+r.b[k];return[h('b',{style:'color:'+r.c},x.n+(u?' +'+u:'')),h('div',{cls:'dim'},r.n+' ('+r.en+') · '+SLOTS[x.s=='ring'?'ring1':x.s].replace(' ١','')),h('div',null,x.d),extra?h('div',{cls:'stat'},extra):null,h('div',{cls:'stat'},statLines(all))]}
SCREENS.inventory=function(tab){tab=tab||'weapon';var T_=[['weapon','السلاح'],['spell','التعويذة'],['mask','القناع'],['armor','الدرع'],['ring','الخواتم'],['relic','الأثر'],['cons','الأغراض']];var list;
 if(tab=='cons')list=Object.keys(CONS).filter(function(k){return SV.cons[k]>0}).map(function(k){return h('div',{cls:'card'},h('b',null,CONS[k].n+' ×'+SV.cons[k]),h('div',{cls:'dim'},CONS[k].d),k=='potion'||k=='ether'?B('استخدم',function(){if(k=='potion'&&P.hp<P.mh){SV.cons.potion--;P.hp=Math.min(P.mh,P.hp+2);sfx('heal')}else if(k=='ether'&&P.so<ST_.maxE){SV.cons.ether--;P.so=ST_.maxE;sfx('heal')}else{toast('لا حاجة لها الآن','#94a3b8');return}writeSave();UI.render()},'sm'):null)});
 else{var ids=Object.keys(SV.inv).filter(function(i){return IT[i]&&IT[i].s==tab});list=ids.map(function(id){var eq=equippedSomewhere(id);return h('div',{cls:'card'+(eq?' eq':'')},itemInfo(id),h('div',{cls:'row'},
  tab=='ring'?[B(SV.equip.ring1==id?'✔ خاتم ١':'خاتم ١',function(){equip('ring1',id);UI.render()},'sm',SV.equip.ring1==id),B(SV.equip.ring2==id?'✔ خاتم ٢':'خاتم ٢',function(){equip('ring2',id);UI.render()},'sm',SV.equip.ring2==id),eq?B('نزع',function(){equip(SV.equip.ring1==id?'ring1':'ring2',null);UI.render()},'sm'):null]:
  [B(eq?'✔ مجهّز':'جهّز',function(){equip(tab,id);UI.render()},'sm pri',eq),eq&&tab=='relic'?B('نزع',function(){equip('relic',null);UI.render()},'sm'):null]))})}
 var st=ST_;return panel('المعدات',[h('div',{cls:'summary'},'القلوب '+st.mh+' · ضرر السلاح '+Math.round(weaponDmg())+' · حرج '+Math.round(st.crit*100)+'% · طاقة '+st.maxE+' · سرعة +'+Math.round(st.move*100)+'% · عملات +'+Math.round(st.coinMult*100)+'%'),list.length?h('div',{cls:'grid g2'},list):h('p',{cls:'dim'},'لا شيء بعد. ابحث في الصناديق والمتاجر والزعماء.')],{tabs:tabs(T_,tab,function(t){UI.arg=t;UI.render()})})};
/* ---------- المهارات ---------- */
SCREENS.skills=function(br){br=br||'atk';var list=Object.keys(SK).filter(function(i){return SK[i].br==br}).map(function(id){var s=SK[id],st=skillState(id);return h('div',{cls:'card'+(st.lv?' eq':'')},h('b',null,s.n+'  '+st.lv+'/'+s.max),h('div',null,s.d),h('div',{cls:'dim'},'التكلفة '+s.cost+(Object.keys(s.req).length?' · يتطلب: '+Object.keys(s.req).map(function(r){return SK[r].n+' '+s.req[r]}).join('، '):'')+(s.lv>1?' · مستوى '+s.lv:'')),
  B(st.why=='max'?'✔ مكتملة':st.why||'تعلّم',function(){learnSkill(id);UI.render()},'sm pri',!!st.why))});
 return panel('شجرة المهارات',[h('div',{cls:'summary'},'المستوى '+SV.pl.level+' · نقاط متاحة: '+SV.pl.sp),h('div',{cls:'grid g2'},list),h('div',{cls:'row center'},B('إعادة توزيع النقاط ('+respecCost()+' عملة)',function(){UI.confirm('إعادة التوزيع','تُعاد كل النقاط مقابل '+respecCost()+' عملة.',function(){if(!respec())toast('تعذّر: عملات غير كافية أو لا مهارات','#ff8a8a');UI.render()})},'sm'))],{tabs:tabs(Object.keys(BR_N).map(function(k){return[k,BR_N[k]]}),br,function(t){UI.arg=t;UI.render()})})};
/* ---------- المهام ---------- */
function rewText(r){var o=[];if(r.xp)o.push(r.xp+' خبرة');if(r.coins)o.push(r.coins+' عملة');if(r.ess)o.push(r.ess+' أرواح');if(r.items)r.items.forEach(function(i){o.push(IT[i].n)});if(r.cons)for(var k in r.cons)o.push(r.cons[k]+'× '+CONS[k].n);return o.join('، ')}
SCREENS.quests=function(tab){tab=tab||'active';var ids=Object.keys(QU).filter(function(i){var q=Q(i);return tab=='active'?q.st=='active':tab=='done'?q.st=='done':q.st=='none'&&!QU[i].hidden&&!QU[i].after});
 var tr=trackedQuest();var list=ids.map(function(id){var d=QU[id],q=Q(id),s=d.steps[q.step];var giver=NPC.filter(function(n){return n.id==d.giver})[0];
  return h('div',{cls:'card'+(tr==id?' eq':'')},h('b',null,d.n),h('span',{cls:'tag'},QK[d.kind]),h('div',{cls:'dim'},d.d),q.st=='active'&&s?h('div',null,'الهدف: '+s[3]+(s[2]>1?' ('+q.prog+'/'+s[2]+')':'')):null,pbar(questPct(id)),h('div',{cls:'dim'},'الحالة: '+(q.st=='done'?'مكتملة':q.st=='active'?'جارية '+questPct(id)+'%':'لم تبدأ'+(giver?' — عند '+giver.n+' في '+L[giver.r].n:''))),h('div',{cls:'stat'},'المكافأة: '+rewText(d.rew)),q.st=='active'?B(tr==id?'✔ متتبَّعة':'تتبّع',function(){SV.tracked=id;writeSave();UI.render()},'sm',tr==id):null)});
 return panel('سجل المهام',list.length?h('div',{cls:'grid g2'},list):h('p',{cls:'dim'},'لا توجد مهام في هذا القسم.'),{tabs:tabs([['active','الجارية'],['open','متاحة'],['done','المكتملة']],tab,function(t){UI.arg=t;UI.render()})})};
/* ---------- التحديات ---------- */
SCREENS.challenges=function(){refreshChallenges();function grp(k,title){return[h('h3',null,title),h('div',{cls:'grid g3'},SV[k].list.map(function(c,i){return h('div',{cls:'card'},h('b',null,c.t),h('div',{cls:'dim'},{combat:'تحدي قتال',explore:'تحدي استكشاف',boss:'تحدي زعيم'}[c.cat]),pbar(c.p/c.n*100),h('div',{cls:'dim'},c.p+' / '+c.n),h('div',{cls:'stat'},c.rew.coins+' عملة · '+c.rew.xp+' خبرة · '+c.rew.ess+' أرواح · '+c.rew.ore+' خام'),B(c.claimed?'✔ استُلمت':c.done?'استلم المكافأة':'لم يكتمل',function(){claimCh(k,i);UI.render()},'sm pri',!c.done||c.claimed))}))]}
 var l=loginInfo();return panel('التحديات',[grp('daily','تحديات اليوم'),grp('weekly','تحديات الأسبوع'),h('h3',null,'مكافأة الدخول'),h('div',{cls:'row'},l?B('🎁 استلم مكافأة اليوم '+(l.day+1),function(){claimLogin();UI.render()},'gold'):h('span',{cls:'dim'},'استلمت مكافأة اليوم. سلسلة الأيام: '+SV.login.streak))])};
/* ---------- الإنجازات والإحصائيات والسجلات ---------- */
SCREENS.ach=function(){achCheck();var n=ACH.filter(function(a){return SV.ach[a[0]]}).length;return panel('الإنجازات '+n+'/'+ACH.length,h('div',{cls:'grid g3'},ACH.map(function(a){var g=SV.ach[a[0]];return h('div',{cls:'card'+(g?' eq':' off')},h('b',null,(g?'✦ ':'◇ ')+a[1]),h('div',{cls:'dim'},a[2]))})))};
SCREENS.stats=function(){var s=SV.stats,tot=0;for(var i=0;i<NR;i++)tot+=regionPct(i);var rows=[['وقت اللعب',fmtTime(SV.playtime)],['نسبة إكمال المملكة',Math.round(tot/NR)+'%'],['أعداء مهزومون',s.kills],['من النخبة',s.elite],['زعماء مهزومون',s.bossKills],['مناطق مكتشفة',Object.keys(SV.disc).length+'/9'],['أسرار',Object.keys(SV.secrets).length+'/9'],['صناديق',s.chests],['مجموع العملات',s.coinsTotal],['أعلى سلسلة',s.comboBest],['مهام منجزة',s.quests+'/'+Object.keys(QU).length],['صدّات مثالية',s.parries],['تفاديات مثالية',s.perfects],['تحديات المذابح',s.challenges],['أحداث العالم',s.events],['مرات السقوط',s.deaths],['النقاط',SV.score],['دورة New Game+',SV.ng]];
 return panel('الإحصائيات',h('table',null,rows.map(function(r){return h('tr',null,h('td',null,r[0]),h('td',null,''+r[1]))})))};
var HRX={get ach(){return SV?SV.ach:{}}},SHD=new Proxy({},{get:function(t,k){return SV&&SV.shards[k]}});
function shCount(){return SV?shardCount():0}
Object.defineProperty(window,'sv',{get:function(){if(!SV)return 0;var m=0;for(var i=0;i<NR;i++)if(SV.bosses[i]&&SV.bosses[i].dead)m=i+1;return m},configurable:true});
SCREENS.codex=function(open){if(open!==undefined&&open!==null){var e=CXE[open];var a=e.art&&ART[e.art]?ART[e.art].src:null;return panel(e.t,[a?h('img',{src:a,cls:'cximg'}):null,h('p',null,e.b)])}
 return panel('سجلات المملكة',[h('div',{cls:'summary'},'شظايا الذاكرة: '+shardCount()+' / 9'),h('div',{cls:'grid g4'},CXE.map(function(e,i){var u=false;try{u=!!e.u()}catch(x){}return B(u?e.t:'؟ مغلق',function(){UI.open('codex2',i)},'card',!u)}))])};
SCREENS.codex2=function(i){return SCREENS.codex(i)};
/* ---------- المتاجر والحدادة ---------- */
SCREENS.shop=function(id){var s=SHOPS[id],tab=UI.tab&&UI.tabShop==id?UI.tab:'buy';UI.tabShop=id;UI.tab=tab;var T_=[['buy','شراء'],['sell','بيع']];if(s.smith)T_.push(['smith','ترقية الأسلحة']);if(s.upg)T_.push(['upg','ترقيات الوعاء']);
 var list;
 if(tab=='buy')list=s.goods.map(function(g,i){var x=goodInfo(g),own=!x.cons&&SV.inv[x.id];var price=s.essence&&!x.cons?'◆ '+(x.ess||Math.max(3,Math.round(IT[x.id].p/100)))+' أرواح':x.price+' عملة';return h('div',{cls:'card'},x.cons?[h('b',null,CONS[x.id].n),h('div',{cls:'dim'},CONS[x.id].d+' (لديك '+(SV.cons[x.id]||0)+')')]:itemInfo(x.id),B(x.locked?'🔒 يتطلب هزيمة '+x.need+' زعماء':own?'✔ تملكه':'شراء — '+price,function(){var r=buyGood(id,i);if(r=='poor'){sfx('deny');toast('لا تكفي مواردك','#ff8a8a')}else if(r=='max')toast('وصلت للحد الأقصى','#94a3b8');UI.render()},'sm pri',x.locked||own))});
 else if(tab=='sell'){var ids=Object.keys(SV.cons).filter(function(k){return SV.cons[k]>0}).concat(Object.keys(SV.inv).filter(canSell));list=ids.map(function(k){return h('div',{cls:'card'},CONS[k]?h('b',null,CONS[k].n+' ×'+SV.cons[k]):itemInfo(k),B('بيع — '+sellPrice(k)+' عملة',function(){sell(k);UI.render()},'sm'))})}
 else if(tab=='smith')list=Object.keys(SV.inv).filter(function(i){return IT[i]&&IT[i].s=='weapon'}).map(function(k){var lv=SV.up[k]||0,max=RAR[IT[k].rar].up,c=smithCost(k);return h('div',{cls:'card'},itemInfo(k),h('div',{cls:'dim'},'الترقية '+lv+'/'+max),B(lv>=max?'✔ أقصى ترقية':'رقِّ: '+c.ore+' خام + '+c.coins+' عملة',function(){if(upgradeWeapon(k)=='poor'){sfx('deny');toast('تحتاج خاماً أو عملات أكثر','#ff8a8a')}UI.render()},'sm pri',lv>=max))});
 else list=SH.map(function(o){var m=UP[o.k]>=o.m;return h('div',{cls:'card'},h('b',null,o.n),h('div',{cls:'dim'},UP[o.k]+' / '+o.m),B(m?'✔ مكتملة':'شراء — '+upgPrice(o)+' عملة',function(){if(buyUpg(o.k)=='poor'){sfx('deny');toast('عملات غير كافية','#ff8a8a')}UI.render()},'sm pri',m))});
 return panel(s.n,[h('div',{cls:'summary'},'العملات '+SV.coins+' · الأرواح '+SV.essence+' · الخام '+(SV.cons.ore||0)+(discount()<1?' · خصم 15%':'')),list.length?h('div',{cls:'grid g2'},list):h('p',{cls:'dim'},'لا شيء هنا.')],{tabs:tabs(T_,tab,function(t){UI.tab=t;UI.render()})})};
/* ---------- الحوار والمقعد والمكافأة والموت ---------- */
SCREENS.dialog=function(){var d=DLG[dlg.id],n=d[dlg.node];return h('div',{cls:'dlg'},h('b',{style:'color:'+dlg.n.col},dlg.n.n),h('p',null,n.t),h('div',{cls:'col'},n.o.map(function(o,i){return B(o[0],function(){dlgChoose(i)},'opt')})))};
SCREENS.bench=function(){return h('div',{cls:'panel small'},h('div',{cls:'body'},h('h2',null,'المقعد المضيء'),h('div',{cls:'dim'},'استعدتَ قلوبك وحُفظ تقدمك.'),h('div',{cls:'mgrid'},B('▶ انهض',UI.close,'pri wide'),B('⤳ انتقال سريع',function(){UI.open('map')}),B('⚔ المعدات',function(){UI.open('inventory')}),B('✧ المهارات',function(){UI.open('skills')}),B('⛰ المراحل',function(){UI.open('levels')}),SV.bosses[8]&&SV.bosses[8].dead?B('♛ New Game+',askNG,'gold wide'):null)))};
SCREENS.reward=function(){var r=bossResult;if(!r)return h('div',{cls:'panel small'},h('div',{cls:'body'},B('متابعة',UI.close,'pri')));var d=BOSS[r.id];return h('div',{cls:'panel small'},h('div',{cls:'body'},h('h2',null,'✦ سقط '+d.n),h('div',{cls:'dim'},'الزمن '+r.secs+'ث'+(r.nohit?' · دون أي ضرر ★':'')),h('p',null,'+'+r.coins+' عملة · +'+r.xp+' خبرة · +'+r.ess+' أرواح'),r.ab?h('div',{cls:'card eq'},h('b',null,'قدرة جديدة: '+ABIL[r.ab].n),h('div',null,ABIL[r.ab].d)):null,
  r.items.map(function(id){return h('div',{cls:'card'},itemInfo(id),B(equippedSomewhere(id)?'✔ مجهّز':'جهّز الآن',function(){equip(IT[id].s=='ring'?'ring1':IT[id].s,id);UI.render()},'sm',equippedSomewhere(id)))}),B('متابعة',function(){bossResult=null;UI.close()},'pri wide')))};
SCREENS.dead=function(){return h('div',{cls:'panel small dead'},h('div',{cls:'body'},h('h2',null,'تلاشى القناع'),h('p',{cls:'dim'},'لم تفقد عملاتك ولا تقدمك.'),h('div',{cls:'mgrid'},B('انهض من جديد',function(){respawn();UI.close()},'pri wide'),B('⚔ المعدات',function(){UI.open('inventory')}),B('✧ المهارات',function(){UI.open('skills')}),B('⌂ القائمة',function(){respawn();quitToMenu()},'wide'))))};
/* ---------- القصة ---------- */
var ST={pages:[],pi:0,after:null};
function showStory(art,title,pages,after){ST={art:art,title:title,pages:pages,pi:0,after:after};state='STORY';paused=false;clearInput();UI.stack.length=0;UI.cur=null;UI.open('story')}
function storyAdv(){if(state!='STORY')return;if(ST.pi<ST.pages.length-1){ST.pi++;UI.render()}else{var a=ST.after;ST.after=null;UI.cur=null;uiEl.className='';uiEl.innerHTML='';state='PLAY';paused=false;clearInput();if(a)a()}}
SCREENS.story=function(){return h('div',{cls:'story',style:ST.art?'background-image:linear-gradient(rgba(4,6,12,.6),rgba(4,6,12,.15) 40%,rgba(4,6,12,.96)),url('+ST.art.src+')':'',on:storyAdv},h('h2',null,ST.title),h('div',{cls:'stext'},h('p',null,ST.pages[ST.pi]),h('div',{cls:'dim'},(ST.pi+1)+' / '+ST.pages.length+' — اضغط للمتابعة ▼')))};
/* ---------- الإعدادات ---------- */
SCREENS.settings=function(){function row(l,ctl){return h('div',{cls:'set'},h('span',null,l),ctl)}
 function seg(key,opts,after){return h('div',{cls:'row'},opts.map(function(o){return B(o[1],function(){SET[key]=o[0];saveSet();if(after)after();UI.render()},'sm'+(SET[key]===o[0]?' sel':''))}))}
 function slider(key,min,max,step,after){var v=h('b',null,''+Math.round(SET[key]*100)+'%');var i=h('input',{type:'range',min:min,max:max,step:step,value:SET[key]});i.oninput=function(){SET[key]=+i.value;v.textContent=Math.round(SET[key]*100)+'%';saveSet();if(after)after()};return h('div',{cls:'row'},i,v)}
 var onoff=[[1,'تشغيل'],[0,'إيقاف']];var keyN={left:'يسار',right:'يمين',up:'أعلى',down:'أسفل',jump:'قفز',atk:'ضرب',heavy:'ضربة ثقيلة',dash:'اندفاع',parry:'صدّ',special:'قدرة السلاح',heal:'روح (تعويذة/شفاء)',interact:'تفاعل',item:'استخدام قارورة',map:'الخريطة',inv:'المعدات',pause:'إيقاف',ult:'الضربة القصوى'};
 var ta=h('textarea',{rows:3,placeholder:'ألصق هنا نص الحفظ للاستيراد'});
 return panel('الإعدادات',[h('h3',null,'الصوت'),row('الموسيقى',slider('vm',0,1,.05,applyVol)),row('المؤثرات',slider('vs',0,1,.05,applyVol)),row('كتم الكل',B(muted?'🔇 مكتوم':'🔊 مفعّل',function(){toggleMute();UI.render()},'sm')),
  h('h3',null,'اللعب'),row('الصعوبة',seg('df',[[0,'سهل'],[1,'عادي'],[2,'صعب']],refreshStats)),row('جودة المؤثرات',seg('q',[['auto','تلقائية'],[0,'عالية'],[1,'متوسطة'],[2,'منخفضة']],applyQ)),row('اهتزاز الشاشة',seg('shk',onoff)),row('أرقام الضرر',seg('nums',onoff)),row('الخريطة المصغرة',seg('minimap',onoff)),row('متتبع المهمة',seg('tracker',onoff)),
  h('h3',null,'اللمس'),row('حجم الأزرار',slider('btn',.7,1.35,.05)),row('حساسية العصا',slider('sens',.6,1.8,.1)),row('المنطقة الميتة',slider('dead',.08,.45,.01)),row('الاهتزاز',seg('vib',onoff)),row('أماكن الأزرار',h('div',{cls:'row'},B('تخصيص بالسحب',function(){UI.open('layout')},'sm pri'),B('الافتراضي',function(){SET.layout={};saveSet();toast('أعيدت أماكن الأزرار','#8cffb0')},'sm'))),
  h('h3',null,'لوحة المفاتيح'),h('div',{cls:'grid g3'},Object.keys(DEF_KEYS).map(function(a){return row(keyN[a],B(SET.keys[a].replace('Key','').replace('Arrow',''),function(ev){ev.target.textContent='اضغط مفتاحاً…';UI.capture=function(code){UI.capture=null;if(code!='Escape'||a=='pause'){for(var k in SET.keys)if(SET.keys[k]==code&&k!=a)SET.keys[k]=SET.keys[a];SET.keys[a]=code;saveSet()}UI.render()}},'sm'))})),
  h('div',{cls:'dim'},'بدائل ثابتة: WASD للحركة، Z ضرب، V ضربة ثقيلة، X أو Shift اندفاع، C شفاء، M كتم. الفأرة: يسار ضرب، يمين صدّ.'),B('استعادة المفاتيح الافتراضية',function(){SET.keys={};for(var k in DEF_KEYS)SET.keys[k]=DEF_KEYS[k];saveSet();UI.render()},'sm'),
  h('h3',null,'نسخ الحفظ'),h('div',{cls:'row'},B('تصدير الخانة الحالية',function(){if(!SV){toast('لا يوجد حفظ','#ff8a8a');return}writeSave();ta.value=exportSave(slot);ta.select();try{document.execCommand('copy');toast('نُسخ نص الحفظ','#8cffb0')}catch(e){}},'sm'),[0,1,2].map(function(i){return B('استيراد إلى خانة '+(i+1),function(){try{importSave(i,ta.value);toast('تم الاستيراد إلى الخانة '+(i+1),'#8cffb0');if(SV&&slot==i&&state=='MENU')loadSlot(i);else if(SV&&slot==i){loadSlot(i);state='MENU';UI.stack.length=0;UI.cur=null;UI.open('menu')}}catch(e){toast('نص غير صالح','#ff8a8a')}},'sm')})),ta,saveWarn?h('p',{style:'color:#ff8a8a'},saveWarn):null])};
/* ---------- محرر أماكن الأزرار ---------- */
SCREENS.layout=function(){var wrap=h('div',{cls:'layout'});var R=BR();
 function add(id,label,r,pos){var e=h('div',{cls:'lb','data-id':id,style:'width:'+r*2+'px;height:'+r*2+'px;left:'+(pos.x-r)+'px;top:'+(pos.y-r)+'px'},label);
  e.onpointerdown=function(ev){ev.preventDefault();e.setPointerCapture(ev.pointerId);var move=function(m){var x=clamp(m.clientX,r,innerWidth-r),y=clamp(m.clientY,r,innerHeight-r);e.style.left=(x-r)+'px';e.style.top=(y-r)+'px';SET.layout[id]={x:x/innerWidth,y:y/innerHeight}};e.onpointermove=move;e.onpointerup=function(){e.onpointermove=null;saveSet()}};wrap.appendChild(e)}
 for(var id in BTN_DEF){var b=btnPos(id);add(id,BTN_DEF[id].l,b.r,b)}add('stick','عصا',SR(),defStick());
 wrap.appendChild(h('div',{cls:'lbar'},h('span',null,'اسحب الأزرار إلى أماكنها'),B('الافتراضي',function(){SET.layout={};saveSet();UI.render()},'sm'),B('حفظ ورجوع',function(){saveSet();UI.back()},'sm pri')));return wrap};

/* ===== MAP: خريطة المملكة والمناطق مع ضباب وتكبير وانتقال سريع ===== */
var MAP={z:0,x:0,y:0,cv:null,cx:null,sel:null,w:0,h:0,dpr:1,ptr:{},moved:0,legend:false};
function mapFit(r){if(r===undefined){MAP.z=Math.min(MAP.w/(3*RW),MAP.h/(3*RH))*.97;MAP.x=1.5*RW;MAP.y=1.5*RH}else{MAP.z=Math.min(MAP.w/RW,MAP.h/RH)*.96;MAP.x=rox(r)+RW/2;MAP.y=roy(r)+RH/2}}
SCREENS.map=function(){var c=h('canvas',{cls:'mapc'}),info=h('div',{cls:'minfo'});MAP.cv=c;MAP.info=info;MAP.sel=null;
 var el=h('div',{cls:'mapwrap'},c,h('div',{cls:'mbar'},B('‹ رجوع',UI.back,'sm'),B('+',function(){mapZoom(1.4)},'sm'),B('−',function(){mapZoom(1/1.4)},'sm'),B('المملكة',function(){mapFit();mapDraw()},'sm'),B('منطقتي',function(){mapFit(cur);mapDraw()},'sm')),info);
 setTimeout(function(){if(UI.cur!='map')return;MAP.dpr=Math.min(2,devicePixelRatio||1);var r=c.getBoundingClientRect();MAP.w=r.width;MAP.h=r.height;c.width=r.width*MAP.dpr;c.height=r.height*MAP.dpr;MAP.cx=c.getContext('2d');mapFit(cur);mapDraw();mapInfo()},0);
 c.onpointerdown=function(e){c.setPointerCapture(e.pointerId);MAP.ptr[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(MAP.ptr).length==1)MAP.moved=0};
 c.onpointermove=function(e){var p=MAP.ptr[e.pointerId];if(!p)return;var ids=Object.keys(MAP.ptr);if(ids.length>=2){var o=MAP.ptr[ids[0]==e.pointerId?ids[1]:ids[0]];var d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d0>10)mapZoom(d1/d0);MAP.moved=99}else{MAP.x-=(e.clientX-p.x)/MAP.z;MAP.y-=(e.clientY-p.y)/MAP.z;MAP.moved+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y);mapDraw()}p.x=e.clientX;p.y=e.clientY};
 c.onpointerup=c.onpointercancel=function(e){delete MAP.ptr[e.pointerId];if(e.type=='pointerup'&&MAP.moved<8){var r=c.getBoundingClientRect(),wx=(e.clientX-r.left-MAP.w/2)/MAP.z+MAP.x,wy=(e.clientY-r.top-MAP.h/2)/MAP.z+MAP.y;mapPick(wx,wy)}};
 c.onwheel=function(e){e.preventDefault();mapZoom(e.deltaY<0?1.2:1/1.2)};return el};
function mapZoom(f){MAP.z=clamp(MAP.z*f,Math.min(MAP.w/(3*RW),MAP.h/(3*RH))*.8,.6);mapDraw()}
function mapPick(x,y){if(x<0||y<0||x>=3*RW||y>=3*RH)return;var r=regionAt(x,y);if(!SV.disc[r]){MAP.sel=null;mapInfo('منطقة غير مكتشفة.');return}MAP.sel=r;mapDraw();mapInfo()}
function mapInfo(msg){var el=MAP.info;el.innerHTML='';var r=MAP.sel;if(msg){el.appendChild(h('span',null,msg));return}if(r===null){el.appendChild(h('span',{cls:'dim'},'المس منطقة لرؤية تفاصيلها والانتقال إليها · ◆ أنت · ⌂ مقعد · ◈ متجر · ☻ شخصية · ❗ مهمة · ☠ زعيم · ▣ صندوق · 🔒 باب'));return}
 var bossD=SV.bosses[r]&&SV.bosses[r].dead;el.appendChild(h('span',null,h('b',null,L[r].n),' — إكمال '+regionPct(r)+'% · '+BOSS[r].n+(bossD?' ✔':'')+(SV.shards[r]?' · شظية ✔':'')+(SV.secrets['cave'+r]?' · سرّ ✔':'')));
 el.appendChild(B('⤳ انتقال سريع',function(){if(boss&&boss.active){toast('لا يمكن الانتقال أثناء قتال زعيم','#ff8a8a');return}if(travelTo(r))UI.close()},'sm pri'))}
function mapDraw(){var g=MAP.cx;if(!g||UI.cur!='map')return;var z=MAP.z,i,j,r;g.setTransform(MAP.dpr,0,0,MAP.dpr,0,0);g.fillStyle='#03050a';g.fillRect(0,0,MAP.w,MAP.h);g.translate(MAP.w/2-MAP.x*z,MAP.h/2-MAP.y*z);
 function R(x,y,w,h_,c){g.fillStyle=c;g.fillRect(x*z,y*z,Math.max(1,w*z),Math.max(1,h_*z))}
 function ic(t,x,y,c,s){g.font='bold '+(s||13)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x*z,y*z)}
 for(r=0;r<NR;r++){var ox=rox(r),oy=roy(r);g.strokeStyle=SV.disc[r]?L[r].e:'#1c2438';g.lineWidth=MAP.sel===r?3:1;g.globalAlpha=MAP.sel===r?1:.45;g.strokeRect(ox*z+1,oy*z+1,RW*z-2,RH*z-2);g.globalAlpha=1;
  for(j=0;j<CY_;j++)for(i=0;i<CX_;i++)if(cellSeen(r,i,j))R(ox+i*CELL_W,oy+j*CELL_H,CELL_W+1/z,CELL_H+1/z,L[r].b)}
 var S_=W_.solids;for(i=0;i<S_.length;i++){var s=S_[i];if(s.invis||!solidActive(s)||s.t=='door'||s.x0!==undefined)continue;var col=s.t=='gate'?'#ff6b6b':s.t=='barrier'?'#b47bff':s.climb?'#c5a6ff':s.t=='break'?'#ffe9a8':L[s.reg].e;
  var n=Math.max(1,Math.ceil(s.w/CELL_W));for(j=0;j<n;j++){var sx=s.x+j*s.w/n,sw=s.w/n;if(seenAt(sx+sw/2,clamp(s.y+2,0,3*RH-1))||s.t=='gate'&&seenAt(sx,s.y+s.h/2))R(sx,s.y,sw+1/z,s.h,col)}}
 function seen(x,y){return seenAt(x,y-20)}
 var big=z>.06;
 for(r=0;r<NR;r++){if(!SV.disc[r]){ic('؟',rox(r)+RW/2,roy(r)+RH/2,'#475569',18);continue}ic(L[r].n,rox(r)+RW/2,roy(r)+150,'#f1f5f9',big?14:clamp(z*RW*.085,8,13));if(SV.bosses[r]&&SV.bosses[r].dead)ic('✔',rox(r)+RW/2,roy(r)+400,'#8cffb0',15)}
 W_.benches.forEach(function(b){if(SV.disc[b.reg])ic('⌂',b.x,b.y-60,'#ffe9a8',big?18:13)});
 W_.arenas.forEach(function(a){if(SV.disc[a.reg]&&(seen(a.x+a.w/2,a.G)||!a.opt)&&bossAvailable(a.boss))ic('☠',a.x+a.w/2,a.G-120,SV.bosses[a.boss]&&SV.bosses[a.boss].dead?'#64748b':'#ff6b6b',big?18:12)});
 W_.npcs.forEach(function(n){if(!seen(n.x,n.y))return;var q=false;for(var id in SV.quests){var Qd=SV.quests[id];if(Qd.st=='active'){var st=QU[id].steps[Qd.step];if(st&&st[0]=='talk'&&st[1]==n.d.id)q=true}}if(q)ic('❗',n.x,n.y-90,'#ffd23f',14);else if(big)ic(n.d.shop?'◈':'☻',n.x,n.y-60,n.d.col,13)});
 var compass=ST_.compass;W_.chests.forEach(function(c){if(!SV.chests[c.id]&&(seen(c.x,c.y)&&!hidden(c.x,c.y-4)||compass&&SV.disc[c.reg]))ic('▣',c.x,c.y-30,'#ffd23f',big?13:8)});
 if(big){W_.altars.forEach(function(a){if(seen(a.x,a.y))ic('⚔',a.x,a.y-50,SV.flags['trial_'+a.reg]?'#8cffb0':'#ff9a9a',13)});W_.shards.forEach(function(s){if(!SV.shards[s.reg]&&seen(s.x,s.y+30))ic('✦',s.x,s.y,'#eaf6ff',14)});
  W_.secrets.forEach(function(s){if(SV.secrets[s.id])ic('✧ سرّ',s.x+s.w/2,s.y+90,'#d4b3ff',12)});W_.doors.forEach(function(d){if(!gateOpen(d.req)&&seenAt(d.x,d.y))ic('🔒',d.x,d.y,'#ff8a8a',14)})}
 ic('◆',P.x+12,P.y,'#fff',18);g.beginPath();g.arc((P.x+12)*z,P.y*z,11,0,6.3);g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
addEventListener('resize',function(){if(UI.cur=='map'||UI.cur=='layout')setTimeout(function(){if(UI.cur=='map'||UI.cur=='layout')UI.render()},60)});

/* ================================================================
   توسعة «ما وراء الرماد» — وحدات منفصلة فوق محرك اللعبة الأصلي
   10 البيانات · 20 العالم · 30 الأعداء · 40 الزعماء · 50 الموسيقى · 60 الأنظمة
   ================================================================ */
/* ===== X10: البيانات ===== */
function wrapFn(base,f){return function(){return f.apply(this,[base].concat([].slice.call(arguments)))}}
function bossDead(i){return!!(SV&&SV.bosses[i]&&SV.bosses[i].dead)}
/* ---------- المناطق ٧ و٨ و٩ ---------- */
L[6].mc='tide';L[7].mc='mirror';L[8].mc='void';L[6].bn='فارس الرماد';L[7].bn='سيدة المرايا';L[8].bn='الملك المجهول';
/* ---------- أعداء جدد ---------- */
EN.div={n:'غطّاس الرماد',hp:42,v:2.3,dmg:1,w:32,h:34,xp:22,c:8};
EN.hrp={n:'صيّاد المرساة',hp:58,v:1.1,dmg:1,w:34,h:46,xp:26,c:10};
EN.mir={n:'راقصة المرآة',hp:50,v:1.6,dmg:1,w:26,h:48,xp:28,c:11};
EN.eye={n:'عين الصمت',hp:46,v:1,dmg:1,w:36,h:34,xp:28,c:11,fly:1};
EN.hal={n:'حارس العرش',hp:95,v:1.1,dmg:1,w:36,h:58,xp:40,c:16};
EN.dum={n:'دمية التدريب',hp:1e6,v:0,dmg:0,w:30,h:48,xp:0,c:0};
WEAK.div=['down','الضرب من فوق عند خروجه'];WEAK.hrp=['dashatk','ضربة الاندفاع'];WEAK.mir=['back','الضرب من الخلف'];WEAK.eye=['up','الضرب للأعلى'];WEAK.hal=['heavy','الضربة الثقيلة'];
REG_EN[6]=['div','hrp','h','b','p'];REG_EN[7]=['mir','g','l','j','mir'];REG_EN[8]=['eye','hal','k','m','g'];
/* ---------- عناصر جديدة ---------- */
it('w_scepter','weapon','صولجان الملك المجهول','mythic',0,'عصا الكسوف. الضربة الأخيرة تفتح هالة فراغ، ومداها هو الأطول بين الأسلحة الثقيلة.',{energyHit:4,spellDmg:.2},{dmg:24,cd:20,reach:124,kb:10,combo:3,snd:'s_silence',col:'#b98cff',nova:1,soul:1});
it('s_void','spell','ثقب الصمت','mythic',0,'يفتح ثقباً أسود أمامك يجذب الأعداء ويسحقهم.',{},{cost:50,snd:'s_nova'});
it('r_tide','ring','خاتم المدّ','epic',0,'مقاومة 40% للضربات الثقيلة و+6% سرعة.',{heavyRes:.4,move:.06});
it('x_truth','relic','وجه المرآة الصادقة','legendary',0,'+12% ضرر، نافذة صدّ أطول، وتفادٍ مثالي أسهل.',{dmg:.12,parry:3,perfect:3});
it('m_name','mask','قناع الاسم المستعاد','mythic',0,'لم تعد فارغاً: +2 قلب، +15% ضرر، +20% خبرة.',{hp:2,dmg:.15,xpMult:.2});
RELICS.push('x_truth');
WSHAPE.w_scepter={k:'staff',len:38,c:'#d9c8ff',g:'#a05cff',aura:1};
WCLASS.w_scepter=WCLASS.w_silence;
/* ---------- الزعماء ---------- */
(function(){var b=BOSS[6];b.n='فارس الرماد';b.w=70;b.h=104;b.hp=1080;b.sub='قبطان السفينة التي لم تُبحر';
 b.ph=[['aSwing','charge','aThrow','leap'],['aSwing','tide','geyser','aThrow','charge'],['tide','geyser','aSwing','aThrow','leap','rain']];
 b=BOSS[7];b.n='سيدة المرايا';b.w=48;b.h=104;b.hp=1180;b.sub='مَن كسرت وجهها كي ترى';
 b.ph=[['waltz','fan','half'],['reflect','laser','waltz','half'],['laser','waltz','reflect','half','fan','laser']];
 b=BOSS[8];b.n='الملك المجهول';b.w=60;b.h=146;b.fly=0;b.hp=2000;b.sub='The Hollow King — آخر من يذكر الأسماء';
 b.ph=[['sweep','kstep','kslam','orbs'],['hands','sweep','spears','kstep','eclipse'],['hole','kstep','spears','hands','kslam','eclipse','sweep']];
 b.items=['m_heart','x_crown','w_scepter'];b.xp=1500;b.coins=600;b.ess=14;
 ['حارس العتبة الأولى','إبرة الحدود','مَن يجمع ما نُسي','ما يراه البلّور لا يُنسى','عينٌ أكلت أسماءها','متعبٌ لا شرير','','','','مَن يمشي خلفك','الحلم الذي يتنفس','كل ما نسيتَه صار له'].forEach(function(s,i){if(s)BOSS[i].sub=s})})();
STORY[6].bq='أنا قبطان هذا الميناء. لا أحد يُبحر... لا أحد يصل.';
STORY[7].bq='انظر جيداً. أيّنا الانعكاس؟';
STORY[8].bq='حملتُ أسماءهم جميعاً حتى نسيتُ اسمي. فمن يحمل اسمي أنا؟';
STORY[6].ep=['انطفأ الفرن في صدر القبطان، وهدأ المدّ. سفينة واحدة انطلقت من الميناء... بلا بحّار.'];
STORY[8].ep=['سقط القناع الملكي. تحته لم يكن وجهٌ، بل آلاف الهمسات — كل اسمٍ أُخذ من المملكة.','التاج عند قدميك الآن. ما زال دافئاً.'];
CXE.forEach(function(e){if(e.t=='ملكة الانعكاس')e.t='سيدة المرايا';if(e.t=='حارس الرماد')e.t='فارس الرماد';if(e.t=='قلب المملكة'){e.t='الملك المجهول';e.b='كان ملكاً طويل القامة بقناعٍ ملكيّ وتاجٍ نما حتى التحم بقرنيه. حين بدأ الوهج يأكل الأسماء، خبّأها كلها في عباءته السوداء... ومع كل اسمٍ أضافه نسي حرفاً من اسمه. لم يعد يذكر سوى أن عليه ألّا يترك التاج.'}
 if(e.t=='فارس الرماد')e.b='قبطان الميناء الذي أمر بإحراق السفن كي لا يُحمل أحدٌ بعيداً. صدره فرنٌ لم ينطفئ، ومرساته آخر ما بقي من سفينته. المدّ الرمادي يرتفع بأنفاسه.';
 if(e.t=='سيدة المرايا')e.b='سيدة الحدائق التي أحاطت نفسها بمرايا تُجمّلها، حتى التقت المرآة الوحيدة الصادقة فكسرتها بوجهها. نصف وجهها خزف، ونصفه مرآة ترى فيها نفسك أنت.';
 if(e.art=='endtrue')e.art='endt'});
/* مدخلات سجلات جديدة */
CXE.push({t:'غطّاسو الرماد',art:'bg6',u:function(){return F('weak_div')||SV.stats.kills>150},b:'عمّال الميناء الذين حاولوا الهرب سباحةً. لم يصلوا إلى الجهة الأخرى قط، لكنهم لم يتوقفوا عن المحاولة.'},
{t:'المرايا الثلاث الصادقة',art:'bg7',u:function(){return F('truth')},b:'ثلاث مرايا لم تُجامل أحداً. من يقف أمامها كلها لا يرى نفسه أجمل ولا أقبح — يراها كما يتذكره الآخرون.'},
{t:'محارق الأسماء',art:'bg8',u:function(){return F('names3')},b:'كان لكل ميتٍ في المملكة شعلة تحمل اسمه. حين أُطفئت، لم يمت أحدٌ من جديد... لكن لم يعد أحدٌ حيّاً تماماً.'},
{t:'الدورة',art:'ch8',u:function(){return F('end_crown')||F('end_break')||F('end_name')},b:'كل ملكٍ مجهول كان فارساً ذات مرة. وكل فارسٍ يرفع التاج يظن أنه الأول.'});
/* ---------- شخصيات ومهام المناطق الجديدة ---------- */
NPC.push({id:'keeper6',r:6,x:680,n:'سَنا حارسة المنارة',col:'#ffd9a0'},{id:'nameless',r:8,x:2860,n:'الذي بلا اسم',col:'#d4b3ff'},{id:'glass',r:7,x:680,n:'طفل الزجاج',col:'#b8fff6',small:1});
qu('q_beacon','side','ضوءٌ لمن لا يصل','المنارة فوق الرصيف الشرقي مطفأة منذ الحريق. أشعلها كي يعرف الغرقى أين الشاطئ.',[['flag','beacon',1,'تسلّق المنارة وأشعلها'],['talk','keeper6',1,'عد إلى سَنا']],{xp:520,coins:260,items:['r_tide']},{giver:'keeper6'});
qu('q_truth','explore','ثلاث مرايا لا تكذب','طفل الزجاج يبحث عن المرايا الصادقة الثلاث في الحدائق.',[['flag','truth',1,'قف أمام المرايا الصادقة الثلاث'],['talk','glass',1,'أخبر طفل الزجاج']],{xp:600,coins:260,items:['x_truth']},{giver:'glass'});
qu('q_names','side','محارق الأسماء','ثلاث محارق مطفأة تُبقي باب العرش مغلقاً.',[['flag','names3',1,'أشعل محارق الأسماء الثلاث'],['talk','nameless',1,'عد إلى الذي بلا اسم']],{xp:750,coins:300,items:['s_void']},{giver:'nameless'});
QU.m7.steps[1][3]='اهزم فارس الرماد في الحوض الجاف';QU.m8.steps[1][3]='اهزم سيدة المرايا تحت الحديقة';QU.m9.steps[1][3]='أشعل المحارق وواجه الملك المجهول';
DLG.keeper6={start:function(){return Q('q_beacon').st=='done'?'done':F('beacon')?'lit':'a'},
a:{t:'كنتُ أُشعلها كل ليلة. ثم أمر القبطان بإحراق السفن، ولم يعد هناك من أُضيء له.',o:[['سأشعلها أنا.',null,['quest:q_beacon','talk']],['ما هذا المدّ؟','tide'],['لاحقاً.',null]]},
tide:{t:'الرماد يتنفس. حين تسمع البوق اصعد: المدّ يرتفع حتى حافة الرصيف. لكنه يرفع القوارب معه... وهذا مفيد لمن لا يخاف.',o:[['فهمت.','a']]},
lit:{t:'أراها! لأول مرة منذ... هل هناك شراعٌ في الأفق؟ أم أنني أحلم؟',o:[['ليس حلماً.',null,['talk']]]},
done:{t:'سأبقى هنا. قد يصل أحدٌ متأخراً.',o:[['سيصلون.',null]]}};
DLG.glass={start:function(){return Q('q_truth').st=='done'?'done':F('truth')?'found':'a'},
a:{t:'كل المرايا هنا تقول إنني وسيم. ثلاثٌ فقط تقول الحقيقة، ولا أحد يزورها.',o:[['سأجدها.',null,['quest:q_truth','talk']],['كيف أعبر الزجاج؟','how'],['وداعاً.',null]]},
how:{t:'اضرب المرآة الواقفة فتنقلب الحديقة: ما كان صلباً يصير صورة، وما كان صورة يصير صلباً.',o:[['مفهوم.','a']]},
found:{t:'ماذا قالت لك؟ ...لا، لا تخبرني. وجهك يكفي.',o:[['تفضّل.',null,['talk']]]},
done:{t:'صرتُ أحب وجهي قليلاً.',o:[['وأنا أيضاً.',null]]}};
DLG.nameless={start:function(){return Q('q_names').st=='done'?'done':F('names3')?'lit':'a'},
a:{t:'كان لي اسم. إنه في عباءته الآن، مع البقية. الباب لن يُفتح ما دامت المحارق مطفأة.',o:[['سأشعلها.',null,['quest:q_names','talk']],['أين هي؟','where'],['وداعاً.',null]]},
where:{t:'واحدة غرباً حيث تتساقط الحجارة. واحدة شرقاً على الجزيرة العالية. والثالثة حيث يخفّ وزنك.',o:[['سأجدها.','a']]},
lit:{t:'سمعتُه! للحظة... سمعتُ أحداً يناديني.',o:[['خذ وقتك.',null,['talk']]]},
done:{t:'إن جلستَ على ذلك العرش فلا تنسَ أن تنهض.',o:[['لن أنسى.',null]]}};
SLOTS.mask=SLOTS.mask;
/* ===== X20: العالم — ثلاث مناطق مصممة يدوياً، لكل منها هندستها وآليتها ===== */
var DYN=[],SEAS=[],VENTS=[],LOWG=[],VOIDS=[],MIRS=[],RIFTS=[],ACT_=[],LABELS=[];
var MIR={ph:0,cd:0,fx:0},TIDE={lv:1010,c:0,s:0};
function hashSpan(s,x0,y0,x1,y1){for(var i=x0/HC_|0;i<=(x1/HC_|0);i++)for(var j=y0/HC_|0;j<=(y1/HC_|0);j++){var k=hkey(i,j),a=HASH[k]=HASH[k]||[];if(a.indexOf(s)<0)a.push(s)}}
/* منصة متحركة: x0 معرّف كي يحملها محرك اللاعب ولا تُرسم مع الثوابت */
function addDyn(s,box){s.x0=s.x;s.dx=0;s.dy=0;s.t='oneway';DYN.push(s);W_.solids.push(s);hashSpan(s,box[0],box[1],box[2],box[3]);return s}
var baseBuild=buildWorld;
buildWorld=function(){DYN=[];SEAS=[];VENTS=[];LOWG=[];VOIDS=[];MIRS=[];RIFTS=[];ACT_=[];LABELS=[];baseBuild();
 W_.movers.forEach(function(m){hashSpan(m,m.x0-m.range,m.y,m.x0+m.range+m.w,m.y+m.h)})};
var baseSolidActive=solidActive;
solidActive=function(s,o){if(s.off)return false;if(s.ph!==undefined&&s.ph!==MIR.ph&&!bossDead(7))return false;return baseSolidActive(s,o)};
var baseGateOpen=gateOpen;gateOpen=function(g){if(g=='names3')return!!F('names3')||bossDead(8);return baseGateOpen(g)};
var baseGen=genRegion;
genRegion=function(i,links){if(i<6)return baseGen(i,links);var K=genFrame(i,links);[gen6,gen7,gen8][i-6](K)};
/* إطار مشترك: السقف والجدران والبوابات فقط */
function genFrame(i,links){var ox=rox(i),oy=roy(i),K={i:i,ox:ox,oy:oy,n:0};
 K.S=function(x,y,w,h,t,e){var s={x:ox+x,y:oy+y,w:w,h:h,t:t||'solid',reg:i};if(e)for(var q in e)s[q]=e[q];return addSolid(s)};
 K.H=function(x,y,w,h,k){W_.haz.push({x:ox+x,y:oy+y,w:w,h:h,kind:k,reg:i})};
 K.C=function(x,y,k,e){chest(ox+x,oy+y,i+k,i,e)};
 K.E=function(t,x,y,cave){W_.spawns.push({x:ox+x,y:oy+y,t:t,reg:i,id:i+'s'+(K.n++),cave:!!cave})};
 K.coins=function(x,y,n,dx,dy){for(var k=0;k<n;k++)W_.coins.push({id:i+'_x'+x+'_'+y+'_'+k,x:ox+x+k*dx,y:oy+y+k*(dy||0),reg:i})};
 K.act=function(o){o.x+=ox;o.y+=oy;o.reg=i;ACT_.push(o)};
 K.npcs=function(y){NPC.forEach(function(n){if(n.r==i)W_.npcs.push({x:ox+n.x,y:oy+y,d:n,reg:i})})};
 var S=K.S,Lk=linkOf(i,'L',links),R=linkOf(i,'R',links),U=linkOf(i,'U',links),D=linkOf(i,'D',links);
 if(U){S(0,0,2250,40);S(2550,0,2250,40)}else S(0,0,4800,40);
 if(D){S(0,1340,2250,60);S(2550,1340,2250,60)}else S(0,1340,4800,60);
 [[0,Lk],[4770,R]].forEach(function(w){var x=w[0],l=w[1];if(l){S(x,40,30,660);S(x,960,30,380);if(l.g){S(x,700,30,200,'gate',{req:l.g,link:l.id});W_.doors.push({x:ox+x+15,y:oy+800,req:l.g,to:l.a==i?l.b:l.a,reg:i})}}else S(x,40,30,1300)});
 if(D){if(D.g=='ab:pound'){/* أرضية متشققة تُحطَّم بالضربة الأرضية — بلا بوابة سفلية مستحيلة الفتح */}else{S(2250,900,300,14,'oneway',{lid:1});if(D.g)S(2250,1340,300,60,'gate',{req:D.g,link:D.id})}if(D.g)W_.doors.push({x:ox+2400,y:oy+880,req:D.g,to:D.a==i?D.b:D.a,reg:i,down:1})}
 if(U&&U.g)W_.doors.push({x:ox+2400,y:oy+880,req:U.g,to:U.a==i?U.b:U.a,reg:i,up:1});
 return K}
function mkArena(K,x,w,G,o){var a={boss:K.i,reg:K.i,x:K.ox+x,G:K.oy+G,w:w,active:false,trig:K.ox+(o.trig||x+100)};if(o.ymin)a.ymin=K.oy+o.ymin;if(o.flip)a.flip=1;a.sp={x:K.ox+o.sx,y:K.oy+o.sy};W_.arenas.push(a);return a}

/* ---------- المنطقة ٧: مرافئ الرماد — مدّ متحرك، قوارب، رافعات، منارة ---------- */
function gen6(K){var S=K.S,ox=K.ox,oy=K.oy;
 S(30,900,870,440);SEAS.push({x:ox+900,w:1230,reg:6},{x:ox+2900,w:100,reg:6},{x:ox+3180,w:110,reg:6});
 /* السفينة الغارقة: السطح والعنبر المخفي */
 S(1230,850,300,30,'solid',{ship:1});S(1530,850,110,30,'break',{id:'cave6',secret:'cave6'});S(1640,850,260,30,'solid',{ship:1});
 S(1230,880,30,330,'solid',{ship:1});S(1870,880,30,330,'solid',{ship:1});S(1230,1210,670,40,'solid',{ship:1});
 S(1530,945,110,12,'oneway');S(1420,1030,110,12,'oneway');S(1300,1120,120,12,'oneway');
 W_.secrets.push({id:'cave6',n:'عنبر السفينة الغارقة',reg:6,x:ox+1260,y:oy+910,w:610,h:300});
 K.C(1820,1210,'c');W_.notes.push({id:'n6',x:ox+1700,y:oy+1210,text:NOTES[6],reg:6});K.E('div',1500,1210,1);
 S(1190,930,40,12,'oneway');S(1900,930,40,12,'oneway');
 S(1420,470,18,300,'solid',{climb:1});S(1350,455,170,12,'oneway');S(1560,640,150,12,'oneway',{sail:1});S(1190,590,130,12,'oneway',{sail:1});S(1740,520,120,12,'oneway',{sail:1});
 K.C(1490,455,'k',{hint:'claw'});W_.shards.push({x:ox+1800,y:oy+484,reg:6});
 [[935,90],[1080,95],[1955,110]].forEach(function(b,n){var s=addDyn({x:ox+b[0],y:oy+1000,w:b[1],h:14,kind:'barge',reg:6,sink:0,n:n},[ox+b[0],oy+820,ox+b[0]+b[1],oy+1180])});
 /* الرصيف الأوسط وساحة الرافعات */
 S(2130,900,770,440);S(3000,900,180,440);S(3290,900,130,440);
 S(2620,560,130,14,'oneway');S(2660,700,90,14,'oneway');
 [[2860,330,270,1.5],[3060,250,300,0]].forEach(function(c){addDyn({x:ox+c[0]-45,y:oy+c[1]+c[2],w:90,h:14,kind:'crate',px:ox+c[0],py:oy+c[1],len:c[2],ph_:c[3],reg:6},[ox+c[0]-c[2]-50,oy+c[1],ox+c[0]+c[2]+50,oy+c[1]+c[2]+20])});
 VENTS.push({x:ox+2790,y:oy+900,w:56,h:330,per:300,on:130,ph:0,reg:6},{x:ox+3310,y:oy+900,w:56,h:400,per:340,on:150,ph:120,reg:6});
 S(3190,520,220,14);S(3190,400,220,14);S(3396,414,14,106);S(3190,414,14,106,'barrier');K.C(3340,520,'a',{hint:'soul'});K.C(3300,400,'j');K.H(2990,470,30,30,'thorn');
 K.C(2720,900,'g');
 /* الحوض الجاف: قاعة الزعيم تحت الجسر */
 S(3420,900,110,14,'oneway',{plank:1});S(3530,900,1240,30);S(3420,1240,1010,100);
 [980,1070,1160].forEach(function(y){S(3430,y,90,12,'oneway')});
 var a=mkArena(K,3560,840,1240,{trig:3670,ymin:940,sx:3345,sy:900});S(3530,930,30,310,'door',{arena:a});S(4400,930,370,310);
 S(3680,1130,120,14,'oneway',{arena:1});S(3920,1045,120,14,'oneway',{arena:1});S(4160,1130,120,14,'oneway',{arena:1});
 W_.statues.push({x:ox+3380,y:oy+900,boss:6,reg:6});
 /* المنارة */
 S(3960,380,20,430);S(4170,380,20,430);[[3980,800],[4090,705],[3980,610],[4090,515],[3980,425]].forEach(function(p){S(p[0],p[1],80,12,'oneway')});
 S(3930,366,290,14,'oneway');K.act({x:4075,y:366,id:'beacon',l:'أشعل المنارة',show:function(){return!F('beacon')},fn:function(){setFlag('beacon');sfx('legend');shake=8;burst(ox+4075,oy+300,'#ffd9a0',70,9);toast('المنارة تضيء الميناء من جديد — هدأ المدّ قليلاً','#ffd9a0');gainXP(200);writeSave('beacon')}});
 K.C(4660,900,'h');W_.pads.push({x:ox+4420,y:oy+900,reg:6});S(4500,770,150,14,'oneway');
 W_.benches.push({x:ox+360,y:oy+900,reg:6});K.npcs(900);W_.altars.push({x:ox+840,y:oy+900,reg:6,id:'alt6'});
 K.coins(950,960,4,60);K.coins(1580,600,3,40);K.coins(3990,760,2,30);K.coins(4540,740,3,35);K.coins(1300,1170,6,60);
 [['div',2350,900],['hrp',2200,900],['h',2640,900],['b',1650,850],['hrp',1780,850],['div',3080,900],['b',3080,700],['f',2000,900],['div',3700,900],['p',3860,900],['hrp',4300,900],['div',4560,900],['f',1100,800],['h',1330,850]].forEach(function(e){K.E(e[0],e[1],e[2])})}

/* ---------- المنطقة ٨: حدائق المرايا — مستوى متناظر وانقلاب الانعكاس ---------- */
function gen7(K){var S=K.S,ox=K.ox,oy=K.oy;
 function both(x,y,w,h,t,e){S(x,y,w,h,t,e);var e2=e;if(e&&e.ph!==undefined){e2={};for(var k in e)e2[k]=e[k];e2.ph=1-e.ph}S(4800-x-w,y,w,h,t,e2)}
 function mir(x,y,hang){[x,4800-x].forEach(function(q){MIRS.push({x:ox+q,y:oy+y,w:26,h:54,hang:hang,reg:7})})}
 S(30,900,530,60);S(560,900,100,30,'break',{id:'cave7',secret:'cave7'});S(660,900,340,60);both(1000,900,120,14,'oneway',{plank:1});S(1120,900,2560,60,'solid',{glass:1});S(3800,900,970,60);
 /* غرفة الوجه الصادق (سرّ) والغرفة المقابلة خلف حاجز روحي */
 S(870,960,30,380);[[560,1240],[650,1145],[555,1050],[600,975]].forEach(function(p){S(p[0],p[1],95,12,'oneway')});
 W_.secrets.push({id:'cave7',n:'غرفة الوجه الصادق',reg:7,x:ox+30,y:oy+990,w:840,h:350});K.C(130,1340,'c');W_.notes.push({id:'n7',x:ox+280,y:oy+1340,text:NOTES[7],reg:7});
 S(3900,960,30,250);S(3905,1210,20,130,'barrier');K.C(4600,1340,'a',{hint:'soul'});S(4300,1230,140,12,'oneway');K.E('mir',4350,1340,1);
 /* الحديقة السفلية المقلوبة والقاعة في مركز التناظر */
 var a=mkArena(K,1980,840,1340,{trig:2010,ymin:990,sx:1180,sy:900});both(1950,960,30,380,'door',{arena:a});
 both(2090,1220,120,14,'oneway',{arena:1});S(2330,1130,140,14,'oneway',{arena:1});
 both(1000,1245,100,12,'oneway');both(1090,1150,100,12,'oneway');both(1000,1055,100,12,'oneway');both(1010,978,90,12,'oneway');
 both(1320,1240,110,12,'oneway',{ph:0});both(1500,1180,110,12,'oneway',{ph:1});both(1700,1240,110,12,'oneway',{ph:0});
 [1380,1620].forEach(function(x){K.H(x,1324,78,16,'spike');K.H(4800-x-78,1324,78,16,'spike')});mir(1260,1340);mir(1840,1340);
 /* برجا الحديقة العلوية: منصّات الطور */
 both(1180,790,110,12,'oneway',{ph:0});both(1340,700,110,12,'oneway',{ph:1});both(1180,605,110,12,'oneway',{ph:0});both(1340,510,110,12,'oneway',{ph:1});both(1080,410,220,14,'oneway');
 mir(1160,900);mir(1315,640,1);mir(1480,900);mir(1120,410);
 S(1050,380,18,360,'solid',{climb:1});S(4800-1068,380,18,360,'solid',{climb:1});K.C(1220,410,'k',{hint:'claw'});
 both(1470,440,100,12,'oneway',{ph:0});both(1630,400,100,12,'oneway',{ph:1});both(1790,360,100,12,'oneway',{ph:0});both(1950,340,200,14,'oneway');mir(1740,330,1);
 W_.shards.push({x:ox+2050,y:oy+306,reg:7});K.C(2750,340,'j');
 both(1700,780,130,14,'oneway');both(1880,680,120,14,'oneway');
 K.C(1960,900,'g');K.C(4690,900,'h');[1560,4800-1560-44].forEach(function(x){W_.pads.push({x:ox+x,y:oy+900,reg:7})});
 S(4400,780,130,14,'oneway');S(4240,680,110,14,'oneway');S(4420,580,150,14,'oneway');
 [[2400,900],[1000,380],[4500,580]].forEach(function(p,n){if(n==1)S(930,380,110,14,'oneway');K.act({x:p[0],y:p[1],id:'tm'+n,tm:1,l:'انظر في المرآة الصادقة',show:function(){return!F('tm'+n)},fn:function(){setFlag('tm'+n);sfx('secret');slowT=30;MIR.fx=20;var c=[0,1,2].filter(function(k){return F('tm'+k)}).length;toast(['«أنت لست أول من لبس هذا القناع.»','«كنتَ تضحك. كان لضحكتك صوت.»','«العباءة الحمراء كانت راية أحدٍ أحبّك.»'][n]+'  ('+c+'/3)','#c6fffa');if(c==3)setFlag('truth');gainXP(120);writeSave('mirror')}})});
 W_.statues.push({x:ox+1210-80,y:oy+900,boss:7,reg:7});
 W_.benches.push({x:ox+360,y:oy+900,reg:7});K.npcs(900);W_.altars.push({x:ox+850,y:oy+900,reg:7,id:'alt7'});
 K.coins(1200,570,3,35);K.coins(4800-1290,570,3,35);K.coins(1990,310,4,35);K.coins(1100,1300,5,45);K.coins(4800-1300,1300,5,45);K.coins(1720,750,3,35);
 [['mir',1400,900],['g',1750,900],['mir',2100,900],['j',2700,900],['g',3000,900],['mir',3300,900],['l',3150,900],['mir',4000,900],['j',4250,900],['l',1650,900],['mir',1250,1340],['g',1780,1340],['mir',3450,1340],['g',3000,1340],['f',1850,560],['f',2900,560],['k',4550,900]].forEach(function(e){K.E(e[0],e[1],e[2],e[2]>1000)})}

/* ---------- المنطقة ٩: ما وراء الصمت — جزر فوق الفراغ، جاذبية ضعيفة، صدوع ---------- */
function gen8(K){var S=K.S,ox=K.ox,oy=K.oy;
 VOIDS.push({x:ox+30,y:oy+1170,w:2190,reg:8},{x:ox+2580,y:oy+1170,w:1220,reg:8});
 function isle(x,y,w,h){return S(x,y,w,h||44,'solid',{isle:1})}
 function crumb(x,y,w){DYN.push(S(x,y,w||90,14,'oneway',{kind:'crumb',c:0,isle:1}))}
 isle(2080,900,170,60);isle(2550,900,420,60);
 /* الطريق الشرقي */
 isle(3070,890,170);crumb(3290,860);crumb(3430,830);isle(3560,800,190);S(3800,900,400,60);S(4200,900,110,30,'break',{id:'cave8',secret:'cave8'});S(4310,900,460,60);
 S(3800,960,30,380);[[4210,1240],[4310,1145],[4200,1050],[4215,975]].forEach(function(p){S(p[0],p[1],95,12,'oneway')});
 W_.secrets.push({id:'cave8',n:'قبو الأسماء',reg:8,x:ox+3830,y:oy+990,w:940,h:350});K.C(3920,1340,'c');W_.notes.push({id:'n8',x:ox+4060,y:oy+1340,text:NOTES[8],reg:8});K.E('hal',4500,1340,1);
 LOWG.push({x:ox+3000,y:oy+120,w:1750,h:620,reg:8},{x:ox+2000,y:oy+120,w:850,h:620,reg:8},{x:ox+1360,y:oy+200,w:560,h:560,reg:8});
 isle(3760,660,130,30);isle(3980,540,150,30);isle(4260,430,140,30);isle(4500,300,170,30);K.C(4600,300,'j');
 S(3460,560,220,16);S(3460,440,220,16);S(3664,456,16,104);S(3460,456,16,104,'barrier');K.C(3600,560,'a',{hint:'soul'});S(3320,705,100,12,'oneway');S(3340,570,100,12,'oneway');
 S(3280,330,18,360,'solid',{climb:1});S(3298,330,150,16);K.C(3400,330,'k',{hint:'claw'});
 isle(2340,650,120,24);isle(2180,520,110,24);isle(2500,500,110,24);W_.shards.push({x:ox+2400,y:oy+420,reg:8});
 /* الصعود الغربي إلى العرش */
 isle(1890,900,130);crumb(1750,870);isle(1560,810,140);isle(1740,670,110,30);isle(1540,560,120,30);
 S(1340,520,170,50);S(270,120,1240,40);S(270,520,1070,60,'solid',{arena:1});S(1346,160,24,360,'gate',{req:'names3',names:1});
 var a=mkArena(K,300,1000,520,{trig:310,ymin:200,flip:1,sx:1440,sy:520});S(1300,160,30,360,'door',{arena:a});S(270,160,30,360,'door',{arena:a});
 S(440,395,130,14,'oneway',{arena:1});S(1030,395,130,14,'oneway',{arena:1});
 W_.statues.push({x:ox+1420,y:oy+520,boss:8,reg:8});
 /* تحت العرش */
 crumb(1400,900);crumb(1240,900);isle(980,900,190);crumb(850,860);isle(620,820,170);isle(300,900,200);crumb(520,870,80);K.C(340,900,'g');K.C(1080,900,'h');isle(700,700,110,24);
 /* المحارق الثلاث */
 [[1630,810],[3655,800],[4055,540]].forEach(function(p,n){K.act({x:p[0],y:p[1],id:'py'+n,pyre:n,l:'أشعل محرقة الأسماء',show:function(){return!F('py'+n)},fn:function(){setFlag('py'+n);sfx('heal');shake=6;burst(ox+p[0],oy+p[1]-40,'#d4b3ff',60,8);var c=[0,1,2].filter(function(k){return F('py'+k)}).length;toast('اشتعلت المحرقة ('+c+'/3): '+['«مَرْجان... يونس... هالة...»','«سليم... نَوى... قمر...»','«...وأنت.»'][n],'#d4b3ff');if(c==3){setFlag('names3');toast('باب العرش يُفتح في الغرب','#ffe9a8');sfx('legend')}gainXP(150);writeSave('pyre')}})});
 /* الصدوع */
 RIFTS.push({x:ox+2120,y:oy+900,x2:ox+1480,y2:oy+520,flag:'rift8',reg:8},{x:ox+4700,y:oy+900,x2:ox+4330,y2:oy+430,reg:8});
 W_.benches.push({x:ox+2690,y:oy+900,reg:8});K.npcs(900);W_.altars.push({x:ox+3960,y:oy+900,reg:8,id:'alt8'});
 W_.pads.push({x:ox+2590,y:oy+900,reg:8});
 K.coins(3090,860,4,40);K.coins(3990,500,4,35);K.coins(4270,390,3,40);K.coins(1000,860,4,40);K.coins(640,780,4,35);K.coins(3900,1300,6,60);K.coins(2220,480,2,30);
 [['hal',3920,900],['eye',3150,800],['k',4450,900],['m',4600,900],['eye',3650,700],['g',3300,760],['eye',4060,500],['g',4330,420],['eye',1950,800],['hal',1040,900],['eye',1150,820],['m',700,820],['eye',420,820],['g',1620,700],['k',3860,900],['eye',2400,560]].forEach(function(e){K.E(e[0],e[1],e[2])})}

/* ---------- تحديث الآليات ---------- */
function seaAt(){var c=TIDE.c;if(bossDead(6))return 1012+Math.sin(fc*.02)*6;var k=c>1140?c<1230?(c-1140)/90:c<1420?1:c<1500?1-(c-1420)/80:0:0;k=k*k*(3-2*k);return 1012+Math.sin(fc*.025)*14-k*118}
function inHull(x,y){var ox=rox(6),oy=roy(6);return x>ox+1230&&x<ox+1900&&y>oy+850}
function updateWorldX(){if(MIR.cd>0)MIR.cd--;if(MIR.fx>0)MIR.fx--;var i,s,r=cur;
 if(r==6){if(++TIDE.c>=(F('beacon')?2400:1500))TIDE.c=0;if(TIDE.c==1060&&!bossDead(6)&&!(boss&&boss.active)){sfx('horn');toast('بوق الميناء... المدّ قادم!','#ff9b62')}TIDE.lv=seaAt()}
 for(i=0;i<DYN.length;i++){s=DYN[i];if(s.reg!=r)continue;
  if(s.kind=='barge'){var on=P.onMover===s&&P.g;s.sink=clamp(s.sink+(on?.5:-.6),0,46);var ny=roy(6)+TIDE.lv-16+s.sink+Math.sin(fc*.05+s.n*2)*3;s.dy=clamp(ny-s.y,-3.4,3.4);s.y+=s.dy;if(on)P.y+=s.dy}
  else if(s.kind=='crate'){var a=Math.sin(fc*.017+s.ph_)*.72,nx=s.px+Math.sin(a)*s.len-s.w/2,ny2=s.py+Math.cos(a)*s.len;s.dx=nx-s.x;s.dy=ny2-s.y;s.x=nx;s.y=ny2;s.a=a;if(P.onMover===s&&P.g)P.y+=s.dy}
  else if(s.kind=='crumb'){if(s.off){if(--s.c<=0){s.off=0;s.c=0}}else if(s.c>0){s.c++;if(s.c>36){s.off=1;s.c=150;burst(s.x+s.w/2,s.y+6,'#c5a6ff',14,3);sfx('land')}}else if(P.g&&Math.abs(P.y+P.h-s.y)<3&&P.x+P.w>s.x&&P.x<s.x+s.w){s.c=1;sfx('step')}}}
 var px=P.x+12,feet=P.y+P.h;
 for(i=0;i<VENTS.length;i++){s=VENTS[i];if(s.reg!=r)continue;var t=(fc+s.ph)%s.per;s.live=t<s.on;s.pre=t>s.per-40;if(s.live){if(px>s.x-6&&px<s.x+s.w+6&&feet>s.y-s.h&&feet<s.y+20&&P.dt<=0){P.vy=Math.max(P.vy-1.25,-10);P.jumps=Math.max(P.jumps,1);P.pound=0}if(fc%2==0&&QLV<2)burst(s.x+Math.random()*s.w,s.y-Math.random()*s.h*.7,'#ffcfa0',1,1.4);if(t==0&&Math.abs(px-s.x)<500)sfx('vent')}}
 P.lowg=0;for(i=0;i<LOWG.length;i++){s=LOWG[i];if(s.reg==r&&px>s.x&&px<s.x+s.w&&P.y>s.y&&P.y<s.y+s.h)P.lowg=1}
 if(P.lowg&&!P.g&&P.dt<=0&&!P.pound){P.vy-=.3;if(P.vy>4.6)P.vy=4.6}
 /* السقوط في البحر أو الفراغ */
 if(r>=6&&P.hp>0){var fell=0;for(i=0;i<SEAS.length;i++){s=SEAS[i];if(s.reg==r&&px>s.x&&px<s.x+s.w&&feet-14>roy(6)+TIDE.lv&&!inHull(px,P.y+20))fell=1}
  for(i=0;i<VOIDS.length;i++){s=VOIDS[i];if(s.reg==r&&px>s.x&&px<s.x+s.w&&P.y>s.y)fell=1}
  if(fell){burst(px,feet-10,L[r].c,40,8);P.iv=0;hurt(1,undefined,{env:1});if(P.hp>0){var g=P.vs&&P.vs.r==r?P.vs:{x:P.safeX,y:P.safeY};P.x=g.x;P.y=g.y;P.vx=P.vy=0;P.iv=90;P.dt=0;P.pound=0;P.act=null}}
  else if(P.g&&fc%6==0&&!P.onMover){var q=query(P.x+4,feet,P.w-8,4);for(i=0;i<q.length;i++){s=q[i];if(s.kind||s.x0!==undefined||s.ph!==undefined||s.t=='break'||s.w<100||!solidActive(s))continue;if(Math.abs(s.y-feet)<3&&px>s.x+16&&px<s.x+s.w-16&&!(s.lid)){P.vs={x:P.x,y:P.y-2,r:r};break}}}}
 /* الصدوع */
 if(P.rcd>0)P.rcd--;for(i=0;i<RIFTS.length;i++){s=RIFTS[i];if(s.reg!=r)continue;[[s.x,s.y,s.x2,s.y2,0],[s.x2,s.y2,s.x,s.y,1]].forEach(function(e){if(P.rcd>0||Math.abs(px-e[0])>20||Math.abs(feet-e[1])>50)return;if(s.flag&&!F(s.flag)){if(e[4]){setFlag(s.flag);toast('استيقظ صدعٌ يعود إلى المقعد','#c5a6ff')}else return}
   if(!P.inR){burst(px,feet-20,'#c5a6ff',26,6);P.x=e[2]-12;P.y=e[3]-P.h-2;P.vy=-3;P.rcd=50;P.inR=1;sfx('s_nova');burst(e[2],e[3]-24,'#c5a6ff',26,6);if(Math.abs(e[3]-e[1])>300)camY=P.y-280}})}
 if(P.inR&&P.rcd<=0&&!RIFTS.some(function(s){return Math.abs(px-s.x)<34&&Math.abs(feet-s.y)<60||Math.abs(px-s.x2)<34&&Math.abs(feet-s.y2)<60}))P.inR=0;else if(P.inR&&P.rcd<=0)P.rcd=2}
function flipMirror(m){if(MIR.cd>0)return;MIR.cd=16;MIR.ph=1-MIR.ph;MIR.fx=16;sfx('mirrorflip');burst(m.x,m.y-28,MIR.ph?'#ff9be6':'#7ffaf0',30,7)}
var baseStrike=strike;
strike=function(x,y,w,h,d,info){if(cur==7&&!(info&&info.mseen)){for(var i=0;i<MIRS.length;i++){var m=MIRS[i],b={x:m.x-m.w/2,y:m.hang?m.y:m.y-m.h,w:m.w,h:m.h};if(ovl2({x:x,y:y,w:w,h:h},b)){flipMirror(m);break}}}return baseStrike(x,y,w,h,d,info)};
var baseUpPlayer=updatePlayer;
updatePlayer=function(){baseUpPlayer();if(state=='PLAY')updateWorldX()};
/* قذائف اللاعب تقلب المرايا أيضاً */
var baseUpShots=updateShots;
updateShots=function(){baseUpShots();if(cur==7&&MIR.cd<=0)for(var i=0;i<fps.length;i++)for(var j=0;j<MIRS.length;j++){var m=MIRS[j],o=fps[i],my=m.hang?m.y+27:m.y-27;if(Math.abs(o.x-m.x)<26&&Math.abs(o.y-my)<36){flipMirror(m);return}}};
var baseNear=findNear;
findNear=function(){var b=baseNear();if(b)return b;for(var i=0;i<ACT_.length;i++){var o=ACT_[i];if(o.reg==cur&&Math.abs(o.x-P.x-12)<46&&Math.abs(o.y-P.y-P.h)<50&&o.show())return{o:o,k:'xact',l:o.l}}return null};
var baseInteract=interact;
interact=function(){if(near&&near.k=='xact'){P.intT=18;P.vx=0;near.o.fn();near=null;questCheck();return}baseInteract()};
var baseSafe=safeZone;safeZone=function(x){return cur==8?false:baseSafe(x)};
/* مظلم فقط داخل الغرف السرية في المناطق الجديدة */
function isUnder(r){var y=P.y+P.h-roy(r),x=P.x-rox(r);if(r<6)return y>960;if(r==6)return inHull(P.x,P.y+20)&&y>890;if(r==7)return y>960&&(x<880||x>3910);return y>970&&x>3800}
/* أحداث العالم لا تظهر فوق البحر أو الفراغ */
var baseTrigger=triggerEvent;triggerEvent=function(k){if(cur>=6&&(floorBelow(P.x+12,P.y,200)>1e8||P.onMover))return;return baseTrigger(k)};

/* ---------- الرسم ---------- */
var baseBgl=bgl;
bgl=function(k){if(k<6)return baseBgl(k);var im=ART['bg'+k];if(!im||!im.complete||!im.naturalWidth)return 0;var hh=k==8?500:480,w=im.naturalWidth*(hh/im.naturalHeight),off=cam*.07,i=Math.floor(off/w);for(var x=i*w-off;x<VW;x+=w,i++){ctx.save();if(i&1){ctx.translate(x+w,0);ctx.scale(-1,1);ctx.drawImage(im,0,-10,w+1,hh)}else ctx.drawImage(im,x,-10,w+1,hh);ctx.restore()}
 ctx.fillStyle=L[k].a;ctx.globalAlpha=.34;ctx.fillRect(0,0,VW,470);ctx.globalAlpha=1;return 1};
function poly(p,fill,stroke){ctx.beginPath();for(var i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1]);ctx.closePath();if(fill)ctx.fill();if(stroke)ctx.stroke()}
function decoBack(r){var ox=rox(r),oy=roy(r),i,x;ctx.save();
 if(r==6){/* السفينة */if(onScreen(ox+1100,oy+300,900,960)){var tl=Math.sin(fc*.012)*3;ctx.fillStyle='#1a0e09';ctx.strokeStyle='#5a3322';ctx.lineWidth=2;poly([ox+1190,oy+840,ox+1940,oy+820,ox+1900,oy+1250,ox+1240,oy+1250],1,1);ctx.strokeStyle='rgba(255,155,98,.13)';for(i=0;i<9;i++){ctx.beginPath();ctx.moveTo(ox+1200,oy+880+i*42);ctx.lineTo(ox+1920,oy+870+i*42);ctx.stroke()}
   [[1429,300,850],[1640,430,850]].forEach(function(m){ctx.fillStyle='#24130c';ctx.fillRect(ox+m[0]-5,oy+m[1],10,m[2]-m[1])});
   ctx.fillStyle='rgba(74,40,26,.75)';ctx.strokeStyle='#7a4630';[[1190,590,240,120],[1560,640,150,150],[1740,520,120,170]].forEach(function(s,n){ctx.beginPath();ctx.moveTo(ox+s[0],oy+s[1]+6);ctx.quadraticCurveTo(ox+s[0]+s[2]/2+tl*4,oy+s[1]+s[3]*.6,ox+s[0]+8+tl,oy+s[1]+s[3]);ctx.lineTo(ox+s[0]+s[2]*.4,oy+s[1]+s[3]*.72);ctx.lineTo(ox+s[0]+s[2]*.62,oy+s[1]+s[3]*.95);ctx.quadraticCurveTo(ox+s[0]+s[2]*.8+tl*3,oy+s[1]+s[3]*.5,ox+s[0]+s[2],oy+s[1]+6);ctx.closePath();ctx.fill();ctx.stroke()})}
  /* الرافعات */[[2860,330],[3060,250]].forEach(function(c){if(!onScreen(ox+c[0]-300,oy+c[1]-60,600,720))return;ctx.strokeStyle='#3a2216';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(ox+c[0]+90,oy+900);ctx.lineTo(ox+c[0]+70,oy+c[1]-30);ctx.lineTo(ox+c[0]-60,oy+c[1]);ctx.moveTo(ox+c[0]+76,oy+c[1]+90);ctx.lineTo(ox+c[0]-10,oy+c[1]-6);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#6b3f28';for(i=0;i<9;i++){ctx.beginPath();ctx.moveTo(ox+c[0]+72,oy+c[1]+i*62);ctx.lineTo(ox+c[0]+90,oy+c[1]+31+i*62);ctx.stroke()}});
  /* المنارة */if(onScreen(ox+3800,oy+80,600,850)){ctx.fillStyle='#1c100b';ctx.strokeStyle='#6b3f28';ctx.lineWidth=2;poly([ox+3950,oy+900,ox+4200,oy+900,ox+4190,oy+380,ox+3960,oy+380],1,1);ctx.fillStyle='#2a170f';poly([ox+3990,oy+366,ox+4160,oy+366,ox+4140,oy+250,ox+4010,oy+250],1,1);poly([ox+3990,oy+250,ox+4075,oy+180,ox+4160,oy+250],1,1);var lit=F('beacon');ctx.fillStyle=lit?'#ffe2b0':'#120a07';ctx.fillRect(ox+4035,oy+272,80,74);if(lit){glow(ox+4075,oy+308,190,'#ffc27a',.7);ctx.globalCompositeOperation='lighter';var ba=Math.sin(fc*.011)*.5;[0,Math.PI].forEach(function(q){ctx.save();ctx.translate(ox+4075,oy+308);ctx.rotate(ba+q);var g=ctx.createLinearGradient(0,0,900,0);g.addColorStop(0,'rgba(255,214,150,.3)');g.addColorStop(1,'rgba(255,214,150,0)');ctx.fillStyle=g;poly([0,-14,900,-110,900,110,0,14],1);ctx.restore()});ctx.globalCompositeOperation='source-over'}}
  /* الحوض الجاف */if(onScreen(ox+3420,oy+930,980,310)){ctx.fillStyle='#120907';ctx.fillRect(ox+3420,oy+930,980,310);ctx.strokeStyle='rgba(120,66,42,.5)';ctx.lineWidth=5;for(i=0;i<9;i++){x=ox+3600+i*95;ctx.beginPath();ctx.moveTo(x,oy+1240);ctx.quadraticCurveTo(x+(i-4)*7,oy+1080,x+(i-4)*22,oy+935);ctx.stroke()}for(i=0;i<4;i++)glow(ox+3640+i*220,oy+950,70,'#ff8a3c',.35+.08*Math.sin(fc*.08+i))}}
 else if(r==7){/* أقواس متناظرة وماء */for(i=0;i<9;i++){x=ox+300+i*525;if(!onScreen(x-130,oy+420,260,480))continue;ctx.strokeStyle='rgba(18,58,66,.95)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(x-90,oy+900);ctx.lineTo(x-90,oy+600);ctx.quadraticCurveTo(x-80,oy+490,x,oy+450);ctx.quadraticCurveTo(x+80,oy+490,x+90,oy+600);ctx.lineTo(x+90,oy+900);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(99,230,220,.35)';ctx.stroke();var sh=.05+.04*Math.sin(fc*.02+i);ctx.fillStyle='rgba(150,240,235,'+sh+')';ctx.fillRect(x-82,oy+600,164,300)}
  if(onScreen(ox+900,oy+960,3000,380)){var g=ctx.createLinearGradient(0,oy+960,0,oy+1340);g.addColorStop(0,'rgba(4,20,26,.96)');g.addColorStop(1,'rgba(10,52,60,.92)');ctx.fillStyle=g;ctx.fillRect(ox+30,oy+960,4740,380);for(i=0;i<12;i++){x=ox+1000+i*255;ctx.strokeStyle='rgba(99,230,220,.16)';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-60,oy+960);ctx.lineTo(x-60,oy+1120);ctx.quadraticCurveTo(x,oy+1240,x+60,oy+1120);ctx.lineTo(x+60,oy+960);ctx.stroke()}
   /* مرايا القاعة */for(i=0;i<5;i++){x=ox+2080+i*160;ctx.fillStyle='rgba(160,245,240,'+(.08+.05*Math.sin(fc*.03+i))+')';ctx.strokeStyle='#2c8088';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,oy+1090,38,82,0,0,6.3);ctx.fill();ctx.stroke()}}}
 else if(r==8){/* قاعة العرش */if(onScreen(ox+270,oy+120,1100,460)){var g2=ctx.createLinearGradient(0,oy+160,0,oy+520);g2.addColorStop(0,'rgba(10,6,22,.97)');g2.addColorStop(1,'rgba(38,24,72,.95)');ctx.fillStyle=g2;ctx.fillRect(ox+300,oy+160,1040,360);for(i=0;i<7;i++){x=ox+350+i*160;ctx.fillStyle='#171029';ctx.strokeStyle='rgba(197,166,255,.3)';ctx.lineWidth=1.5;ctx.fillRect(x-13,oy+160,26,360);ctx.strokeRect(x-13,oy+160,26,360);ctx.fillStyle='#241a40';ctx.fillRect(x-20,oy+500,40,20);ctx.fillRect(x-20,oy+160,40,16);if(i%2){ctx.fillStyle='rgba(90,16,36,.75)';poly([x+30,oy+176,x+76,oy+176,x+76,oy+330,x+53,oy+305,x+30,oy+330],1)}}
   /* العرش المكسور */x=ox+800;ctx.fillStyle='#0d0819';ctx.strokeStyle='#6b4fa8';ctx.lineWidth=2;poly([x-120,oy+520,x-96,oy+496,x+96,oy+496,x+120,oy+520],1,1);poly([x-58,oy+496,x-66,oy+300,x-40,oy+232,x-22,oy+276,x-6,oy+206,x+12,oy+262,x+34,oy+300,x+58,oy+290,x+58,oy+496],1,1);glow(x,oy+330,150,'#8a4dff',.3+.08*Math.sin(fc*.04))}}
 ctx.restore()}
function decoFront(r){var ox=rox(r),oy=roy(r),i,s,x,j;ctx.save();
 for(i=0;i<DYN.length;i++){s=DYN[i];if(s.reg!=r||s.kind=='crumb'||!onScreen(s.x-20,s.y-360,s.w+40,420))continue;
  if(s.kind=='barge'){ctx.fillStyle='#3a2115';ctx.strokeStyle='#ff9b62';ctx.lineWidth=1.4;poly([s.x-6,s.y,s.x+s.w+6,s.y,s.x+s.w-8,s.y+26,s.x+8,s.y+26],1,1);ctx.fillStyle='#6b3f28';for(j=0;j<4;j++)ctx.fillRect(s.x+4+j*(s.w-10)/4,s.y+3,(s.w-20)/4,4);glow(s.x+s.w-10,s.y-16,20,'#ffb36d',.7);ctx.fillStyle='#24130c';ctx.fillRect(s.x+s.w-12,s.y-18,3,18)}
  else{ctx.strokeStyle='#8a6a58';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(s.px,s.py);ctx.lineTo(s.x+s.w/2,s.y-26);ctx.moveTo(s.x+s.w/2,s.y-26);ctx.lineTo(s.x+4,s.y);ctx.moveTo(s.x+s.w/2,s.y-26);ctx.lineTo(s.x+s.w-4,s.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#4a2a1a';ctx.strokeStyle='#ff9b62';ctx.lineWidth=1.5;ctx.fillRect(s.x,s.y,s.w,34);ctx.strokeRect(s.x,s.y,s.w,34);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+s.w,s.y+34);ctx.moveTo(s.x+s.w,s.y);ctx.lineTo(s.x,s.y+34);ctx.globalAlpha=.4;ctx.stroke();ctx.globalAlpha=1}}
 for(i=0;i<VENTS.length;i++){s=VENTS[i];if(s.reg!=r||!onScreen(s.x-20,s.y-s.h,s.w+40,s.h+20))continue;ctx.fillStyle='#24130c';ctx.fillRect(s.x-4,s.y-6,s.w+8,8);if(s.live){var g=ctx.createLinearGradient(0,s.y-s.h,0,s.y);g.addColorStop(0,'rgba(255,220,190,0)');g.addColorStop(1,'rgba(255,190,140,.4)');ctx.fillStyle=g;var w=Math.sin(fc*.3)*4;poly([s.x+4,s.y,s.x+s.w-4,s.y,s.x+s.w+12+w,s.y-s.h,s.x-12+w,s.y-s.h],1)}else if(s.pre)glow(s.x+s.w/2,s.y-8,44,'#ff9b62',.7)}
 if(r==6){for(i=0;i<SEAS.length;i++){s=SEAS[i];if(!onScreen(s.x,oy+800,s.w,560))continue;var y0=oy+TIDE.lv,calm=bossDead(6);var pass=function(a,b){if(b<=a)return;var g=ctx.createLinearGradient(0,y0,0,y0+230);g.addColorStop(0,calm?'rgba(80,110,140,.9)':'rgba(214,98,44,.92)');g.addColorStop(.12,calm?'rgba(40,60,84,.94)':'rgba(96,38,20,.95)');g.addColorStop(1,'rgba(14,7,5,.98)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a,oy+1340);for(var q=a;q<=b;q+=14)ctx.lineTo(q,y0+Math.sin(q*.03+fc*.05)*4+Math.sin(q*.011-fc*.03)*3);ctx.lineTo(b,y0);ctx.lineTo(b,oy+1340);ctx.fill()};
    var a=Math.max(s.x,vis.x-20),b=Math.min(s.x+s.w,vis.x+vis.w+20);if(i==0){pass(a,Math.min(b,ox+1236));pass(Math.max(a,ox+1894),b)}else pass(a,b);
    if(!calm&&TIDE.c>1060&&TIDE.c<1420){ctx.globalAlpha=.3+.2*Math.sin(fc*.3);ctx.fillStyle='#ff5a1a';ctx.fillRect(a,oy+896,b-a,2);ctx.globalAlpha=1}}}
 if(r==7){/* المرايا القابلة للقلب */for(i=0;i<MIRS.length;i++){s=MIRS[i];if(!onScreen(s.x-40,s.y-70,80,140))continue;var my=s.hang?s.y+27:s.y-29,col=MIR.ph?'#ff9be6':'#7ffaf0';glow(s.x,my,46,col,.45);ctx.fillStyle='#0a1d22';ctx.strokeStyle='#cfeeea';ctx.lineWidth=2;if(s.hang){ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x,s.y-60);ctx.stroke()}else ctx.fillRect(s.x-9,s.y-5,18,5);ctx.beginPath();ctx.ellipse(s.x,my,12,24,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=col;ctx.globalAlpha=.55+.2*Math.sin(fc*.07+i);ctx.beginPath();ctx.ellipse(s.x,my,8.5,20,0,0,6.3);ctx.fill();ctx.globalAlpha=.9;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(s.x-4,my-12);ctx.lineTo(s.x+1,my-15);ctx.lineTo(s.x-3,my+4);ctx.fill();ctx.globalAlpha=1}
  /* انعكاس البطل في الأرضية الزجاجية */var gy=oy+900;if(QLV<2&&P.x>ox+1110&&P.x<ox+3690&&P.y+P.h<=gy+4&&P.y>gy-260&&state!='DEAD'){ctx.save();ctx.beginPath();ctx.rect(vis.x,gy+2,vis.w,58);ctx.clip();ctx.translate(0,2*gy+2);ctx.scale(1,-1);ctx.globalAlpha=.4;if(HERO.pose){drawRig(P.x+12+Math.sin(fc*.09)*1.5,P.y+P.h+1,P.d,HERO.pose,MIR.ph?PAL_SHADOW:PAL_HERO,{weapon:SV.equip.weapon})}ctx.restore();ctx.globalAlpha=1}}
 if(r==8){/* الفراغ والصدوع والجاذبية */for(i=0;i<VOIDS.length;i++){s=VOIDS[i];if(!onScreen(s.x,s.y-170,s.w,400))continue;var g3=ctx.createLinearGradient(0,s.y-170,0,s.y+60);g3.addColorStop(0,'rgba(10,4,24,0)');g3.addColorStop(1,'rgba(4,1,12,1)');ctx.fillStyle=g3;ctx.fillRect(s.x,s.y-170,s.w,oy+1400-s.y+170);ctx.strokeStyle='rgba(168,120,255,.25)';ctx.lineWidth=1.5;for(j=0;j<3;j++){ctx.beginPath();for(x=Math.max(s.x,vis.x);x<Math.min(s.x+s.w,vis.x+vis.w)+16;x+=16)ctx.lineTo(Math.min(x,s.x+s.w),s.y-30+j*26+Math.sin(x*.012+fc*.02+j*2)*13);ctx.stroke()}}
  if(QLV<2)for(i=0;i<LOWG.length;i++){s=LOWG[i];if(!onScreen(s.x,s.y,s.w,s.h))continue;ctx.fillStyle='#d4b3ff';for(j=0;j<26;j++){x=s.x+((j*173.3+Math.sin(fc*.01+j)*20)%s.w);var yy=s.y+s.h-((fc*(.25+j%3*.12)+j*91)%s.h);if(!onScreen(x,yy,3,3))continue;ctx.globalAlpha=.25+.25*Math.sin(fc*.04+j);ctx.fillRect(x,yy,2,5)}ctx.globalAlpha=1}
  for(i=0;i<RIFTS.length;i++){s=RIFTS[i];[[s.x,s.y],[s.x2,s.y2]].forEach(function(e,n){if(!onScreen(e[0]-50,e[1]-90,100,100))return;var on=!s.flag||F(s.flag)||n;ctx.save();ctx.translate(e[0],e[1]-32);glow(0,0,on?64:26,'#a05cff',on?.6:.25);ctx.strokeStyle=on?'#d4b3ff':'#4b3a70';ctx.lineWidth=2.4;for(j=0;j<(on?3:1);j++){ctx.save();ctx.rotate(Math.sin(fc*.03+j)*.3);ctx.beginPath();ctx.ellipse(0,0,17-j*5,31-j*8,0,0,6.3);ctx.stroke();ctx.restore()}ctx.restore()})}
  /* بوابة الأسماء */x=ox+1358;if(!gateOpen('names3')&&Math.abs(P.x-x)<340)txt('🔒 أشعل محارق الأسماء الثلاث',x+70,oy+420,13,'#ffe9a8')}
 for(i=0;i<ACT_.length;i++){s=ACT_[i];if(s.reg!=r||!onScreen(s.x-60,s.y-110,120,120))continue;
  if(s.pyre!==undefined){var lit=F('py'+s.pyre);ctx.fillStyle='#1a1230';ctx.strokeStyle='#8a6bd6';ctx.lineWidth=1.5;poly([s.x-15,s.y,s.x-8,s.y-30,s.x-18,s.y-38,s.x+18,s.y-38,s.x+8,s.y-30,s.x+15,s.y],1,1);if(lit){glow(s.x,s.y-54,60,'#b98cff',.8);ctx.fillStyle='#f1eaff';ctx.beginPath();var fl_=Math.sin(fc*.2+i)*3;ctx.moveTo(s.x-9,s.y-38);ctx.quadraticCurveTo(s.x-11,s.y-56,s.x+fl_,s.y-76);ctx.quadraticCurveTo(s.x+11,s.y-54,s.x+9,s.y-38);ctx.fill()}}
  else if(s.tm){var sn=F(s.id);glow(s.x,s.y-44,64,sn?'#ffffff':'#ffe9a8',.4);ctx.fillStyle='#0a1d22';ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(s.x,s.y-46,24,44,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,246,220,.2)';ctx.beginPath();ctx.ellipse(s.x,s.y-46,19,38,0,0,6.3);ctx.fill();if(Math.abs(P.x+12-s.x)<90&&HERO.pose){ctx.save();ctx.beginPath();ctx.ellipse(s.x,s.y-46,19,38,0,0,6.3);ctx.clip();ctx.globalAlpha=.75;drawRig(s.x-(P.x+12-s.x)*.12,s.y-12,-P.d,idlePose(),PAL_HERO,{weapon:'w_old'});ctx.restore()}}}
 if(MIR.fx>0&&r==7&&!SET.calm){ctx.globalAlpha=MIR.fx/50;ctx.fillStyle=MIR.ph?'#ff9be6':'#7ffaf0';ctx.fillRect(vis.x,vis.y,vis.w,vis.h);ctx.globalAlpha=1}
 ctx.restore()}
var baseObjects=drawWorldObjects;
drawWorldObjects=function(){var r=cur;if(r>=6)decoBack(r);baseObjects();if(r>=6)decoFront(r)};
var baseDrawSolid=drawSolid;
drawSolid=function(p){if(p.kind=='crumb'){if(p.off)return;var j=p.c?Math.sin(fc*1.7)*2:0;ctx.save();ctx.translate(j,0);ctx.fillStyle='#2b2050';ctx.strokeStyle='#c5a6ff';ctx.lineWidth=1.3;poly([p.x,p.y,p.x+p.w,p.y,p.x+p.w-14,p.y+18,p.x+p.w*.55,p.y+12,p.x+p.w*.4,p.y+24,p.x+12,p.y+14],1,1);ctx.beginPath();ctx.moveTo(p.x+p.w*.3,p.y);ctx.lineTo(p.x+p.w*.36,p.y+9);ctx.moveTo(p.x+p.w*.7,p.y);ctx.lineTo(p.x+p.w*.62,p.y+10);ctx.stroke();ctx.restore();return}
 if(p.ph!==undefined){var on=solidActive(p),c=p.ph?'255,155,230':'127,250,240';ctx.save();ctx.lineWidth=1.6;ctx.strokeStyle='rgba('+c+','+(on?.95:.28)+')';if(on){ctx.fillStyle='rgba('+c+',.34)';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(p.x+3,p.y+1,p.w-6,2);glow(p.x+p.w/2,p.y+6,p.w*.6,'rgb('+c+')',.22)}else ctx.setLineDash([6,5]);ctx.strokeRect(p.x,p.y,p.w,p.h);ctx.restore();return}
 if(p.isle&&p.h>16){ctx.save();var x=p.x,y=p.y,w=p.w,d=26+w*.22;ctx.fillStyle='#1b1336';ctx.strokeStyle='#7d5fc4';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-10,y+p.h*.7);ctx.lineTo(x+w*.7,y+p.h*.7+d*.4);ctx.lineTo(x+w*.52,y+p.h*.6+d);ctx.lineTo(x+w*.3,y+p.h*.7+d*.5);ctx.lineTo(x+9,y+p.h*.7);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=L[8].e;ctx.fillRect(x,y,w,3);ctx.globalAlpha=.3;ctx.fillRect(x,y+3,w,5);ctx.globalAlpha=1;ctx.restore();return}
 if(p.glass){var x0=Math.max(p.x,vis.x-10),x1=Math.min(p.x+p.w,vis.x+vis.w+10);if(x1<=x0)return;var g=ctx.createLinearGradient(0,p.y,0,p.y+p.h);g.addColorStop(0,'#12434d');g.addColorStop(1,'#061a20');ctx.fillStyle=g;ctx.fillRect(x0,p.y,x1-x0,p.h);ctx.fillStyle='#9ffcf2';ctx.fillRect(x0,p.y,x1-x0,2);ctx.globalAlpha=.16;for(var q=Math.ceil(x0/70)*70;q<x1;q+=70)ctx.fillRect(q+Math.sin(fc*.03+q)*8,p.y+10+(q%3)*13,34,2);ctx.globalAlpha=1;return}
 if(p.ship){var a0=Math.max(p.x,vis.x-10),a1=Math.min(p.x+p.w,vis.x+vis.w+10);if(a1<=a0)return;ctx.fillStyle='#3a2115';ctx.fillRect(a0,p.y,a1-a0,p.h);ctx.fillStyle='#8a5236';ctx.fillRect(a0,p.y,a1-a0,3);ctx.fillStyle='rgba(0,0,0,.35)';if(p.w>p.h)for(var u=Math.ceil(a0/46)*46;u<a1;u+=46)ctx.fillRect(u,p.y+3,2,p.h);else for(u=p.y+20;u<p.y+p.h;u+=34)ctx.fillRect(p.x,u,p.w,2);return}
 baseDrawSolid(p)};
/* شرط الظهور قرب الزعيم بعد السقوط حسب تصميم كل قاعة */
function bossSpot(a){return a.sp||{x:rox(a.reg)+3330,y:roy(a.reg)+FLOOR}}
/* ===== X30: خمسة أعداء جدد بذكاء وحركة ورسم خاص + دمية التدريب ===== */
function eHit(e,box,o){if(!ovl2(P,box))return 0;var r=hurt((o&&o.dmg)||e.dmg,e.x+e.w/2,{parry:!(o&&o.np),heavy:o&&o.heavy});if(r=='parried'){doParrySuccess(e,true);e.stagger=85;e.kx=-e.d*8;e.st=0;e.tm=60;e.hook=null;e.faded=0;return 2}return r=='hit'?1:0}
function segDist(px,py,ax,ay,bx,by){var dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/((dx*dx+dy*dy)||1),0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
var NAI={
 /* يغوص تحت الأرض، يتتبعك كموجة، ثم ينفجر من تحتك */
 div:function(e,dx,dy,ad){if(e.st==0){e.faded=1;e.dmg=0;if(e.alert){if(ad>14)e.d=sgn(dx);walk(e,e.v);if(ad<36&&Math.abs(dy)<150&&--e.tm<=0){e.st=1;e.tm=30;warnAt(e,'#ff4d4d');sfx('e_spore')}}else walk(e,e.v*.35);if(fc%5==0&&Math.abs(e.vx)>.1)burst(e.x+e.w/2,e.y+e.h,L[e.reg].e,1,1.6)}
  else if(e.st==1){e.vx=0;if(fc%3==0)burst(e.x+e.w/2,e.y+e.h,'#ffb36d',2,3);if(--e.tm<=0){e.st=2;e.faded=0;e.dmg=1;e.vy=-10.5;e.g=0;e.tm=8;sfx('e_jump');burst(e.x+e.w/2,e.y+e.h,'#ff9b62',22,6)}}
  else if(e.st==2){e.vx=e.d*.8;if(e.tm>0)e.tm--;eHit(e,{x:e.x-2,y:e.y,w:e.w+4,h:e.h});if(e.g&&e.tm<=0){e.st=3;e.tm=64}}
  else{e.vx=0;e.dmg=0;if(--e.tm<=0){e.st=0;e.tm=46;burst(e.x+e.w/2,e.y+e.h,L[e.reg].e,14,4)}}},
 /* يبقي مسافة ويرمي مرساة مربوطة تجذبك إليه */
 hrp:function(e,dx,dy,ad){if(e.st==0){if(e.alert){e.d=sgn(dx);if(ad<130){e.d=-e.d;walk(e,e.v*1.3);e.d=sgn(dx)}else if(ad>280)walk(e,e.v);else e.vx=0;if(ad<310&&Math.abs(dy)<46&&--e.tm<=0){e.st=1;e.tm=30;warnAt(e,'#ffd23f');sfx('e_heavy')}}else walk(e,e.v*.6)}
  else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=44;e.hook={x:0};sfx('s_anchor')}}
  else if(e.st==2){e.vx=0;var k=44-e.tm;e.hook.x=k<22?k*15:(44-k)*15;var hx=e.x+e.w/2+e.d*(14+e.hook.x);if(!e.hook.got){var q=eHit(e,{x:hx-13,y:e.y+4,w:26,h:28});if(q==1){e.hook.got=1;P.vx=-e.d*10;P.wlock=14;P.vy=-3;e.tm=Math.min(e.tm,22)}if(q==2)return}else if(e.tm>4&&Math.abs(P.x-e.x)>54){P.vx=-e.d*8;P.wlock=2}if(--e.tm<=0){e.st=3;e.tm=46;e.hook=null}}
  else{e.vx=0;if(--e.tm<=0){e.st=0;e.tm=50}}},
 /* مرآتها الأمامية تعكس التعاويذ، وتشق طريقها عبرك */
 mir:function(e,dx,dy,ad){if(e.st==0){if(e.alert){if(!(--e.sw>0)){e.d=sgn(dx);e.sw=34}walk(e,ad>90?e.v:e.v*.2);if(ad<170&&Math.abs(dy)<60&&--e.tm<=0){e.d=sgn(dx);e.st=1;e.tm=26;warnAt(e,'#ffd23f')}}else walk(e,e.v*.4)}
  else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=16;e.n_=0;sfx('dash')}}
  else if(e.st==2){e.vx=onGround(e,e.d*20)?e.d*12:0;if(e.tm%4==0)afts.push({x:e.x,y:e.y+4,d:e.d,l:9});if(eHit(e,{x:e.x-8,y:e.y,w:e.w+16,h:e.h})==2)return;if(--e.tm<=0){if(!e.n_&&e.hp<e.mhp*.6){e.n_=1;e.d=sgn(dx)||e.d;e.st=1;e.tm=16;e.n_=1;warnAt(e,'#ffd23f')}else{e.st=3;e.tm=52}}}
  else{e.vx=0;if(--e.tm<=0){e.st=0;e.tm=46}}},
 /* شعاع يثبت اتجاهه قبل الإطلاق */
 eye:function(e,dx,dy,ad){var cx=e.x+e.w/2,cy=e.y+e.h/2;if(e.st==0){var tx=e.alert?P.x-e.d*210:e.hx+Math.sin(e.b*.3)*90;e.x+=clamp((tx-e.x)*.02,-1.7,1.7);e.y+=((e.alert?clamp(P.y-80,e.hy-280,e.hy+60):e.hy-90)+Math.sin(e.b)*12-e.y)*.03;e.d=sgn(dx);if(e.alert&&ad<420&&--e.tm<=0){e.st=1;e.tm=46;warnAt(e,'#ff4d4d');sfx('warn')}}
  else if(e.st==1){if(e.tm>14)e.an=Math.atan2(dy,dx);if(--e.tm<=0){e.st=2;e.tm=16;sfx('beam')}}
  else if(e.st==2){var ex=cx+Math.cos(e.an)*520,ey=cy+Math.sin(e.an)*520;if(segDist(P.x+12,P.y+21,cx,cy,ex,ey)<17)hurt(e.dmg,cx,{});if(--e.tm<=0){e.st=3;e.tm=60}}
  else if(--e.tm<=0){e.st=0;e.tm=80}},
 /* مطرد طويل المدى، ووثبة ساحقة من بعيد */
 hal:function(e,dx,dy,ad){if(e.st==0){if(e.alert){e.d=sgn(dx);walk(e,ad>76?e.v:0);if(--e.tm<=0&&Math.abs(dy)<70){if(ad<110){e.st=1;e.tm=32;warnAt(e,'#ffd23f')}else if(ad<300){e.st=4;e.tm=30;warnAt(e,'#ff4d4d')}}}else walk(e,e.v*.5)}
  else if(e.st==1){e.vx=0;if(--e.tm<=0){e.st=2;e.tm=12;e.kx=e.d*4;sfx('s_heavy')}}
  else if(e.st==2){if(eHit(e,{x:e.d>0?e.x+e.w-8:e.x-78,y:e.y+4,w:86,h:e.h-4})==2)return;if(--e.tm<=0){e.st=3;e.tm=44}}
  else if(e.st==4){e.vx=0;if(--e.tm<=0){e.st=5;e.vy=-10;e.lx=clamp(dx/38,-7,7);e.g=0;e.tm=6}}
  else if(e.st==5){e.vx=e.lx;if(e.tm>0)e.tm--;if(e.g&&e.tm<=0){e.st=3;e.tm=56;shake=10;sfx('wave');[-1,1].forEach(function(s){projs.push({x:e.x+e.w/2-12,y:e.y+e.h-16,w:24,h:16,vx:s*4.4,vy:0,l:44,t:1,dmg:1,parry:0})})}}
  else{e.vx=0;if(--e.tm<=0){e.st=0;e.tm=34}}},
 dum:function(e){e.vx=0;e.hp=e.mhp;e.d=sgn(P.x-e.x)||1;e.poise=0;e.stagger=0;e.alert=0;if(e.dt_>0&&--e.dt_==0){floatText(e.x+15,e.y-30,'المجموع '+e.sum+' · '+Math.round(e.sum/Math.max(.4,(e.t1-e.t0)/60))+'/ث','#8cffb0',14);e.sum=0}}};
var prevUpdateEnemy=updateEnemy;
updateEnemy=function(e){var f=NAI[e.t];if(f&&(e.t=='dum'||!(e.stagger>0)&&!(e.det>0))){var cx=e.x+e.w/2,cy=e.y+e.h/2,dx=P.x+12-cx;f(e,dx,P.y+21-cy,Math.abs(dx))}
 else if(f&&e.stagger>0){e.hook=null;e.faded=0;if(e.t=='div')e.dmg=0;if(e.st!=3){e.st=3;e.tm=30}}
 prevUpdateEnemy(e);if(f&&(e.t=='div'||e.t=='hal')&&!e.g)e.vx=0};
var baseAtkNow=attackingNow;attackingNow=function(e){return NAI[e.t]?e.warnT>0||e.st==2||e.st==5:baseAtkNow(e)};
var baseHit=hitTarget;
hitTarget=function(t,d,info){info=info||{};
 if(t.t=='mir'&&info.type=='spell'&&!(t.stagger>0)&&t.st!=3&&sgn((P.x+12)-(t.x+t.w/2))==t.d){t.hf=5;sfx('s_mirror');floatText(t.x+13,t.y,'انعكست!','#c6fffa',13);if(fc%4==0){var a=Math.atan2(P.y+18-t.y-20,P.x+12-t.x);eProj(t.x+13,t.y+18,Math.cos(a)*5,Math.sin(a)*5,{owner:t})}return false}
 var h0=t.hp,r=baseHit(t,d,info);if(r&&!t.clone){var dd=h0-t.hp;if(t.t=='dum'){if(!t.sum){t.sum=0;t.t0=fc}t.sum+=dd;t.t1=fc;t.dt_=80}else if(dd>0&&info.type)addUlt(info.type=='melee'?3.2:1.6)}return r};
var prevPopulate=populate;
populate=function(reg,force){prevPopulate(reg,force);if(reg==0&&!ens.some(function(e){return e.t=='dum'}))ens.push(makeEnemy({t:'dum',reg:0,x:rox(0)+130,y:roy(0)+900,id:'dum'},{event:'dummy'}))};
var prevKill=killEnemy;killEnemy=function(e){if(!e.dead)addUlt(e.elite?14:6);prevKill(e)};
/* ---------- الرسم ---------- */
var NDR={
 div:function(e,f,g,c){var h=e.h;if(e.st==0||e.st==1){var k=e.st==1?1.5+Math.sin(fc*.9)*.2:1;ctx.fillStyle='#3a1d10';ctx.strokeStyle='#ff9b62';ctx.beginPath();ctx.moveTo(-26*k,h/2+2);ctx.quadraticCurveTo(-8,h/2-15*k,0,h/2-13*k);ctx.quadraticCurveTo(12,h/2-11*k,26*k,h/2+2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd9a0';ctx.fillRect(4,h/2-9*k,3,2);ctx.fillRect(-3,h/2-9*k,3,2);return}
  ctx.beginPath();ctx.moveTo(0,-h/2-6);ctx.quadraticCurveTo(16,-h/4,12,h/2);ctx.lineTo(3,h/2-7);ctx.lineTo(-4,h/2);ctx.lineTo(-12,h/2-6);ctx.quadraticCurveTo(-15,-h/4,0,-h/2-6);ctx.fill();ctx.stroke();
  var a=e.st==2?-1.1:.7;[-1,1].forEach(function(s){ctx.save();ctx.scale(s,1);ctx.translate(9,-2);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(20,-6);ctx.lineTo(27,2);ctx.lineTo(17,4);ctx.lineTo(0,4);ctx.fill();ctx.stroke();ctx.restore()});
  ctx.fillStyle='#e8d9c8';ctx.beginPath();ctx.ellipse(1,-9,7,9,0,0,6.3);ctx.fill();ctx.fillStyle='#1a0a05';ctx.beginPath();ctx.arc(-1,-11,2,0,6.3);ctx.arc(5,-11,2,0,6.3);ctx.arc(2,-4,2.6,0,6.3);ctx.fill();if(e.st==3)glow(2,-9,18,'#ff9b62',.5)},
 hrp:function(e,f,g,c){var h=e.h;ctx.beginPath();ctx.moveTo(-14,-8);ctx.lineTo(13,-10);ctx.lineTo(16,h/2-6);ctx.lineTo(8,h/2-2);ctx.lineTo(3,h/2-8);ctx.lineTo(-5,h/2);ctx.lineTo(-16,h/2-5);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#1a0d08';ctx.fillRect(-9,h/2-6,6,7);ctx.fillRect(4,h/2-6,6,7);
  ctx.fillStyle='#d8c7b4';ctx.beginPath();ctx.ellipse(1,-17,9,10,0,0,6.3);ctx.fill();ctx.fillStyle=f?'#fff':'#2b1710';ctx.beginPath();ctx.moveTo(-15,-19);ctx.quadraticCurveTo(0,-26,17,-18);ctx.lineTo(8,-21);ctx.lineTo(6,-32);ctx.lineTo(-6,-32);ctx.lineTo(-8,-21);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ff9b62';ctx.fillRect(1,-18,3,2.4);ctx.fillRect(6,-18,3,2.4);
  var hx=e.hook?14+e.hook.x:16,hy=e.hook?-6:e.st==1?-26:-2;ctx.strokeStyle='#a58a78';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(8,-4);ctx.lineTo(hx,hy);ctx.stroke();ctx.setLineDash([]);ctx.save();ctx.translate(hx,hy);if(e.st==1)ctx.rotate(fc*.5);ctx.strokeStyle='#d8c7b4';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.moveTo(1,-9);ctx.quadraticCurveTo(13,0,1,9);ctx.stroke();ctx.restore()},
 mir:function(e,f,g,c){var h=e.h,s=Math.sin(fc*.1)*2,sp=e.st==2?.5:0;ctx.rotate(sp*.5);ctx.beginPath();ctx.moveTo(-3,-10);ctx.quadraticCurveTo(5,2,13+s,h/2);for(var i=0;i<4;i++)ctx.lineTo(9-i*7+s*.4,h/2-(i%2?8:0));ctx.lineTo(-17-s,h/2);ctx.quadraticCurveTo(-8,2,-3,-10);ctx.fill();ctx.stroke();ctx.fillStyle=f?'#fff':'#eefcff';ctx.beginPath();ctx.ellipse(1,-17,6.5,8.5,.1,0,6.3);ctx.fill();ctx.strokeStyle='#17606a';ctx.beginPath();ctx.moveTo(2,-25);ctx.lineTo(0,-17);ctx.lineTo(4,-10);ctx.stroke();ctx.fillStyle='#0b2931';ctx.beginPath();ctx.ellipse(-1.5,-17,1.4,3,0,0,6.3);ctx.fill();ctx.fillStyle='#63e6dc';ctx.beginPath();ctx.ellipse(4.5,-17,1.6,3.2,0,0,6.3);ctx.fill();
  ctx.fillStyle='#c6fffa';for(i=-2;i<3;i++){ctx.beginPath();ctx.moveTo(i*3-1.5,-24);ctx.lineTo(i*4,-32-(i%2?0:5));ctx.lineTo(i*3+1.5,-24);ctx.fill()}
  ctx.save();ctx.translate(e.st==2?20:14,-2);ctx.rotate(e.st==1?-.7:e.st==2?1.2:0);ctx.fillStyle='rgba(180,255,250,.75)';ctx.strokeStyle='#eaffff';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(0,0,6,17,0,0,6.3);ctx.fill();ctx.stroke();ctx.restore();if(e.st!=3&&!(e.stagger>0))glow(15,-2,22,'#7ffaf0',.35)},
 eye:function(e,f,g,c){var s=Math.sin(fc*.12);for(var i=0;i<5;i++){ctx.strokeStyle='#6b4fa8';ctx.lineWidth=2.6-i*.3;ctx.beginPath();ctx.moveTo(-10+i*5,8);ctx.quadraticCurveTo(-14+i*7+s*4,24,-10+i*5+Math.sin(fc*.1+i)*6,34);ctx.stroke()}ctx.fillStyle=g;ctx.strokeStyle='#c5a6ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,17,0,6.3);ctx.fill();ctx.stroke();for(i=0;i<8;i++){ctx.save();ctx.rotate(i*.785+fc*.01);ctx.beginPath();ctx.moveTo(-3,-17);ctx.lineTo(0,-25);ctx.lineTo(3,-17);ctx.fill();ctx.stroke();ctx.restore()}
  var op=e.st==1?1.2:e.st==2?1.5:e.st==3?.25:.8;ctx.fillStyle=f?'#fff':'#f1eaff';ctx.beginPath();ctx.ellipse(1,0,13,8*op,0,0,6.3);ctx.fill();ctx.fillStyle=e.st==1||e.st==2?'#ff3d6a':'#5a2fc0';ctx.beginPath();ctx.arc(4,0,Math.min(5,6*op),0,6.3);ctx.fill();ctx.fillStyle='#08030f';ctx.beginPath();ctx.ellipse(4,0,1.6,Math.min(4,5*op),0,0,6.3);ctx.fill()},
 hal:function(e,f,g,c){var h=e.h;ctx.fillStyle='#120a24';ctx.beginPath();ctx.moveTo(-8,-18);ctx.quadraticCurveTo(-26+Math.sin(fc*.08)*2,6,-21,h/2);ctx.lineTo(-4,h/2-5);ctx.lineTo(4,-16);ctx.fill();ctx.stroke();ctx.fillStyle='#0c0718';ctx.fillRect(-9,h/2-15,7,15);ctx.fillRect(3,h/2-15,7,15);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-14,-16);ctx.lineTo(14,-16);ctx.lineTo(9,h/2-12);ctx.lineTo(-10,h/2-12);ctx.closePath();ctx.fill();ctx.stroke();[-1,1].forEach(function(s){ctx.beginPath();ctx.moveTo(s*6,-18);ctx.lineTo(s*20,-22);ctx.lineTo(s*17,-8);ctx.closePath();ctx.fill();ctx.stroke()});
  ctx.fillStyle=f?'#fff':'#e8e2f7';ctx.beginPath();ctx.moveTo(-7,-32);ctx.lineTo(8,-32);ctx.lineTo(7,-20);ctx.lineTo(1,-12);ctx.lineTo(-6,-20);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#8a4dff';ctx.fillRect(-1,-26,8,2.4);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-9,-31);ctx.lineTo(0,-46);ctx.lineTo(10,-31);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.save();ctx.translate(11,-6);ctx.rotate(e.st==1||e.st==4?-1.1:e.st==2?1.5:e.st==5?-.4:.18);ctx.fillStyle='#4b3a70';ctx.fillRect(-2,-48,4,78);ctx.fillStyle='#dcd0f5';ctx.beginPath();ctx.moveTo(0,-66);ctx.lineTo(5,-48);ctx.quadraticCurveTo(22,-52,20,-34);ctx.quadraticCurveTo(12,-40,3,-36);ctx.lineTo(-3,-36);ctx.lineTo(-9,-44);ctx.closePath();ctx.fill();ctx.strokeStyle='#8a4dff';ctx.stroke();ctx.restore()},
 dum:function(e,f){ctx.fillStyle='#5a4028';ctx.fillRect(-3,-6,6,30);ctx.fillRect(-18,-8,36,5);ctx.fillStyle=f?'#fff':'#a98a5c';ctx.strokeStyle='#4a3418';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,2,11,14,0,0,6.3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-8,-4);ctx.lineTo(8,9);ctx.moveTo(8,-4);ctx.lineTo(-8,9);ctx.stroke();mask(0,-18,9,true)}};
var prevNewEnemy=drawNewEnemy;
drawNewEnemy=function(e,c){var fn=NDR[e.t];if(!fn)return prevNewEnemy(e,c);var f=e.hf>0,pa=EP[e.reg],w=e.w,h=e.h;
 if(e.t=='eye'&&(e.st==1||e.st==2)&&e.an!==undefined){var cx=e.x+w/2,cy=e.y+h/2;ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=e.st==2?'#f1eaff':'#ff3d6a';ctx.lineWidth=e.st==2?14*(e.tm/16)+4:1.4;ctx.globalAlpha=e.st==2?.9:.5;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(e.an)*520,cy+Math.sin(e.an)*520);ctx.stroke();if(e.st==2){ctx.strokeStyle='#a05cff';ctx.lineWidth*=2.2;ctx.globalAlpha=.35;ctx.stroke()}ctx.restore()}
 ctx.save();ctx.translate(e.x+w/2,e.y+h/2);if(e.elite){ctx.scale(1.25,1.25)}ctx.scale(e.d,1);var g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,f?'#fff':pa[0]);g.addColorStop(1,f?'#fff':pa[1]);ctx.fillStyle=g;ctx.strokeStyle=c.c;ctx.lineWidth=1.4;fn(e,f,g,c);ctx.restore()};
/* ===== X40: ثلاثة زعماء بأجساد وهجمات وقاعات خاصة + مقدمات سينمائية ===== */
var XZ=[],INTRO={t:0,id:0};
function xz(o){o.t0=o.t;XZ.push(o);return o}
function hurtX(o,x){var r=hurt(o.dmg||1,x,{heavy:o.heavy,parry:o.parry});if(r=='hit'&&boss)boss.hits++;return r}
function pcx(){return P.x+12}function pcy(){return P.y+21}
function updateXZ(){for(var i=XZ.length-1;i>=0;i--){var o=XZ[i],hit=false,k;if(o.t>0){o.t--;if(o.track&&o.t>14){o.x=pcx()}if(o.t==0){if(o.snd)sfx(o.snd);if(o.sh)shake=Math.max(shake,o.sh)}continue}o.dur--;
  switch(o.k){
  case'poly':for(k=0;k<o.p.length-2&&!hit;k+=2)hit=segDist(pcx(),pcy(),o.p[k],o.p[k+1],o.p[k+2],o.p[k+3])<15;break;
  case'rect':hit=ovl2(P,o);break;
  case'blast':hit=Math.hypot(pcx()-o.x,pcy()-o.y)<o.r+7;break;
  case'spear':o.x+=Math.cos(o.a)*o.v;o.y+=Math.sin(o.a)*o.v;hit=Math.hypot(pcx()-o.x,pcy()-o.y)<17;break;
  case'sweep':var a=o.a0+(o.a1-o.a0)*(1-o.dur/o.len0);o.a=a;hit=segDist(pcx(),pcy(),o.x,o.y,o.x+Math.cos(a)*900,o.y+Math.sin(a)*900)<14;break;
  case'hole':var dx=o.x-pcx(),dy=o.y-pcy(),d=Math.hypot(dx,dy)||1;if(P.dt<=0)P.vx+=dx/d*.42;hit=d<30;if(o.dur%17==0){var q=o.dur*.11;[0,2.09,4.19].forEach(function(z){eProj(o.x+Math.cos(q+z)*34,o.y+Math.sin(q+z)*34,Math.cos(q+z)*2.9,Math.sin(q+z)*2.9,{owner:boss,r:7,l:170,ghost:1})})}break}
  if(hit&&P.iv<=0){var r=hurtX(o,o.k=='rect'?o.x+o.w/2:o.x||pcx());if(r=='parried'){doParrySuccess(boss||o,false);o.dur=0}}
  if(o.dur<=0)XZ.splice(i,1)}}
var prevProjs=updateProjs;updateProjs=function(){prevProjs();if(XZ.length)updateXZ()};
/* ---------- حركات فارس الرماد ---------- */
function toFloor(b,a){if(b.def.fly)b.y+=(a.G-b.h-b.y)*.16}
MOVES.aSwing=function(b,a,d){var t=b.t;if(t==1){b.d=d;tele(b,'#ffd23f',34);sfx('e_heavy')}b.vx=t<30&&Math.abs(P.x-b.x)>150?b.d*2.6:0;
 var n=b.phase>0?2:1,w=(t-34)%34,seg_=Math.floor((t-34)/34);if(t<34){b.anA=-2.5;b.anL=60;return}
 if(seg_<n){if(w==0){b.d=d;sfx('s_anchor')}var k=clamp(w/16,0,1);b.anA=seg_%2?1.4-3.6*k:-2.5+3.4*k;b.anL=150;if(w<18){var ax=b.x+b.w/2+Math.cos(b.anA)*150*b.d,ay=b.y+40+Math.sin(b.anA)*120;if(ovl2(P,{x:Math.min(ax,b.x+b.w/2)-18,y:Math.min(ay,b.y+40)-18,w:Math.abs(ax-b.x-b.w/2)+36,h:Math.abs(ay-b.y-40)+36})&&segDist(pcx(),pcy(),b.x+b.w/2,b.y+40,ax,ay)<34)bossMelee(b,{x:P.x-2,y:P.y-2,w:30,h:46})}if(w==17){shake=10;burst(b.x+b.w/2+b.d*130,a.G-6,'#ff9b62',16,5)}return}
 b.anL=60;b.anA=.6;if(t==34+n*34)b.weak=36;return t>34+n*34+30};
MOVES.aThrow=function(b,a,d){var t=b.t;b.vx=0;if(t==1){b.d=d;tele(b,'#ff4d4d',30);b.anA=-2.2;b.low=Math.random()<.5}if(t<30)return;if(t==30)sfx('s_anchor');var k=t-30,L_=k<26?k*22:(52-k)*22;if(k>52){b.thr=null;b.anA=.6;return t>96}
 b.thr={x:b.x+b.w/2+b.d*(30+L_),y:b.low?a.G-26:a.G-74};if(k==26)shake=8;if(ovl2(P,{x:b.thr.x-24,y:b.thr.y-22,w:48,h:44}))hurtX({heavy:1},b.x+b.w/2)};
MOVES.tide=function(b,a){b.vx=0;if(b.t==1){tele(b,'#ff4d4d',50);sfx('horn');toast('المدّ يغمر الحوض — إلى المنصات!','#ff9b62');xz({k:'rect',st:'flood',x:a.x,y:a.G-34,w:a.w,h:34,t:62,dur:80,c:'#ff7b2a',snd:'wave',sh:8})}return b.t>70};
MOVES.geyser=function(b,a,d){b.vx=0;if(b.t==1){tele(b,'#ff4d4d',30);sfx('warn');var x0=b.x+b.w/2,n=b.phase==2?7:5;for(var i=1;i<=n;i++)[d].concat(b.phase==2?[-d]:[]).forEach(function(s){var x=x0+s*i*96;if(x>a.x+20&&x<a.x+a.w-20)xz({k:'rect',st:'geyser',x:x-22,y:a.G-190,w:44,h:190,t:26+i*10,dur:18,c:'#ff9b62',snd:i%2?'wave':0})})}return b.t>104};
/* ---------- حركات سيدة المرايا ---------- */
MOVES.waltz=function(b,a,d){var k=(b.t-1)%46,n=Math.floor((b.t-1)/46);if(n>=(b.phase?4:3)){b.vx=0;if(k==0)b.weak=44;hover(b,150);return b.t>46*(b.phase?4:3)+44}
 if(k==0){b.wx=clamp(P.x+(n%2?-150:150)*d,a.x+30,a.x+a.w-80);b.wy=[a.G-b.h-4,a.G-250,a.G-b.h-60,a.G-250][n%4];b.sx0=b.x;b.sy0=b.y;tele(b,'#ffd23f',20)}
 b.vx=0;if(k<20)return;if(k==20)sfx('dash');var q=(k-20)/18;if(q<=1){var e=q*q*(3-2*q);b.x=b.sx0+(b.wx-b.sx0)*e;b.y=b.sy0+(b.wy-b.sy0)*e-Math.sin(q*3.14)*40;if(k%6==0)xz({k:'blast',st:'shard',x:b.x+b.w/2,y:b.y+b.h/2,r:46,t:52,dur:8,c:'#7ffaf0',snd:'s_fang'});if(ovl2(P,{x:b.x,y:b.y+10,w:b.w,h:b.h-20}))bossMelee(b,{x:P.x,y:P.y,w:24,h:42})}};
MOVES.laser=function(b,a){b.vx=(a.x+a.w/2-b.w/2-b.x)*.05;hover(b,250,.08);if(b.t==20||b.phase==2&&b.t==84){sfx('warn');var x=b.x+b.w/2,y=b.y+40,p=[x,y],m=[],s=Math.random()<.5?1:-1,n=b.phase==2?5:4;for(var i=0;i<n;i++){var nx=a.x+(s>0?a.w-40-Math.random()*90:40+Math.random()*90),ny=i==n-1?a.G-14:i==0?clamp(pcy()+(Math.random()*60-30),a.G-250,a.G-20):a.G-30-Math.random()*220;p.push(nx,ny);m.push(nx,ny);s=-s}xz({k:'poly',p:p,m:m,t:58,dur:20,c:'#7ffaf0',snd:'beam',heavy:1})}return b.t>(b.phase==2?178:112)};
MOVES.half=function(b,a){b.vx=(a.x+a.w/2-b.w/2-b.x)*.05;hover(b,220,.06);if(b.t==1){tele(b,'#ff4d4d',50);sfx('mirrorflip');toast('نصف القاعة كذبة...','#c6fffa')}var n=b.phase==2?3:2;for(var i=0;i<n;i++)if(b.t==4+i*62){var s=(i+(b.qi%2))%2;xz({k:'rect',st:'half',x:a.x+(s?a.w/2:0),y:a.G-330,w:a.w/2,h:330,t:54,dur:12,c:s?'#ff9be6':'#7ffaf0',snd:'s_mirror',heavy:1,sh:8})}return b.t>n*62+26};
MOVES.reflect=function(b,a){b.vx*=.8;hover(b,200);if(b.t==1){tele(b,'#c5a6ff',34);sfx('x_echo')}if(b.t==34&&!b.clones.length){toast('انعكاسك يقلّد هجومك... اكسره!','#ff9be6');b.clones.push({clone:1,refl:1,x:2*(a.x+a.w/2)-P.x-24,y:P.y,w:24,h:42,hp:1,active:true,l:420,cd:40})}return b.t>62};
function updateRefl(b){var a=b.arena;for(var i=b.clones.length-1;i>=0;i--){var c=b.clones[i];if(!c.refl)continue;if(c.dead||--c.l<=0){burst(c.x+12,c.y+20,'#ff9be6',30,6);if(c.dead){b.weak=Math.max(b.weak,60);sfx('s_mirror')}b.clones.splice(i,1);continue}
  c.x+=(clamp(2*(a.x+a.w/2)-P.x-24,a.x+4,a.x+a.w-28)-c.x)*.5;c.y+=(P.y-c.y)*.6;if(c.cd>0)c.cd--;if(P.act&&P.act.t==Math.max(1,P.act.hitAt)&&c.cd<=0&&!P.act.noHit){c.cd=34;var s=-P.d;xz({k:'blast',st:'slash',x:c.x+12+s*44,y:c.y+20,r:40,t:20,dur:7,c:'#ff9be6',snd:'slash',parry:1})}if(Math.hypot(pcx()-c.x-12,pcy()-c.y-20)<22)hurtX({},c.x+12)}}
/* ---------- حركات الملك المجهول ---------- */
function kBox(b,r){return{x:b.d>0?b.x+b.w/2:b.x+b.w/2-r,y:b.y+30,w:r,h:b.h-30}}
MOVES.sweep=function(b,a,d){var n=b.phase==0?2:3,k=(b.t-1)%40,i=Math.floor((b.t-1)/40);toFloor(b,a);if(i>=n){b.atk=null;b.vx=0;b.sa=.2;if(k==0&&i==n)b.weak=40;return b.t>n*40+38}
 if(k==0){b.d=d;tele(b,'#ffd23f',24);b.sa=i%2?1.6:-2.3}b.vx=k>6&&k<24&&Math.abs(P.x-b.x)>120?b.d*(3.2+b.phase):0;if(k==24){sfx('s_silence');b.sa=i%2?-1.9:1.5}if(k>=24&&k<32){var bx=kBox(b,170);b.atk=bx;bossMelee(b,bx)}else b.atk=null};
MOVES.kstep=function(b,a,d){b.vx=0;if(b.t==1){sfx('cast');b.fade=1}if(b.t<22){b.fade=1-b.t/22;return}if(b.t==22){burst(b.x+b.w/2,b.y+80,'#8a4dff',30,6);b.x=inArenaX(a,P.x-P.d*140-18,34);b.y=a.G-b.h;b.d=sgn(P.x-b.x)||1;burst(b.x+b.w/2,b.y+80,'#8a4dff',30,6);tele(b,'#ffd23f',24);b.sa=-1.57}if(b.t<46){b.fade=(b.t-22)/24;return}b.fade=1;if(b.t==46){sfx('dash');b.sa=1.57}if(b.t<62){b.vx=b.d*13;b.atk={x:b.d>0?b.x+b.w-10:b.x-90,y:b.y+50,w:100,h:50};bossMelee(b,b.atk);return}b.vx*=.7;b.atk=null;if(b.t==64&&b.phase==2&&!b.stp){b.stp=1;b.t=0;return}if(b.t==65){b.stp=0;b.weak=34}return b.t>96};
MOVES.kslam=function(b,a,d){b.vx=0;toFloor(b,a);if(b.t==1){tele(b,'#ff4d4d',38);b.sa=-3.1;sfx('warn')}if(b.t==38){b.sa=1.3;shake=16;sfx('wave');var x0=b.x+b.w/2;for(var i=1;i<9;i++)[-1,1].forEach(function(s){var x=x0+s*(30+i*74);if(x>a.x+10&&x<a.x+a.w-10&&!(b.phase<2&&i%2==0&&s==b.d*-1))xz({k:'rect',st:'pillar',x:x-17,y:a.G-230,w:34,h:230,t:12+i*7,dur:14,c:'#a05cff',snd:i%3==1?'s_spikes':0,heavy:1})})}if(b.t==60)b.weak=46;return b.t>112};
MOVES.hands=function(b,a){b.vx=(a.x+a.w/2-b.w/2-b.x)*.02;if(b.def.fly)hover(b,210,.05);if(b.t==1){tele(b,'#ff4d4d',24);toast('عباءته تمتد تحت الأرض...','#c5a6ff')}var n=b.phase==2?7:5;if(b.t>10&&(b.t-11)%20==0&&(b.t-11)/20<n)xz({k:'rect',st:'hand',x:clamp(pcx()+P.vx*7,a.x+24,a.x+a.w-24)-23,y:a.G-104,w:46,h:104,t:34,dur:15,c:'#8a4dff',snd:'e_ghost'});return b.t>n*20+44};
MOVES.spears=function(b,a){b.vx*=.9;if(b.def.fly)hover(b,230,.05);if(b.t==1){tele(b,'#ffd23f',34);sfx('s_blades')}var n=b.phase==2?3:2;for(var q=0;q<n;q++)if(b.t==12+q*50){var m=9,gap=Math.random()*m|0;for(var i=0;i<m;i++){if(i==gap)continue;var an=Math.PI+i/(m-1)*Math.PI,x=pcx()+Math.cos(an)*210,y=Math.min(a.G-8,pcy()+Math.sin(an)*190);xz({k:'spear',x:x,y:y,a:Math.atan2(pcy()-y,pcx()-x),v:9.5,t:36+i*2,dur:34,c:'#d4b3ff',parry:1,snd:i%4==0?'shot':0})}}return b.t>n*50+52};
MOVES.eclipse=function(b,a){b.vx=(a.x+a.w/2-b.w/2-b.x)*.07;if(b.def.fly)hover(b,250,.08);if(b.t==1){tele(b,'#ff4d4d',50);sfx('horn');b.dark=1;b.sa=-3.14}if(b.t==52){var s=P.x>a.x+a.w/2?1:-1;xz({k:'sweep',x:a.x+a.w/2,y:a.G-300,a0:s>0?-.05:Math.PI+.05,a1:s>0?Math.PI+.05:-.05,t:26,dur:b.phase==2?84:104,len0:b.phase==2?84:104,c:'#d4b3ff',snd:'beam',heavy:1})}if(b.t>180){b.dark=0;b.sa=.2;if(b.t==181)b.weak=50}return b.t>226};
MOVES.hole=function(b,a){b.vx=(a.x+(P.x<a.x+a.w/2?a.w*.8:a.w*.12)-b.x)*.04;hover(b,200,.06);if(b.t==1){tele(b,'#ff4d4d',40);sfx('s_nova');toast('ثقب الصمت يجذبك — اندفع بعيداً!','#c5a6ff');xz({k:'hole',x:a.x+a.w/2,y:a.G-120,t:46,dur:170,c:'#a05cff',snd:'beam'})}if(b.t==216)b.weak=44;return b.t>250};
/* ---------- بدء القتال، المقدمة، والمراحل ---------- */
var baseStart=startBoss;
startBoss=function(i,rem){baseStart(i,rem);XZ.length=0;var b=boss,a=b.arena;b.def=Object.create(BOSS[i]);b.fade=1;b.sa=.2;b.anA=.6;b.anL=60;b.cl=[];if(a.flip){b.x=a.x+110;b.d=1}
 /* لوحة تعريف قصيرة: يبقى التحكم بيدك */INTRO={t:rem?70:150,id:i};b.rest=rem?60:128;b.invul=b.rest;if(!rem)bqT=0;b.quote=bossQuote;if(rem)P.iv=Math.max(P.iv,60)};
var baseRematch=rematch;rematch=function(i){var ok=baseRematch(i);if(ok&&boss&&boss.arena.flip){var a=boss.arena;P.x=a.x+a.w-150;P.safeX=P.x;cam=clamp(P.x-VW*.5,0,3*RW-VW)}return ok};
var prevBoss=updateBoss;
updateBoss=function(){var b=boss;if(!b)return;if(INTRO.t>0){INTRO.t--;if(INTRO.t==40&&b.quote&&!b.rematch){bossQuote=b.quote;bqT=150}}var ph=b.phase;b.d0=b.d;prevBoss();if(!boss||b.done){XZ.length=0;return}
 if(b.phase!=ph){XZ.length=0;b.thr=null;b.dark=0;b.fade=1;b.stp=0;b.invul=90;b.rest=84;slowT=SET.calm?0:36;for(var q=0;q<3;q++)xz({k:'blast',st:'ring',x:b.x+b.w/2,y:b.y+b.h/2,r:0,t:q*8+1,dur:26,c:L[b.arena.reg].c});
  if(b.id==8){if(b.phase>=1)b.def.fly=1;bossQuote=['','خبّأتُهم في عباءتي... ألا تسمعهم؟','إن سقط التاج، فمن سيتذكر؟'][b.phase];bqT=160}
  if(b.id==7)MIR.ph=1-MIR.ph}
 if(b.stagger>0){b.thr=null;b.dark=0;b.fade=1;b.atk=null}
 if(b.clones&&b.clones.length)updateRefl(b);
 if(b.mv!='eclipse')b.dark=0;b.cloneX=0};
var prevEndA=endArena;endArena=function(){prevEndA();XZ.length=0;INTRO.t=0};
/* ---------- رسم المناطق الخاصة ---------- */
var prevDrawProjs=drawProjs;
drawProjs=function(){prevDrawProjs();for(var i=0;i<XZ.length;i++){var o=XZ[i],w=o.t>0,k=o.t0?1-o.t/o.t0:1,j,g;ctx.save();
 if(o.k=='poly'){for(j=0;j<o.m.length;j+=2){ctx.save();ctx.translate(o.m[j],o.m[j+1]);glow(0,0,30,o.c,.5);ctx.fillStyle='#d8fffb';ctx.strokeStyle='#2c8088';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,7,22*Math.min(1,k*2),0,0,6.3);ctx.fill();ctx.stroke();ctx.restore()}ctx.beginPath();var lim=w?o.p.length:o.p.length;for(j=0;j<lim;j+=2)j?ctx.lineTo(o.p[j],o.p[j+1]):ctx.moveTo(o.p[j],o.p[j+1]);if(w){ctx.globalAlpha=.35+.35*Math.abs(Math.sin(fc*.25));ctx.strokeStyle='#ff5a6a';ctx.lineWidth=1.5;ctx.setLineDash([9,6]);ctx.stroke()}else{ctx.globalCompositeOperation='lighter';ctx.strokeStyle=o.c;ctx.lineWidth=18;ctx.globalAlpha=.4;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.globalAlpha=1;ctx.stroke()}}
 else if(o.k=='rect'){if(w){ctx.globalAlpha=(o.st=='half'?.1:.2)+.18*Math.abs(Math.sin(fc*.22));ctx.fillStyle=o.st=='half'?o.c:'#ff4d3a';if(o.st=='half'||o.st=='flood')ctx.fillRect(o.x,o.y,o.w,o.h);else{ctx.fillRect(o.x,o.y+o.h-6,o.w,6);ctx.globalAlpha*=.5;ctx.fillRect(o.x+o.w/2-1.5,o.y,3,o.h)}if(o.st=='half'){ctx.globalAlpha=.8;ctx.strokeStyle=o.c;ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.strokeRect(o.x+4,o.y,o.w-8,o.h-2)}}
  else if(o.st=='flood'){g=ctx.createLinearGradient(0,o.y,0,o.y+o.h);g.addColorStop(0,'#ffcf8a');g.addColorStop(.2,'#e8571a');g.addColorStop(1,'#5a1608');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(o.x,o.y+o.h);for(j=0;j<=o.w;j+=16)ctx.lineTo(o.x+j,o.y+Math.sin(j*.04+fc*.12)*5);ctx.lineTo(o.x+o.w,o.y+o.h);ctx.fill();glow(o.x+o.w/2,o.y,o.w*.5,'#ff7b2a',.25)}
  else if(o.st=='half'){ctx.fillStyle=o.c;ctx.globalAlpha=.55*(o.dur/12);ctx.fillRect(o.x,o.y,o.w,o.h);ctx.fillStyle='#fff';for(j=0;j<14;j++)poly([o.x+(j*83)%o.w,o.y+(j*57)%o.h,o.x+(j*83)%o.w+16,o.y+(j*57)%o.h+30,o.x+(j*83)%o.w-8,o.y+(j*57)%o.h+22],1)}
  else if(o.st=='hand'){var up=Math.min(1,(15-o.dur)/4)*Math.min(1,o.dur/4);ctx.translate(o.x+o.w/2,o.y+o.h);ctx.scale(1,up);ctx.fillStyle='#0d0620';ctx.strokeStyle='#a05cff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-9,-46,-17,-62);ctx.lineTo(-24,-88);ctx.lineTo(-12,-70);ctx.lineTo(-10,-104);ctx.lineTo(-2,-72);ctx.lineTo(4,-108);ctx.lineTo(8,-71);ctx.lineTo(18,-98);ctx.lineTo(15,-64);ctx.lineTo(26,-66);ctx.lineTo(15,-46);ctx.quadraticCurveTo(9,-26,15,0);ctx.closePath();ctx.fill();ctx.stroke()}
  else{ctx.globalCompositeOperation='lighter';g=ctx.createLinearGradient(o.x,0,o.x+o.w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,o.c);g.addColorStop(.5,'#fff');g.addColorStop(.7,o.c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;var hh=o.h*Math.min(1,o.dur/6+.3);if(o.st=='geyser'){ctx.beginPath();ctx.moveTo(o.x+8,o.y+o.h);ctx.quadraticCurveTo(o.x+o.w/2,o.y+o.h-hh*.5,o.x-14+Math.sin(fc)*4,o.y+o.h-hh);ctx.lineTo(o.x+o.w+14,o.y+o.h-hh);ctx.quadraticCurveTo(o.x+o.w/2,o.y+o.h-hh*.5,o.x+o.w-8,o.y+o.h);ctx.fill()}else ctx.fillRect(o.x,o.y+o.h-hh,o.w,hh)}}
 else if(o.k=='blast'){if(o.st=='ring'){if(!w){ctx.globalAlpha=o.dur/30;ctx.strokeStyle=o.c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(o.x,o.y,(26-o.dur)*15,0,6.3);ctx.stroke()}}
  else if(w){ctx.translate(o.x,o.y);ctx.strokeStyle=o.c;ctx.globalAlpha=.35+.4*k;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,o.r*(1.5-k*.5),0,6.3);ctx.stroke();if(o.st=='shard'){ctx.rotate(fc*.05);ctx.fillStyle='#eaffff';ctx.globalAlpha=.9;poly([0,-13,6,0,0,13,-6,0],1)}}
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9*o.dur/8;glow(o.x,o.y,o.r*1.5,o.c,.9);ctx.strokeStyle='#fff';ctx.lineWidth=2;for(j=0;j<8;j++){var an=j*.785+o.x;ctx.beginPath();ctx.moveTo(o.x+Math.cos(an)*o.r*.2,o.y+Math.sin(an)*o.r*.2);ctx.lineTo(o.x+Math.cos(an)*o.r,o.y+Math.sin(an)*o.r);ctx.stroke()}}}
 else if(o.k=='spear'){ctx.translate(o.x,o.y);ctx.rotate(o.a);glow(0,0,26,'#a05cff',.7*k);ctx.globalAlpha=w?.3+.6*k:1;ctx.fillStyle='#f1eaff';ctx.strokeStyle='#8a4dff';ctx.lineWidth=1.2;poly([24,0,8,-5,-26,-2,-32,0,-26,2,8,5],1,1)}
 else if(o.k=='sweep'){var a=w?o.a0:o.a===undefined?o.a0:o.a;ctx.translate(o.x,o.y);glow(0,0,70,'#a05cff',.8);ctx.fillStyle='#05020c';ctx.beginPath();ctx.arc(0,0,20,0,6.3);ctx.fill();ctx.strokeStyle='#d4b3ff';ctx.lineWidth=3;ctx.stroke();ctx.rotate(a);if(w){ctx.strokeStyle='#ff5a6a';ctx.lineWidth=1.5;ctx.globalAlpha=.6;ctx.setLineDash([9,6]);ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(900,0);ctx.stroke()}else{ctx.globalCompositeOperation='lighter';ctx.fillStyle='#8a4dff';ctx.globalAlpha=.45;ctx.fillRect(18,-13,900,26);ctx.fillStyle='#fff';ctx.globalAlpha=1;ctx.fillRect(18,-4,900,8)}}
 else if(o.k=='hole'){var R=w?30*k:30+Math.sin(fc*.2)*3;ctx.translate(o.x,o.y);glow(0,0,R*5,'#6a2fd0',.6);ctx.strokeStyle='#c5a6ff';for(j=0;j<4;j++){ctx.save();ctx.rotate(-fc*.05+j*1.57);ctx.globalAlpha=.5;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R*1.9,0,1.1);ctx.stroke();ctx.beginPath();ctx.arc(0,0,R*3-(fc*1.2+j*9)%(R*1.6),.6,1.5);ctx.stroke();ctx.restore()}ctx.globalAlpha=1;ctx.fillStyle='#020008';ctx.beginPath();ctx.arc(0,0,R,0,6.3);ctx.fill();ctx.lineWidth=2.5;ctx.stroke()}
 ctx.restore()}};
/* ---------- أجساد الزعماء ---------- */
function drawAnchor(x,y,r,s,f){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);ctx.strokeStyle=f?'#fff':'#8a5a42';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(16,0);ctx.stroke();ctx.beginPath();ctx.moveTo(4,-24);ctx.quadraticCurveTo(30,-12,20,0);ctx.quadraticCurveTo(30,12,4,24);ctx.stroke();ctx.fillStyle=f?'#fff':'#c98a5e';poly([4,-24,-6,-21,8,-34],1);poly([4,24,-6,21,8,34],1);ctx.lineWidth=2;ctx.strokeStyle='#ff9b62';ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(14,0);ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#a58a78';ctx.beginPath();ctx.arc(-31,0,6,0,6.3);ctx.stroke();ctx.restore()}
function drawAshKnight(b){var f=b.hf>0,x=b.x+b.w/2,y=b.y+b.h,d=b.d||-1,t=fc,wk=Math.abs(b.vx)>.5?Math.sin(t*.16)*9:0,br=Math.sin(t*.05)*1.5,i,hot=b.phase,st=b.stagger>0;
 glow(x,y-60,130+hot*20,'#ff7b2a',.28+hot*.1);ctx.save();ctx.translate(x,y);ctx.scale(d,1);if(st)ctx.rotate(.18);
 /* المعطف الممزق */ctx.fillStyle=f?'#fff':'#1a0e0a';ctx.strokeStyle='#7a3c22';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-22,-84);ctx.quadraticCurveTo(-46+br,-44,-52-wk*.5+Math.sin(t*.07)*4,-4);ctx.lineTo(-38,-14);ctx.lineTo(-30,0);ctx.lineTo(-18,-12);ctx.lineTo(-8,-2);ctx.lineTo(20,-60);ctx.closePath();ctx.fill();ctx.stroke();
 [-1,1].forEach(function(s){ctx.fillStyle=f?'#fff':s<0?'#2a1810':'#3d2417';ctx.beginPath();var lx=s*11+wk*s;ctx.moveTo(s*11-8,-40);ctx.lineTo(s*11+8,-40);ctx.lineTo(lx+9,-3);ctx.lineTo(lx+13,0);ctx.lineTo(lx-9,0);ctx.closePath();ctx.fill();ctx.stroke()});
 var g=ctx.createLinearGradient(0,-92,0,-30);g.addColorStop(0,f?'#fff':'#5a4438');g.addColorStop(1,f?'#fff':'#1f130e');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-26,-88+br);ctx.lineTo(26,-90+br);ctx.lineTo(20,-34);ctx.lineTo(-20,-34);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='#ff8a3c';ctx.lineWidth=1.6;ctx.globalAlpha=.6+.3*Math.sin(t*.1);ctx.beginPath();ctx.moveTo(-18,-78);ctx.lineTo(-10,-66);ctx.lineTo(-16,-52);ctx.moveTo(18,-80);ctx.lineTo(14,-68);ctx.lineTo(20,-56);if(hot){ctx.moveTo(-14,-46);ctx.lineTo(-4,-38);ctx.moveTo(6,-44);ctx.lineTo(16,-40)}ctx.stroke();ctx.globalAlpha=1;
 /* فرن الصدر */glow(3,-62+br,34+hot*10,'#ff9b3c',.8);ctx.fillStyle='#ffcf7a';ctx.beginPath();ctx.ellipse(3,-62+br,10,13,0,0,6.3);ctx.fill();ctx.fillStyle='#ff6a1a';ctx.beginPath();ctx.ellipse(3,-58+br+Math.sin(t*.3)*1.5,6,8,0,0,6.3);ctx.fill();ctx.strokeStyle='#2a1710';ctx.lineWidth=2;for(i=-1;i<2;i++){ctx.beginPath();ctx.moveTo(3+i*6,-75+br);ctx.lineTo(3+i*6,-49+br);ctx.stroke()}ctx.beginPath();ctx.ellipse(3,-62+br,10,13,0,0,6.3);ctx.stroke();
 ctx.fillStyle=g;ctx.strokeStyle='#8a5a42';ctx.lineWidth=1.5;[-1,1].forEach(function(s){ctx.beginPath();ctx.ellipse(s*27,-86+br,13,11,s*.3,0,6.3);ctx.fill();ctx.stroke();for(i=0;i<4;i++){ctx.beginPath();ctx.moveTo(s*27-9+i*6,-78+br);ctx.lineTo(s*27-9+i*6,-70+br);ctx.stroke()}});
 /* قناع بشكل مقدمة السفينة */ctx.save();ctx.translate(4,-100+br);ctx.rotate(st?.35:Math.sin(t*.04)*.04);ctx.fillStyle=f?'#fff':'#e2d6c6';ctx.strokeStyle='#5a4030';ctx.lineWidth=1.6;poly([-14,-22,10,-24,17,-6,9,14,-4,16,-14,6],1,1);poly([-12,-20,-24,-30,-18,-12],1,1);poly([8,-22,17,-36,16,-14],1,1);ctx.fillStyle='#1a0b06';for(i=0;i<4;i++)ctx.fillRect(-9+i*6,-13,3.4,20);ctx.fillStyle='#ff9b3c';ctx.globalAlpha=.7+.3*Math.sin(t*.2);ctx.fillRect(-8,-8,20,3);ctx.globalAlpha=1;ctx.restore();
 /* الذراع والمرساة */var ha=[Math.cos(b.anA)*30+22,-74+Math.sin(b.anA)*24];ctx.strokeStyle=f?'#fff':'#2b1810';ctx.lineWidth=11;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(24,-82+br);ctx.lineTo(ha[0],ha[1]);ctx.stroke();
 if(!b.thr){var L_=b.anL,ax=Math.cos(b.anA)*L_+16,ay=-64+Math.sin(b.anA)*Math.min(L_,120)*(L_>100?1:.7);ctx.strokeStyle='#a58a78';ctx.lineWidth=3;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(ha[0],ha[1]);ctx.lineTo(ax,ay);ctx.stroke();ctx.setLineDash([]);if(L_>100){ctx.globalAlpha=.25;ctx.strokeStyle='#ff9b62';ctx.lineWidth=26;ctx.beginPath();ctx.arc(16,-64,132,b.anA-.7,b.anA);ctx.stroke();ctx.globalAlpha=1}drawAnchor(ax,ay,b.anA,L_>100?1.05:.95,f)}
 ctx.restore();if(b.thr){ctx.strokeStyle='#a58a78';ctx.lineWidth=3;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(x+d*30,y-74);ctx.lineTo(b.thr.x,b.thr.y);ctx.stroke();ctx.setLineDash([]);glow(b.thr.x,b.thr.y,50,'#ff8a3c',.6);drawAnchor(b.thr.x,b.thr.y,d>0?0:Math.PI,1.1,f)}
 if(fc%(hot?4:8)==0&&state=='PLAY')burst(x+Math.random()*50-25,y-70-Math.random()*40,'#ff9b62',1,1.5)}
function drawMirrorLady(b){var f=b.hf>0,x=b.x+b.w/2,y=b.y+b.h,d=b.d||-1,t=fc,s=Math.sin(t*.06),i,a;glow(x,y-60,130,MIR.ph?'#ff9be6':'#7ffaf0',.32);
 /* شظايا مدارية */for(i=0;i<7;i++){a=t*.025+i*.9;var r=62+Math.sin(t*.03+i)*8;ctx.save();ctx.translate(x+Math.cos(a)*r,y-60+Math.sin(a)*r*.42);ctx.rotate(a*2);ctx.globalAlpha=Math.sin(a)>0?.95:.45;ctx.fillStyle='#d8fffb';ctx.strokeStyle='#2c8088';ctx.lineWidth=1;poly([0,-11,5,0,0,10,-5,1],1,1);ctx.restore()}
 ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.rotate(clamp(b.vx*.02*d,-.25,.25));
 /* الثوب المتكسر */var g=ctx.createLinearGradient(0,-80,0,4);g.addColorStop(0,f?'#fff':'#0a1418');g.addColorStop(.7,f?'#fff':'#0e2c33');g.addColorStop(1,f?'#fff':'#2f7f86');ctx.fillStyle=g;ctx.strokeStyle='#63e6dc';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-7,-74);ctx.bezierCurveTo(-10,-50,-24-s*3,-30,-40-s*5,-2);for(i=0;i<7;i++)ctx.lineTo(-34+i*11+s*2,(i%2?-12:2)+Math.sin(t*.09+i)*2);ctx.bezierCurveTo(22,-34,9,-52,8,-74);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#bff7f2';for(i=0;i<6;i++){ctx.globalAlpha=.8;var fy=((t*.7+i*17)%46);poly([-36+i*14,fy-4,-32+i*14,fy+3,-37+i*14,fy+7],1)}ctx.globalAlpha=1;
 ctx.fillStyle=f?'#fff':'#10242a';poly([-9,-84,9,-84,6,-60,0,-54,-6,-60],1,1);
 /* ذراعان نحيلتان */ctx.strokeStyle=f?'#fff':'#e6fbfa';ctx.lineWidth=3;ctx.lineCap='round';var up=b.tele?-26:0;ctx.beginPath();ctx.moveTo(-8,-81);ctx.quadraticCurveTo(-24,-70+up,-30+s*2,-88+up);ctx.moveTo(8,-81);ctx.quadraticCurveTo(24,-66,34,-80+up+s*3);ctx.stroke();ctx.lineWidth=1.2;for(i=-1;i<2;i++){ctx.beginPath();ctx.moveTo(34,-80+up+s*3);ctx.lineTo(43,-84+up+i*5+s*3);ctx.moveTo(-30+s*2,-88+up);ctx.lineTo(-37,-95+up+i*5);ctx.stroke()}
 /* الوجه: نصف خزف ونصف مرآة */ctx.save();ctx.translate(1,-97);ctx.rotate(s*.05);ctx.fillStyle='#061014';ctx.beginPath();ctx.moveTo(-10,-8);ctx.quadraticCurveTo(-20,14,-13,30);ctx.lineTo(-4,14);ctx.lineTo(4,14);ctx.lineTo(12,28);ctx.quadraticCurveTo(17,10,10,-8);ctx.fill();ctx.fillStyle=f?'#fff':'#f4ffff';ctx.strokeStyle='#17606a';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,9,13,0,0,6.3);ctx.fill();ctx.stroke();ctx.save();ctx.beginPath();ctx.ellipse(0,0,9,13,0,0,6.3);ctx.clip();var mg=ctx.createLinearGradient(0,-12,10,12);mg.addColorStop(0,'#bff7f2');mg.addColorStop(.5,'#2c8088');mg.addColorStop(1,'#eaffff');ctx.fillStyle=mg;poly([1,-14,-1,-5,3,2,0,14,12,14,12,-14],1);ctx.restore();ctx.fillStyle='#0a1418';ctx.beginPath();ctx.ellipse(-4,-1,1.6,3.4,.1,0,6.3);ctx.fill();if(b.phase==2){glow(5,-1,14,'#ff9be6',.9)}ctx.fillStyle=f?'#fff':'#c6fffa';for(i=-3;i<4;i++){a=i*.2;ctx.save();ctx.rotate(a);poly([-2.2,-12,0,-24-(3-Math.abs(i))*6,2.2,-12],1,1);ctx.restore()}ctx.restore();ctx.restore();
 b.clones.forEach(function(c){if(!c.refl)return;ctx.save();ctx.globalAlpha=.85;glow(c.x+12,c.y+20,46,'#ff9be6',.5);var p=HERO.pose||idlePose();drawCloak(cloakFan(c.x+12+P.d*2,c.y+18,-P.d),-P.d,PAL_SHADOW);drawRig(c.x+12,c.y+43,-P.d,p,PAL_SHADOW,{weapon:'w_mirror'});ctx.restore()})}
function drawKing(b){var f=b.hf>0,x=b.x+b.w/2,y=b.y+b.h,d=b.d||1,t=fc,ph=b.phase,s=Math.sin(t*.045),i,al=b.fade===undefined?1:b.fade,air=b.y+b.h<b.arena.G-6;
 b.saC=b.saC===undefined?.2:b.saC+(b.sa-b.saC)*(b.mv=='sweep'||b.mv=='kstep'||b.mv=='kslam'?.38:.12);
 ctx.save();ctx.globalAlpha=al;glow(x,y-90,190+ph*36,'#7a35ff',(.32+ph*.08)*al);ctx.globalAlpha=al;
 /* ظله العملاق في المرحلة الأخيرة */if(ph==2){ctx.save();ctx.globalAlpha=.3*al;ctx.translate(x,y-20);ctx.scale(2.1,2.1);ctx.fillStyle='#05020c';ctx.beginPath();ctx.moveTo(-70,20);ctx.quadraticCurveTo(-46,-70,-14,-84);ctx.lineTo(-30,-128);ctx.lineTo(-10,-100);ctx.lineTo(0,-138);ctx.lineTo(10,-100);ctx.lineTo(30,-128);ctx.lineTo(14,-84);ctx.quadraticCurveTo(46,-70,70,20);ctx.fill();ctx.globalAlpha=.8*al;ctx.fillStyle='#b98cff';ctx.fillRect(-7,-92,5,2.4);ctx.fillRect(3,-92,5,2.4);ctx.restore()}
 ctx.translate(x,y);ctx.scale(d,1);if(b.stagger>0)ctx.rotate(.12);var w=ph?92:58,lift=air?14:0;
 /* العباءة الليلية */var g=ctx.createLinearGradient(0,-130,0,6+lift);g.addColorStop(0,f?'#fff':'#0a0614');g.addColorStop(.8,f?'#fff':'#0d0720');g.addColorStop(1,f?'#fff':'#3a1d78');ctx.fillStyle=g;ctx.strokeStyle='rgba(160,92,255,.65)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-15,-128);ctx.bezierCurveTo(-40,-104,-w+s*6,-58,-w-12+s*9,2+lift);var n=9;for(i=1;i<=n;i++){var tx=-w-12+(w*1.72)*i/n;ctx.lineTo(tx-6,-9+(i%2?-10:0)+lift+Math.sin(t*.07+i)*4);ctx.lineTo(tx,4+lift+Math.sin(t*.06+i*1.3)*5)}ctx.bezierCurveTo(w*.6,-54,30,-104,14,-128);ctx.closePath();ctx.fill();ctx.stroke();
 /* أسماء تلمع داخل العباءة */ctx.fillStyle='#d4b3ff';for(i=0;i<(ph?16:8);i++){var sx=-w+14+(i*47)%(w*1.45),sy=-14-(i*31)%74;if(Math.abs(sx)<17&&sy<-30)continue;ctx.globalAlpha=al*(.2+.5*Math.abs(Math.sin(t*.03+i)));ctx.fillRect(sx,sy+lift*.5,2.2,2.2)}ctx.globalAlpha=al;
 /* الدرع المزخرف */var ag=ctx.createLinearGradient(-16,-120,16,-30);ag.addColorStop(0,f?'#fff':'#4a4060');ag.addColorStop(.5,f?'#fff':'#1a1428');ag.addColorStop(1,f?'#fff':'#0c0816');ctx.fillStyle=ag;ctx.strokeStyle='#9a86c8';ctx.lineWidth=1.2;poly([-15,-122,16,-122,12,-86,17,-40,8,-10,0,-32,-8,-10,-16,-40,-11,-86],1,1);ctx.strokeStyle='#c8a0ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-118);ctx.lineTo(0,-60);ctx.moveTo(-9,-108);ctx.quadraticCurveTo(0,-98,9,-108);ctx.moveTo(-8,-96);ctx.quadraticCurveTo(0,-86,8,-96);ctx.moveTo(-10,-74);ctx.lineTo(0,-66);ctx.lineTo(10,-74);ctx.moveTo(-11,-56);ctx.lineTo(0,-48);ctx.lineTo(11,-56);ctx.stroke();glow(0,-90,16,'#a05cff',.7*al);ctx.globalAlpha=al;ctx.fillStyle='#e6d6ff';poly([0,-96,4,-90,0,-84,-4,-90],1);
 ctx.fillStyle=ag;ctx.strokeStyle='#9a86c8';[-1,1].forEach(function(q){poly([q*10,-124,q*33,-132,q*28,-118,q*37,-116,q*24,-104,q*12,-110],1,1)});
 /* القناع الملكي الطويل */ctx.save();ctx.translate(2,-136);ctx.rotate(s*.03+(b.stagger>0?.25:0));ctx.fillStyle=f?'#fff':'#efe9fb';ctx.strokeStyle='#4b3a70';ctx.lineWidth=1.3;poly([-10,-15,10,-15,11,-4,6,12,1,25,-4,12,-10,-4],1,1);ctx.strokeStyle='#8f7fb5';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(1,-14);ctx.lineTo(1,20);ctx.moveTo(-6,2);ctx.lineTo(-2,9);ctx.moveTo(8,2);ctx.lineTo(4,9);ctx.stroke();
 if(ph==2){ctx.fillStyle='#05020c';poly([2,-15,11,-15,12,-3,7,9,3,1,5,-6],1);glow(7,-4,18,'#a05cff',1*al)}
 ctx.fillStyle='#1a0838';poly([-8,-6,-1,-3,-2,0,-8,-3],1);if(ph<2)poly([10,-6,3,-3,4,0,10,-3],1);glow(-4,-3,11,'#a05cff',.9*al);if(ph<2)glow(7,-3,11,'#a05cff',.9*al);ctx.globalAlpha=al;ctx.fillStyle='#f3e8ff';ctx.fillRect(-6,-4,4,1.8);ctx.fillRect(5,-4,4,1.8);
 /* تاج متشعب نما مع القرنين */ctx.strokeStyle=f?'#fff':'#6a589c';ctx.lineCap='round';[-1,1].forEach(function(q){if(ph==2&&q>0){ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(8,-14);ctx.quadraticCurveTo(18,-24,20,-32);ctx.stroke();return}ctx.lineWidth=5.4;ctx.beginPath();ctx.moveTo(q*7,-14);ctx.bezierCurveTo(q*24,-22,q*30,-42,q*20,-66);ctx.stroke();ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(q*22,-32);ctx.quadraticCurveTo(q*36,-38,q*41,-54);ctx.moveTo(q*25,-46);ctx.quadraticCurveTo(q*14,-52,q*11,-64);ctx.moveTo(q*16,-22);ctx.quadraticCurveTo(q*30,-22,q*40,-32);ctx.stroke();ctx.strokeStyle='rgba(185,140,255,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(q*7,-14);ctx.bezierCurveTo(q*24,-22,q*30,-42,q*20,-66);ctx.stroke();ctx.strokeStyle=f?'#fff':'#6a589c'});ctx.fillStyle=f?'#fff':'#cbb8f0';for(i=-2;i<=2;i++)poly([i*4.6-2.4,-14,i*5.4,-26-(i%2?0:9),i*4.6+2.4,-14],1);ctx.restore();
 /* العصا الملكية بحلقة الكسوف */ctx.save();ctx.translate(20,-96);ctx.strokeStyle=f?'#fff':'#1f1732';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-2,-14);ctx.lineTo(6,0);ctx.stroke();ctx.translate(6,2);ctx.rotate(b.saC);ctx.strokeStyle=f?'#fff':'#3b2c5c';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,66);ctx.quadraticCurveTo(3,10,0,-62);ctx.stroke();ctx.strokeStyle='#8a6bd6';ctx.lineWidth=1;ctx.stroke();glow(0,-80,44+Math.sin(t*.1)*5,'#a05cff',.95*al);ctx.globalAlpha=al;ctx.fillStyle='#05020c';ctx.beginPath();ctx.arc(0,-80,13,0,6.3);ctx.fill();ctx.strokeStyle='#e6d6ff';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#8a4dff';ctx.lineWidth=1.4;for(i=0;i<8;i++){var an=i*.785+t*.02;ctx.beginPath();ctx.moveTo(Math.cos(an)*16,-80+Math.sin(an)*16);ctx.lineTo(Math.cos(an)*22,-80+Math.sin(an)*22);ctx.stroke()}ctx.restore();
 ctx.restore();ctx.globalAlpha=1}
var prevDrawBoss=drawBossAt;
drawBossAt=function(b){if(b.id<6||b.id>8)return prevDrawBoss(b);
 if(b.dark&&!SET.calm){var g=ctx.createRadialGradient(b.x+b.w/2,b.y+60,60,b.x+b.w/2,b.y+60,520);g.addColorStop(0,'rgba(3,0,10,.1)');g.addColorStop(1,'rgba(3,0,10,.62)');ctx.fillStyle=g;ctx.fillRect(vis.x-20,vis.y-20,vis.w+40,vis.h+40)}
 (b.id==6?drawAshKnight:b.id==7?drawMirrorLady:drawKing)(b);
 /* إشارات القتال المشتركة */var c=b.clones,art=b.art;b.clones=null;b.art='none';var m=b.atk;if(b.atk){var k=b.id==8?'#c8a0ff':'#fff';ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.strokeStyle=k;ctx.lineWidth=16;ctx.beginPath();var cx=b.x+b.w/2,cy=b.y+b.h*.55,r=b.atk.w*.8;ctx.arc(cx,cy,r,b.d>0?-1:2.1,b.d>0?1:4.2);ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore()}
 b.clones=c;b.art=art;var tc,pr;
 if(b.tele){tc=b.tele.c;pr=1-b.tele.t/b.tele.max;ctx.strokeStyle=tc;ctx.lineWidth=3;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,b.h*(1.05-pr*.45),0,6.3);ctx.stroke();ctx.globalAlpha=1;txt(tc=='#ffd23f'?'⚠ صُدَّها':tc=='#c5a6ff'?'✦':'‼ تفادَ',b.x+b.w/2,b.y-(b.id==8?84:44),16,tc)}
 if(b.weak>0&&!b.stagger)txt('◎ نقطة ضعف',b.x+b.w/2,b.y-(b.id==8?66:30),13,'#8cffb0');if(b.stagger>0)txt('✶ مترنّح ✶',b.x+b.w/2,b.y-(b.id==8?66:30),14,'#ffe08a')};
/* ===== X50: محرك الموسيقى — مسارات (Decks) متقاطعة فعلياً، وثيمة لكل منطقة وزعيم ===== */
/* لكل منطقة: لحن مميز (درجات السلم)، آلة، وكثافة. كلها مولّدة بالكود دون ملفات صوت */
var REGT=[
{mot:[4,-9,2,-9,0,-9,2,3,4,-9,-9,2,0,-9,-9,-9],w:'triangle',oct:1,v:.17},
{mot:[0,2,4,-9,2,-9,5,4,-9,2,-9,0,1,-9,-9,-9],w:'sine',oct:2,v:.14},
{mot:[6,-9,5,-9,4,-9,-9,2,3,-9,-9,1,0,-9,-9,-9],w:'triangle',oct:1,v:.15},
{mot:[0,4,7,4,-9,3,6,3,-9,2,5,2,-9,-9,1,-9],w:'sine',oct:2,v:.11},
{mot:[0,-9,0,3,-9,4,-9,3,1,-9,1,4,-9,6,-9,-9],w:'sawtooth',oct:1,v:.05},
{mot:[2,-9,-9,1,-9,-9,0,-9,-9,-9,3,-9,-9,2,-9,-9],w:'sine',oct:1,v:.18},
{mot:[0,-9,3,2,-9,0,3,-9,5,3,-9,2,0,-9,-9,-9],w:'triangle',oct:1,v:.17},
{mot:[0,2,4,6,-9,5,3,-9,-9,3,5,-9,6,4,2,0],w:'sine',oct:2,v:.13},
{mot:[0,-9,-9,-9,-9,3,-9,-9,-9,-9,5,-9,-9,-9,-9,-9],w:'sine',oct:1,v:.2}];
/* لكل زعيم: إيقاع طبلة وجهير ولحن وآلة مستقلة */
var BOST=[
{k:'x...x...x...x.x.',b:'x..x..x.x..x..x.',m:[0,-9,2,-9,4,-9,2,0,-9,3,-9,2,0,-9,-9,-9],w:'square',v:.05},
{k:'x..x..x.x..x..x.',b:'x.xx.xx.x.xx.xx.',m:[4,5,4,-9,7,-9,5,4,2,4,2,-9,5,-9,4,2],w:'triangle',v:.17},
{k:'x.....x.x.....x.',b:'x...x...x...x...',m:[6,-9,5,4,-9,-9,5,-9,4,3,-9,-9,2,-9,1,0],w:'sine',v:.2},
{k:'x...x...x...x...',b:'x.x.x.x.x.x.x.x.',m:[0,3,0,4,0,5,0,6,0,5,0,4,0,3,0,2],w:'square',v:.04},
{k:'x.x...x.x.x...x.',b:'xxx.xxx.xxx.xxx.',m:[7,-9,6,-9,4,-9,3,-9,7,-9,8,-9,6,-9,4,-9],w:'sawtooth',v:.06},
{k:'x.......x.......',b:'x.....x.....x...',m:[0,-9,-9,2,-9,-9,1,-9,-9,-9,3,-9,-9,2,-9,-9],w:'triangle',v:.2},
{k:'x..x..x..x..x.x.',b:'x..x..x..x..x...',m:[0,-9,3,3,2,-9,0,-9,5,-9,3,3,2,-9,0,2],w:'sawtooth',v:.07,chain:1},
{k:'x...x...x.......',b:'x...x...x...x...',m:[0,2,4,6,7,6,4,2,2,4,6,7,6,4,2,0],w:'sine',v:.19,mirror:1},
{k:'x.....x...x.....',b:'x...x.x.x...x.x.',m:[0,-9,-9,1,-9,3,-9,-9,5,-9,-9,4,-9,1,-9,-9],w:'triangle',v:.2,king:1},
{k:'x.x.x...x.x.x...',b:'x..x..x.x..x..x.',m:[0,-9,2,-9,4,-9,2,0,0,-9,2,-9,5,-9,4,0],w:'square',v:.05},
{k:'x...x.x.x...x.x.',b:'x.x...x.x.x...x.',m:[2,-9,-9,4,-9,3,-9,-9,2,-9,-9,1,-9,0,-9,-9],w:'sine',v:.2},
{k:'x.......x...x...',b:'x...x...x...x...',m:[6,-9,-9,4,-9,-9,3,-9,1,-9,-9,0,-9,-9,-9,-9],w:'triangle',v:.18}];
MS[6]={r:73.42,s:[0,2,3,5,7,9,10],b:66};MS[7]={r:146.83,s:[0,2,4,6,7,9,11],b:72};MS[8]={r:65.41,s:[0,1,3,6,7,8,11],b:50};
var DECKS=[],MKEY='',XF=2.4;
function mkDeck(key,m,bo,id,reg){var t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.4*SET.vm,t+(bo?.7:XF));g.connect(MG);return{g:g,key:key,m:m,bo:bo,id:id,reg:reg,st:0,nx:t+.08,mi:2,end:0}}
function fadeDeck(d,s){if(d.end)return;var t=AC.currentTime;d.end=t+s;d.g.gain.cancelScheduledValues(t);d.g.gain.setValueAtTime(Math.max(.0001,d.g.gain.value),t);d.g.gain.linearRampToValueAtTime(.0001,t+s)}
function note(d,deg,oct,len,w,v,dl){var f=nf(d.m,deg+oct*d.m.s.length);tn(f,f,len,w,v,dl,d.g);return f}
function deckStep(d,sd,dl){var st=d.st,q=st%16,bar=Math.floor(st/16),m=d.m,root=[0,2,3,1][bar%4]%m.s.length;MU=d.g;
 if(!d.bo){/* استكشاف: بساط + جهير + لحن المنطقة */
  if(q==0){var r=nf(m,root),Ln=sd*16;pd(r,dl,Ln,.15);pd(r*1.5,dl,Ln,.09);pd(r*2,dl,Ln,.1);if(d.reg==8){pd(r*1.414,dl+sd*8,Ln*.6,.05)}}
  if(q%8==0&&d.reg!=8)tn(nf(m,root),0,sd*6,'triangle',.24,dl,d.g);
  var T=REGT[d.reg]||REGT[0],n=T.mot[q],play=bar%4!=3;if(d.reg==7&&bar%2)n=T.mot[15-q];/* المرايا: اللحن معكوساً */
  if(n>-9&&play){var up=d.reg==7&&MIR.ph?1:0;note(d,n+root,T.oct+up,sd*3.6,T.w,T.v,dl);if(d.reg==3||d.reg==7)note(d,n+root,T.oct+up,sd*3,'sine',T.v*.35,dl+sd*1.5)}
  if(d.reg==6){if(q%6==0)ns(.16,.05,'highpass',3000,5200,dl,2,d.g);if(q==0&&bar%2==0)tn(nf(m,root)*.5,0,sd*12,'sawtooth',.07,dl,d.g)}
  if(d.reg==4&&q%4==0)tn(70,45,.16,'sine',.35,dl,d.g);
  if(d.reg==8&&q==8&&bar%2)ns(sd*8,.05,'bandpass',300,900,dl,4,d.g)}
 else{var B_=BOST[d.id]||BOST[0],ph=boss&&boss.id==d.id?boss.phase:0,rr=nf(m,root);
  if(q==0){pd(rr*2,dl,sd*16,.09);pd(rr*3,dl,sd*16,.05);if(ph==2){pd(rr*4,dl,sd*16,.06);pd(rr*4.757,dl,sd*16,.045)}}
  if(B_.k.charAt(q)=='x')tn(150,42,.2,'sine',.85,dl,d.g);if(ph>0&&q%4==2)ns(.05,.13,'highpass',6500,9000,dl,1,d.g);if(ph==2&&(q==4||q==12))ns(.14,.28,'bandpass',1800,700,dl,1,d.g);
  if(B_.b.charAt(q)=='x')tn(rr,rr,sd*.9,'square',.085,dl,d.g);
  var mo=B_.mirror&&bar%2?B_.m[15-q]:B_.m[q];if(mo>-9){note(d,mo+root,1,sd*1.7,B_.w,B_.v,dl);if(ph>0)note(d,mo+root+2,1,sd*1.5,'sine',B_.v*.5,dl);if(ph==2)note(d,mo+root,2,sd*1.2,'triangle',B_.v*.4,dl)}
  if(B_.chain&&q%4==0)ns(.09,.16,'bandpass',4200,2600,dl,6,d.g);
  if(B_.king){if(q==0)tn(rr*.5,rr*.5,sd*10,'sawtooth',.16,dl,d.g);if(q==8&&bar%2)[1,1.189,1.498].forEach(function(z){tn(rr*4*z,0,sd*7,'sine',.05,dl,d.g)})}}
 d.st++}
mTick=function(){if(!AC||AC.state!='running')return;var t=AC.currentTime,i,on=(state=='PLAY'||state=='STORY'||state=='VICTORY')&&!paused&&!muted&&SET.vm>0;
 if(!on){if(MKEY){DECKS.forEach(function(d){fadeDeck(d,.5)});MKEY=''}}
 else{var bo=!!(boss&&boss.active&&boss.hp>0),key=(bo?'b'+boss.id:'r'+cur);
  if(key!=MKEY){MKEY=key;DECKS.forEach(function(d){fadeDeck(d,bo?.8:XF)});var m=MS[cur]||MS[0];if(bo)m=bossTune(m,boss.id);DECKS.push(mkDeck(key,m,bo,bo?boss.id:-1,cur))}}
 for(i=DECKS.length-1;i>=0;i--){var d=DECKS[i];if(d.end&&t>d.end+.2){try{d.g.disconnect()}catch(e){}DECKS.splice(i,1);continue}
  var pb=d.bo&&boss?1+.07*boss.phase:1,sd=60/(d.m.b*(d.bo?1.5:1)*pb)/2;if(d.nx<t-.3)d.nx=t+.05;while(d.nx<t+.3&&!(d.end&&d.nx>d.end)){deckStep(d,sd,d.nx-t);d.nx+=sd}}};
applyVol=function(){if(!AC)return;var t=AC.currentTime;MG.gain.setTargetAtTime(muted?0:1,t,.02);SG.gain.setTargetAtTime(.6*SET.vs,t,.02);DECKS.forEach(function(d){if(d.end)return;d.g.gain.cancelScheduledValues(t);d.g.gain.setTargetAtTime(.4*SET.vm,t,.05)})};
(function(){var base=sfx;sfx=function(n,a){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;switch(n){
 case'horn':tn(73,71,1.5,'sawtooth',.3);tn(110,108,1.5,'sawtooth',.16,.05);ns(1.3,.12,'lowpass',500,200);break;
 case'vent':ns(.9,.22,'bandpass',900,2600,0,.7);break;
 case'mirrorflip':arp([2093,1568,1047,1568,2093],.035,'sine',.12,.3);ns(.2,.22,'highpass',4000,9000);break;
 case'ult':tn(65,130,.7,'sawtooth',.35);ns(.8,.5,'bandpass',400,4200,0,.8);arp([392,587,784,1175],.07,'triangle',.24,.6);break;
 case'king':tn(48,30,2,'sawtooth',.5);tn(72,45,1.8,'square',.16,.1);[196,233,294].forEach(function(f){tn(f,f*.97,1.9,'sine',.12,.25)});break;
 case'void':tn(300,40,.9,'sine',.4);ns(.9,.35,'bandpass',2400,200,0,2);break;
 case'die_div':base('die_j');break;case'die_hrp':base('die_h');break;case'die_mir':base('s_mirror');base('die_k');break;case'die_eye':base('die_g');break;case'die_hal':base('die_h');break;
 default:base(n,a)}}})();
/* ===== X60: الأنظمة — الضربة القصوى، يد التحكم، علامات الخريطة، النهايات، سباق الزعماء، تقليل المؤثرات ===== */
/* ---------- الحفظ: حقول جديدة تُضاف تلقائياً للحفوظات القديمة عبر deepFill ---------- */
var baseBlank=blankSave;blankSave=function(){var s=baseBlank();s.marks=[];s.rush={best:0,wins:0};s.ends={};return s};
if(SET.calm===undefined)SET.calm=0;if(SET.pad===undefined)SET.pad=1;
/* ---------- النهاية تغيّر العالم والإحصائيات ---------- */
var baseCalc=calcStats;calcStats=function(){var s=baseCalc();if(!SV)return s;var e=SV.ends||{};if(e.crown)s.dmg+=.1;if(e.break_)s.mh+=1;if(e.name){s.spellDmg+=.15;s.energyHit+=2}return s};
/* ---------- الضربة القصوى ---------- */
DEF_KEYS.ult='KeyR';ACTS.push('ult');inp.ult=0;BTN_DEF.ult={l:'قصوى',dx:7.7,dy:2.5,r:.8};
function addUlt(n){if(!P||P.ultT>0)return;var o=P.ult||0;P.ult=Math.min(100,o+n*(P.hp<=P.mh*.3?1.4:1));if(o<100&&P.ult>=100){sfx('charged');toast(touchUsed?'الضربة القصوى جاهزة: زر «قصوى»':'الضربة القصوى جاهزة: المفتاح '+(SET.keys.ult||'KeyR').replace('Key',''),'#ff8fa3')}}
Bus.on('parry',function(){addUlt(10)});Bus.on('perfect',function(){addUlt(9)});Bus.on('hurt',function(){addUlt(5)});
var ULTN={fast:'رقصة الألف نصل',blade:'هلال القرمز',heavy:'سقوط المملكة',energy:'كسوف القناع'},ULTFX=[];
function startUlt(){if((P.ult||0)<100||P.ultT>0||P.hc>0||P.hurtT>8)return;P.ult=0;P.ultT=52;P.ultC=wclass();P.iv=Math.max(P.iv,72);P.pound=0;P.dt=0;P.vx=0;P.vy=Math.min(P.vy,-2);setAct('ult',0,0,52,{noHit:1});sfx('ult');if(!SET.calm){shake=14;slowT=18}toast(ULTN[P.ultC],'#ff8fa3');SV.stats.ults=(SV.stats.ults||0)+1;ULTFX=[]}
function updateUlt(){if(!(P.ultT>0))return;var t=52-P.ultT--,cx=P.x+12,cy=P.y+20,d=weaponDmg()*(1+ST_.spellDmg*.5),c=P.ultC,I={type:'melee',dir:P.d,kb:4,soul:1,breaker:1,keep:1};P.vy=Math.min(P.vy,.4);P.iv=Math.max(P.iv,20);
 if(c=='fast'){if(t%5==0&&t<45){var a=t*1.9;ULTFX.push({k:'cut',x:cx+Math.cos(a)*40,y:cy+Math.sin(a*1.3)*30,a:a,l:12});strike(cx-190,cy-130,380,230,d*.8,I);sfx('s_swift')}}
 else if(c=='blade'){if(t==14||t==26||t==38){var n=t==38?1.7:1;[-1,1].forEach(function(s){fps.push(mkShot(cx+s*26,cy-4,s*12,0,d*2*n,52,{kind:'wave',soul:1,breaker:1,r:44*n}))});strike(cx-110,cy-80,220,130,d*1.2*n,I);sfx('s_sun')}}
 else if(c=='heavy'){if(t==24){strike(cx-230,cy-120,460,190,d*4.2,I);quakeWaves(2);sfx('wave');sfx('break');if(!SET.calm)shake=26;ULTFX.push({k:'ring',x:cx,y:P.y+P.h,l:22,r:230})}}
 else{if(t==8)ULTFX.push({k:'ecl',x:cx,y:cy-70,l:44});if(t>10&&t%6==0){strike(cx-210,cy-190,420,310,d*.95,I);sfx('s_soul')}if(t==46)novaAt(cx,cy,190,d*2)}
 if(P.ultT==0){P.act=null;P.ac=0}}
var baseMakeP=makePlayer;makePlayer=function(x,y){var u=P&&P.ult||0;baseMakeP(x,y);P.ult=u;P.ultT=0};
/* ---------- تعويذة ثقب الصمت ---------- */
var PV=[];
var baseCast=castSpell;castSpell=function(){var sp=IT[SV.equip.spell];if(!sp||sp.id!='s_void'||inp.y>.55&&ST_.storm)return baseCast();var cost=Math.round(sp.cost*(1-ST_.costRed));if(P.so<cost){sfx('deny');return}P.so-=cost;P.cc=22;sfx('void');PV.push({x:P.x+12+P.d*150,y:P.y+4,t:0,l:120,d:weaponDmg()*(1+ST_.spellDmg)})};
var prevShots2=updateShots;updateShots=function(){prevShots2();updateUlt();for(var i=PV.length-1;i>=0;i--){var o=PV[i];o.t++;if(o.t>12)targets().forEach(function(e){if(e.dead||e.clone)return;var dx=o.x-e.x-e.w/2,dy=o.y-e.y-e.h/2,d=Math.hypot(dx,dy)||1;if(d>230)return;if(!e.isBoss&&e.t!='dum'&&e.t!='t'){if(EN[e.t].fly){e.x+=dx/d*3;e.y+=dy/d*3}else e.kx=dx/d*3.4}if(o.t%15==0&&d<120)hitTarget(e,o.d*.62,{type:'spell',soul:1,keep:1,kb:.1,dir:sgn(dx)})});if(o.t>=o.l){novaAt(o.x,o.y,110,o.d*1.4);PV.splice(i,1)}}
 for(i=ULTFX.length-1;i>=0;i--)if(--ULTFX[i].l<=0)ULTFX.splice(i,1)};
var prevDP2=drawProjs;drawProjs=function(){prevDP2();var i,o,j;for(i=0;i<PV.length;i++){o=PV[i];var R=Math.min(26,o.t*2)+Math.sin(fc*.3)*2;ctx.save();ctx.translate(o.x,o.y);glow(0,0,R*4.5,'#a05cff',.7);ctx.strokeStyle='#e2d0ff';ctx.lineWidth=2;for(j=0;j<3;j++){ctx.save();ctx.rotate(-fc*.09+j*2.1);ctx.beginPath();ctx.arc(0,0,R*1.7,0,1.3);ctx.stroke();ctx.restore()}ctx.fillStyle='#030008';ctx.beginPath();ctx.arc(0,0,R,0,6.3);ctx.fill();ctx.stroke();ctx.restore()}
 for(i=0;i<ULTFX.length;i++){o=ULTFX[i];ctx.save();ctx.globalCompositeOperation='lighter';if(o.k=='cut'){ctx.translate(o.x,o.y);ctx.rotate(o.a);ctx.globalAlpha=o.l/12;ctx.fillStyle='#fff';poly([-190,0,0,-4,190,0,0,4],1);ctx.fillStyle='#ff4d6a';ctx.globalAlpha*=.5;poly([-170,0,0,-13,170,0,0,13],1)}
  else if(o.k=='ring'){ctx.strokeStyle='#ffb86b';ctx.lineWidth=o.l;ctx.globalAlpha=o.l/22;ctx.beginPath();ctx.ellipse(o.x,o.y,o.r*(1-o.l/22)+20,(o.r*(1-o.l/22)+20)*.3,0,0,6.3);ctx.stroke()}
  else{glow(o.x,o.y,150,'#ff4d6a',.7);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0a0208';ctx.beginPath();ctx.arc(o.x,o.y,30,0,6.3);ctx.fill();ctx.strokeStyle='#ffd9de';ctx.lineWidth=4;ctx.stroke();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ff4d6a';ctx.lineWidth=2;for(j=0;j<14;j++){var a=j*.449+fc*.05;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(o.x+Math.cos(a)*40,o.y+Math.sin(a)*40);ctx.lineTo(o.x+Math.cos(a)*(150+Math.sin(fc*.4+j)*50),o.y+Math.sin(a)*(150+Math.sin(fc*.4+j)*50));ctx.stroke()}}ctx.restore()}};
var prevUP2=updatePlayer;updatePlayer=function(){if(inp.ult&&!pv.ult)startUlt();prevUP2()};
/* شكل الصولجان في يد البطل */
var baseBlade=drawBlade;drawBlade=function(s,gl){if(s.k!='staff')return baseBlade(s,gl);var L_=s.len;ctx.strokeStyle='#3b2c5c';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(0,L_-8);ctx.stroke();glow(0,L_-2,15,s.g,.8);ctx.fillStyle='#05020c';ctx.beginPath();ctx.arc(0,L_-2,5,0,6.3);ctx.fill();ctx.strokeStyle='#e6d6ff';ctx.lineWidth=1.6;ctx.stroke();ctx.beginPath();ctx.moveTo(-7,L_-7);ctx.quadraticCurveTo(-8,L_+5,0,L_+8);ctx.quadraticCurveTo(8,L_+5,7,L_-7);ctx.stroke()};
/* الدرع والقناع المجهّزان يغيران مظهر البطل */
var ARMV={a_cloak:['#59617c','#aab4d4'],a_leather:['#6b4a34','#c79a6b'],a_crystal:['#6a3f96','#e0a8ff'],a_mirror:['#3d7f88','#c6fffa'],a_ash:['#6b3a22','#ffb36d']},MSKV={m_sun:'#e2a51c',m_heart:'#7a35ff',m_name:'#e8c45a',m_sage:'#3f8fd0'};
var baseHero=drawHero;drawHero=function(){var a=ARMV[SV.equip.armor]||ARMV.a_cloak;PAL_HERO.armor=a[0];PAL_HERO.armorL=a[1];PAL_HERO.mark=MSKV[SV.equip.mask]||'#a3273c';baseHero()};
/* ---------- تقليل المؤثرات ---------- */
var baseBurst=burst;burst=function(x,y,c,n,s){baseBurst(x,y,c,SET.calm?Math.ceil(n/3):n,s)};
var prevUpdate=update;
update=function(){if(SET.calm){if(fl>4)fl=4;if(slowT>0)slowT=0;if(shake>3)shake=3;if(hs>2)hs=2;zp=0}
 if(RUSH.on&&state=='VICTORY'&&victoryT<=1){fc++;endArena();state='PLAY';rushNext();return}
 prevUpdate();if(state=='PLAY'){if(RUSH.on)RUSH.t++;if(fc%240==0&&P.ultT<=0&&boss)addUlt(1)}};
/* ---------- سباق الزعماء ---------- */
function rt(f){var q=Math.floor(f/60);return Math.floor(q/60)+':'+('0'+q%60).slice(-2)}
var RUSH={on:0,q:[],i:0,t:0};
function rushList(){var a=[];for(var i=0;i<9;i++)if(bossDead(i))a.push(i);return a}
function startRush(){var q=rushList();if(q.length<3){toast('اهزم ثلاثة زعماء أولاً','#ff8a8a');return}RUSH={on:1,q:q,i:0,t:0};UI.close();P.hp=P.mh;P.so=ST_.maxE;rematch(q[0]);toast('سباق الزعماء: '+q.length+' مواجهات متتالية','#ffd23f')}
function rushNext(){RUSH.i++;if(RUSH.i>=RUSH.q.length){var s=Math.round(RUSH.t/60),n=RUSH.q.length,c=gainCoins(120*n);RUSH.on=0;SV.essence+=n;SV.rush.wins++;var full=n>=9;if(full&&(!SV.rush.best||s<SV.rush.best))SV.rush.best=s;bossResult=null;toast('★ أنهيت سباق الزعماء في '+rt(s*60)+' — +'+c+' عملة و'+n+' أرواح','#ffd23f');sfx('legend');travelTo(0);writeSave('rush');achCheck();return}
 P.hp=Math.min(P.mh,P.hp+2);P.so=Math.min(ST_.maxE,P.so+40);var hp=P.hp;bossResult=null;rematch(RUSH.q[RUSH.i]);P.hp=hp;toast('المواجهة '+(RUSH.i+1)+' / '+RUSH.q.length,'#ffd23f')}
Bus.on('death',function(){if(RUSH.on){RUSH.on=0;toast('انتهى السباق عند المواجهة '+(RUSH.i+1),'#ff8a8a')}});
var baseTravel=travelTo;travelTo=function(r){RUSH.on=0;return baseTravel(r)};var baseQuit=quitToMenu;quitToMenu=function(){RUSH.on=0;baseQuit()};
/* ---------- العودة قرب قاعة الزعيم الصحيحة ---------- */
var baseRespawn=respawn;respawn=function(){var d=deathAt,a=d&&d.boss!=null&&!d.opt?arenaOf(d.boss):null;baseRespawn();P.ult=P.ult||0;if(a&&a.sp){P.x=a.sp.x-12;P.y=a.sp.y-P.h-1;P.safeX=P.x;P.safeY=P.y;P.vs=null;cam=clamp(P.x-VW*.45,0,3*RW-VW);camY=P.y-280;writeSave('respawn')}deathAt=null};
/* ---------- النهايات الثلاث: قرار اللاعب ---------- */
var PORT=[];(function(){for(var i=0;i<12;i++)if(ART['boss'+i])PORT.push(i);var al={boss4:'ch4',boss5:'ch5',gcit:'ch2',ghar:'ch6',gsky:'ch4',mask:'pro',vessels:'ch0',plague:'ch4',endt:'ch8',endn:'vessels'};for(var k in al)if(!ART[k])ART[k]=ART[al[k]]})();
/* مشاهد النهاية تُرسم بمحرك اللعبة نفسه: بطلك بسلاحك ودرعك */
function endScene(k){var c=document.createElement('canvas'),old=ctx,i,a,x,y;c.width=1280;c.height=640;ctx=c.getContext('2d');try{
 var im=ART[k=='name'?'ch8':'bg8'];ctx.fillStyle='#04030a';ctx.fillRect(0,0,1280,640);if(im&&im.naturalWidth){var s=Math.max(1280/im.naturalWidth,640/im.naturalHeight);ctx.drawImage(im,(1280-im.naturalWidth*s)/2,(640-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s)}ctx.fillStyle=k=='name'?'rgba(20,10,30,.35)':'rgba(4,2,12,.5)';ctx.fillRect(0,0,1280,640);
 if(k!='crown'){glow(k=='name'?640:1000,k=='name'?200:330,520,k=='name'?'#ffe2a8':'#e6dcff',.75)}else glow(640,230,420,'#7a35ff',.8);
 ctx.save();ctx.translate(0,-88);ctx.fillStyle='#0a0714';ctx.strokeStyle='#5a4690';ctx.lineWidth=3;for(i=0;i<6;i++){poly([240-i*70,520+i*34,1040+i*70,520+i*34,1060+i*74,556+i*34,220-i*74,556+i*34],1,1)}
 function rig(x,y,z,d,p,al){ctx.save();ctx.globalAlpha=al||1;ctx.translate(x,y);ctx.scale(z,z);var fan=cloakFan(-3*d,-29+(p.bob||0),d);drawCloak(fan,d,PAL_HERO,1.3);drawRig(0,0,d,p,PAL_HERO,{weapon:SV.equip.weapon,eyeGlow:k=='crown'?'#a05cff':null});ctx.restore()}
 function ant(x,y,z,col,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.scale(z,z);ctx.strokeStyle=col;ctx.lineCap='round';[-1,1].forEach(function(q){ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(q*5,0);ctx.bezierCurveTo(q*20,-8,q*26,-26,q*17,-48);ctx.moveTo(q*18,-16);ctx.quadraticCurveTo(q*32,-22,q*36,-38);ctx.moveTo(q*21,-30);ctx.quadraticCurveTo(q*11,-36,q*9,-46);ctx.stroke()});ctx.fillStyle='#d9c8ff';for(var j=-2;j<3;j++)poly([j*4-2,0,j*4.6,-9-(j%2?0:6),j*4+2,0],1);ctx.restore()}
 if(k=='crown'){ctx.fillStyle='#100a20';ctx.strokeStyle='#8a6bd6';poly([520,520,500,240,545,150,590,210,640,110,690,210,740,150,780,240,760,520],1,1);ctx.fillStyle='#07040f';ctx.beginPath();ctx.moveTo(600,300);ctx.bezierCurveTo(520,420,330,500,180,620);ctx.lineTo(1100,620);ctx.bezierCurveTo(950,500,760,420,680,300);ctx.fill();var p=idlePose();p.lF=1.35;p.kF=-1.4;p.lB=1.2;p.kB=-1.25;p.bob=7;p.lean=-.05;p.head=.16;p.sw=.25;rig(640,508,5.4,1,p);ant(645,292,2.7,'#6a589c')}
 else if(k=='break_'){[[430,540,.9,1.3],[620,560,-2,1],[770,545,2.4,.8]].forEach(function(o){ant(o[0],o[1],o[3],'#5b4a86',o[2])});for(i=0;i<60;i++){glow((i*197)%1280,(i*113)%560,5+(i%4)*3,i%3?'#b98cff':'#fff',.7)}var w=P0();w.lF=.5;w.lB=-.5;w.kB=-.6;w.lean=.12;w.sw=.4;rig(880,528,4.6,1,w)}
 else{ctx.globalCompositeOperation='lighter';for(i=0;i<170;i++){a=i*2.4;var r=i*3.4;x=640+Math.cos(a)*r*1.25;y=300+Math.sin(a)*r*.62-(i%7)*9;glow(x,y,6+(i%5)*4,i%3?'#ffd9a0':'#d4b3ff',.8)}ctx.globalCompositeOperation='source-over';ctx.save();ctx.translate(860,528);ctx.scale(2.1,2.1);ctx.translate(-30,-146);drawKing({id:8,x:0,y:0,w:60,h:146,d:-1,phase:0,hf:0,arena:{G:146},fade:.55,sa:.1,saC:.1,vx:0,stagger:0,mv:''});ctx.restore();var n=idlePose();n.aF=1.7;n.sw=.2;n.aB=.4;n.head=-.25;rig(480,528,4.8,1,n)}
 ctx.restore(); var v=ctx.createRadialGradient(640,320,260,640,320,760);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.75)');ctx.globalAlpha=1;ctx.fillStyle=v;ctx.fillRect(0,0,1280,640);return{src:c.toDataURL('image/jpeg',.86)}}catch(e){reportError2(e,'endScene');return ART.ch8}finally{ctx=old}}
var ENDX={crown:{n:'ارفع التاج',f:'end_crown',a:'endn',d:'تجلس على العرش وتحمل الأسماء كلها. (+10% ضرر دائم)',p:['رفعتَ التاج. كان أثقل من كل ما حملته، وأدفأ.','نامت المملكة آمنةً بين طيات عباءتك. وفي أول ليلة... نسيتَ حرفاً من اسمك.','في مكانٍ بعيد استيقظ فارسٌ بقناعٍ أبيض. كان أول ما فكّر فيه: «يجب أن أصل إلى العرش.»']},
break_:{n:'اكسر التاج',f:'end_break',a:'endk',d:'تتطاير الأسماء حرّة ولا يبقى ملك. (+1 قلب دائم)',p:['ضربتَ التاج مرةً واحدة. لم يصرخ. تنهّد.','تطايرت الأسماء كطيورٍ أُطلقت من قفص؛ عاد بعضها إلى أصحابه، وضاع بعضها في المطر.','خرجتَ من القاعة بلا تاجٍ ولا مُلك. خلفك، لأول مرة، كان العرش مجرد حجر.']},
name:{n:'انطق اسمه',f:'end_name',a:'endt',d:'النهاية الحقيقية: تعيد للملك اسمه. (+15% تعاويذ، +2 طاقة لكل ضربة، وقناع الاسم المستعاد)',p:null,need:function(){return shardCount()>=9&&F('truth')&&F('names3')}}};
SCREENS.ending=function(){var K=Object.keys(ENDX);return h('div',{cls:'panel small'},h('div',{cls:'body'},h('h2',null,'التاج عند قدميك'),h('p',{cls:'dim'},'ماذا ستفعل؟ يغيّر قرارك العالم والسجلات، وتستطيع العودة إلى العرش لترى قراراً آخر.'),K.map(function(k){var e=ENDX[k],ok=!e.need||e.need();return h('div',{cls:'card'+(SV.ends[k]?' eq':'')},h('b',null,e.n+(SV.ends[k]?' ✔':'')),h('div',{cls:'dim'},ok?e.d:'؟؟؟ — يتطلب الشظايا التسع ('+shardCount()+'/9)، والمرايا الصادقة الثلاث'+(F('truth')?' ✔':'')+'، ومحارق الأسماء'+(F('names3')?' ✔':'')),B(ok?'اختر':'مغلقة',function(){chooseEnd(k)},'pri sm',!ok))})))};
function chooseEnd(k){var e=ENDX[k],first=!SV.ends[k];SV.ends[k]=1;setFlag(e.f);SV.flags.end_last=k;refreshStats();if(k=='name'&&first)giveItem('m_name');achCheck();var pages=(e.p||ENDT.concat(['ناديتَه باسمه. ابتسم القناع الطويل لحظةً، ثم صار غباراً مضيئاً. لم يعد أحدٌ مجهولاً — ولا أنت.'])).slice();pages.push('اكتملت القصة. فُتح New Game+، ويمكنك متابعة الاستكشاف أو العودة إلى العرش لقرارٍ آخر.');UI.stack.length=0;UI.cur=null;showStory(endScene(k),'النهاية — '+e.n,pages,function(){state='PLAY';writeSave('ending');if(bossResult)UI.open('reward')})}
showEnding=function(){state='PLAY';writeSave('boss');UI.open('ending')};
var baseBack=UI.back;UI.back=function(){if(UI.cur=='ending'){UI.close();if(bossResult)UI.open('reward');return}baseBack()};
var gen8b=gen8;gen8=function(K){gen8b(K);K.act({x:800,y:520,id:'throne',l:'قف أمام العرش',show:function(){return !!(SV.bosses[8]&&SV.bosses[8].dead)&&!boss},fn:function(){UI.open('ending')}})};
var baseNG=startNGPlus;startNGPlus=function(){var e=SV&&SV.ends,ru=SV&&SV.rush;if(!baseNG())return false;SV.ends=e||{};SV.rush=ru||{best:0,wins:0};refreshStats();writeSave('ng');return true};
/* العالم يتغير بعد النهاية */
var baseWxf=wxf;wxf=function(c){if(SV&&!!(SV.bosses[8]&&SV.bosses[8].dead)&&c.wx=='rain'&&SV.flags.end_last&&SV.flags.end_last!='crown'){var o=c.wx;c.wx='spore';baseWxf(c);c.wx=o;return}baseWxf(c)};
ACH.push(['ends_3','كل الطرق إلى العرش','شاهد النهايات الثلاث',function(){return Object.keys(SV.ends||{}).length>=3}],['names','من ينادي الموتى','أشعل محارق الأسماء الثلاث',function(){return!!F('names3')}],['truth','وجهٌ واحد','قف أمام المرايا الصادقة',function(){return!!F('truth')}],['beacon','شاطئ في الأفق','أشعل منارة الميناء',function(){return!!F('beacon')}],['ult_10','إعصار القرمز','استخدم الضربة القصوى 10 مرات',function(){return(SV.stats.ults||0)>=10}],['rush','بلا راحة','أكمل سباق الزعماء التسعة',function(){return SV.rush&&SV.rush.best>0}]);
/* ---------- خريطة: علامات يدوية ومعالم المناطق الجديدة ---------- */
MAP.mark=0;var MKC=['#ff6b6b','#8cffb0','#9ad0ff','#ffd23f'];
var baseMap=SCREENS.map;SCREENS.map=function(){MAP.mark=0;var el=baseMap(),bar=el.querySelector('.mbar'),b=B('📌 علامة',function(){MAP.mark=!MAP.mark;b.classList.toggle('sel',!!MAP.mark);mapInfo(MAP.mark?'المس الخريطة لوضع علامة، والمس علامةً موجودة لتغيير لونها ثم حذفها.':undefined)},'sm');bar.appendChild(b);return el};
var basePick=mapPick;mapPick=function(x,y){if(!MAP.mark)return basePick(x,y);if(x<0||y<0||x>=3*RW||y>=3*RH)return;var rr=16/MAP.z;for(var i=0;i<SV.marks.length;i++){var m=SV.marks[i];if(Math.hypot(m.x-x,m.y-y)<rr){if(m.c<MKC.length-1)m.c++;else SV.marks.splice(i,1);writeSave('mark');mapDraw();return}}if(SV.marks.length>=40){mapInfo('الحد الأقصى 40 علامة.');return}SV.marks.push({x:Math.round(x),y:Math.round(y),c:0});sfx('ui');writeSave('mark');mapDraw()};
var baseMapDraw=mapDraw;mapDraw=function(){baseMapDraw();var g=MAP.cx;if(!g||UI.cur!='map')return;var z=MAP.z;g.textAlign='center';g.textBaseline='middle';
 function ic(t,x,y,c,s){g.font='bold '+s+'px sans-serif';g.fillStyle=c;g.fillText(t,x*z,y*z)}
 if(z>.06){ACT_.forEach(function(a){if(!seenAt(a.x,a.y-20))return;ic(a.pyre!==undefined?'🔥':a.tm?'◐':a.id=='beacon'?'☀':'♛',a.x,a.y-50,a.show()?'#ffd9a0':'#64748b',13)});RIFTS.forEach(function(r){[[r.x,r.y],[r.x2,r.y2]].forEach(function(e){if(seenAt(e[0],e[1]-20))ic('⌬',e[0],e[1]-40,'#c5a6ff',13)})})}
 (SV.marks||[]).forEach(function(m){g.fillStyle=MKC[m.c]||MKC[0];g.beginPath();g.moveTo(m.x*z,m.y*z);g.lineTo(m.x*z-7,m.y*z-13);g.arc(m.x*z,m.y*z-15,7.5,2.8,.34);g.closePath();g.fill();g.fillStyle='#04060c';g.beginPath();g.arc(m.x*z,m.y*z-15,2.6,0,6.3);g.fill()})};
var baseMini=drawMinimap;drawMinimap=function(k){baseMini(k);var r=miniRect(),sc=r.w/1800;(SV.marks||[]).forEach(function(m){var x=(m.x-P.x-12)*sc,y=(m.y-P.y-20)*sc;if(Math.abs(x)>r.w/2-3||Math.abs(y)>r.h/2-3)return;ctx.fillStyle=MKC[m.c]||MKC[0];ctx.beginPath();ctx.arc(r.x+r.w/2+x,r.y+r.h/2+y,3,0,6.3);ctx.fill()})};
/* ---------- HUD: القدرة القصوى ومقدمة الزعيم ---------- */
var baseBtns=btns;btns=function(){return baseBtns().filter(function(b){return b.id!='ult'||(P.ult||0)>=100})};
var baseHUD=drawHUD;
drawHUD=function(){baseHUD();var k=hudScale(),sx=Math.max(10,SAFE.l+8),sy=Math.max(8,SAFE.t+6),u=(P.ult||0)/100;ctx.save();ctx.translate(sx,sy);ctx.scale(k,k);var y=P.mh>10?52:30;bar(160,y-1,64,6,u,u>=1?(fc%30<15?'#ff8fa3':'#ff4d6a'):'#a3273c');if(u>=1)txt('✦',233,y+7,13,'#ff8fa3');ctx.restore();
 if(RUSH.on)txt('سباق الزعماء '+(RUSH.i+1)+'/'+RUSH.q.length+' · '+rt(RUSH.t),W*.5,H-14*k,12*k,'#ffd23f');
 if(INTRO.t>0&&boss)drawIntro(k)};
function drawIntro(k){var b=boss,T0=b.rematch?70:150,t=T0-INTRO.t,a=clamp(Math.min(t/16,INTRO.t/18),0,1),bh=H*.065*a,c=L[b.arena.reg],im=ART['boss'+b.id];ctx.save();ctx.fillStyle='rgba(2,2,7,.95)';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh);
 var g=ctx.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'rgba(2,2,8,0)');g.addColorStop(1,'rgba(2,2,8,'+.85*a+')');ctx.fillStyle=g;ctx.fillRect(0,H*.45,W,H*.55);
 if(!b.rematch&&PORT.indexOf(b.id)<0){/* لا لوحة له: يُرسم جسده الحيّ مكبّراً */var bs=H*.6/Math.max(b.w,b.h),X=b.x,Y=b.y,tl=b.tele,w_=b.weak,iv=b.invul;ctx.save();ctx.globalAlpha=a;ctx.translate(W*.76,H*.52);ctx.scale(bs,bs);b.x=-b.w/2;b.y=-b.h/2;b.tele=null;b.weak=0;b.invul=0;drawBossAt(b);b.x=X;b.y=Y;b.tele=tl;b.weak=w_;b.invul=iv;ctx.restore();ctx.textBaseline='alphabetic'}
 else if(im&&im.complete&&im.naturalWidth&&!b.rematch){var sz=H*.82;ctx.globalAlpha=a*.95;ctx.drawImage(im,W*.76-sz/2-(1-a)*40+t*.12,H*.5-sz/2,sz,sz)}
 ctx.globalAlpha=a;ctx.direction='rtl';ctx.textAlign='center';var f=Math.min(44,W*.055);ctx.font='bold '+f+'px serif';ctx.lineWidth=6;ctx.strokeStyle='rgba(0,0,0,.75)';var nx=W*.34;ctx.strokeText(b.def.n,nx,H*.76);ctx.fillStyle='#f8f4ff';ctx.fillText(b.def.n,nx,H*.76);ctx.font=(f*.42)+'px serif';ctx.fillStyle=c.c;if(b.def.sub)ctx.fillText(b.def.sub,nx,H*.76+f*.75);var lw=W*.22*Math.min(1,t/30);ctx.fillStyle=c.e;ctx.fillRect(nx-lw/2,H*.76-f*1.12,lw,2);ctx.restore()}
/* ---------- الظلام داخل المخابئ فقط ---------- */
/* (يستدعيها drawWorld عبر isUnder) */
/* ---------- يد التحكم ---------- */
var GP={on:0,b:{},rep:0},GPM={0:'jump',1:'dash',2:'atk',3:'heavy',4:'heal',5:'parry',6:'ult',7:'special',10:'item',11:'interact'};
addEventListener('gamepadconnected',function(e){GP.on=1;toast('يد التحكم متصلة','#8cffb0')});addEventListener('gamepaddisconnected',function(){GP.on=0;GP.b={};if(state=='PLAY'&&!paused)UI.open('pause')});
function gpGet(){if(!SET.pad||!navigator.getGamepads)return null;var a;try{a=navigator.getGamepads()}catch(e){return null}for(var i=0;i<a.length;i++)if(a[i]&&a[i].connected)return a[i];return null}
function gpPoll(){var g=gpGet();if(!g){GP.x=GP.y=0;return}var i,now={},ax=g.axes[0]||0,ay=g.axes[1]||0;for(i=0;i<g.buttons.length;i++)now[i]=g.buttons[i].pressed||g.buttons[i].value>.4;
 if(Math.abs(ax)<Math.max(.18,SET.dead))ax=0;if(Math.abs(ay)<.3)ay=0;if(now[14])ax=-1;if(now[15])ax=1;if(now[12])ay=-1;if(now[13])ay=1;GP.x=ax;GP.y=ay;
 function hit(n){return now[n]&&!GP.b[n]}
 if(UI.cur){var f=[].slice.call(uiEl.querySelectorAll('button:not(:disabled),input[type=range]')),dir=ay>.5||ax<-.5?1:ay<-.5||ax>.5?-1:0;
  if(dir){if(GP.rep<=0){var c=f.indexOf(document.activeElement);c=c<0?(dir>0?0:f.length-1):(c+dir+f.length)%f.length;if(f[c]){f[c].focus();if(f[c].scrollIntoView)f[c].scrollIntoView({block:'nearest'})}GP.rep=GP.rep===0?14:7}else GP.rep--}else GP.rep=0;
  if(hit(0)){aUnlock();if(UI.cur=='story')storyAdv();else if(document.activeElement&&f.indexOf(document.activeElement)>=0)document.activeElement.click();else if(f[0])f[0].focus()}if(hit(1)||hit(9))UI.back()}
 else if(state=='PLAY'&&!paused){for(i in GPM){if(now[i])GP[GPM[i]]=1;else GP[GPM[i]]=0;if(hit(i))latch[GPM[i]]=1}if(hit(9)){aUnlock();UI.open('pause')}else if(hit(8))UI.open('map')}
 GP.b=now}
var baseRead=readInput;readInput=function(){baseRead();if(!SET.pad)return;if(GP.x)inp.x=GP.x;if(GP.y)inp.y=GP.y;for(var i in GPM)if(GP[GPM[i]])inp[GPM[i]]=1};
var baseStep=step;step=function(){gpPoll();baseStep()};
/* ---------- إضافات القوائم ---------- */
var baseSettings=SCREENS.settings;SCREENS.settings=function(){var el=baseSettings(),b=el.querySelector('.body')||el;function row(l,k,o){return h('div',{cls:'set'},h('span',null,l),h('div',{cls:'row'},o.map(function(q){return B(q[1],function(){SET[k]=q[0];saveSet();UI.render()},'sm'+(SET[k]===q[0]?' sel':''))})))}
 var s=h('div',null,h('h3',null,'الراحة ويد التحكم'),row('تقليل المؤثرات (وميض، اهتزاز، تباطؤ، جسيمات)','calm',[[0,'إيقاف'],[1,'تشغيل']]),row('يد التحكم','pad',[[1,'تشغيل'],[0,'إيقاف']]),h('div',{cls:'dim'},'A قفز · B اندفاع · X ضرب · Y ثقيلة · LB روح · RB صدّ · LT القصوى · RT قدرة السلاح · R3 تفاعل · Start إيقاف · Back خريطة. الضربة القصوى على لوحة المفاتيح: '+(SET.keys.ult||'KeyR').replace('Key','')));b.appendChild(s);return el};
var baseLevels=SCREENS.levels;SCREENS.levels=function(){var el=baseLevels(),b=el.querySelector('.body')||el,n=rushList().length;b.insertBefore(h('div',{cls:'card'},h('b',null,'⚔ سباق الزعماء'),h('div',{cls:'dim'},n<3?'اهزم ثلاثة زعماء لفتحه ('+n+'/3).':'واجه '+n+' زعماء متتالين دون مقعد. '+(SV.rush.best?'أفضل زمن للتسعة: '+rt(SV.rush.best*60):'المكافأة: عملات وروح لكل زعيم.')),B('ابدأ السباق',function(){if(boss&&boss.active){toast('لا يمكن أثناء قتال زعيم','#ff8a8a');return}if(state!='PLAY'){state='PLAY'}startRush()},'sm pri',n<3)),b.firstChild);return el};
/* ---------- صفحات السجل: زعماء مخفيون ومشاهد مرسومة بالمحرك ---------- */
CXE.push({t:'ظلّ الفارس',art:'boss9',u:function(){return !!(SV.bosses[9]&&SV.bosses[9].dead)},b:'كل فارسٍ مرّ من مفترق الطرق ترك ظلّه خلفه كي يمشي أخفّ. هذا الظل لم يقبل أن يُترك. يعرف كل ضربةٍ تعرفها، لأنه كان معك حين تعلّمتها.'},
{t:'أمّ الأبواغ',art:'boss10',u:function(){return !!(SV.bosses[10]&&SV.bosses[10].dead)},b:'أقدم من المملكة ومن أسمائها. تحتضن صغارها النائمين وتحلم عنهم. من يتنفّس أبواغها يحلم معها، ومن يطيل الحلم ينبت.'},
{t:'جامع النسيان',art:'boss11',u:function(){return !!(SV.bosses[11]&&SV.bosses[11].dead)},b:'لا يسرق الأقنعة، بل يلتقطها حين تسقط ولا يعود أحدٌ ليسأل عنها. يلبسها واحداً بعد الآخر، ويبحث بينها عن وجهه.'});
(function(){var sc={'ذاكرة كاملة':'name','الدورة':'crown'},base=SCREENS.codex;SCREENS.codex=function(o){var e=o!==undefined&&o!==null?CXE[o]:null,k=e&&sc[e.t];if(!k)return base.apply(this,arguments);var a=e.art;ART.scene_=endScene(k);e.art='scene_';try{return base.apply(this,arguments)}finally{e.art=a}}})();

/* ===== خريطة الحبر: غرف حقيقية مرسومة يدوياً، رسوم خاصة، رموز تفاعلية، خريطة حيّة ===== */
var INK={raf:0,hits:[],cache:{},art:{},paper:null},AF='"Reem Kufi",sans-serif',IS=.25;
var INKC=['#4f6f9e','#3f8f5c','#3a63b8','#8a4aa8','#b3642a','#7d7d98','#a4532f','#2e8a90','#6a54a8'];
function atlPrune(){if(!SV)return;var n=0;for(var r=1;r<NR;r++)if(SV.disc[r]&&String(SV.cells[r]||'').indexOf('1')<0){delete SV.disc[r];n++}if(n)writeSave('prune')}
var atlLevels=SCREENS.levels;SCREENS.levels=function(){atlPrune();return atlLevels()};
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
function inkRegion(r){var Z=INK.cache[r],now=performance.now();if(Z&&Z.w==W_&&now-Z.at<330)return Z.cv;var mine=W_.solids.filter(function(s){return s.reg==r&&!s.invis&&s.x0===undefined&&s.t!='door'});var act=mine.map(function(s){return solidActive(s)?1:0}).join('');var sig=(SV.cells[r]||'')+act,C=INK.cache[r];if(C&&C.sig==sig&&C.w==W_){C.at=now;return C.cv}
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
mapZoom=function(f){MAP.z=clamp(MAP.z*f,Math.min(MAP.w/(3*RW),MAP.h/(3*RH))*.85,.4);mapDraw()};
mapDraw=function(){var g=MAP.cx;if(!g||UI.cur!='map')return;var t=performance.now();g.setTransform(MAP.dpr,0,0,MAP.dpr,0,0);g.globalAlpha=1;inkPaper(g,MAP.w,MAP.h);INK.hits=[];
 inkWorld(g,{x:MAP.x,y:MAP.y,z:MAP.z,cx:MAP.w/2,cy:MAP.h/2},t,{hits:1});
 g.strokeStyle='rgba(255,230,163,.35)';g.lineWidth=1;g.strokeRect(6.5,6.5,MAP.w-13,MAP.h-13);[[6,6,1,1],[MAP.w-6,6,-1,1],[6,MAP.h-6,1,-1],[MAP.w-6,MAP.h-6,-1,-1]].forEach(function(c){g.beginPath();g.moveTo(c[0],c[1]+c[3]*26);g.quadraticCurveTo(c[0]+c[2]*3,c[1]+c[3]*3,c[0]+c[2]*26,c[1]);g.moveTo(c[0]+c[2]*6,c[1]+c[3]*16);g.arc(c[0]+c[2]*9,c[1]+c[3]*9,3,0,6.3);g.stroke()});
 if(MAP.w>900){atlText(g,'المملكة المجوّفة',86,30,17,'#ffe6a3')}};
function atlLoop(){cancelAnimationFrame(INK.raf);(function f(){if(UI.cur!='map')return;mapDraw();INK.raf=requestAnimationFrame(f)})()}
function inkGo(r){if(boss&&boss.active){toast('لا يمكن الانتقال أثناء قتال زعيم','#ff8a8a');return}if(travelTo(r))UI.close()}
mapInfo=function(msg,info){var el=MAP.info;if(!el)return;el.innerHTML='';var r=MAP.sel;if(msg){el.appendChild(h('span',null,msg));return}
 if(info){el.appendChild(h('span',null,h('b',{style:'color:#ffe6a3'},info.t)));if(info.go)el.appendChild(B('⤳ انتقل إلى هنا',function(){inkGo(info.r)},'sm pri'));if(info.boss!==undefined&&SV.bosses[info.boss]&&SV.bosses[info.boss].dead)el.appendChild(B('أعد القتال',function(){rematch(info.boss);UI.close()},'sm'));return}
 if(r===null){el.appendChild(h('span',{cls:'dim'},'المس أي رمز أو منطقة · اسحب للتحريك · قرّب بإصبعين'));return}
 var dead=SV.bosses[r]&&SV.bosses[r].dead;el.appendChild(h('span',null,h('b',{style:'color:'+L[r].c},L[r].n),' · إكمال '+regionPct(r)+'% · '+BOSS[r].n+(dead?' ✔':'')));el.appendChild(B('⤳ انتقال سريع',function(){inkGo(r)},'sm pri'))};
function atlTap(x,y){var wx=(x-MAP.w/2)/MAP.z+MAP.x,wy=(y-MAP.h/2)/MAP.z+MAP.y;if(MAP.mark){mapPick(wx,wy);return}
 var best=null,bd=1e9;INK.hits.forEach(function(q){var d=Math.hypot(q.x-x,q.y-y);if(d<q.r&&d<bd){bd=d;best=q}});if(best){MAP.sel=best.info.r;sfx('ui');mapInfo(null,best.info);return}
 mapPick(wx,wy)}
var atlMap=SCREENS.map;SCREENS.map=function(){atlPrune();var el=atlMap(),c=el.querySelector('.mapc'),bar=el.querySelector('.mbar');el.className+=' atlas';
 bar.appendChild(B(SET.live?'✦ أخفِ الخريطة الحيّة':'✦ خريطة حيّة',function(){SET.live=SET.live?0:1;if(SET.live){SET.minimap=1;toast('الخريطة الحيّة مفعّلة: تحرّك وشاهد','#ffe6a3')}saveSet();UI.close()},'sm'));
 c.onpointerup=c.onpointercancel=function(e){delete MAP.ptr[e.pointerId];if(e.type=='pointerup'&&MAP.moved<8){var r=c.getBoundingClientRect();atlTap(e.clientX-r.left,e.clientY-r.top)}};
 setTimeout(function(){if(UI.cur!='map')return;MAP.sel=null;mapInfo();atlLoop()},0);return el};
/* المصغرة والحيّة */
miniRect=function(){var k=hudScale(),w=124*k,hh=72*k;if(SET.live){w=Math.min(W*.34,330);hh=Math.min(H*.36,w*.62)}return{x:W-w-Math.max(8,SAFE.r+6),y:Math.max(8,SAFE.t+6)+38*k,w:w,h:hh}};
drawMinimap=function(k){var r=miniRect(),z=r.w/(SET.live?3000:2000),t=performance.now();ctx.save();ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.fillStyle=SET.live?'rgba(8,10,24,.8)':'rgba(8,10,24,.72)';ctx.fill();ctx.clip();
 ctx.translate(r.x,r.y);inkWorld(ctx,{x:P.x+12,y:P.y+14,z:z,cx:r.w/2,cy:r.h/2},t,{mini:1});ctx.restore();ctx.save();ctx.strokeStyle='rgba(255,230,163,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.stroke();if(SET.live)atlText(ctx,L[cur].n,r.x+r.w/2,r.y+r.h-11,12,'#fff',r.w-10);ctx.restore()};
var atlHUD=drawHUD;drawHUD=function(){if(SV&&P){var tr=SV.trail||(SV.trail=[]),x=Math.round(P.x+12),y=Math.round(P.y+22),l=tr[tr.length-1];if(!l)tr.push([x,y]);else{var d=Math.hypot(x-l[0],y-l[1]);if(d>700){tr.push(null,[x,y])}else if(d>90)tr.push([x,y]);if(tr.length>600)tr.splice(0,tr.length-600)}}atlHUD()};
/* ===== MAIN LOOP ===== */
var lastT=0,acc=0,deadT=0,perfA=0,perfN=0,PERF={fps:60,ms:0};
var portraitQ=window.matchMedia?matchMedia('(orientation:portrait) and (pointer:coarse)'):null;
function step(){
 if(portraitQ&&portraitQ.matches&&state=='PLAY'&&!paused){writeSave('rotate');UI.open('pause')}
 if(state=='PLAY'&&!paused){readInput();update();if(!hs&&!(slowT>0&&slowT%2))consumeInput();}
 else if(state=='VICTORY'){update()}
 else if(state=='DEAD'){fc++;updateFxOnly();if(deadT>0&&--deadT==0)UI.open('dead')}}
function render(){
 if(P&&SV&&state!='STORY'){drawWorld();if(state=='PLAY'||state=='DEAD'||state=='VICTORY'){drawHUD();if(state=='PLAY'&&!paused)drawControls()}}
 else{ctx.fillStyle='#04060c';ctx.fillRect(0,0,W,H);var im=ART.pro;if(im&&im.complete&&im.naturalWidth){var sc=Math.max(W/im.naturalWidth,H/im.naturalHeight);ctx.drawImage(im,(W-im.naturalWidth*sc)/2,(H-im.naturalHeight*sc)/2,im.naturalWidth*sc,im.naturalHeight*sc)}ctx.fillStyle='rgba(4,6,12,.5)';ctx.fillRect(0,0,W,H)}
 if(UI.cur=='menu'){var hs_=Math.min(H/150,W/300);ctx.fillStyle='rgba(3,4,10,.12)';ctx.fillRect(0,0,W,H);drawMenuHero(Math.max(SAFE.l+hs_*34,W*.2),H*.9,hs_*1.15);fc++}
 drawToasts()}
loop.good=0;function loop(t){requestAnimationFrame(loop);var dt=Math.min(100,t-(lastT||t));lastT=t;acc+=dt*(SET.spd||1);var n=0;var t0=performance.now();
 try{while(acc>=16.2&&n<4){step();acc-=16.667;n++}if(acc<-8)acc=-8;if(n==4)acc=0;
  /* لا نعيد رسم العالم خلف القوائم المعتمة إلا نادراً */
  if((!SET.cap||t-(loop.r||0)>=32)&&(!UI.cur||UI.cur=='dialog'||UI.cur=='layout'||UI.cur=='menu'||(perfN%12==0))){loop.r=t;render()}mTick()}
 catch(e){reportError2(e,'loop');if(errLog.length==1)toast('حدث خطأ غير متوقع — تقدمك محفوظ عند آخر حفظ','#ff8a8a')}
 perfN++;PERF.ms+=(performance.now()-t0-PERF.ms)*.05;PERF.fps+=(1000/Math.max(1,dt)-PERF.fps)*.02;
 /* خفض الجودة تلقائياً عند البطء */
 if(SET.q=='auto'&&state=='PLAY'&&!paused&&perfN%240==0&&PERF.fps<45&&QLV<2){QLV++;loop.down=(loop.down||0)+1;Store.set('hr_q',QLV);rs();PERF.fps=60}
 else if(SET.q=='auto'&&state=='PLAY'&&!paused&&QLV>0&&PERF.fps>57&&PERF.ms<6&&(loop.down||0)<2){if(++loop.good>1800){loop.good=0;QLV--;Store.set('hr_q',QLV);rs()}}else loop.good=0}
function boot(){loadSet();readSafe();migrateLegacy();var l=lastSlot();if(l>=0){try{loadSlot(l)}catch(e){reportError2(e,'boot');SV=null;P=null}}state='MENU';UI.open('menu');
 document.addEventListener('pointerdown',aUnlock,{passive:true});requestAnimationFrame(loop)}
/* ===== X70: تحسينات الأداء واللمس والتعليم وأندرويد وسهولة الوصول ===== */
(function(){
var DEF={op:1,cap:0,fps:0,big:0,spd:1,ap:0,safe:0,mark:0,amb:1};
for(var k in DEF)if(SET[k]===undefined)SET[k]=DEF[k];

/* خلفيات المناطق 7 و8 و9: تُرسم مرة واحدة على canvas مخفي */
var PBG={};
function mkLayers(k){var c=L[k];return[0,1,2].map(function(n){var cv_=document.createElement('canvas'),w=1024,hh=460;cv_.width=w;cv_.height=hh;
 var g=cv_.getContext('2d'),R=rng(k*97+n*31+5),base=[330,365,400][n];g.fillStyle=[c.m,c.g,c.f][n];g.globalAlpha=[.45,.65,.9][n];
 function wr(fn){[-w,0,w].forEach(function(o){g.save();g.translate(o,0);fn();g.restore()})}
 var items=[];for(var i=0;i<9-n;i++)items.push([R()*w,50+R()*(170-n*30),24+R()*40,R()]);
 items.forEach(function(it){var x=it[0],h_=it[1],bw=it[2];wr(function(){g.beginPath();
  if(k==6){g.rect(x,base-h_*.35,bw*2.2,h_*.35+80);g.rect(x+bw,base-h_-40,5,h_+40);g.rect(x+bw-24,base-h_-24,56,4);g.fill();g.beginPath();g.moveTo(x+bw+4,base-h_-18);g.lineTo(x+bw+34,base-h_*.45);g.lineTo(x+bw+4,base-h_*.45)}
  else if(k==7){g.moveTo(x,base+80);g.lineTo(x,base-h_);g.quadraticCurveTo(x+bw/2,base-h_-bw*1.4,x+bw,base-h_);g.lineTo(x+bw,base+80)}
  else{var y=base-h_;g.moveTo(x-bw,y);g.lineTo(x+bw*1.4,y);g.lineTo(x+bw*.3,y+bw*1.8+it[3]*30)}
  g.fill()})});
 if(k<8){g.fillRect(0,base+40,w,hh-base)}
 g.globalAlpha=.5;g.fillStyle=c.c;for(i=0;i<14-n*3;i++)g.fillRect(R()*w,base-R()*180,2,n==0?2:3);
 return cv_})}
var baseBgl=bgl;
bgl=function(k){if(k<6||k>8)return baseBgl(k);var a=PBG[k]||(PBG[k]=mkLayers(k)),p=[.03,.09,.22],i,x;
 for(i=0;i<3;i++)for(x=-((cam*p[i])%1024);x<VW;x+=1024)ctx.drawImage(a[i],Math.floor(x),0);return 1};

/* الأزرار: تظهر القصوى والقارورة عند الحاجة فقط */
var baseBtns=btns;
btns=function(){return baseBtns().filter(function(b){
 if(b.id=='ult')return P&&((P.ult||0)>=100||P.ultT>0);
 if(b.id=='item')return SV&&(SV.cons.potion>0||SV.cons.ether>0);return true})};

/* رسالة واحدة في كل مرة */
toast=function(msg,col){if(toasts.some(function(t){return t.t==msg}))return;toasts.push({t:msg,c:col||'#ffe6a6',l:150});if(toasts.length>6)toasts.splice(1,1)};
drawToasts=function(){var t=toasts[0];if(!t)return;var now=performance.now();t.l-=Math.min(5,(now-(t.at||now))/16.7);t.at=now;if(t.l<=0){toasts.shift();return}
 var k=hudScale()*(SET.big?1.2:1),y=SAFE.t+H*.17;ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,t.l/30));ctx.font='bold '+(12.5*k)+'px sans-serif';ctx.direction='rtl';ctx.textAlign='center';
 var w=Math.min(W*.8,ctx.measureText(t.t).width+26);ctx.fillStyle='rgba(5,8,16,.82)';ctx.beginPath();ctx.roundRect(W/2-w/2,y-17*k,w,23*k,9);ctx.fill();ctx.fillStyle=t.c;ctx.fillText(t.t,W/2,y,w-14);ctx.restore()};

/* التعليم التفاعلي */
var TUT=[
 ['حرّك العصا يميناً ويساراً','الأسهم أو A / D',function(){return Math.abs(inp.x)>.4},null],
 ['اضغط «قفز»، واستمر بالضغط لقفزة أعلى','المسافة للقفز',function(){return inp.jump},'jump'],
 ['اضغط «ضرب»','Z للضرب',function(){return inp.atk},'atk'],
 ['اضغط «اندفاع» لتفادي الهجمات','Shift للاندفاع',function(){return inp.dash},'dash'],
 ['اضغط «صدّ» قبل وصول الضربة مباشرة','زر الصدّ من لوحة المفاتيح',function(){return inp.parry},'parry'],
 ['«روح»: ضغطة للتعويذة، ضغط مطوّل للشفاء','C للروح',function(){return inp.heal},'heal'],
 ['اقترب من الحكيمة واضغط «تفاعل»','اقترب من الحكيمة واضغط E',function(){return inp.interact},'interact']];
var tutWait=0;
function tutOn(){return SV&&state=='PLAY'&&SV.tut>=0&&SV.tut<TUT.length}
function skipRect(){var w=64,h_=28;return{x:W/2-w/2,y:SAFE.t+H*.33+24,w:w,h:h_}}
function drawTut(){if(!tutOn()||paused||boss)return;var s=TUT[SV.tut],t=touchUsed?s[0]:s[1],y=SAFE.t+H*.33;ctx.save();ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold '+(SET.big?17:14)+'px sans-serif';var w=Math.min(W*.86,ctx.measureText(t).width+60);ctx.fillStyle='rgba(10,16,32,.9)';ctx.beginPath();ctx.roundRect(W/2-w/2,y-18,w,36,10);ctx.fill();ctx.strokeStyle='#ffe08a';ctx.stroke();
 ctx.fillStyle='#fff';ctx.fillText(t,W/2,y,w-16);var r=skipRect();ctx.fillStyle='rgba(10,16,32,.85)';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,8);ctx.fill();ctx.fillStyle='#9ad0ff';ctx.font='bold 12px sans-serif';ctx.fillText('تخطي',W/2,r.y+r.h/2);
 if(touchUsed&&s[3])btns().forEach(function(b){if(b.id==s[3]){ctx.strokeStyle='#ffe08a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(b.x,b.y,b.r+5+Math.sin(performance.now()/150)*2,0,6.3);ctx.stroke()}});ctx.restore()}
var baseHit=sysHit;
sysHit=function(x,y){if(tutOn()&&!boss){var r=skipRect();if(x>=r.x-8&&x<=r.x+r.w+8&&y>=r.y-6&&y<=r.y+r.h+8)return'skip'}return baseHit(x,y)};
var baseAct=sysAct;sysAct=function(id){if(id=='skip'){SV.tut=TUT.length;writeSave('tut');return}baseAct(id)};
var baseStep=step;
step=function(){if(tutOn()&&!paused){readInput();if(!tutWait&&TUT[SV.tut][2]())tutWait=30}baseStep();
 if(tutWait&&tutOn()&&!paused&&--tutWait==0){SV.tut++;sfx('ui');if(SV.tut>=TUT.length){writeSave('tut');toast('أحسنت! انتهى التعليم','#8cffb0')}}};
var baseNew=newGame;newGame=function(i){baseNew(i);SV.tut=0;writeSave('tut')};

/* علامة «!» فوق العدو قبل هجومه (لا تعتمد على اللون وحده) */
var baseDE=drawEnemy;
drawEnemy=function(e){baseDE(e);if(SET.mark&&e.warnT>0){ctx.save();ctx.font='900 22px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText('!',e.x+e.w/2,e.y-12);ctx.fillStyle='#fff';ctx.fillText('!',e.x+e.w/2,e.y-12);ctx.restore()}};

/* وضع المساعدة: حماية أطول بعد الإصابة */
var baseHurt=hurt;hurt=function(d,sx,o){var r=baseHurt(d,sx,o);if(r=='hit'&&SET.safe)P.iv=Math.round(P.iv*1.8);return r};

/* عدّاد الأداء */
var baseRender=render;
render=function(){baseRender();drawTut();if(SET.fps){ctx.save();ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#8cffb0';ctx.fillText(Math.round(PERF.fps)+' FPS · '+PERF.ms.toFixed(1)+' ms · Q'+QLV,W/2,H-6);ctx.restore()}};

/* تنويع طفيف لنبرة المؤثرات (دون الموسيقى) */
var baseTn=tn;tn=function(f0,f1,d,ty,v,dl,out){if(!out){var m=.97+Math.random()*.06;f0*=m;if(f1)f1*=m}return baseTn(f0,f1,d,ty,v,dl,out)};

/* أصوات البيئة: ضجيج مُرشّح لكل نوع طقس */
var AMB=null,AMBK='';
var WX={rain:['highpass',1800,.05],ash:['lowpass',320,.09],ember:['bandpass',700,.07],spore:['bandpass',1200,.025],shard:['bandpass',2400,.018]};
function ambTick(){if(!AC||AC.state!='running'||!SG)return;var key=SET.amb&&!muted&&!paused&&state=='PLAY'&&!document.hidden?L[cur].wx:'';if(key==AMBK)return;AMBK=key;
 if(AMB){var o=AMB;o.g.gain.setTargetAtTime(0,AC.currentTime,.3);o.s.stop(AC.currentTime+1.5);AMB=null}
 var p=WX[key];if(!p)return;var n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0),i;for(i=0;i<n;i++)a[i]=Math.random()*2-1;
 var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type=p[0];f.frequency.value=p[1];g.gain.value=0;g.gain.setTargetAtTime(p[2],AC.currentTime,.6);s.connect(f);f.connect(g);g.connect(SG);s.start();AMB={s:s,g:g}}
setInterval(ambTick,500);

/* تذكير بالهدف عند المتابعة */
var basePlay=play;play=function(){basePlay();var id=trackedQuest();if(id&&!tutOn()){var d=QU[id],s=d.steps[Q(id).step];if(s)toast('هدفك الحالي: '+s[3],'#ffd76a')}immersive()};

/* أندرويد: ملء الشاشة، قفل العرض، منع إطفاء الشاشة، زر الرجوع */
var lock=null;
function awake(){try{if(navigator.wakeLock&&!document.hidden&&(!lock||lock.released))navigator.wakeLock.request('screen').then(function(l){lock=l},function(){})}catch(e){}}
function immersive(){awake();if(!touchUsed&&!('ontouchstart'in window))return;try{var el=document.documentElement;if(!document.fullscreenElement&&el.requestFullscreen){var p=el.requestFullscreen({navigationUI:'hide'});if(p)p.then(function(){if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){})},function(){})}}catch(e){}}
document.addEventListener('pointerup',immersive);
document.addEventListener('visibilitychange',awake);
var leaving=false;
function arm(){try{history.pushState({hr:1},'')}catch(e){}}
addEventListener('popstate',function(){if(leaving)return;arm();
 if(!UI.cur){if(state=='PLAY')UI.open('pause')}
 else if(state=='STORY')storyAdv();
 else if(UI.cur=='menu')UI.confirm('خروج','هل تريد الخروج من اللعبة؟',function(){leaving=true;history.go(-2)});
 else UI.back()});
arm();

/* الإعدادات الجديدة */
function applyUI(){uiEl.classList.toggle('big',!!SET.big)}
var baseUIR=UI.render;UI.render=function(){baseUIR();applyUI()};
var baseSet=SCREENS.settings;
SCREENS.settings=function(){var el=baseSet(),body=el.querySelector('.body');
 function row(l,key,opts){return h('div',{cls:'set'},h('span',null,l),h('div',{cls:'row'},opts.map(function(o){return B(o[1],function(){SET[key]=o[0];saveSet();UI.render()},'sm'+(SET[key]===o[0]?' sel':''))})))}
 var on=[[1,'تشغيل'],[0,'إيقاف']];
 var box=h('div',null,h('h3',null,'الأداء والراحة'),
  row('حد الإطارات','cap',[[0,'بلا حد'],[1,'30']]),row('عدّاد الأداء','fps',on),row('شفافية الأزرار','op',[[.6,'خفيفة'],[1,'عادية'],[1.5,'واضحة']]),
  row('خط أكبر','big',on),row('أصوات البيئة','amb',on),
  h('h3',null,'المساعدة وسهولة الوصول'),row('سرعة اللعبة','spd',[[.7,'70%'],[.85,'85%'],[1,'100%']]),row('نافذة صدّ أوسع','ap',on),row('حماية أطول بعد الإصابة','safe',on),row('علامة ! قبل هجوم العدو','mark',on),
  SV?h('div',{cls:'row'},B('إعادة التعليم',function(){SV.tut=0;writeSave('tut');toast('سيظهر التعليم عند العودة للعب','#8cffb0')},'sm')):null);
 body.insertBefore(box,body.firstChild);return el};
})();

/* ===== X80: حزمة التطوير الشاملة — موسيقى راقية لكل منطقة، آليات مناطق، زعماء مميزون، موسوعة وحوش ===== */
(function(){
/* --- ١) الموسيقى: إكمال سُلّم المنطقة السادسة (كان يرجع لموسيقى الأولى) وضبط الإيقاعات --- */
MS[5]={r:73.42,s:[0,1,3,5,7,8,10],b:46}; /* المحراب الأخير: بطيء مهيب */
MS[0].b=64;MS[1].b=78;MS[2].b=58;MS[3].b=70;MS[4].b=84;MS[6].b=62;MS[7].b=68;MS[8].b=48;
REGT.forEach(function(t){t.v*=.8});BOST.forEach(function(t){t.v*=.85});
/* حافلة موسيقى أنعم: مرشّح دافئ + صدى خفيف يعطي إحساس القاعات الحجرية دون أي ملفات خارجية */
var baseMkDeck=mkDeck;
mkDeck=function(key,m,bo,id,reg){var d=baseMkDeck(key,m,bo,id,reg);try{
 var f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=bo?5200:3600;f.Q.value=.4;
 var dl=AC.createDelay(1);dl.delayTime.value=bo?.21:.34;var fb=AC.createGain();fb.gain.value=.16;var wet=AC.createGain();wet.gain.value=.14;
 d.g.disconnect();d.g.connect(f);f.connect(MG);f.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(MG);}catch(e){}
 return d};
/* خفض حدة الصوت العام قليلاً: المضغّط موجود، ونخفف قناة المؤثرات */
var baseApplyVol=applyVol;
applyVol=function(){baseApplyVol();if(AC&&SG)SG.gain.setTargetAtTime(.45*SET.vs,AC.currentTime,.03)};
/* --- ٢) موسيقى الضرب والمؤثرات: ناعمة، دافئة، غير مزعجة (تستبدل الأصوات الحادة فقط) --- */
var prevSfx=sfx;
sfx=function(n,a){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;
 switch(n){
 case'slash':ns(.1,.16,'bandpass',900,2400,0,.8);tn(340,180,.07,'sine',.05);break;
 case'hit':tn(150,48,.1,'sine',.2);ns(.05,.1,'lowpass',900,220);break;
 case'kill':tn(280,64,.22,'sine',.22);tn(660,990,.12,'sine',.06,.04);break;
 case'hurt':tn(240,70,.25,'sine',.26);ns(.16,.14,'lowpass',1100,180);break;
 case'dash':ns(.16,.14,'bandpass',600,1800,0,.7);break;
 case'land':ns(.06,.1,'lowpass',600,160);break;
 case'beam':ns(.5,.22,'bandpass',2400,700,0,.7);tn(110,90,.5,'sine',.2);break;
 case'bossdie':ns(1.2,.3,'lowpass',2400,70);tn(120,30,1.1,'sine',.35);arp([392,523,659,784],.13,'sine',.12,.5);break;
 default:prevSfx(n,a)}};
/* --- ٣) آليات خاصة بكل منطقة (تُضاف فوق التوليد الحالي دون تغيير أي معرّفات) --- */
var GIM={0:'جسر متأرجح يعبر الفجوات — اركبه وانتظر توقيته',1:'نباتات نابضة تقذفك عالياً — قف فوقها',2:'منصات المصاعد تنزلق فوق بحيرات الدموع',3:'عربة منجم سريعة تعبر أعماق البلّور — احذر الأشواك',4:'أرضيات ساخنة قرب العرش — لا تقف طويلاً',5:'منصات الأجراس تظهر وتختفي على إيقاع بطيء',6:'مدّ الرماد يرفع منصات عائمة',7:'منصات المرايا تنعكس حركتها',8:'جاذبية خفيفة: قفزات أطول وسقوط أبطأ'};
var baseGen=genRegion;
genRegion=function(i,links){baseGen(i,links);var ox=rox(i),oy=roy(i);
 function mover(x,y,w,range,spd){var m={x:ox+x,y:oy+y,w:w,h:14,x0:ox+x,range:range,spd:spd,phase:i*1.7,reg:i,t:'oneway',gim:1};W_.movers.push(m);addSolid(m);return m}
 function pad(x){W_.pads.push({x:ox+x,y:oy+900,reg:i,gim:1})}
 function spawn(x,y,t){W_.spawns.push({x:ox+x,y:oy+y,t:t,reg:i,id:i+'g'+x+'_'+t,gim:1,cave:y>1000})}
 if(i==0){mover(2480,824,110,150,.012);spawn(2350,900,'w');spawn(2750,900,'f')}
 if(i==1){pad(760);pad(2380);pad(3900);spawn(1500,900,'t');spawn(1650,900,'w');spawn(3200,900,'t')}
 if(i==2){mover(1450,772,100,70,.008);mover(3350,700,100,90,.01);spawn(2000,900,'r');spawn(2150,900,'s');spawn(3600,900,'g')}
 if(i==3){mover(2980,566,130,280,.028);W_.haz.push({x:ox+3150,y:oy+884,w:60,h:16,kind:'spike',reg:i});spawn(1700,900,'s');spawn(1850,900,'r')}
 if(i==4){W_.haz.push({x:ox+1500,y:oy+884,w:70,h:16,kind:'spike',reg:i},{x:ox+2900,y:oy+884,w:70,h:16,kind:'spike',reg:i});spawn(2100,900,'k');spawn(2300,900,'r')}
 if(i==5){mover(2650,700,90,40,.006);mover(3050,560,90,-40,.006);spawn(1900,900,'m');spawn(2050,900,'s')}
 if(i==6){mover(2500,800,110,120,.014);spawn(1800,900,'hrp');spawn(2000,900,'div')}
 if(i==7){mover(2600,760,100,-110,.012);spawn(1800,900,'mir');spawn(2000,900,'g')}
 if(i==8){mover(2500,780,110,160,.01);spawn(1800,900,'eye');spawn(2050,900,'hal')}
 for(var k=0;k<5;k++)W_.coins.push({id:i+'_gim'+k,x:ox+2520+k*36,y:oy+760-Math.sin(k/4*Math.PI)*36,reg:i})};
Bus.on('region',function(e){if(e.isNew&&GIM[e.r])setTimeout(function(){try{toast('✦ '+L[e.r].n+': '+GIM[e.r],'#c6fffa')}catch(x){}},600)});
/* جاذبية الفراغ في «ما وراء الصمت» + توقيع قتالي لكل زعيم في مرحلته الثانية فأعلى */
var gimT=0;
var baseStepX=step;
step=function(){baseStepX();
 if(state=='PLAY'&&!paused&&P&&SV){
  if(cur==8&&!P.g&&P.vy>2)P.vy*=0.94; /* سقوط حالم */
  if(boss&&boss.active&&boss.hp>0&&boss.phase>=1&&boss.arena){gimT++;
   if(gimT>430){gimT=0;var G=boss.arena.G,cx=P.x+12;
    if(boss.id==0)zoneZ({kind:'circle',x:cx,y:G-16,r:58,t:48,dur:10,dmg:1,color:'#ffd9a0',heavy:1});
    else if(boss.id==1){for(var q=-1;q<2;q++)eProj(cx+q*70,G-320,0,1,{delay:40,fall:3.4,r:7,l:160,t:5,dmg:1,parry:1})}
    else if(boss.id==2)zoneZ({kind:'beam',x:cx-20,y:G-330,w:40,h:330,t:52,dur:20,dmg:1,color:'#8fd8ff',heavy:1});
    else if(boss.id==3)zoneZ({kind:'circle',x:cx,y:G-16,r:70,t:48,dur:10,dmg:1,color:'#f58bff',heavy:1});
    else if(boss.id==4)zoneZ({kind:'beam',x:cx-22,y:G-340,w:44,h:340,t:46,dur:22,dmg:1,color:'#ffd23f',heavy:1});
    else if(boss.id==5)zoneZ({kind:'circle',x:cx,y:G-16,r:64,t:54,dur:12,dmg:1,color:'#e8e8ff',heavy:1});
    if(boss.id<=5)sfx('warn')}}}};
/* --- ٤) طبقة عمق بصرية: تدرّج لوني خاص بكل منطقة فوق العالم (يحسّن فصل المقدمة) --- */
var baseRenderX=render;
render=function(){baseRenderX();
 if(P&&SV&&(state=='PLAY'||state=='DEAD'||state=='VICTORY')&&!UI.cur){var c=L[cur];ctx.save();
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c.c+'14');g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}};
/* --- ٥) موسوعة الوحوش داخل السجلات: نقطة ضعف كل عدو بعد أول هزيمة له --- */
try{Object.keys(EN).forEach(function(k){if(k=='dum')return;var en=EN[k],wk=(typeof WEAK!='undefined'&&WEAK[k])?WEAK[k][1]:'';
 var entry={t:'وحش: '+en.n,art:null,b:'نقطة الضعف: '+(wk||'الضربات المتتالية والصدّ')+'. '+(en.fly?'كائن طائر — اضربه عند انقضاضه أو من منصة أعلى.':'كائن أرضي — راقب علامة «!» قبل هجومه وصدّ في اللحظة الأخيرة.')};
 entry.u=(function(kk){return function(){try{return !!(SV&&SV.stats&&SV.stats['k_'+kk])}catch(e){return false}}})(k);
 CXE.push(entry)})}catch(e){}
Bus.on('kill',function(e){if(SV&&e.t)SV.stats['k_'+e.t]=(SV.stats['k_'+e.t]||0)+1});
})();

/* ===== X90: المرحلة 1 (مناطق 1-6 مصممة يدوياً) + المرحلة 6 (محرك صوت سينمائي جديد بالكامل) ===== */
(function(){
/* ---------- أ) تصميم يدوي للمناطق 0-5 بنفس أنظمة المناطق 6-8 ---------- */
var prevGen=genRegion;
function regCommon(K,i,Dl){var S=K.S,ox=K.ox,oy=K.oy;
 S(30,900,970,60);S(1000,900,120,30,'break',{id:'cave'+i,secret:'cave'+i});
 if(Dl){S(1120,900,1130,60);if(Dl.g=='ab:pound')S(2250,900,300,30,'break',{id:'shaft'+i});S(2550,900,2220,60)}
 else S(1120,900,3650,60);
 S(870,960,30,380);S(2130,960,30,380);
 [[1040,1250],[990,1160],[1060,1065],[1000,975]].forEach(function(p){S(p[0],p[1],110,12,'oneway')});
 W_.rocks.push({x:ox+30,y:oy+960,w:840,h:380},{x:ox+2160,y:oy+960,w:90,h:380},{x:ox+2550,y:oy+960,w:2220,h:380});
 W_.secrets.push({id:'cave'+i,n:'الأعماق المخفية — '+L[i].n,reg:i,x:ox+900,y:oy+990,w:1230,h:350});
 K.C(2060,1340,'c');W_.notes.push({id:'n'+i,x:ox+1930,y:oy+1340,text:NOTES[i],reg:i});K.E('w',1500,1340,1);K.E('j',1800,1340,1);
 if(i==0||i==1||i==3){var ob=i==0?9:i==1?10:11,oa={boss:ob,reg:i,x:ox+1300,G:oy+1340,w:800,active:false,trig:ox+1500,opt:1,ymin:oy+1000};W_.arenas.push(oa);S(1270,960,30,380,'door',{arena:oa})}
 S(1420,470,18,300,'solid',{climb:1});S(1350,455,170,12,'oneway');K.C(1490,455,'k',{hint:'claw'});
 S(3190,520,220,14);S(3190,400,220,14);S(3396,414,14,106);S(3190,414,14,106,'barrier');K.C(3340,520,'a',{hint:'soul'});K.C(3300,400,'j');
 S(2000,720,92,14,'oneway');W_.shards.push({x:ox+2046,y:oy+688,reg:i});
 var a=mkArena(K,3600,840,900,{trig:3700,sx:3350,sy:900});S(3570,540,30,360,'door',{arena:a});S(4440,540,30,360,'door',{arena:a});
 S(3680,790,120,14,'oneway',{arena:1});S(3920,705,120,14,'oneway',{arena:1});S(4160,790,120,14,'oneway',{arena:1});
 W_.statues.push({x:ox+3340,y:oy+900,boss:i,reg:i});
 W_.benches.push({x:ox+360,y:oy+900,reg:i});K.npcs(900);W_.altars.push({x:ox+850,y:oy+900,reg:i,id:'alt'+i});
 K.C(2700,900,'g');K.C(4660,900,'h');W_.pads.push({x:ox+4420,y:oy+900,reg:i});
 K.coins(1150,850,4,40);K.coins(2700,850,4,40);K.coins(4550,850,3,40)}
var FMT=[[ 'w','f','w','r','j','h','w','f','r','c'],['w','t','f','j','t','r','w','t','f','s'],['r','s','w','g','r','j','s','f','g','h'],['s','j','c','l','s','r','j','f','c','s'],['k','b','c','r','k','j','b','f','c','k'],['k','m','s','g','k','r','m','j','s','c']];
function regSpawns(K,i){FMT[i].forEach(function(t,n){K.E(t,600+n*390,900)});K.E(FMT[i][3],1500,760);K.E(FMT[i][6],3100,760)}
genRegion=function(i,links){if(i>=6)return prevGen(i,links);var K=genFrame(i,links),S=K.S,ox=K.ox,oy=K.oy;regCommon(K,i,linkOf(i,'D',links));
 function mover(x,y,w,range,spd){var m={x:ox+x,y:oy+y,w:w,h:14,x0:ox+x,range:range,spd:spd,phase:i*1.7,reg:i,t:'oneway'};W_.movers.push(m);addSolid(m);return m}
 function crumb(x,y,w){DYN.push(S(x,y,w||90,14,'oneway',{kind:'crumb',c:0}))}
 function vent(x,h,ph){VENTS.push({x:ox+x,y:oy+900,w:56,h:h,per:320,on:170,ph:ph||0,reg:i})}
 if(i==0){/* جسر ينهار فوق الأشواك */
  K.H(2380,884,240,16,'spike');crumb(2400,852);crumb(2520,822);
  mover(600,790,100,60,.01);S(1750,780,120,14,'oneway');S(2250,700,110,14,'oneway')}
 if(i==1){/* نوافير أبواغ تقذفك + كروم (منصات) متأرجحة */
  vent(760,340);vent(2350,380,90);vent(3850,340,180);mover(1600,760,110,130,.016);mover(3050,680,110,-120,.014);
  S(1200,800,110,14,'oneway');S(2650,790,110,14,'oneway')}
 if(i==2){/* مصاعد وسلاسل فوق الماء */
  mover(1450,782,100,80,.009);mover(2450,712,100,110,.011);mover(3350,640,100,70,.008);
  vent(2050,300,40);S(1100,810,110,14,'oneway');S(2900,800,110,14,'oneway');K.H(1750,884,90,16,'spike')}
 if(i==3){/* عربة منجم سريعة + بلّورات منهارة */
  mover(2880,618,140,330,.03);crumb(1250,800);crumb(1400,730);vent(3600,360,60);
  S(1750,790,110,14,'oneway');S(2250,690,110,14,'oneway');K.H(2050,884,90,16,'spike')}
 if(i==4){/* أرضيات ساخنة وتيارات نارية تصعد بها إلى الظل */
  K.H(1480,884,110,16,'spike');K.H(2820,884,110,16,'spike');vent(1850,430);vent(3150,430,120);
  S(1650,760,120,14,'oneway');S(2950,760,120,14,'oneway');mover(2400,700,100,90,.012)}
 if(i==5){/* أجراس تُظهر المنصات: اقرع الجرس فيظهر الطريق */
  var plats=[S(2350,790,100,14,'oneway',{off:1,bellP:1}),S(2520,712,100,14,'oneway',{off:1,bellP:1}),S(2690,634,100,14,'oneway',{off:1,bellP:1})];
  K.C(2820,634,'bj');
  K.act({x:2280,y:900,id:'bell5',l:'اقرع جرس الصمت',show:function(){return true},fn:function(){var on=plats[0].off;plats.forEach(function(p){p.off=on?0:1});sfx('legend');burst(ox+2280,oy+830,'#e8e8ff',40,6);toast(on?'ظهر طريق الأجراس':'اختفى طريق الأجراس','#e8e8ff')}});
  crumb(1300,800);mover(1700,730,100,80,.01);vent(3500,320,80)}
 regSpawns(K,i)};
/* ---------- ب) محرك الصوت السينمائي: سلالم وترتيبات وتوزيع آلي لكل منطقة وزعيم ---------- */
/* هوية أصلية: مقامات شرقية وترتيبات وترية/بيانو مولّدة بالكود — لا تشبه أي لعبة أخرى */
var THM=[
 {r:110.00,s:[0,3,5,7,10,12],pr:[0,-4,-2,-3],tp:64,w:'triangle',name:'المفترق'},
 {r:98.00,s:[0,2,4,7,9,12],pr:[0,-2,-4,-3],tp:76,w:'sine',name:'الأخضر'},
 {r:87.31,s:[0,2,3,7,8,12],pr:[0,-3,-4,-2],tp:56,w:'triangle',name:'الدموع'},
 {r:146.83,s:[0,1,4,6,7,11,12],pr:[0,-4,-1,-3],tp:72,w:'sine',name:'البلور'},
 {r:82.41,s:[0,1,3,5,7,8,12],pr:[0,-2,-5,-3],tp:88,w:'sawtooth',name:'الوهج'},
 {r:73.42,s:[0,1,3,5,7,8,12],pr:[0,-4,-3,-5],tp:46,w:'sine',name:'المحراب'},
 {r:110.00,s:[0,2,3,5,7,9,12],pr:[0,-3,-2,-4],tp:66,w:'triangle',name:'الرماد'},
 {r:164.81,s:[0,2,4,6,7,9,12],pr:[0,-2,-4,-1],tp:70,w:'sine',name:'المرايا'},
 {r:65.41,s:[0,1,3,6,7,8,12],pr:[0,-5,-3,-4],tp:48,w:'sine',name:'الصمت'}];
function tf(th,deg){var n=th.s.length,o=Math.floor(deg/n),k=((deg%n)+n)%n;return th.r*Math.pow(2,(th.s[k]+12*o)/12)}
var AU={bus:null,key:'',nx:0,st:0,bar:0};
function auBus(vol){var g=AC.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(vol,AC.currentTime+1.4);
 var f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=3400;g.connect(f);
 var dl=AC.createDelay(1);dl.delayTime.value=.29;var fb=AC.createGain();fb.gain.value=.18;var wet=AC.createGain();wet.gain.value=.16;
 f.connect(MG);f.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(MG);return g}
function auNote(fr,len,type,vol,dl){if(!AU.bus)return;tn(fr,fr,len,type,vol,dl,AU.bus)}
function auPad(th,root,sd){[0,2,4].forEach(function(d){var fr=tf(th,root+d);auNote(fr,sd*15,'triangle',.028,0);auNote(fr*1.003,sd*15,'sine',.02,sd*.4)})}
function auStep(th,sd,bo){var st=AU.st,q=st%16,bar=(st/16)|0,prog=th.pr,root=prog[bar%prog.length]+7;
 if(q==0)auPad(th,root,sd);
 if(q==8)auNote(tf(th,root-7),sd*6,'sine',.09,0); /* باس عميق كالتشيلو */
 if(!bo){var mot=REGT[cur]&&REGT[cur].mot||REGT[0].mot,m=mot[q];
  if(m>-9&&bar%4!=3){auNote(tf(th,m+root),sd*3.4,th.w,.075,0);auNote(tf(th,m+root)*2,sd*2,'sine',.018,sd*.8)}
  if(q%8==4)ns(sd*1.4,.012,'highpass',6000,8000,0,1,AU.bus); /* هزّة هوائية خفيفة */
 }else{var B=BOST[boss.id]||BOST[0];
  if(B.k.charAt(q)=='x')tn(130,40,.22,'sine',.5,0,AU.bus);
  if(B.b.charAt(q)=='x')auNote(tf(th,root-7),sd*.85,'triangle',.1,0);
  var bm=B.m[q];if(bm>-9){auNote(tf(th,bm+root),sd*1.6,B.w=='sawtooth'?'sawtooth':'triangle',B.w=='sawtooth'?.028:.07,0);if(boss.phase>=2&&q%4==2)auNote(tf(th,bm+root+2),sd,'sine',.05,0)}
  if(q%4==2)ns(.04,.02,'highpass',7000,9000,0,1,AU.bus)}
 AU.st++}
mTick=function(){if(!AC||AC.state!='running')return;var on=(state=='PLAY'||state=='STORY'||state=='VICTORY')&&!paused&&!muted&&SET.vm>0;
 if(!on){if(AU.bus){AU.bus.gain.setTargetAtTime(0,AC.currentTime,.3);AU.bus=null;AU.key=''}return}
 var bo=!!(boss&&boss.active&&boss.hp>0),key=bo?'b'+boss.id:'r'+cur,th=THM[cur]||THM[0];
 if(key!=AU.key){if(AU.bus)AU.bus.gain.setTargetAtTime(0,AC.currentTime,.4);AU.bus=auBus(.5*SET.vm);AU.key=key;AU.st=0;AU.nx=AC.currentTime+.1}
 var sd=60/(bo?th.tp*1.45:th.tp)/2;if(AU.nx<AC.currentTime-.3)AU.nx=AC.currentTime+.05;
 while(AU.nx<AC.currentTime+.32){auStep(th,sd,bo);AU.nx+=sd}};
/* أصوات قتال سينمائية: طبقات (هواء + معدن + جسم) بحجم مدروس وغير حاد */
var prevSfx2=sfx;
sfx=function(n,a){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;
 switch(n){
 case'slash':case's_swift':ns(.13,.2,'bandpass',1100,3200,0,.9);tn(520,220,.06,'sine',.04);break;
 case's_heavy':case's_anchor':ns(.24,.3,'lowpass',1000,160);tn(120,42,.24,'sine',.4);break;
 case'hit':tn(160,46,.11,'sine',.28);ns(.06,.14,'lowpass',1000,240);tn(900,700,.03,'sine',.03);break;
 case'kill':tn(300,58,.26,'sine',.3);ns(.2,.16,'lowpass',1600,200);tn(740,1180,.14,'sine',.06,.05);break;
 case'hurt':tn(220,60,.3,'sine',.32);ns(.18,.16,'lowpass',900,160);break;
 case'parry':case'perfect':tn(1568,1568,.35,'sine',.14);tn(2093,2093,.22,'sine',.07,.01);ns(.05,.06,'highpass',5000,8000);break;
 case'dash':ns(.2,.16,'bandpass',700,2400,0,.8);break;
 case'jump':tn(300,540,.11,'sine',.1);break;
 case'djump':tn(440,880,.13,'sine',.09);ns(.1,.05,'highpass',3000,6000);break;
 case'cast':ns(.3,.2,'bandpass',600,2600,0,.9);tn(240,980,.24,'sine',.08);break;
 case'bossstart':tn(58,30,1.4,'sine',.6);tn(87,44,1.2,'triangle',.25,.1);ns(1.1,.2,'lowpass',900,90);break;
 case'bossdie':tn(130,26,1.5,'sine',.5);ns(1.4,.3,'lowpass',2200,60);arp([330,415,494,659,830],.14,'sine',.1,.55);break;
 default:prevSfx2(n,a)}};
/* ---------- ج) معالم بعيدة خاصة بكل منطقة (طبقة عمق أمام الخلفية) ---------- */
var prevRender=render;
render=function(){prevRender();
 if(P&&SV&&state=='PLAY'&&!UI.cur&&L[cur]){var c=L[cur],bx=((900-cam*.12)%(W+520)+W+520)%(W+520)-260;
  ctx.save();ctx.globalAlpha=.4;ctx.fillStyle=c.b;sil(c.k,bx,H*.86,190,54);ctx.globalAlpha=.25;sil(c.k,bx+300,H*.9,120,34);ctx.restore()}};
})();

/* ===== X100: المراحل 2-7 — زعماء مميزون، منافس، الأعماق ومسار اليوم، عباءات وتصوير، ترجمة، تباين بصري ===== */
(function(){
/* ---------- المرحلة 3: هجومان خاصان لكل زعيم من 1-6 + نقطة ضعف بعدها ---------- */
function sigWeak(b){b.weak=55;floatText(b.x+b.w/2,b.y-16,'◎ نقطة ضعف!','#8cffb0',15)}
MOVES.slam2=function(b,a){if(b.t==1){tele(b,'#ff4d4d',30);b.d=P.x<b.x?-1:1}if(b.t<30){b.vx=0;return}if(b.t==30){b.vy=-12;b.vx=clamp((P.x-b.x)/40,-6.5,6.5);b.g=0;return}gravityB(b);if(b.g&&!b.landed){b.landed=b.t;shake=16;bwave(b.x+b.w/2,a.G,5.4);[-90,0,90].forEach(function(o){zoneZ({kind:'espike',x:inArenaX(a,b.x+b.w/2+o,20)-14,y:a.G-52,w:28,h:52,t:36,dur:20,dmg:1,color:'#ffd9a0'})});sfx('wave')}if(b.landed)sigWeak(b);return b.landed&&b.t>b.landed+40};
MOVES.rush3=function(b,a,d){var k=((b.t-1)/44)|0,ph=(b.t-1)%44;if(k>=3){b.vx=0;sigWeak(b);return b.t>140}if(ph==0){b.d=d;tele(b,'#ff4d4d',22);b.vx=0}if(ph>22&&ph<40)b.vx=b.d*(7.4+b.phase*.7);else if(ph>=40)b.vx=0;if(b.def.fly)b.y+=(a.G-b.h-b.y)*.12;return false};
MOVES.vineSnare=function(b,a){hover(b,190);if(b.t==1)tele(b,'#5cf29a',30);if(b.t==30||b.t==62){zoneZ({kind:'circle',x:P.x+12,y:a.G-16,r:62,t:42,dur:10,dmg:1,color:'#5cf29a',heavy:1});sfx('warn')}if(b.t==48){sfx('shot');for(var q=-1;q<2;q++)bshot(b,aimA(b)+q*.22,4.2)}if(b.t==95)sigWeak(b);return b.t>110};
MOVES.spearRain=function(b,a){hover(b,230,.06);b.vx=(clamp(P.x-20,a.x+60,a.x+a.w-90)-b.x)*.04;if(b.t==1||b.t==50){sfx('warn');var cnt=b.phase==2?8:6;for(var q=0;q<cnt;q++){var x=inArenaX(a,P.x+12+(q-(cnt-1)/2)*54,20);zoneZ({kind:'mark',x:x-10,y:a.G-6,w:20,h:6,t:34,dur:1,dmg:0,color:'#5cf29a'});eProj(x,a.G-330,0,0,{delay:34,fall:4.6,r:8,l:200,t:5,parry:0,dmg:1})}}if(b.t==100)sigWeak(b);return b.t>118};
MOVES.soulChains=function(b,a){hover(b,180);if(b.t==1)tele(b,'#8fd8ff',28);[30,58,86].forEach(function(tt,q){if(b.t==tt){zoneZ({kind:'beam',x:inArenaX(a,P.x+12,20)-20,y:a.G-330,w:40,h:330,t:40,dur:20,dmg:1,color:'#8fd8ff',heavy:1});sfx('warn')}});if(b.t==120)sigWeak(b);return b.t>132};
MOVES.ghostWall=function(b,a){hover(b,200);if(b.t==1)tele(b,'#8fd8ff',30);if(b.t==34){sfx('shot');for(var k=0;k<7;k++)bshot(b,-.5+k*.32,3.1,{homing:.05,r:9,l:260})}if(b.t==80)sigWeak(b);return b.t>96};
MOVES.crystalPrison=function(b,a){hover(b,170);if(b.t==1){tele(b,'#f58bff',32);[-110,0,110].forEach(function(o){zoneZ({kind:'espike',x:inArenaX(a,P.x+12+o,20)-14,y:a.G-56,w:28,h:56,t:42,dur:26,dmg:1,color:'#f58bff'})});sfx('warn')}if(b.t==60){sfx('shot');bshot(b,aimA(b),4.4);bshot(b,aimA(b)+.3,4)}if(b.t==95)sigWeak(b);return b.t>110};
MOVES.shardStorm=function(b,a){hover(b,190,.06);if(b.t==1)tele(b,'#f58bff',26);if(b.t>26&&b.t<86&&b.t%5==0){var an=b.t*.16;bshot(b,an,3.2,{parry:0,r:7});bshot(b,an+3.14,3.2,{parry:0,r:7})}if(b.t==92)sigWeak(b);return b.t>104};
MOVES.sunFlare=function(b,a){hover(b,190,.06);if(b.t==1){tele(b,'#ffd23f',36);sfx('warn');zoneZ({kind:'circle',x:a.x+a.w/2,y:a.G-16,r:120,t:52,dur:14,dmg:2,color:'#ffd23f',heavy:1});[a.x+70,a.x+a.w-70].forEach(function(x){zoneZ({kind:'beam',x:x-22,y:a.G-340,w:44,h:340,t:52,dur:20,dmg:1,color:'#ffd23f',heavy:1})})}if(b.t==80)sigWeak(b);return b.t>94};
MOVES.heatWaves=function(b,a){hover(b,170);if(b.t==24||b.t==52){bwave(b.x+b.w/2,a.G,5.6);zoneZ({kind:'circle',x:P.x+12,y:a.G-16,r:56,t:40,dur:10,dmg:1,color:'#ff9b62',heavy:1})}if(b.t==84)sigWeak(b);return b.t>96};
MOVES.bellToll=function(b,a){if(b.t==1){sfx('warn');toast('🔔 الجرس يقرع... الدوائر قادمة','#e8e8ff')}if(b.def.fly)hover(b,200);[26,64,102].forEach(function(tt){if(b.t==tt)zoneZ({kind:'circle',x:P.x+12,y:P.y+22,r:72,t:40,dur:10,dmg:2,color:'#e8e8ff',heavy:1})});if(b.t==140)sigWeak(b);return b.t>152};
MOVES.crownFall=function(b,a){if(b.def.fly)hover(b,210);b.vx=(clamp(P.x-20,a.x+60,a.x+a.w-90)-b.x)*.04;if(b.t==1||b.t==46){sfx('warn');for(var q=0;q<7;q++){var x=inArenaX(a,P.x+12+(q-3)*58,20);zoneZ({kind:'mark',x:x-10,y:a.G-6,w:20,h:6,t:36,dur:1,dmg:0,color:'#e8e8ff'});eProj(x,a.G-330,0,0,{delay:36,fall:4.4,r:8,l:200,t:5,parry:0,dmg:1})}}if(b.t==102)sigWeak(b);return b.t>116};
var SIGA=['slam2','vineSnare','soulChains','crystalPrison','sunFlare','bellToll'],SIGB=['rush3','spearRain','ghostWall','shardStorm','heatWaves','crownFall'];
for(var bi=0;bi<6;bi++){BOSS[bi].ph[1].push(SIGA[bi]);BOSS[bi].ph[2].push(SIGA[bi],SIGB[bi])}
/* ---------- المرحلة 4: المنافس «ظلٌّ أحمر» — ظهورات وقرار أخير ---------- */
var prevGen2=genRegion;
genRegion=function(i,links){prevGen2(i,links);if(i!=0&&i!=2&&i!=5)return;var n=i==0?0:i==2?1:2,stage=SV?0:0;
 ACT_.push({x:rox(i)+640,y:roy(i)+900,reg:i,id:'rival'+n,l:'تحدّث إلى الظل الأحمر',show:(function(nn){return function(){return !(SV&&SV.flags['rival'+nn])&&!(SV&&SV.flags.rivalDone)}})(n),
 fn:(function(nn){return function(){setFlag('rival'+nn);SV.flags.rivalN=(SV.flags.rivalN||0)+1;
  if(nn<2){toast(['الظل الأحمر: «أنا سبقتك إلى كل باب... وكلها كانت مقفلة بوجهي.»','الظل الأحمر: «تقاتل ببطء. الصمت لا ينتظر أحداً — ولا أنا.»'][nn],'#ff8fa3');sfx('talk');gainXP(80)}
  else UI.confirm('قرار الظل الأحمر','«سئمتُ السباق وحيداً. إمّا أن نسير معاً... أو يتقدّم واحدٌ منا فقط.» — نعم: تحالف، يرافق ظلُّه ضرباتك وتأخذ ريشة العثة. لا: مواجهة، قاتل ظلّ الفارس بنفسك الآن.',
   function(){setFlag('rivalAlly');setFlag('rivalDone');giveItem('x_feather');toast('تحالف الظل الأحمر: حصلت على ريشة العثة ورفقة ظلّه','#8cffb0');writeSave('rival')},
   function(){setFlag('rivalDone');writeSave('rival');var a=arenaOf(9);if(a){teleport(a.x+110,a.G);cur=a.reg;enterRegion(a.reg,true);state='PLAY';startBoss(9,true);toast('الظل الأحمر: «إذن... ليتقدّم الأجدر.»','#ff8fa3')}});
  writeSave('rival')}})(n)})};
Bus.on('boss',function(e){if(SV&&SV.flags.rivalAlly&&!SV.flags.rivalPaid){SV.flags.rivalPaid=1;SV.essence+=3;toast('ظلّ حليفك جمع 3 أرواح من القتال','#ff8fa3')}});
/* ---------- المرحلة 5: الأعماق + مسار اليوم ---------- */
var DEPTH=null;
function depthRegion(seed,n){var r=rng(seed+n*131);return (r()*9)|0}
function startDepths(daily){if(!SV||!P)return;var seed=daily?(+new Date().toISOString().slice(0,10).replace(/-/g,'')):((Math.random()*89999+10000)|0);
 DEPTH={n:0,daily:!!daily,seed:seed,ess:0};toast(daily?'مسار اليوم — بذرة '+seed:'الأعماق — بذرة '+seed,'#c5a6ff');nextDepth()}
function nextDepth(){var reg=depthRegion(DEPTH.seed,DEPTH.n),a=W_.altars.filter(function(o){return o.reg==reg})[0]||W_.altars[0];
 teleport(a.x,a.y);cur=a.reg;enterRegion(a.reg,true);state='PLAY';UI.close();DEPTH.room=DEPTH.n+1;toast('غرفة الأعماق '+(DEPTH.n+1)+' — '+L[a.reg].n,'#c5a6ff');setTimeout(function(){try{startTrial(a)}catch(e){}},400)}
SCREENS.depthPick=function(){return panel('اختر قوة الغرفة التالية',[
 h('div',{cls:'summary'},'أكملت '+(DEPTH?DEPTH.n:0)+' غرف · جوهر متراكم: '+(DEPTH?DEPTH.ess:0)),
 h('div',{cls:'grid g3'},
  B('❤ شفاء كامل',function(){P.hp=P.mh;nextDepth()},'card'),
  B('✦ جوهر وعملات',function(){SV.essence+=2;DEPTH.ess+=2;gainCoins(60);nextDepth()},'card'),
  B('⚡ قصوى جاهزة',function(){P.ult=100;toast('الضربة القصوى جاهزة','#ff8fa3');nextDepth()},'card')),
 h('div',{cls:'row center'},B('إنهاء الجولة',function(){endDepths()},'danger'))])};
function endDepths(){if(!DEPTH)return;var n=DEPTH.n,ess=DEPTH.ess+n;SV.essence+=n;if(n>(SV.flags.depthBest||0))SV.flags.depthBest=n;
 if(DEPTH.daily){SV.flags['daily_'+DEPTH.seed]=n;UI.open('dailyCard')}else{toast('انتهت جولة الأعماق: '+n+' غرف · +'+ess+' جوهر','#c5a6ff');UI.close()}DEPTH=null;writeSave('depths')}
Bus.on('challengeDone',function(){if(DEPTH){DEPTH.n++;if(DEPTH.n>=6)endDepths();else UI.open('depthPick')}});
Bus.on('death',function(){if(DEPTH){toast('سقطت في الأعماق بعد '+DEPTH.n+' غرف — الجوهر المتراكم لك','#c5a6ff');endDepths()}});
SCREENS.dailyCard=function(){var n=SV.flags.depthBest||0,txt='🏰 Hollow Runner — مسار اليوم\nغرف مكتملة اليوم: '+(DEPTH?DEPTH.n:(SV.flags['daily_'+(+new Date().toISOString().slice(0,10).replace(/-/g,''))]||0))+'\nأفضل عمق: '+n+' غرف\n'+new Date().toLocaleDateString('ar');
 return panel('بطاقة نتيجة مسار اليوم',[h('textarea',{rows:5,readonly:1},txt),h('div',{cls:'row center'},B('نسخ البطاقة',function(){try{navigator.clipboard.writeText(txt);toast('نُسخت البطاقة','#8cffb0')}catch(e){toast('انسخ النص يدوياً','#ffe9a8')}},'pri'),B('إغلاق',function(){UI.close()},''))])};
var prevLevels=SCREENS.levels;
SCREENS.levels=function(){var el=prevLevels(),b=el.querySelector('.body')||el;
 b.insertBefore(h('div',{cls:'card'},h('b',null,'🕳 الأعماق ومسار اليوم'),h('div',{cls:'dim'},'غرف تحدٍّ متسلسلة ببذرة — قوة من ثلاث بعد كل غرفة، والموت ينهي الجولة بمكافآت دائمة. أفضل عمق: '+(SV.flags.depthBest||0)),
  h('div',{cls:'row'},B('ابدأ الأعماق',function(){UI.close();startDepths(false)},'sm pri'),B('مسار اليوم',function(){UI.close();startDepths(true)},'sm'))),b.firstChild);return el};
/* ---------- المرحلة 5ب: ألوان العباءة ووضع التصوير ---------- */
if(SET.cloak===undefined)SET.cloak=0;if(SET.photo===undefined)SET.photo=0;if(SET.lang===undefined)SET.lang='ar';
var CLOAKS=[['القرمزية','#8e1f31','#3a0a16'],['زرقاء الليل','#1d3f8e','#0a1638'],['خضراء الغابة','#1d7a4a','#08381f'],['ذهبية الوهج','#a8741a','#4a2f05'],['بنفسجية الصمت','#5b2ea6','#1d0a3d']];
function cloakOK(i){if(i<3)return true;try{return Object.keys(HRX.ach||{}).length>=(i==3?8:14)}catch(e){return false}}
function applyCloak(){var c=CLOAKS[SET.cloak||0];PAL_HERO.c1=c[1];PAL_HERO.c2=c[2]}
var prevSettings=SCREENS.settings;
SCREENS.settings=function(){var el=prevSettings(),body=el.querySelector('.body');
 var box=h('div',null,h('h3',null,'المظهر واللغة'),
  h('div',{cls:'set'},h('span',null,'لون العباءة'),h('div',{cls:'row'},CLOAKS.map(function(c,i){return B(c[0],function(){if(cloakOK(i)){SET.cloak=i;saveSet();applyCloak();UI.render()}else toast('تُفتح بالإنجازات ('+(i==3?8:14)+')','#ffe9a8')},'sm'+(SET.cloak==i?' sel':''))}))),
  h('div',{cls:'set'},h('span',null,'اللغة Language'),h('div',{cls:'row'},B('العربية',function(){SET.lang='ar';saveSet();UI.render()},'sm'+(SET.lang=='ar'?' sel':'')),B('English',function(){SET.lang='en';saveSet();UI.render()},'sm'+(SET.lang=='en'?' sel':'')))),
  h('div',{cls:'row'},B('📸 وضع التصوير (إخفاء الواجهة)',function(){SET.photo=1;saveSet();UI.close();toast('وضع التصوير: أي لمسة تُظهر الواجهة','#c6fffa')},'sm')));
 body.insertBefore(box,body.firstChild);return el};
var prevHUD=drawHUD;drawHUD=function(){if(SET.photo)return;prevHUD()};
var prevCtl=drawControls;drawControls=function(){if(SET.photo)return;prevCtl()};
addEventListener('pointerdown',function(){if(SET.photo&&state=='PLAY'){SET.photo=0;saveSet()}},true);
applyCloak();
/* ---------- المرحلة 6ب: تطبيق الإنجليزية على القوائم ---------- */
var prevUIRender=UI.render;
UI.render=function(){prevUIRender();applyCloak();
 if(SET.lang=='en'&&window.HR_LANG){var map=HR_LANG.en.map;uiEl.dir='ltr';
  var tw=document.createTreeWalker(uiEl,NodeFilter.SHOW_TEXT);var nodes=[];while(tw.nextNode())nodes.push(tw.currentNode);
  nodes.forEach(function(nd){var t=nd.nodeValue,tt=t.trim();if(map[tt])nd.nodeValue=t.replace(tt,map[tt])});
  var h1=uiEl.querySelector('.menu h1');if(h1)h1.style.letterSpacing='2px'}
 else uiEl.dir='rtl'};
/* ---------- المرحلة 6ج: ملفات موسيقى حقيقية اختيارية (إن وُجدت في audio/music/ تحل محل المولّدة) ---------- */
var REALAU={};
function tryRealAudio(){for(var i=0;i<9;i++)(function(i){var a=new Audio();a.loop=true;a.preload='auto';a.volume=.5;
 a.addEventListener('canplaythrough',function(){REALAU[i]=a});
 a.src='audio/music/region'+i+'.ogg';})(i)}
addEventListener('pointerdown',function h(){removeEventListener('pointerdown',h);try{tryRealAudio()}catch(e){}},{once:false});
var prevMTick=mTick;
mTick=function(){var a=REALAU[cur],bo=!!(boss&&boss.active&&boss.hp>0);
 if(a&&!bo&&(state=='PLAY')&&!paused&&!muted&&SET.vm>0){if(a.paused)a.play().catch(function(){});if(AU.bus){AU.bus.gain.setTargetAtTime(0,AC?AC.currentTime:0,.3)}return}
 if(a&&!a.paused)a.pause();prevMTick()};
/* ---------- المرحلة 2: تباين المنصات — خط علوي مضيء يفصلها عن الخلفية ---------- */
var prevDrawSolid=drawSolid;
drawSolid=function(p){prevDrawSolid(p);if((p.t=='solid'||p.t=='oneway')&&p.w>=30&&onScreen(p.x,p.y-4,p.w,p.h+8)){var c=L[p.reg];ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=c.c;ctx.fillRect(p.x,p.y,p.w,2);ctx.globalAlpha=.18;ctx.fillRect(p.x,p.y+2,p.w,3);ctx.restore()}};
})();

/* ===== إصلاح البئر: تنبيه الضربة الأرضية عند محاولتها دون قدرة أو على الأرض ===== */
(function(){var cd=0,pvD=false;
var bs=step;step=function(){bs();
 if(state=='PLAY'&&!paused&&P&&SV&&inp.dash&&!pvD&&inp.y>.55){if(cd>0)cd--;
  if(!hasAb('pound')){if(!cd){cd=300;toast('الهبوط يحتاج «الضربة الأرضية»: اهزم الفارس الزائف في المفترق أولاً','#ffe9a8')}}
  else if(P.g){if(!cd){cd=300;toast('الضربة الأرضية: اقفز أولاً، ثم في الهواء اضغط أسفل + اندفاع فوق الأرضية المتشققة','#ffe9a8')}}}
 pvD=!!inp.dash;if(cd>0)cd--}})();

/* واجهة اختبار وتشخيص */
Bus.on('death',function(){deadT=70});
window.HRT={get:function(){return{state:state,ui:UI.cur,cur:cur,slot:slot,err:errLog,perf:PERF}},sv:function(){return SV},p:function(){return P},boss:function(){return boss},ens:function(){return ens},world:function(){return W_},step:step,render:render,
 ui:function(n,a){UI.open(n,a)},close:function(){UI.close()},inp:inp,kb:function(){return kb}};
/* تنبيه ملء الشاشة على iOS: داخل سفاري يبقى شريط المتصفح ظاهراً، والتثبيت كتطبيق هو الحل */
setTimeout(function(){try{var ios=/iPhone|iPad|iPod/.test(navigator.userAgent),standalone=window.navigator.standalone===true||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches;
 if(ios&&!standalone&&!Store.get('hr_fs_hint')){Store.set('hr_fs_hint','1');toast('📱 للعب بملء الشاشة كاملة: زر المشاركة ⤴ ثم «إضافة إلى الشاشة الرئيسية» وافتح اللعبة من الأيقونة','#9ad0ff')}}catch(e){}},2500);
boot();var bt=document.getElementById('boot');if(bt)bt.remove();

})();