/* Hollow Runner — أدوات المناطق اليدوية ٢–٦: الهيكل والكهف وقاعة الزعيم والساحات والآليات */
var MX={};
function reset15(){MX={vines:[],plants:[],lifts:[],wheels:[],carts:[],rails:[],plates:[],shades:[],bells:[],curt:[],waves:{},bridges:[],chains:[],ring:{},hold:null,vine:null,chain:null,cart:null,jp:0}}
reset15();
function regionKit(K){var i=K.i,S=K.S,ox=K.ox,oy=K.oy,G={K:K,i:i,S:S,ox:ox,oy:oy};
 /* أرضية ٩٠٠ مع فجوات؛ الفجوة [x,w,1] تحتها خطر */
 G.floor=function(gaps){var g=gaps.slice().sort(function(a,b){return a[0]-b[0]}),cx=0;g.forEach(function(c){if(c[0]>cx)S(cx,900,c[0]-cx,60);cx=c[0]+c[1];if(c[2])K.H(c[0],c[2]===1?1010:c[2],c[1],40,'pit')});S(cx,900,4800-cx,60)};
 G.one=function(x,y,w,e){return S(x,y,w,14,'oneway',e)};
 /* الكهف المخفي: يعيد {فجوة الأرضية} */
 G.cave=function(x0,o){o=o||{};var c=L[i];
  if(o.brk)S(x0+130,900,120,30,'break',{id:'cave'+i,secret:'cave'+i});else S(x0+130,900,120,14,'oneway',{plank:1});
  S(x0-30,960,30,380);S(x0+1230,960,30,380);
  [[170,1250],[120,1160],[190,1065],[130,975]].forEach(function(s){S(x0+s[0],s[1],110,12,'oneway')});
  W_.secrets.push({id:'cave'+i,n:'كهف '+c.n+' المخفي',reg:i,x:ox+x0,y:oy+990,w:1230,h:350});
  K.C(x0+1185,1340,'c');W_.notes.push({id:'n'+i,x:ox+x0+1070,y:oy+1340,text:NOTES[i],reg:i});K.coins(x0+320,1300,9,75);
  if(o.opt!==undefined){var a={boss:o.opt,reg:i,x:ox+x0+400,G:oy+1340,w:800,active:false,trig:ox+x0+600,opt:1,ymin:oy+1000};W_.arenas.push(a);S(x0+370,960,30,380,'door',{arena:a})}
  K.E(REG_EN[i][0],x0+450,1340,1);K.E(REG_EN[i][1],x0+850,1340,1);
  return[x0+130,120]};
 /* قاعة الزعيم في موضع خاص بكل منطقة. side: جهة المدخل (-1 يسار، 1 يمين) */
 G.arena=function(x,gy,w,o){o=o||{};var side=o.side||-1,door=side<0?x-30:x+w,wall=side<0?x+w:x-30;
  var a={boss:i,reg:i,x:ox+x,G:oy+gy,w:w,active:false,trig:ox+(side<0?x+100:x+20),sp:{x:ox+o.sx,y:oy+(o.sy||900)}};W_.arenas.push(a);
  S(side<0?x:x-30,gy,w+30,40,'solid',{arena:1});S(wall,gy-320,30,320);S(door,gy-320,30,320,'door',{arena:a});
  S(x+120,gy-110,130,14,'oneway');S(x+w-250,gy-110,130,14,'oneway');
  if(!o.nostairs){var y=900-95,n=0;while(y>gy+20){var sx=side<0?x-(n%2?150:270):x+w+(n%2?40:160);S(sx,y,110,14,'oneway',{stair:1});y-=95;n++}}
  W_.statues.push({x:ox+o.sx,y:oy+(o.sy||900),boss:i,reg:i});return a};
 G.safe=function(){W_.benches.push({x:ox+360,y:oy+900,reg:i});K.npcs(900);W_.altars.push({x:ox+850,y:oy+900,reg:i,id:'alt'+i})};
 G.soul=function(x){S(x,680,340,18);S(x+50,580,20,100,'barrier');S(x+50,562,290,18);S(x+320,580,20,100);K.C(x+230,680,'a',{hint:'soul'});G.one(x-110,790,90)};
 G.chimney=function(x){S(x,300,20,460,'solid',{climb:1});S(x+130,330,20,430,'solid',{climb:1});S(x+150,330,140,16);K.C(x+245,330,'k',{hint:'claw'})};
 G.shard=function(x,y){W_.shards.push({x:ox+x,y:oy+y,reg:i})};
 /* تشكيلات الأعداء: [النوع، x، y] */
 G.foes=function(list){list.forEach(function(e){K.E(e[0],e[1],e[2])})};
 G.curtain=function(x,y,w,h,col){MX.curt.push({reg:i,x:ox+x,y:oy+y,w:w,h:h,col:col,a:1})};
 /* ساحة موجات بين جدارين */
 G.waves=function(x0,x1,list){var gate={active:false};S(x0,540,30,360,'door',{arena:gate});S(x1-30,540,30,360,'door',{arena:gate});
  MX.waves[i]={gate:gate,x0:x0,x1:x1,list:list,n:-1,wait:0}};
 G.lever=function(x,y,flag,label,msg){K.act({x:x,y:y,id:flag,l:label,lever:1,show:function(){return !F(flag)&&!bossDead(i)},fn:function(){setFlag(flag);sfx('legend');shake=10;toast(msg,'#ffe9a8');gainXP(80);writeSave(flag)}})};
 /* قطعة لا توجد إلا بعد فتح الطريق المختصر */
 G.bridge=function(x,y,w,flag,style){var s=S(x,y,w,16,'oneway');s.kind='bridge';s.flag=flag;s.style=style;s.off=true;MX.bridges.push(s);return s};
 G.vine=function(x,y,len,amp,sp,ph){MX.vines.push({reg:i,x:ox+x,y:oy+y,len:len,amp:amp,sp:sp,ph:ph||0,cd:0})};
 G.plant=function(x,y,vx,vy){MX.plants.push({reg:i,x:ox+x,y:oy+y,vx:vx,vy:vy,cd:0,t:0})};
 function mover(x,y,w,kind,box){var s=addDyn({x:ox+x,y:oy+y,w:w,h:14,kind:kind,reg:i},[ox+box[0],oy+box[1],ox+box[2],oy+box[3]]);return s}
 G.lift=function(x,w,bot,top,sp,o){var s=mover(x,bot,w,'lift',[x,top,x+w,bot+20]);var l={reg:i,s:s,bot:oy+bot,top:oy+top,sp:sp,flag:o&&o.flag,ride:o&&o.ride,moving:0};MX.lifts.push(l);return l};
 G.wheel=function(cx,cy,r,n,sp){var w={reg:i,x:ox+cx,y:oy+cy,r:r,sp:sp,a:0,p:[]};for(var k=0;k<n;k++){var a=k*6.2832/n;w.p.push(mover(cx+Math.cos(a)*r-45,cy+Math.sin(a)*r,90,'paddle',[cx-r-60,cy-r-20,cx+r+60,cy+r+40]))}MX.wheels.push(w)};
 G.chain=function(x,top,bot){MX.chains.push({reg:i,x:ox+x,top:oy+top,bot:oy+bot})};
 G.cart=function(pts,sp){var p=pts.map(function(q){return[ox+q[0],oy+q[1]]}),len=[0],k,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(k=1;k<p.length;k++)len.push(len[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));pts.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});
  var s=mover(pts[0][0]-50,pts[0][1]-22,100,'cart',[x0-60,y0-40,x1+60,y1+20]);var c={reg:i,s:s,p:p,len:len,L:len[len.length-1],d:0,v:0,sp:sp,st:0,wait:0};MX.carts.push(c);return c};
 G.plate=function(x,w,ph){MX.plates.push({reg:i,x:ox+x,y:oy+900,w:w,ph:ph})};
 G.shade=function(x,w,y,flag){MX.shades.push({reg:i,x:ox+x,w:w,y:oy+y,flag:flag})};
 G.bell=function(x,y,grp,dur){MX.bells.push({reg:i,x:ox+x,y:oy+y,grp:grp,dur:dur,sw:0,cd:0})};
 G.ghost=function(x,y,w,grp,flag){var s=S(x,y,w,16,'oneway',{bell:grp,keep:flag});return s};
 return G}

/* ---------- التحديث ---------- */
function bellOn(s){return (s.keep&&F(s.keep))||(MX.ring[s.bell]||0)>0}
function ringBells(x,y,w,h){for(var k=0;k<MX.bells.length;k++){var b=MX.bells[k];if(b.reg!=cur||b.cd>0||!ovl2({x:x,y:y,w:w,h:h},{x:b.x-26,y:b.y-70,w:52,h:74}))continue;
  b.cd=45;b.sw=1;MX.ring[b.grp]=b.dur;sfx('parry');shake=6;burst(b.x,b.y-35,'#fff6c8',26,7);
  /* رنينه يرنّح الأعداء القريبين */
  ens.forEach(function(e){if(!e.event||e.event=='wave')if(Math.abs(e.x-b.x)<420&&Math.abs(e.y-b.y)<300&&e.t!='dum')e.stagger=Math.max(e.stagger||0,90)})}}
function flareAt(){var t=fc%480;return t<300?0:t<390?1:2}
function inShade(x,y,r){for(var k=0;k<MX.shades.length;k++){var s=MX.shades[k];if(s.reg==r&&(!s.flag||F(s.flag)||bossDead(r))&&x>s.x&&x<s.x+s.w&&y>s.y-8)return true}return false}
function plateState(p){var t=(fc+p.ph)%260;return t<170?0:t<215?1:2}
function nearVine(s){for(var q=.68;q<=1.02;q+=.08){var x=s.x+(s.tx-s.x)*q,y=s.y+(s.ty-s.y)*q;if(Math.abs(P.x+12-x)<40&&y>P.y-16&&y<P.y+P.h+8)return true}return false}
/* المنصة المتحركة المستوية مع الأرض: من يقف فوقها يُعدّ راكباً */
function onto(s){if(P.g&&P.onMover!==s&&P.x+12>s.x+4&&P.x+12<s.x+s.w-4&&Math.abs(P.y+P.h-s.y)<3)P.onMover=s}
function leave15(r){var k,w;for(k in MX.waves){w=MX.waves[k];if(k!=r&&w.n>=0&&w.n<9)endWaves(w,k,false)}if(cur<1||cur>5){MX.vine=null;MX.chain=null;MX.hold=null;MX.cart=null}}
function upd15(){var r=cur,i,s,k,px=P.x+12,feet=P.y+P.h,jp=inp.jump&&!MX.jp;MX.jp=inp.jump?1:0;
 for(k in MX.ring)if(MX.ring[k]>0)MX.ring[k]--;
 for(i=0;i<MX.bridges.length;i++){s=MX.bridges[i];s.off=!(F(s.flag)||bossDead(s.reg))}
 for(i=0;i<MX.bells.length;i++){s=MX.bells[i];if(s.cd>0)s.cd--;s.sw*=.97}
 if(P.hp<=0){MX.vine=MX.chain=MX.hold=MX.cart=null}
 /* الكروم */
 for(i=0;i<MX.vines.length;i++){s=MX.vines[i];if(s.reg!=r)continue;var a=s.amp*Math.sin(fc*s.sp+s.ph);s.a=a;s.tx=s.x+Math.sin(a)*s.len;s.ty=s.y+Math.cos(a)*s.len;if(s.cd>0)s.cd--;
  if(MX.vine===s){if(jp){var tv=s.amp*s.sp*Math.cos(fc*s.sp+s.ph)*s.len,dir=Math.abs(inp.x)>.2?(inp.x<0?-1:1):P.d;P.vx=clamp(tv*.8+dir*5.4,-9,9);P.vy=-11;P.wlock=16;P.jumps=1;MX.vine=null;s.cd=40;sfx('jump')}
    else{P.x=s.tx-12;P.y=s.ty-12;P.vx=P.vy=0;P.jumps=0;P.cy=0;P.g=0;if(Math.abs(inp.x)>.2)P.d=inp.x<0?-1:1}}
  else if(!MX.vine&&!P.g&&s.cd<=0&&P.hp>0&&nearVine(s)){MX.vine=s;P.pound=0;P.dt=0;sfx('step')}}
 /* النباتات القاذفة */
 for(i=0;i<MX.plants.length;i++){s=MX.plants[i];if(s.reg!=r)continue;if(s.cd>0)s.cd--;
  if(MX.hold===s){P.x=s.x-12;P.y=s.y-P.h-2;P.vx=P.vy=0;P.g=0;P.jumps=0;P.cy=0;P.iv=Math.max(P.iv,2);
   if(--s.t<=0){MX.hold=null;s.cd=70;P.vx=s.vx;P.vy=s.vy;P.wlock=34;P.jumps=1;shake=6;sfx('pad');burst(s.x,s.y-30,'#b6ffd0',26,7)}}
  else if(!MX.hold&&s.cd<=0&&P.hp>0&&!P.g&&P.vy>0&&Math.abs(px-s.x)<30&&feet>s.y-62&&feet<s.y-4){MX.hold=s;s.t=30;P.pound=0;P.dt=0;sfx('dash')}}
 /* المصاعد */
 for(i=0;i<MX.lifts.length;i++){var l=MX.lifts[i];s=l.s;if(l.reg!=r)continue;onto(s);var on=P.onMover===s&&P.g,fast=l.flag&&(F(l.flag)||bossDead(r)),v=fast?l.sp*2.2:l.sp,ny=s.y;
  if(on&&s.y>l.top){ny=Math.max(l.top,s.y-v);if(!l.moving){l.moving=1;sfx('break')}}
  else if(!on){l.moving=0;var away=px<s.x-60||px>s.x+s.w+60;
   if(away&&feet>l.bot-120&&s.y<l.bot)ny=Math.min(l.bot,s.y+v*1.6);else if(away&&fast&&feet<l.top+40&&s.y>l.top)ny=Math.max(l.top,s.y-v*1.6)}
  s.dy=ny-s.y;s.y=ny;if(on)P.y+=s.dy;
  if(l.ride&&on&&!fast&&!F('ride'+r)){var prog=(l.bot-s.y)/(l.bot-l.top);if(l.stage===undefined)l.stage=0;
   if(l.stage<l.ride.length&&prog>(l.stage+.35)/(l.ride.length+.5)){l.ride[l.stage].forEach(function(t,j){var e=makeEnemy({t:t,reg:r,x:s.x+(j%2?s.w-20:20)+(j-1)*30,y:s.y-(j%2?20:0),id:'ride'+l.stage+'_'+j},{event:'ride'});ens.push(e);burst(e.x+e.w/2,e.y+e.h/2,'#ff8a8a',12,4)});l.stage++;sfx('warn')}
   if(s.y<=l.top){setFlag('ride'+r);gainXP(90);gainCoins(50);toast('بلغتَ السطوح!','#8cffb0')}}
  if(!on&&l.stage&&s.y>=l.bot){l.stage=0;ens=ens.filter(function(e){return e.event!='ride'})}}
 /* النواعير */
 for(i=0;i<MX.wheels.length;i++){var w=MX.wheels[i];if(w.reg!=r)continue;w.a+=w.sp;for(k=0;k<w.p.length;k++){s=w.p[k];var an=w.a+k*6.2832/w.p.length,nx=w.x+Math.cos(an)*w.r-45,my=w.y+Math.sin(an)*w.r,was=P.onMover===s&&P.g;s.dx=nx-s.x;s.dy=my-s.y;s.x=nx;s.y=my;if(was)P.y+=s.dy}}
 /* السلاسل: أعلى للتسلق، قفز للترك */
 if(MX.chain){s=MX.chain;if(jp){MX.chain=null;P.vy=-10.5;P.wlock=6;P.jumps=1;sfx('jump')}else{P.x=s.x-12;var cy=clamp(P.y+(inp.y<-.35?-4:inp.y>.45?5:0),s.top-P.h+8,s.bot-P.h);P.y=cy;P.vx=P.vy=0;P.g=0;P.jumps=0;P.cy=0;if(inp.y>.45&&cy>=s.bot-P.h-1){MX.chain=null}
    if(Math.abs(inp.x)>.7){MX.chain=null;P.vx=inp.x*4;P.vy=-5;P.jumps=1}}}
 else for(i=0;i<MX.chains.length;i++){s=MX.chains[i];if(s.reg==r&&inp.y<-.5&&Math.abs(px-s.x)<18&&P.y+P.h>s.top&&P.y<s.bot){MX.chain=s;P.pound=0;P.dt=0;sfx('step');break}}
 /* عربات المنجم */
 for(i=0;i<MX.carts.length;i++){var c=MX.carts[i];s=c.s;if(c.reg!=r)continue;onto(s);var riding=P.onMover===s&&P.g;
  if(riding){MX.cart=c;if(c.st==0&&c.d<c.L){c.st=1;sfx('dash');toast('تمسّك! اقفز فوق البلّور','#ffd1ff')}}
  if(c.st==1){c.v=Math.min(c.sp,c.v+.09);c.d=Math.min(c.L,c.d+c.v);if(c.d>=c.L){c.st=0;c.v=0;sfx('land');shake=6}}
  else if(c.d>0&&!riding&&MX.cart!==c){if(++c.wait>60){c.d=Math.max(0,c.d-6);if(!c.d)c.wait=0}}else c.wait=0;
  /* سقط الراكب: تعود العربة إلى أولها */
  if(c.st==1&&MX.cart!==c){c.st=0;c.v=0}
  var k2=1;while(k2<c.len.length-1&&c.len[k2]<c.d)k2++;var t=(c.d-c.len[k2-1])/(c.len[k2]-c.len[k2-1]),nx2=c.p[k2-1][0]+(c.p[k2][0]-c.p[k2-1][0])*t-50,ny2=c.p[k2-1][1]+(c.p[k2][1]-c.p[k2-1][1])*t-22;
  s.dx=nx2-s.x;s.dy=ny2-s.y;s.x=nx2;s.y=ny2;if(riding)P.y+=s.dy}
 /* القفز من العربة يحتفظ باندفاعها */
 if(MX.cart){s=MX.cart.s;if(!P.g){P.x+=s.dx}else if(P.onMover!==s)MX.cart=null;if(P.y>s.y+90||Math.abs(px-s.x-50)>420)MX.cart=null}
 /* الألواح الملتهبة والوهج */
 var cooled=r==4&&(F('shade4')||bossDead(4));
 if(r==4&&!cooled){for(i=0;i<MX.plates.length;i++){s=MX.plates[i];var ps=plateState(s);if(ps==2&&P.g&&px>s.x&&px<s.x+s.w&&Math.abs(feet-s.y)<4){hurt(1,undefined,{env:1});P.vy=-8}}}
 if(r==4&&!bossDead(4)&&!(boss&&boss.active)){var fl=flareAt(),lx=px-rox(4),ly=feet-roy(4),zone=lx>900&&lx<4300&&ly<=905;
  if(fc%480==300&&zone){sfx('warn');toast('العين تتوهّج... احتمِ بالظل!','#ffd23f')}
  if(fl==2&&fc%480==405){if(zone&&!inShade(px,P.y,4)){hurt(1,undefined,{env:1});burst(px,P.y+20,'#ffd23f',24,5)}
    ens.forEach(function(e){var ex=e.x+e.w/2;if(e.reg==4&&e.t!='dum'&&ex-rox(4)>900&&ex-rox(4)<4300&&e.y+e.h-roy(4)<=905&&!inShade(ex,e.y,4)){e.burn=90;e.burnD=Math.max(6,Math.round(e.mhp*.18))}});shake=8}}
 waves15(px,feet)}
function waves15(px,feet){var r=cur,w=MX.waves[r];if(!w)return;var lx=px-rox(r),ly=feet-roy(r),n=0,i;
 if(w.n<0){if(!F('waves'+r)&&!boss&&P.g&&lx>w.x0+150&&lx<w.x1-150&&ly>870&&ly<=902){w.n=0;w.wait=45;w.gate.active=true;sfx('warn');toast('الساحة أُغلقت — اصمد أمام '+w.list.length+' موجات','#ffb3b3')}return}
 if(!w.gate.active)return;
 if(P.hp<=0||lx<w.x0||lx>w.x1||ly<520||ly>935){endWaves(w,r,false);return}
 if(w.wait>0){if(--w.wait==0){w.list[w.n].forEach(function(q,j){var e=makeEnemy({t:q[0],reg:r,x:rox(r)+q[1],y:roy(r)+q[2],id:'wv'+w.n+'_'+j},{event:'wave'});ens.push(e);burst(e.x+e.w/2,e.y+e.h/2,'#ff8a8a',14,4)});sfx('warn')}return}
 for(i=0;i<ens.length;i++)if(ens[i].event=='wave'&&ens[i].hp>0)n++;
 if(!n){if(++w.n>=w.list.length)endWaves(w,r,true);else w.wait=50}}
function endWaves(w,r,win){w.gate.active=false;w.wait=0;ens=ens.filter(function(e){return e.event!='wave'});
 if(win){w.n=9;setFlag('waves'+r);gainCoins(60+r*15);gainXP(90+r*30);sfx('legend');toast('هدأت الساحة (+'+(60+r*15)+' عملة)','#8cffb0');writeSave('waves')}else w.n=-1}
