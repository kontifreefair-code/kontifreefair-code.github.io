/* Hollow Runner — الأعداء وذكاؤهم */
/* ===== ENEMIES: ذكاء اصطناعي مستقل لكل نوع ===== */
function makeEnemy(sp,o){var d=EN[sp.t],reg=sp.reg,tier=reg;o=o||{};
 var hp=Math.round(d.hp*(1+.26*tier)*[.7,1,1.35][SET.df]*(1+.6*SV.ng));
 var e={t:sp.t,d:-1,x:sp.x-d.w/2,y:sp.y-d.h-(d.fly&&!sp.cave?90:d.fly?60:0),w:d.w,h:d.h,hp:hp,mhp:hp,v:d.v*(1+tier*.04)*[.8,1,1.2][SET.df],dmg:d.dmg+(SV.ng>1&&d.dmg?1:0),reg:reg,sp:sp.id,
  hx:sp.x,hy:sp.y,vx:0,vy:0,kx:0,b:Math.random()*6,hf:0,st:0,tm:40+Math.random()*60,alert:0,stagger:0,dodgeCd:0,g:0,faded:0,burn:0,burnD:0,atkBox:null,warnT:0,life:o.life||0,cave:sp.cave,st2:0,event:o.event||null};
 if(e.t=='l'){e.y=sp.y-190;e.hang=1}
 if(o.elite){e.elite=1;var keys=Object.keys(AFFIX);e.affix=o.affix||pick(keys);var a=AFFIX[e.affix];e.hp=e.mhp=Math.round(e.hp*2.2*(a.hp||1));e.v*=a.v||1;e.dmg+=a.dmg||0;e.x-=e.w*.12;e.y-=e.h*.25;e.w*=1.25;e.h*=1.25}
 return e}
function populate(reg,force){var had=ens.some(function(e){return e.reg==reg&&!e.event});spawnRegion(reg,force);if(force||!had)if(!(regState[reg]&&(regState[reg].dead['priest'+reg]||regState[reg].dead['echo'+reg])))spawnExtra(reg);
 if(reg==0&&!ens.some(function(e){return e.t=='dum'}))ens.push(makeEnemy({t:'dum',reg:0,x:rox(0)+130,y:roy(0)+900,id:'dum'},{event:'dummy'}))}
function spawnRegion(reg,force){var now=playClock;var R=regState[reg];if(!R)R=regState[reg]={t:-1e9,dead:{}};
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
function updateEnemy(e){var f=NAI[e.t];if(f&&(e.t=='dum'||!(e.stagger>0)&&!(e.det>0))){var cx=e.x+e.w/2,cy=e.y+e.h/2,dx=P.x+12-cx;f(e,dx,P.y+21-cy,Math.abs(dx))}
 else if(f&&e.stagger>0){e.hook=null;e.faded=0;if(e.t=='div')e.dmg=0;if(e.st!=3){e.st=3;e.tm=30}}
 enemyTactics(e);if(f&&(e.t=='div'||e.t=='hal')&&!e.g)e.vx=0}
function moveEnemy(e){var def=EN[e.t],px=P.x+12,py=P.y+21,cx=e.x+e.w/2,cy=e.y+e.h/2,dx=px-cx,dy=py-cy,ad=Math.abs(dx);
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
function killEnemy(e){if(e.dead)return;addUlt(e.elite?14:6);e.dead=1;addCorpse(e);var def=EN[e.t],cx=e.x+e.w/2,cy=e.y+e.h/2;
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
function attackingNow(e){if(NAI[e.t])return e.warnT>0||e.st==2||e.st==5;
 return e.warnT>0||e.st>0&&'wfhskgxp'.indexOf(e.t)>=0&&e.st<3||e.t=='c'&&e.st2>0}
function aiWeakMult(t,info){var w=WEAK[t.t];if(!w)return 1;var k=w[0],m=info.move,ok=k=='back'?info.type=='melee'&&sgn((P.x+12)-(t.x+t.w/2))!=t.d:k=='spell'?info.type=='spell':k=='heavy'?m=='heavy'||m=='cleave'||m=='plunge':k=='fin'?m=='fin'||m=='cleave'||m=='spin':k=='down'?m=='down'||m=='plunge':k=='parry'?t.stagger>0:m==k;
 if(!ok)return 1;if(!SV.flags['weak_'+t.t]){SV.flags['weak_'+t.t]=1;toast('اكتشفت نقطة ضعف '+EN[t.t].n+': '+w[1],'#ffe08a')}floatText(t.x+t.w/2,t.y-18,'نقطة ضعف!','#ffe08a',12);return 1.5}
/* يرجع true إذا حُجبت الضربة */
function aiGuard(t,info){if(!(t.guard>0)||info.type!='melee'||sgn((P.x+12)-(t.x+t.w/2))!=t.d)return false;
 if(info.breaker||info.move=='down'){t.guard=0;t.stagger=55;floatText(t.x+t.w/2,t.y,'انكسر دفاعه!','#ffb86b',14);sfx('x_stun');return false}
 t.hf=4;sfx('x_guard');burst(t.x+t.w/2+t.d*t.w/2,t.y+t.h/2,'#ffe08a',8,4);floatText(t.x+t.w/2,t.y,'دفاع','#cbd5e1',12);P.vx=-P.d*5;t.guard=Math.min(t.guard,12);t.tm=Math.min(t.tm,8);return true}
function aiOnDamage(t,d){t.poise=(t.poise||0)+d;t.poiseT=150;if(t.poise>=t.mhp*.55&&t.hp>0&&!(t.stunCd>0)){t.poise=0;t.stagger=Math.max(t.stagger,95);t.stunCd=420;t.st=0;t.guard=0;sfx('x_stun');floatText(t.x+t.w/2,t.y-14,'مذهول!','#ffe08a',14)}}

function enemyTactics(e){var was=e.alert>0,dx=P.x+12-(e.x+e.w/2),dist_=Math.abs(dx);
 if(e.poiseT>0&&--e.poiseT==0)e.poise=0;if(e.stunCd>0)e.stunCd--;if(e.guard>0)e.guard--;if(e.defCd>0)e.defCd--;
 if(e.det>0){/* رصد: ينتبه ثم يتحرك */e.det--;e.d=sgn(dx)||e.d;e.hf>0&&e.hf--;if(e.det&&e.stagger<=0){e.b+=.08;contactHurt(e,false);e.ai='detect';return}}
 var wasStun=e.stagger>0;
 /* تنسيق: لا يهاجم أكثر من اثنين في اللحظة نفسها */
 if(e.alert>0&&!attackingNow(e)&&dist_<260){var busy=0;for(var i=0;i<ens.length;i++){var o=ens[i];if(o!==e&&!o.dead&&Math.abs(o.x-e.x)<320&&Math.abs(o.y-e.y)<120&&attackingNow(o))busy++}if(busy>=2&&e.tm!==undefined)e.tm=Math.max(e.tm,14)}
 if(e.rec>0){e.rec--;if(e.tm!==undefined)e.tm=Math.max(e.tm,10)}
 /* دفاع: الفارس وحامل الدرع يقرآن هجومك */
 if((e.t=='k'||e.t=='s')&&e.alert>0&&e.stagger<=0&&!attackingNow(e)&&P.act&&P.act.t<=2&&dist_<110&&!(e.defCd>0)&&Math.random()<.45){e.guard=34;e.defCd=110;e.d=sgn(dx)||e.d}
 moveEnemy(e);if(e.dead)return;
 if(wasStun&&e.stagger<=0)e.rec=22;
 if(e.guard>0){e.vx=0;e.tm=Math.max(e.tm,10)}
 if(!was&&e.alert>0&&e.t!='l'&&e.t!='g'&&e.t!='moth'&&!e.seenOnce){e.seenOnce=1;e.det=22;sfx('x_notice');floatText(e.x+e.w/2,e.y-8,'!','#ffd23f',18);
  /* ينادي رفاقه */ens.forEach(function(o){if(o!==e&&!o.dead&&Math.abs(o.x-e.x)<260&&Math.abs(o.y-e.y)<110&&o.alert<=0)o.alert=150})}
 if(e.alert<=0)e.seenOnce=0;
 var low=e.hp<e.mhp*.35;
 e.ai=e.stagger>0?'stunned':e.rec>0?'recover':e.guard>0?'defend':attackingNow(e)?'attack':e.alert>0?(low&&(e.t=='w'||e.t=='r'||e.t=='p'||e.t=='m')?'retreat':'chase'):Math.abs(e.x-(e.px===undefined?e.x:e.px))>.1?'patrol':'idle';e.px=e.x;
 if(e.ai=='retreat'&&(e.t=='r'||e.t=='m')&&dist_<280&&e.t=='r'){e.d=-sgn(dx)||e.d;walk(e,e.v*.9);e.d=sgn(dx)||e.d}}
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

/* جثث متحركة */
function addCorpse(e){var s={};for(var k in e)s[k]=e[k];s.hf=8;s.warnT=0;s.stagger=0;s.guard=0;s.elite=0;s.dead=0;corpses.push({e:s,t:0,vx:sgn((e.x+e.w/2)-(P.x+12))*3,vy:-4,y0:e.y});if(corpses.length>12)corpses.shift()}
function ageCorpses(){for(var i=corpses.length-1;i>=0;i--){var c=corpses[i],e=c.e;c.t++;c.vy+=.35;e.x+=c.vx;c.vx*=.9;e.y=Math.min(c.y0+6,e.y+c.vy);if(c.t==10)burst(e.x+e.w/2,e.y+e.h/2,'#e8e4ff',8,2.5);if(c.t>34)corpses.splice(i,1)}}

function drawCorpses(){for(var i=corpses.length-1;i>=0;i--){var c=corpses[i],e=c.e;var k=Math.min(1,c.t/34);ctx.save();ctx.globalAlpha=1-k;ctx.translate(e.x+e.w/2,e.y+e.h);ctx.rotate(sgn(c.vx||1)*k*1.4);ctx.scale(1+k*.25,1-k*.6);ctx.translate(-(e.x+e.w/2),-(e.y+e.h));drawEnemyShape(e);ctx.restore();ctx.globalAlpha=1;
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
