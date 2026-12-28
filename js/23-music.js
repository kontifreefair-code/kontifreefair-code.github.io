/* Hollow Runner — محرك الموسيقى */
/* ===== X50: محرك الموسيقى — مسارات (Decks) متقاطعة فعلياً، وثيمة لكل منطقة وزعيم ===== */
/* لكل منطقة: لحن مميز (درجات السلم)، آلة، وكثافة. كلها مولّدة بالكود دون ملفات صوت */
var REGT=[
{mot:[4,-9,2,-9,0,-9,2,3,4,-9,-9,2,0,-9,-9,-9],w:'triangle',oct:1,v:.17},
{mot:[0,2,4,-9,2,-9,5,4,-9,2,-9,0,1,-9,-9,-9],w:'sine',oct:2,v:.14},
{mot:[6,-9,5,-9,4,-9,-9,2,3,-9,-9,1,0,-9,-9,-9],w:'triangle',oct:1,v:.15},
{mot:[0,4,7,4,-9,3,6,3,-9,2,5,2,-9,-9,1,-9],w:'sine',oct:2,v:.11},
{mot:[0,-9,0,3,-9,4,-9,3,1,-9,1,4,-9,6,-9,-9],w:'sawtooth',oct:1,v:.05},
{mot:[2,-9,-9,1,-9,-9,0,-9,-9,-9,3,-9,-9,2,-9,-9],w:'sine',oct:1,v:.18},
{mot:[0,-9,3,2,-9,0,3,-9,5,3,-9,2,0,-9,-9,-9],w:'triangle',oct:1,v:.17},
{mot:[0,2,4,6,-9,5,3,-9,-9,3,5,-9,6,4,2,0],w:'sine',oct:2,v:.13},
{mot:[0,-9,-9,-9,-9,3,-9,-9,-9,-9,5,-9,-9,-9,-9,-9],w:'sine',oct:1,v:.2}];
/* لكل زعيم: إيقاع طبلة وجهير ولحن وآلة مستقلة */
var BOST=[
{k:'x...x...x...x.x.',b:'x..x..x.x..x..x.',m:[0,-9,2,-9,4,-9,2,0,-9,3,-9,2,0,-9,-9,-9],w:'square',v:.05},
{k:'x..x..x.x..x..x.',b:'x.xx.xx.x.xx.xx.',m:[4,5,4,-9,7,-9,5,4,2,4,2,-9,5,-9,4,2],w:'triangle',v:.17},
{k:'x.....x.x.....x.',b:'x...x...x...x...',m:[6,-9,5,4,-9,-9,5,-9,4,3,-9,-9,2,-9,1,0],w:'sine',v:.2},
{k:'x...x...x...x...',b:'x.x.x.x.x.x.x.x.',m:[0,3,0,4,0,5,0,6,0,5,0,4,0,3,0,2],w:'square',v:.04},
{k:'x.x...x.x.x...x.',b:'xxx.xxx.xxx.xxx.',m:[7,-9,6,-9,4,-9,3,-9,7,-9,8,-9,6,-9,4,-9],w:'sawtooth',v:.06},
{k:'x.......x.......',b:'x.....x.....x...',m:[0,-9,-9,2,-9,-9,1,-9,-9,-9,3,-9,-9,2,-9,-9],w:'triangle',v:.2},
{k:'x..x..x..x..x.x.',b:'x..x..x..x..x...',m:[0,-9,3,3,2,-9,0,-9,5,-9,3,3,2,-9,0,2],w:'sawtooth',v:.07,chain:1},
{k:'x...x...x.......',b:'x...x...x...x...',m:[0,2,4,6,7,6,4,2,2,4,6,7,6,4,2,0],w:'sine',v:.19,mirror:1},
{k:'x.....x...x.....',b:'x...x.x.x...x.x.',m:[0,-9,-9,1,-9,3,-9,-9,5,-9,-9,4,-9,1,-9,-9],w:'triangle',v:.2,king:1},
{k:'x.x.x...x.x.x...',b:'x..x..x.x..x..x.',m:[0,-9,2,-9,4,-9,2,0,0,-9,2,-9,5,-9,4,0],w:'square',v:.05},
{k:'x...x.x.x...x.x.',b:'x.x...x.x.x...x.',m:[2,-9,-9,4,-9,3,-9,-9,2,-9,-9,1,-9,0,-9,-9],w:'sine',v:.2},
{k:'x.......x...x...',b:'x...x...x...x...',m:[6,-9,-9,4,-9,-9,3,-9,1,-9,-9,0,-9,-9,-9,-9],w:'triangle',v:.18}];
MS[6]={r:73.42,s:[0,2,3,5,7,9,10],b:66};MS[7]={r:146.83,s:[0,2,4,6,7,9,11],b:72};MS[8]={r:65.41,s:[0,1,3,6,7,8,11],b:50};
var DECKS=[],MKEY='',XF=2.4;
function mkDeck(key,m,bo,id,reg){var t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.4*SET.vm,t+(bo?.7:XF));g.connect(MG);return{g:g,key:key,m:m,bo:bo,id:id,reg:reg,st:0,nx:t+.08,mi:2,end:0}}
function fadeDeck(d,s){if(d.end)return;var t=AC.currentTime;d.end=t+s;d.g.gain.cancelScheduledValues(t);d.g.gain.setValueAtTime(Math.max(.0001,d.g.gain.value),t);d.g.gain.linearRampToValueAtTime(.0001,t+s)}
function note(d,deg,oct,len,w,v,dl){var f=nf(d.m,deg+oct*d.m.s.length);tn(f,f,len,w,v,dl,d.g);return f}
function deckStep(d,sd,dl){var st=d.st,q=st%16,bar=Math.floor(st/16),m=d.m,root=[0,2,3,1][bar%4]%m.s.length;MU=d.g;
 if(!d.bo){/* استكشاف: بساط + جهير + لحن المنطقة */
  if(q==0){var r=nf(m,root),Ln=sd*16;pd(r,dl,Ln,.15);pd(r*1.5,dl,Ln,.09);pd(r*2,dl,Ln,.1);if(d.reg==8){pd(r*1.414,dl+sd*8,Ln*.6,.05)}}
  if(q%8==0&&d.reg!=8)tn(nf(m,root),0,sd*6,'triangle',.24,dl,d.g);
  var T=REGT[d.reg]||REGT[0],n=T.mot[q],play=bar%4!=3;if(d.reg==7&&bar%2)n=T.mot[15-q];/* المرايا: اللحن معكوساً */
  if(n>-9&&play){var up=d.reg==7&&MIR.ph?1:0;note(d,n+root,T.oct+up,sd*3.6,T.w,T.v,dl);if(d.reg==3||d.reg==7)note(d,n+root,T.oct+up,sd*3,'sine',T.v*.35,dl+sd*1.5)}
  if(d.reg==6){if(q%6==0)ns(.16,.05,'highpass',3000,5200,dl,2,d.g);if(q==0&&bar%2==0)tn(nf(m,root)*.5,0,sd*12,'sawtooth',.07,dl,d.g)}
  if(d.reg==4&&q%4==0)tn(70,45,.16,'sine',.35,dl,d.g);
  if(d.reg==8&&q==8&&bar%2)ns(sd*8,.05,'bandpass',300,900,dl,4,d.g)}
 else{var B_=BOST[d.id]||BOST[0],ph=boss&&boss.id==d.id?boss.phase:0,rr=nf(m,root);
  if(q==0){pd(rr*2,dl,sd*16,.09);pd(rr*3,dl,sd*16,.05);if(ph==2){pd(rr*4,dl,sd*16,.06);pd(rr*4.757,dl,sd*16,.045)}}
  if(B_.k.charAt(q)=='x')tn(150,42,.2,'sine',.85,dl,d.g);if(ph>0&&q%4==2)ns(.05,.13,'highpass',6500,9000,dl,1,d.g);if(ph==2&&(q==4||q==12))ns(.14,.28,'bandpass',1800,700,dl,1,d.g);
  if(B_.b.charAt(q)=='x')tn(rr,rr,sd*.9,'square',.085,dl,d.g);
  var mo=B_.mirror&&bar%2?B_.m[15-q]:B_.m[q];if(mo>-9){note(d,mo+root,1,sd*1.7,B_.w,B_.v,dl);if(ph>0)note(d,mo+root+2,1,sd*1.5,'sine',B_.v*.5,dl);if(ph==2)note(d,mo+root,2,sd*1.2,'triangle',B_.v*.4,dl)}
  if(B_.chain&&q%4==0)ns(.09,.16,'bandpass',4200,2600,dl,6,d.g);
  if(B_.king){if(q==0)tn(rr*.5,rr*.5,sd*10,'sawtooth',.16,dl,d.g);if(q==8&&bar%2)[1,1.189,1.498].forEach(function(z){tn(rr*4*z,0,sd*7,'sine',.05,dl,d.g)})}}
 d.st++}
function mTick(){if(!AC||AC.state!='running')return;var t=AC.currentTime,i,on=(state=='PLAY'||state=='STORY'||state=='VICTORY')&&!paused&&!muted&&SET.vm>0;
 if(!on){if(MKEY){DECKS.forEach(function(d){fadeDeck(d,.5)});MKEY=''}}
 else{var bo=!!(boss&&boss.active&&boss.hp>0),key=(bo?'b'+boss.id:'r'+cur);
  if(key!=MKEY){MKEY=key;DECKS.forEach(function(d){fadeDeck(d,bo?.8:XF)});var m=MS[cur]||MS[0];if(bo)m=bossTune(m,boss.id);DECKS.push(mkDeck(key,m,bo,bo?boss.id:-1,cur))}}
 for(i=DECKS.length-1;i>=0;i--){var d=DECKS[i];if(d.end&&t>d.end+.2){try{d.g.disconnect()}catch(e){}DECKS.splice(i,1);continue}
  var pb=d.bo&&boss?1+.07*boss.phase:1,sd=60/(d.m.b*(d.bo?1.5:1)*pb)/2;if(d.nx<t-.3)d.nx=t+.05;while(d.nx<t+.3&&!(d.end&&d.nx>d.end)){deckStep(d,sd,d.nx-t);d.nx+=sd}}}
function applyVol(){if(!AC)return;var t=AC.currentTime;MG.gain.setTargetAtTime(muted?0:1,t,.02);SG.gain.setTargetAtTime(.6*SET.vs,t,.02);DECKS.forEach(function(d){if(d.end)return;d.g.gain.cancelScheduledValues(t);d.g.gain.setTargetAtTime(.4*SET.vm,t,.05)})}
