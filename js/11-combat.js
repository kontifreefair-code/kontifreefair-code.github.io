/* Hollow Runner — حركات القتال */
/* ===== COMBAT: حركات بمراحل (تحضير → ضربة → تعافٍ) وشخصية لكل صنف سلاح ===== */
var WCLASS={w_swift:'fast',w_needle:'fast',w_fang:'fast',w_old:'blade',w_great:'heavy',w_anchor:'heavy',w_soul:'energy',w_sun:'energy',w_mirror:'energy',w_silence:'energy'};
var WCN={fast:'سيف سريع — ختامه دوّامة متعددة الضربات',blade:'نصل متوازن — ختامه موجة شقّ',heavy:'سلاح ثقيل — ختامه زلزال',energy:'شفرة طاقة — ختامها انفجار روحي'};
function wclass(){return WCLASS[weapon().id]||'blade'}
function sfxMoves(n){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;
 if(n=='x_heavyUp'){tn(90,210,.22,'sawtooth',.12);ns(.2,.18,'lowpass',300,1400)}
 else if(n=='x_heavy'){tn(150,45,.28,'sawtooth',.22);ns(.22,.4,'lowpass',2200,200)}
 else if(n=='x_dive'){tn(900,180,.3,'triangle',.12);ns(.25,.25,'bandpass',2600,500)}
 else if(n=='x_guard'){tn(1300,1250,.08,'square',.09);tn(520,500,.14,'triangle',.14)}
 else if(n=='x_stun'){tn(700,350,.3,'triangle',.14);tn(1050,520,.3,'sine',.1,.08)}
 else if(n=='x_bless'){tn(520,780,.25,'sine',.12);tn(780,1170,.3,'sine',.09,.1)}
 else if(n=='x_notice'){tn(330,660,.09,'square',.07)}
 else if(n=='x_echo'){tn(220,880,.35,'sine',.12);tn(227,905,.35,'sine',.1,.05)}
 else if(n=='x_cloth'){ns(.12,.1,'bandpass',900,2200)}}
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
