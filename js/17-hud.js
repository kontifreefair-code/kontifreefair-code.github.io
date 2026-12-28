/* Hollow Runner — الواجهة أثناء اللعب والإدخال */
/* ===== HUD + INPUT ===== */
/* كل صورة تُنشأ عند أول استعمال لها */
var ART={};
function artLazy(k,src){var im;Object.defineProperty(ART,k,{enumerable:true,configurable:true,get:function(){if(!im){im=new Image();im.src=src}return im},set:function(v){Object.defineProperty(ART,k,{value:v,writable:true,enumerable:true,configurable:true})}})}
(function(){for(var k in ARTS)artLazy(k,ARTS[k])})();
/* تسخين صور منطقة عند دخولها وجاراتها من الزعماء، كي تكون جاهزة قبل ظهورها */
function warmArt(r){var k=['ch'+r];BOSS.forEach(function(b,i){if((i<9?i:b.reg)==r)k.push('boss'+i)});if(r==8)k.push('bg8');k.forEach(function(n){if(n in ART)ART[n]})}
Bus.on('region',function(e){warmArt(e.r)});
var heartP=null;
function bar(x,y,w,h,f,col,bg){ctx.fillStyle=bg||'rgba(255,255,255,.14)';ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();if(f>0){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,Math.max(h,w*Math.min(1,f)),h,h/2);ctx.fill()}}
function wrapF(t,maxW,font){ctx.font=font;var words=String(t).split(' '),lines=[],c='';for(var i=0;i<words.length;i++){var test=c?c+' '+words[i]:words[i];if(ctx.measureText(test).width>maxW&&c){lines.push(c);c=words[i]}else c=test}if(c)lines.push(c);return lines}
function hudScale(){return clamp(Math.min(W/760,H/390),.72,1.35)}
function drawHUD(){recordTrail();drawStatus();drawUltHud()}
function drawStatus(){var k=hudScale(),i,c=L[cur];ctx.save();ctx.textBaseline='alphabetic';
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
function drawToasts(){var t=toasts[0];if(!t)return;var now=performance.now();t.l-=Math.min(5,(now-(t.at||now))/16.7);t.at=now;if(t.l<=0){toasts.shift();return}
 var k=hudScale()*(SET.big?1.2:1),y=SAFE.t+H*.17;ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,t.l/30));ctx.font='bold '+(12.5*k)+'px sans-serif';ctx.direction='rtl';ctx.textAlign='center';
 var w=Math.min(W*.8,ctx.measureText(t.t).width+26);ctx.fillStyle='rgba(5,8,16,.82)';ctx.beginPath();ctx.roundRect(W/2-w/2,y-17*k,w,23*k,9);ctx.fill();ctx.fillStyle=t.c;ctx.fillText(t.t,W/2,y,w-14);ctx.restore()}
/* ---------- خريطة مصغرة ---------- */
function miniRect(){var k=hudScale(),w=124*k,hh=72*k;if(SET.live){w=Math.min(W*.34,330);hh=Math.min(H*.36,w*.62)}return{x:W-w-Math.max(8,SAFE.r+6),y:Math.max(8,SAFE.t+6)+38*k,w:w,h:hh}}
function drawMinimap(k){var r=miniRect(),z=r.w/(SET.live?3000:2000),t=performance.now();ctx.save();ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.fillStyle=SET.live?'rgba(8,10,24,.8)':'rgba(8,10,24,.72)';ctx.fill();ctx.clip();
 ctx.translate(r.x,r.y);inkWorld(ctx,{x:P.x+12,y:P.y+14,z:z,cx:r.w/2,cy:r.h/2},t,{mini:1});ctx.restore();ctx.save();ctx.strokeStyle='rgba(255,230,163,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.stroke();if(SET.live)atlText(ctx,L[cur].n,r.x+r.w/2,r.y+r.h-11,12,'#fff',r.w-10);ctx.restore()}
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
function btns(){var a=[];for(var id in BTN_DEF){if(id=='interact'&&!near)continue;a.push(btnPos(id))}
 /* القصوى والقارورة تظهران عند الحاجة فقط */
 return a.filter(function(b){if(b.id=='ult')return(P.ult||0)>=100;if(b.id=='item')return SV&&(SV.cons.potion>0||SV.cons.ether>0);return true})}
function SR(){return BR()*1.45}
function defStick(){var o=SET.layout.stick;if(o)return{x:o.x*W,y:o.y*H};return{x:SAFE.l+26+SR(),y:H-SAFE.b-20-SR()}}
function sysBtns(){var k=hudScale(),x=W-Math.max(8,SAFE.r+6),y=Math.max(8,SAFE.t+6),s=32*k;return[{id:'pause',l:'❚❚',x:x-s,y:y,w:s,h:s},{id:'map',l:'🗺',x:x-s*2-8,y:y,w:s,h:s},{id:'mute',l:muted?'🔇':'🔊',x:x-s*3-16,y:y,w:s,h:s}]}
function sysHit(x,y){if(tutOn()&&!boss){var r=skipRect();if(x>=r.x-8&&x<=r.x+r.w+8&&y>=r.y-6&&y<=r.y+r.h+8)return'skip'};
 var a=sysBtns();for(var i=0;i<a.length;i++){var b=a[i];if(x>=b.x-4&&x<=b.x+b.w+4&&y>=b.y-6&&y<=b.y+b.h+6)return b.id}if(SET.minimap&&!(boss&&boss.active)){var r=miniRect();if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return'map'}return null}
function sysAct(id){if(id=='skip'){SV.tut=TUT.length;writeSave('tut');return};
 if(id=='pause')UI.open('pause');else if(id=='map')UI.open('map');else toggleMute()}
function drawControls(){var a=sysBtns(),i;ctx.save();ctx.textBaseline='middle';for(i=0;i<a.length;i++){var b=a[i];ctx.fillStyle='rgba(8,12,24,.55)';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,9);ctx.fill();ctx.strokeStyle='rgba(190,215,255,.4)';ctx.lineWidth=1;ctx.stroke();txt(b.l,b.x+b.w/2,b.y+b.h/2+1,b.h*.46,'#e2e8f0')}
 if(touchUsed){var st=null;for(var id in T)if(T[id].s)st=T[id];var sr=SR(),o=st?{x:st.ox,y:st.oy}:defStick();ctx.globalAlpha=st?.55:.3;ctx.strokeStyle='#cfe0ff';ctx.lineWidth=2;ctx.fillStyle='rgba(20,30,55,.6)';ctx.beginPath();ctx.arc(o.x,o.y,sr,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#cfe0ff';ctx.beginPath();ctx.arc(st?st.kx:o.x,st?st.ky:o.y,sr*.42,0,6.3);ctx.fill();ctx.globalAlpha=1;
  var B=btns();for(i=0;i<B.length;i++){var q=B[i],on=inp[q.id],dim=q.id=='special'&&P.so<30||q.id=='item'&&!(SV.cons.potion>0||SV.cons.ether>0);ctx.globalAlpha=Math.min(1,(on?.85:dim?.28:.5)*SET.op);ctx.fillStyle=on?'#9ec5ff':q.id=='interact'?'#5a4a18':'rgba(18,28,52,.85)';ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,6.3);ctx.fill();ctx.strokeStyle=q.id=='parry'?'#ffe08a':q.id=='special'?'#c6fffa':'#cfe0ff';ctx.lineWidth=1.8;ctx.stroke();if(q.id=='dash'&&P.dc>0){ctx.beginPath();ctx.arc(q.x,q.y,q.r-4,-1.57,-1.57+6.28*(1-P.dc/30));ctx.stroke()}ctx.globalAlpha=Math.min(1,ctx.globalAlpha+.35);txt(q.l,q.x,q.y+1,q.r*(q.l.length>4?.42:.52),on?'#04060c':'#f1f5f9')}ctx.globalAlpha=1}
 ctx.restore()}
function clearInput(){kb={};T={};latch={};for(var i in inp)inp[i]=0;pv={}}
function readInput(){var i,a;inp.x=inp.y=0;ACTS.forEach(function(k){inp[k]=0});
 for(var id in T){var t=T[id];if(t.s){var sr=SR()/clamp(SET.sens,.5,2),dx=t.x-t.ox,dy=t.y-t.oy,m=Math.hypot(dx,dy)||1,f=Math.min(1,m/sr),R=SR();t.kx=t.ox+dx/m*Math.min(m,R);t.ky=t.oy+dy/m*Math.min(m,R);inp.x=dx/m*f;inp.y=dy/m*f;if(Math.abs(inp.x)<SET.dead)inp.x=0;if(Math.abs(inp.y)<SET.dead*1.6)inp.y=0}else if(t.b)inp[t.b]=1}
 if(kb.left)inp.x=-1;if(kb.right)inp.x=1;if(kb.up)inp.y=-1;if(kb.down)inp.y=1;ACTS.forEach(function(k){if(kb[k]||latch[k])inp[k]=1});
 /* يد التحكم */
 if(SET.pad){if(GP.x)inp.x=GP.x;if(GP.y)inp.y=GP.y;for(var i in GPM)if(GP[GPM[i]])inp[GPM[i]]=1}}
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
