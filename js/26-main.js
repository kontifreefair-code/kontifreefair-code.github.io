/* Hollow Runner — الحلقة الرئيسية */
/* ===== MAIN LOOP ===== */
var lastT=0,acc=0,deadT=0,perfA=0,perfN=0,PERF={fps:60,ms:0};
var portraitQ=window.matchMedia?matchMedia('(orientation:portrait) and (pointer:coarse)'):null;
function step(){tutorialWatch();gpPoll();stepGame();tutorialAdvance()}
function stepGame(){
 if(portraitQ&&portraitQ.matches&&state=='PLAY'&&!paused){writeSave('rotate');UI.open('pause')}
 if(state=='PLAY'&&!paused){readInput();update();if(!hs&&!(slowT>0&&slowT%2))consumeInput();}
 else if(state=='VICTORY'){update()}
 else if(state=='DEAD'){fc++;updateFxOnly();if(deadT>0&&--deadT==0)UI.open('dead')}}
function render(){
 if(P&&SV&&state!='STORY'){drawWorld();if(state=='PLAY'||state=='DEAD'||state=='VICTORY'){drawHUD();if(state=='PLAY'&&!paused)drawControls()}}
 else{ctx.fillStyle='#04060c';ctx.fillRect(0,0,W,H);var im=ART.pro;if(im&&im.complete&&im.naturalWidth){var sc=Math.max(W/im.naturalWidth,H/im.naturalHeight);ctx.drawImage(im,(W-im.naturalWidth*sc)/2,(H-im.naturalHeight*sc)/2,im.naturalWidth*sc,im.naturalHeight*sc)}ctx.fillStyle='rgba(4,6,12,.5)';ctx.fillRect(0,0,W,H)}
 if(UI.cur=='menu'){var hs_=Math.min(H/150,W/300);ctx.fillStyle='rgba(3,4,10,.12)';ctx.fillRect(0,0,W,H);drawMenuHero(Math.max(SAFE.l+hs_*34,W*.2),H*.9,hs_*1.15);fc++}
 drawToasts();
 drawTut();if(SET.fps){ctx.save();ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#8cffb0';ctx.fillText(Math.round(PERF.fps)+' FPS · '+PERF.ms.toFixed(1)+' ms · Q'+QLV,W/2,H-6);ctx.restore()}}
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
