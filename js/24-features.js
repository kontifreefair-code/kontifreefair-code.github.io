/* Hollow Runner — الضربة القصوى، يد التحكم، النهايات، سباق الزعماء */
/* ===== X60: الأنظمة — الضربة القصوى، يد التحكم، علامات الخريطة، النهايات، سباق الزعماء، تقليل المؤثرات ===== */
/* ---------- الحفظ: حقول جديدة تُضاف تلقائياً للحفوظات القديمة عبر deepFill ---------- */

if(SET.calm===undefined)SET.calm=0;if(SET.pad===undefined)SET.pad=1;
/* ---------- النهاية تغيّر العالم والإحصائيات ---------- */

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

/* ---------- تعويذة ثقب الصمت ---------- */
var PV=[];

function updateVoidOrbs(){for(var i=PV.length-1;i>=0;i--){var o=PV[i];o.t++;if(o.t>12)targets().forEach(function(e){if(e.dead||e.clone)return;var dx=o.x-e.x-e.w/2,dy=o.y-e.y-e.h/2,d=Math.hypot(dx,dy)||1;if(d>230)return;if(!e.isBoss&&e.t!='dum'&&e.t!='t'){if(EN[e.t].fly){e.x+=dx/d*3;e.y+=dy/d*3}else e.kx=dx/d*3.4}if(o.t%15==0&&d<120)hitTarget(e,o.d*.62,{type:'spell',soul:1,keep:1,kb:.1,dir:sgn(dx)})});if(o.t>=o.l){novaAt(o.x,o.y,110,o.d*1.4);PV.splice(i,1)}}
 for(i=ULTFX.length-1;i>=0;i--)if(--ULTFX[i].l<=0)ULTFX.splice(i,1)}
function drawUltimateFx(){var i,o,j;for(i=0;i<PV.length;i++){o=PV[i];var R=Math.min(26,o.t*2)+Math.sin(fc*.3)*2;ctx.save();ctx.translate(o.x,o.y);glow(0,0,R*4.5,'#a05cff',.7);ctx.strokeStyle='#e2d0ff';ctx.lineWidth=2;for(j=0;j<3;j++){ctx.save();ctx.rotate(-fc*.09+j*2.1);ctx.beginPath();ctx.arc(0,0,R*1.7,0,1.3);ctx.stroke();ctx.restore()}ctx.fillStyle='#030008';ctx.beginPath();ctx.arc(0,0,R,0,6.3);ctx.fill();ctx.stroke();ctx.restore()}
 for(i=0;i<ULTFX.length;i++){o=ULTFX[i];ctx.save();ctx.globalCompositeOperation='lighter';if(o.k=='cut'){ctx.translate(o.x,o.y);ctx.rotate(o.a);ctx.globalAlpha=o.l/12;ctx.fillStyle='#fff';poly([-190,0,0,-4,190,0,0,4],1);ctx.fillStyle='#ff4d6a';ctx.globalAlpha*=.5;poly([-170,0,0,-13,170,0,0,13],1)}
  else if(o.k=='ring'){ctx.strokeStyle='#ffb86b';ctx.lineWidth=o.l;ctx.globalAlpha=o.l/22;ctx.beginPath();ctx.ellipse(o.x,o.y,o.r*(1-o.l/22)+20,(o.r*(1-o.l/22)+20)*.3,0,0,6.3);ctx.stroke()}
  else{glow(o.x,o.y,150,'#ff4d6a',.7);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0a0208';ctx.beginPath();ctx.arc(o.x,o.y,30,0,6.3);ctx.fill();ctx.strokeStyle='#ffd9de';ctx.lineWidth=4;ctx.stroke();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ff4d6a';ctx.lineWidth=2;for(j=0;j<14;j++){var a=j*.449+fc*.05;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(o.x+Math.cos(a)*40,o.y+Math.sin(a)*40);ctx.lineTo(o.x+Math.cos(a)*(150+Math.sin(fc*.4+j)*50),o.y+Math.sin(a)*(150+Math.sin(fc*.4+j)*50));ctx.stroke()}}ctx.restore()}}

/* شكل الصولجان في يد البطل */
function drawStaff(s){var L_=s.len;ctx.strokeStyle='#3b2c5c';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(0,L_-8);ctx.stroke();glow(0,L_-2,15,s.g,.8);ctx.fillStyle='#05020c';ctx.beginPath();ctx.arc(0,L_-2,5,0,6.3);ctx.fill();ctx.strokeStyle='#e6d6ff';ctx.lineWidth=1.6;ctx.stroke();ctx.beginPath();ctx.moveTo(-7,L_-7);ctx.quadraticCurveTo(-8,L_+5,0,L_+8);ctx.quadraticCurveTo(8,L_+5,7,L_-7);ctx.stroke()}
/* الدرع والقناع المجهّزان يغيران مظهر البطل */
var ARMV={a_cloak:['#59617c','#aab4d4'],a_leather:['#6b4a34','#c79a6b'],a_crystal:['#6a3f96','#e0a8ff'],a_mirror:['#3d7f88','#c6fffa'],a_ash:['#6b3a22','#ffb36d']},MSKV={m_sun:'#e2a51c',m_heart:'#7a35ff',m_name:'#e8c45a',m_sage:'#3f8fd0'};

/* ---------- تقليل المؤثرات ---------- */

/* ---------- سباق الزعماء ---------- */
function rt(f){var q=Math.floor(f/60);return Math.floor(q/60)+':'+('0'+q%60).slice(-2)}
var RUSH={on:0,q:[],i:0,t:0};
function rushList(){var a=[];for(var i=0;i<9;i++)if(bossDead(i))a.push(i);return a}
function startRush(){var q=rushList();if(q.length<3){toast('اهزم ثلاثة زعماء أولاً','#ff8a8a');return}RUSH={on:1,q:q,i:0,t:0};UI.close();P.hp=P.mh;P.so=ST_.maxE;rematch(q[0]);toast('سباق الزعماء: '+q.length+' مواجهات متتالية','#ffd23f')}
function rushNext(){RUSH.i++;if(RUSH.i>=RUSH.q.length){var s=Math.round(RUSH.t/60),n=RUSH.q.length,c=gainCoins(120*n);RUSH.on=0;SV.essence+=n;SV.rush.wins++;var full=n>=9;if(full&&(!SV.rush.best||s<SV.rush.best))SV.rush.best=s;bossResult=null;toast('★ أنهيت سباق الزعماء في '+rt(s*60)+' — +'+c+' عملة و'+n+' أرواح','#ffd23f');sfx('legend');travelTo(0);writeSave('rush');achCheck();return}
 P.hp=Math.min(P.mh,P.hp+2);P.so=Math.min(ST_.maxE,P.so+40);var hp=P.hp;bossResult=null;rematch(RUSH.q[RUSH.i]);P.hp=hp;toast('المواجهة '+(RUSH.i+1)+' / '+RUSH.q.length,'#ffd23f')}
Bus.on('death',function(){if(RUSH.on){RUSH.on=0;toast('انتهى السباق عند المواجهة '+(RUSH.i+1),'#ff8a8a')}});

/* ---------- العودة قرب قاعة الزعيم الصحيحة ---------- */

/* ---------- النهايات الثلاث: قرار اللاعب ---------- */
var PORT=[];(function(){for(var i=0;i<12;i++)if('boss'+i in ART)PORT.push(i);var al={boss4:'ch4',boss5:'ch5',gcit:'ch2',ghar:'ch6',gsky:'ch4',mask:'pro',vessels:'ch0',plague:'ch4',endt:'ch8'};for(var k in al)if(!(k in ART))(function(k,a){Object.defineProperty(ART,k,{enumerable:true,configurable:true,get:function(){return ART[a]}})})(k,al[k])})();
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

/* العالم يتغير بعد النهاية */

ACH.push(['ends_3','كل الطرق إلى العرش','شاهد النهايات الثلاث',function(){return Object.keys(SV.ends||{}).length>=3}],['names','من ينادي الموتى','أشعل محارق الأسماء الثلاث',function(){return!!F('names3')}],['truth','وجهٌ واحد','قف أمام المرايا الصادقة',function(){return!!F('truth')}],['beacon','شاطئ في الأفق','أشعل منارة الميناء',function(){return!!F('beacon')}],['ult_10','إعصار القرمز','استخدم الضربة القصوى 10 مرات',function(){return(SV.stats.ults||0)>=10}],['rush','بلا راحة','أكمل سباق الزعماء التسعة',function(){return SV.rush&&SV.rush.best>0}]);
/* ---------- خريطة: علامات يدوية ومعالم المناطق الجديدة ---------- */
MAP.mark=0;var MKC=['#ff6b6b','#8cffb0','#9ad0ff','#ffd23f'];

/* ---------- HUD: القدرة القصوى ومقدمة الزعيم ---------- */

function drawUltHud(){var k=hudScale(),sx=Math.max(10,SAFE.l+8),sy=Math.max(8,SAFE.t+6),u=(P.ult||0)/100;ctx.save();ctx.translate(sx,sy);ctx.scale(k,k);var y=P.mh>10?52:30;bar(160,y-1,64,6,u,u>=1?(fc%30<15?'#ff8fa3':'#ff4d6a'):'#a3273c');if(u>=1)txt('✦',233,y+7,13,'#ff8fa3');ctx.restore();
 if(RUSH.on)txt('سباق الزعماء '+(RUSH.i+1)+'/'+RUSH.q.length+' · '+rt(RUSH.t),W*.5,H-14*k,12*k,'#ffd23f');
 if(INTRO.t>0&&boss)drawIntro(k)}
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

/* ---------- إضافات القوائم ---------- */
function appendPadSettings(el){var b=el.querySelector('.body')||el;function row(l,k,o){return h('div',{cls:'set'},h('span',null,l),h('div',{cls:'row'},o.map(function(q){return B(q[1],function(){SET[k]=q[0];saveSet();UI.render()},'sm'+(SET[k]===q[0]?' sel':''))})))}
 var s=h('div',null,h('h3',null,'الراحة ويد التحكم'),row('تقليل المؤثرات (وميض، اهتزاز، تباطؤ، جسيمات)','calm',[[0,'إيقاف'],[1,'تشغيل']]),row('يد التحكم','pad',[[1,'تشغيل'],[0,'إيقاف']]),h('div',{cls:'dim'},'A قفز · B اندفاع · X ضرب · Y ثقيلة · LB روح · RB صدّ · LT القصوى · RT قدرة السلاح · R3 تفاعل · Start إيقاف · Back خريطة. الضربة القصوى على لوحة المفاتيح: '+(SET.keys.ult||'KeyR').replace('Key','')));b.appendChild(s)}

/* ---------- صفحات السجل: زعماء مخفيون ومشاهد مرسومة بالمحرك ---------- */
CXE.push({t:'ظلّ الفارس',art:'boss9',u:function(){return !!(SV.bosses[9]&&SV.bosses[9].dead)},b:'كل فارسٍ مرّ من مفترق الطرق ترك ظلّه خلفه كي يمشي أخفّ. هذا الظل لم يقبل أن يُترك. يعرف كل ضربةٍ تعرفها، لأنه كان معك حين تعلّمتها.'},
{t:'أمّ الأبواغ',art:'boss10',u:function(){return !!(SV.bosses[10]&&SV.bosses[10].dead)},b:'أقدم من المملكة ومن أسمائها. تحتضن صغارها النائمين وتحلم عنهم. من يتنفّس أبواغها يحلم معها، ومن يطيل الحلم ينبت.'},
{t:'جامع النسيان',art:'boss11',u:function(){return !!(SV.bosses[11]&&SV.bosses[11].dead)},b:'لا يسرق الأقنعة، بل يلتقطها حين تسقط ولا يعود أحدٌ ليسأل عنها. يلبسها واحداً بعد الآخر، ويبحث بينها عن وجهه.'});
