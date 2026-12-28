/* Hollow Runner — الزعماء والمقذوفات */
/* ===== BOSSES: مراحل متعددة، تحذيرات، صد، لحظات ضعف ===== */
function arenaOf(i){for(var k=0;k<W_.arenas.length;k++)if(W_.arenas[k].boss==i)return W_.arenas[k]}
function shardCount(){var n=0;for(var i=0;i<9;i++)n+=SV.shards[i]?1:0;return n}
function bossAvailable(i){if(i<9)return true;if(i==9)return!!(SV.bosses[5]&&SV.bosses[5].dead)||SV.pl.level>=8;if(i==10)return!!(SV.bosses[1]&&SV.bosses[1].dead);if(i==11)return shardCount()>=5;return false}
function startBoss(i,rematch){var d=BOSS[i],a=arenaOf(i);a.active=true;
 var hp=Math.round(d.hp*[.7,1,1.35][SET.df]*(1+.6*SV.ng)*(rematch?1.15:1));
 boss={isBoss:1,id:i,def:d,arena:a,w:d.w,h:d.h,x:a.x+a.w-d.w-70,y:a.G-d.h-(d.fly?120:0),vx:0,vy:0,g:1,hp:hp,mhp:hp,active:true,phase:0,qi:0,mv:null,t:0,st:0,rest:70,hf:0,invul:40,stagger:0,weak:0,pressure:0,d:-1,art:d.art,rematch:rematch,hits:0,start:playClock,rageT:200,clones:[],burn:0,burnD:0,nodmg:1};
 ens=ens.filter(function(e){return!(e.x+e.w>a.x-40&&e.x<a.x+a.w+40&&e.y<a.G&&e.y>a.G-340)});
 shake=14;sfx('bossstart');sfx('roar_'+(i%6));Bus.emit('bossStart',{id:i});
 bossQuote=i<9?((STORY[i]&&STORY[i].bq)||''):['أنا أنت... قبل أن تنسى.','شش... أبنائي نائمون.','كل ما نسيتَه صار لي.'][i-9];bqT=bossQuote?170:0;
 XZ.length=0;var b=boss;b.def=Object.create(BOSS[i]);b.fade=1;b.sa=.2;b.anA=.6;b.anL=60;b.cl=[];if(a.flip){b.x=a.x+110;b.d=1}
 /* لوحة تعريف قصيرة: يبقى التحكم بيدك */INTRO={t:rematch?70:150,id:i};b.rest=rematch?60:128;b.invul=b.rest;if(!rematch)bqT=0;b.quote=bossQuote;if(rematch)P.iv=Math.max(P.iv,60)}
function endArena(){W_.arenas.forEach(function(a){a.active=false});boss=null;projs.length=0;zones.length=0;
 XZ.length=0;INTRO.t=0}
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
function updateBoss(){var b=boss;if(!b)return;if(INTRO.t>0){INTRO.t--;if(INTRO.t==40&&b.quote&&!b.rematch){bossQuote=b.quote;bqT=150}}var ph=b.phase;b.d0=b.d;runBoss();if(!boss||b.done){XZ.length=0;return}
 if(b.phase!=ph){XZ.length=0;b.thr=null;b.dark=0;b.fade=1;b.stp=0;b.invul=90;b.rest=84;slowT=SET.calm?0:36;for(var q=0;q<3;q++)xz({k:'blast',st:'ring',x:b.x+b.w/2,y:b.y+b.h/2,r:0,t:q*8+1,dur:26,c:L[b.arena.reg].c});
  if(b.id==8){if(b.phase>=1)b.def.fly=1;bossQuote=['','خبّأتُهم في عباءتي... ألا تسمعهم؟','إن سقط التاج، فمن سيتذكر؟'][b.phase];bqT=160}
  if(b.id==7)MIR.ph=1-MIR.ph}
 if(b.stagger>0){b.thr=null;b.dark=0;b.fade=1;b.atk=null}
 if(b.clones&&b.clones.length)updateRefl(b);
 if(b.mv!='eclipse')b.dark=0;b.cloneX=0}
function runBoss(){var b=boss;if(!b||b.hp<=0)return;var a=b.arena,d=P.x+12<b.x+b.w/2?-1:1;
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
  if(o.dur<=0)zones.splice(i,1)};
 if(XZ.length)updateXZ()}
