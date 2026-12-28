/* Hollow Runner — رسم البطل وحركته */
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
function drawBlade(shape,gleam){if(shape.k=='staff'){drawStaff(shape);return}
 var s=shape,len=s.len;ctx.lineJoin='round';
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
function drawHero(){var armv=ARMV[SV.equip.armor]||ARMV.a_cloak;PAL_HERO.armor=armv[0];PAL_HERO.armorL=armv[1];PAL_HERO.mark=MSKV[SV.equip.mask]||'#a3273c';
 var p=heroAnimate(),ox=P.x+12,oy=P.y+P.h+1,d=P.d,low=P.hp<=Math.max(1,P.mh*.3),full=P.so>=ST_.maxE-.5;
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
