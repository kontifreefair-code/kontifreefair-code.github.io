/* Hollow Runner — البطل: الإحصائيات والحركة */
/* ===== PLAYER: الإحصائيات، الحركة، القتال ===== */
var inp={x:0,y:0,jump:0,atk:0,dash:0,parry:0,special:0,heal:0,interact:0,item:0},pv={};
var ST_={},sls=[],afts=[],fps=[],fx=[],projs=[],zones=[],ens=[],pickups=[],combo=0,comboTime=0;
function calcStats(){var s={dmg:0,spd:0,reach:0,crit:.05,critDmg:0,hp:0,energy:0,move:0,iframes:0,parry:0,spellDmg:0,energyKill:0,energyHit:0,coinMult:0,xpMult:0,heavyRes:0,block:0,dashLen:0,dashCd:0,healSpeed:0,perfect:0,lifeSteal:0,magnet:0,jumps:0,finisher:0,charge:0,slam:0,costRed:0,counter:0,storm:0,revive:0,compass:0,light:0,reflect:0,parryBurn:0,aerial:0,heavyDmg:0,shockwave:0,riposte:0};
 function add(st,m){for(var k in st)s[k]=(s[k]||0)+st[k]*(m||1)}
 for(var id in SV.skills){var lv=SV.skills[id];if(SK[id]&&lv)add(SK[id].st,lv)}
 for(var sl in SV.equip){var e=IT[SV.equip[sl]];if(!e)continue;add(e.st);add(RAR[e.rar].b)}
 s.hp+=UP.h;s.jumps+=UP.j;s.dmg+=UP.d*.2;s.spellDmg+=UP.w*.3;s.dashCd+=UP.x*5;s.costRed+=UP.m*.12;
 s.mh=Math.max(3,5+s.hp+[3,0,-2][SET.df]);s.maxE=100+s.energy;
 /* مكافآت النهايات */
 if(!SV)return s;var ends=SV.ends||{};if(ends.crown)s.dmg+=.1;if(ends.break_)s.mh+=1;if(ends.name){s.spellDmg+=.15;s.energyHit+=2}return s}
function refreshStats(){ST_=calcStats();if(P){P.mh=ST_.mh;if(P.hp>P.mh)P.hp=P.mh;if(P.so>ST_.maxE)P.so=ST_.maxE}}
function weapon(){return IT[SV.equip.weapon]||IT.w_old}
function weaponDmg(){var w=weapon(),u=SV.up[w.id]||0;return w.dmg*(1+.15*u)*(1+ST_.dmg)}
function HC(){return Math.max(17,Math.round(33*(1-ST_.costRed)))}
function xpNeed(l){return Math.round(60*Math.pow(l,1.45))}
var MAXLV=40;
function gainXP(n){if(!n)return;n=Math.round(n*(1+ST_.xpMult)*(1+.25*SV.ng));if(SV.pl.level>=MAXLV)return;SV.pl.xp+=n;var up=0;while(SV.pl.level<MAXLV&&SV.pl.xp>=xpNeed(SV.pl.level)){SV.pl.xp-=xpNeed(SV.pl.level);SV.pl.level++;SV.pl.sp+=SV.pl.level%5==0?2:1;up++}
 if(up){refreshStats();if(P){P.hp=P.mh;P.so=ST_.maxE;burst(P.x+12,P.y+20,'#ffe9a8',40,7)}Bus.emit('levelup',{l:SV.pl.level})}}
function gainCoins(n){n=Math.round(n*(1+ST_.coinMult)*(1+.5*SV.ng)*(WEV.moon>0?2:1));SV.coins+=n;SV.stats.coinsTotal+=n;Bus.emit('coins',{n:n});return n}
function makePlayer(x,y){var u=P&&P.ult||0;refreshStats();P={x:x,y:y,w:24,h:42,vx:0,vy:0,d:1,g:0,jumps:1,hp:clamp(SV.pl.hp||ST_.mh,1,ST_.mh),mh:ST_.mh,so:clamp(SV.pl.so||0,0,ST_.maxE),iv:60,dt:0,dc:0,ac:0,hc:0,wa:0,cc:0,cy:0,jb:0,ach:0,wf:0,comboI:-1,comboT:0,parry:0,parryCd:0,parryFx:0,pound:0,wall:0,wlock:0,dashAge:99,perfected:0,critBuff:0,safeX:x,safeY:y,atkBuf:0,hvBuf:0,act:null,hurtT:0,runT:0,stopT:0,landT:0,djT:0,wjT:0,intT:0,riposteT:0,revived:0,itemCd:0,spCd:0,healHold:0,onMover:null};
 P.ult=u;P.ultT=0}
/* ---------- الإصابة ---------- */
function hurt(d,sx,o){var r=applyDamage(d,sx,o);if(r=='hit'&&SET.safe)P.iv=Math.round(P.iv*1.8);return r}
function applyDamage(dmg,sx,o){o=o||{};if(state!='PLAY'||P.hp<=0||P.god)return'no';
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
function hitTarget(t,d,info){info=info||{};
 if(t.t=='mir'&&info.type=='spell'&&!(t.stagger>0)&&t.st!=3&&sgn((P.x+12)-(t.x+t.w/2))==t.d){t.hf=5;sfx('s_mirror');floatText(t.x+13,t.y,'انعكست!','#c6fffa',13);if(fc%4==0){var a=Math.atan2(P.y+18-t.y-20,P.x+12-t.x);eProj(t.x+13,t.y+18,Math.cos(a)*5,Math.sin(a)*5,{owner:t})}return false}
 var h0=t.hp,r=applyHit(t,d,info);if(r&&!t.clone){var dd=h0-t.hp;if(t.t=='dum'){if(!t.sum){t.sum=0;t.t0=fc}t.sum+=dd;t.t1=fc;t.dt_=80}else if(dd>0&&info.type)addUlt(info.type=='melee'?3.2:1.6)}return r}
function applyHit(t,base,info){info=info||{};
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
function strike(rx,ry,rw,rh,dmg,info){
 if(cur==5)ringBells(rx,ry,rw,rh);
 if(cur==7&&!(info&&info.mseen)){for(var mi=0;mi<MIRS.length;mi++){var m=MIRS[mi],mb={x:m.x-m.w/2,y:m.hang?m.y:m.y-m.h,w:m.w,h:m.h};if(ovl2({x:rx,y:ry,w:rw,h:rh},mb)){flipMirror(m);break}}}
 var list=targets(),hit=0,box={x:rx,y:ry,w:rw,h:rh};
 for(var i=0;i<list.length;i++){var t=list[i];if(t.dead||!ovl2(box,t))continue;if(info&&info.seen){if(info.seen.indexOf(t)>=0)continue;info.seen.push(t)}if(hitTarget(t,dmg,info))hit++}
 /* ضرب المقذوفات القابلة للصد وكسر الصناديق */
 for(var j=0;j<projs.length;j++){var o=projs[j];if(o.t==2&&o.parry&&ovl2(box,{x:o.x-o.r,y:o.y-o.r,w:o.r*2,h:o.r*2})){o.l=0;burst(o.x,o.y,'#ffe08a',8,4);hit=hit||0}}
 W_.chests.forEach(function(c){if(!SV.chests[c.id]&&ovl2(box,{x:c.x-18,y:c.y-28,w:36,h:28}))openChest(c)});
 return hit}
function mkShot(x,y,vx,vy,dmg,l,o){var s={x:x,y:y,vx:vx,vy:vy,dmg:dmg,l:l,h:[],d:vx<0?-1:1,kind:'bolt',pierce:1,r:30,soul:1};for(var k in o)s[k]=o[k];return s}
function releaseCharge(){var w=weapon(),dmg=weaponDmg()*2.1*(1+ST_.charge)*(1+ST_.spellDmg*.4);
 fps.push(mkShot(P.x+12+P.d*22,P.y+14,P.d*13,0,dmg,60,{kind:'bolt',breaker:1}));sfx('cast');shake=6;burst(P.x+12,P.y+18,'#bfe3ff',18,5);setAct('lunge',0,0,18,{noHit:1})}
function castSpell(){var sp=IT[SV.equip.spell]||IT.s_bolt;var cost=Math.round(sp.cost*(1-ST_.costRed));
 /* ثقب الصمت */
 if(sp.id=='s_void'&&!(inp.y>.55&&ST_.storm)){if(P.so<cost){sfx('deny');return}P.so-=cost;P.cc=22;sfx('void');PV.push({x:P.x+12+P.d*150,y:P.y+4,t:0,l:120,d:weaponDmg()*(1+ST_.spellDmg)});return}
 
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
function updatePlayer(){if(inp.ult&&!pv.ult)startUlt();movePlayer();if(state=='PLAY')updateWorldX()}
function movePlayer(){var i,ms=4.3*(1+ST_.move),w=weapon();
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
function updateShots(){updatePlayerShots();shotsHitMirrors();updateUlt();updateVoidOrbs()}
function updatePlayerShots(){for(var i=fps.length-1;i>=0;i--){var o=fps[i];
 if(o.homing&&o.l<105){var tg=null,bd=380;targets().forEach(function(t){var d=dist(o.x,o.y,t.x+t.w/2,t.y+t.h/2);if(d<bd&&!t.faded){bd=d;tg=t}});if(tg){var a=Math.atan2(tg.y+tg.h/2-o.y,tg.x+tg.w/2-o.x);o.vx+=Math.cos(a)*1.1;o.vy+=Math.sin(a)*1.1;var sp=Math.hypot(o.vx,o.vy);if(sp>11){o.vx*=11/sp;o.vy*=11/sp}}}
 o.x+=o.vx;o.y+=o.vy;o.l--;if(fc%2)burst(o.x,o.y+Math.random()*12-6,o.kind=='ground'?'#ffd9a0':'#bfe3ff',1,1.5);
 var R=o.r,box={x:o.x-R,y:o.y-R*.9,w:R*2,h:R*1.8},list=targets();
 for(var j=0;j<list.length;j++){var t=list[j];if(t.dead||o.h.indexOf(t)>=0||!ovl2(box,t))continue;o.h.push(t);if(hitTarget(t,o.dmg,{type:'spell',soul:o.soul,breaker:o.breaker,dir:o.d,kb:6,keep:1})){addCombo();if(!o.pierce){o.l=0;break}}}
 if(o.kind!='rain'&&o.kind!='ground'&&o.kind!='blade'){var sol=solidAt(o.x,o.y);if(sol&&sol.t!='barrier')o.l=0}
 if(o.kind=='rain'&&solidAt(o.x,o.y))o.l=0;
 if(o.l<=0){fps.splice(i,1)}}}
