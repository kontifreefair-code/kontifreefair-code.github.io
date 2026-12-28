/* Hollow Runner — التعليم، الأداء، أندرويد، سهولة الوصول */
/* ===== X70: تحسينات الأداء واللمس والتعليم وأندرويد وسهولة الوصول ===== */
(function(){var DEF={op:1,cap:0,fps:0,big:0,spd:1,ap:0,safe:0,mark:0,amb:1};for(var k in DEF)if(SET[k]===undefined)SET[k]=DEF[k]})();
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
function drawPaintedLayers(k){var a=PBG[k]||(PBG[k]=mkLayers(k)),p=[.03,.09,.22],i,x;
 for(i=0;i<3;i++)for(x=-((cam*p[i])%1024);x<VW;x+=1024)ctx.drawImage(a[i],Math.floor(x),0);return 1}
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
function tutorialWatch(){if(tutOn()&&!paused){readInput();if(!tutWait&&TUT[SV.tut][2]())tutWait=30}}
function tutorialAdvance(){if(tutWait&&tutOn()&&!paused&&--tutWait==0){SV.tut++;sfx('ui');if(SV.tut>=TUT.length){writeSave('tut');toast('أحسنت! انتهى التعليم','#8cffb0')}}}
/* أصوات البيئة: ضجيج مُرشّح لكل نوع طقس */
var AMB=null,AMBK='';
var AMB_WX={rain:['highpass',1800,.05],ash:['lowpass',320,.09],ember:['bandpass',700,.07],spore:['bandpass',1200,.025],shard:['bandpass',2400,.018]};
function ambTick(){if(!AC||AC.state!='running'||!SG)return;var key=SET.amb&&!muted&&!paused&&state=='PLAY'&&!document.hidden?L[cur].wx:'';if(key==AMBK)return;AMBK=key;
 if(AMB){var o=AMB;o.g.gain.setTargetAtTime(0,AC.currentTime,.3);o.s.stop(AC.currentTime+1.5);AMB=null}
 var p=AMB_WX[key];if(!p)return;var n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0),i;for(i=0;i<n;i++)a[i]=Math.random()*2-1;
 var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type=p[0];f.frequency.value=p[1];g.gain.value=0;g.gain.setTargetAtTime(p[2],AC.currentTime,.6);s.connect(f);f.connect(g);g.connect(SG);s.start();AMB={s:s,g:g}}
setInterval(ambTick,500);
/* أندرويد: ملء الشاشة، قفل العرض، منع إطفاء الشاشة، زر الرجوع */
var wakeRef=null;
function awake(){try{if(navigator.wakeLock&&!document.hidden&&(!wakeRef||wakeRef.released))navigator.wakeLock.request('screen').then(function(l){wakeRef=l},function(){})}catch(e){}}
function immersive(){awake();if(!touchUsed&&!('ontouchstart'in window))return;try{var el=document.documentElement;if(!document.fullscreenElement&&el.requestFullscreen){var p=el.requestFullscreen({navigationUI:'hide'});if(p)p.then(function(){if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){})},function(){})}}catch(e){}}
document.addEventListener('pointerup',immersive);
document.addEventListener('visibilitychange',awake);
var leavingApp=false;
function armBack(){try{history.pushState({hr:1},'')}catch(e){}}
addEventListener('popstate',function(){if(leavingApp)return;armBack();
 if(!UI.cur){if(state=='PLAY')UI.open('pause')}
 else if(state=='STORY')storyAdv();
 else if(UI.cur=='menu')UI.confirm('خروج','هل تريد الخروج من اللعبة؟',function(){leavingApp=true;history.go(-2)});
 else UI.back()});
armBack();
function prependPerfSettings(el){var body=el.querySelector('.body');
 function row(l,key,opts){return h('div',{cls:'set'},h('span',null,l),h('div',{cls:'row'},opts.map(function(o){return B(o[1],function(){SET[key]=o[0];saveSet();UI.render()},'sm'+(SET[key]===o[0]?' sel':''))})))}
 var on=[[1,'تشغيل'],[0,'إيقاف']];
 var box=h('div',null,h('h3',null,'الأداء والراحة'),
  row('حد الإطارات','cap',[[0,'بلا حد'],[1,'30']]),row('عدّاد الأداء','fps',on),row('شفافية الأزرار','op',[[.6,'خفيفة'],[1,'عادية'],[1.5,'واضحة']]),
  row('خط أكبر','big',on),row('أصوات البيئة','amb',on),
  h('h3',null,'المساعدة وسهولة الوصول'),row('سرعة اللعبة','spd',[[.7,'70%'],[.85,'85%'],[1,'100%']]),row('نافذة صدّ أوسع','ap',on),row('حماية أطول بعد الإصابة','safe',on),row('علامة ! قبل هجوم العدو','mark',on),
  SV?h('div',{cls:'row'},B('إعادة التعليم',function(){SV.tut=0;writeSave('tut');toast('سيظهر التعليم عند العودة للعب','#8cffb0')},'sm')):null);
 body.insertBefore(box,body.firstChild)}
