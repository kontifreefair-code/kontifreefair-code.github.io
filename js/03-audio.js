/* Hollow Runner — الصوت المولّد والمؤثرات */
/* ===== AUDIO (Web Audio – synthesized, no files) ===== */
var AC=null,MG=null,MU=null,SG=null,NB=null,cT=0,cN=0;
function aInit(){if(AC)return;var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
try{AC=new C()}catch(e){AC=null;return}
MG=AC.createGain();MG.gain.value=muted?0:1;var cp=AC.createDynamicsCompressor();MG.connect(cp);cp.connect(AC.destination);
SG=AC.createGain();SG.gain.value=.6*SET.vs;SG.connect(MG);
var n=AC.sampleRate,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;NB=b;
var s=AC.createBufferSource();s.buffer=AC.createBuffer(1,1,22050);s.connect(AC.destination);s.start(0)}
function aUnlock(){aInit();if(AC&&AC.state!='running'&&AC.state!='closed'){var p=AC.resume();if(p&&p.catch)p.catch(function(){})}}
['touchstart','touchend','mousedown','keydown','click'].forEach(function(n){addEventListener(n,aUnlock,true)});
document.addEventListener('visibilitychange',function(){if(!AC)return;if(document.hidden){AC.suspend()}else aUnlock()});
function tn(f0,f1,d,ty,v,dl,out){if(!out){var pm=.97+Math.random()*.06;f0*=pm;if(f1)f1*=pm}
 var t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);
if(f1&&f1!=f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
o.connect(g);g.connect(out||SG);o.start(t);o.stop(t+d+.03)}
function ns(d,v,ft,f0,f1,dl,q,out){var t=AC.currentTime+(dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type=ft;f.Q.value=q||1;
f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);
s.connect(f);f.connect(g);g.connect(out||SG);s.start(t,Math.random()*.5);s.stop(t+d+.03)}
function pd(f,dl,d,v){var t=AC.currentTime+dl,o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*1.004;fl.type='lowpass';fl.frequency.value=1100;
g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.linearRampToValueAtTime(v*.7,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d);
o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(MU);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
function arp(fs,gap,ty,v,d){for(var i=0;i<fs.length;i++)tn(fs[i],0,d||.3,ty||'triangle',v||.25,i*gap)}
function sfx(n,a){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;switch(n){
 case'horn':tn(73,71,1.5,'sawtooth',.3);tn(110,108,1.5,'sawtooth',.16,.05);ns(1.3,.12,'lowpass',500,200);break;
 case'vent':ns(.9,.22,'bandpass',900,2600,0,.7);break;
 case'mirrorflip':arp([2093,1568,1047,1568,2093],.035,'sine',.12,.3);ns(.2,.22,'highpass',4000,9000);break;
 case'ult':tn(65,130,.7,'sawtooth',.35);ns(.8,.5,'bandpass',400,4200,0,.8);arp([392,587,784,1175],.07,'triangle',.24,.6);break;
 case'king':tn(48,30,2,'sawtooth',.5);tn(72,45,1.8,'square',.16,.1);[196,233,294].forEach(function(f){tn(f,f*.97,1.9,'sine',.12,.25)});break;
 case'void':tn(300,40,.9,'sine',.4);ns(.9,.35,'bandpass',2400,200,0,2);break;
 case'die_div':sfxPlain('die_j');break;case'die_hrp':sfxPlain('die_h');break;case'die_mir':sfxPlain('s_mirror');sfxPlain('die_k');break;case'die_eye':sfxPlain('die_g');break;case'die_hal':sfxPlain('die_h');break;
 default:sfxPlain(n,a)}}
/* أصوات x_ الخاصة بالحركات، وما سواها يمر بمانع التكرار */
function sfxPlain(n,a){if(n.slice(0,2)=='x_')sfxMoves(n);else sfxExtended(n,a)}
function sfxClassic(n,a){if(!AC||muted||AC.state!='running')return;var t=AC.currentTime,i;
switch(n){
case'slash':ns(.15,.5,'bandpass',1200,3800,0,1.2);tn(420,140,.12,'sawtooth',.07);break;
case'hit':ns(.09,.65,'lowpass',3200,300,0,1);tn(190,55,.12,'square',.3);break;
case'kill':tn(320,70,.28,'triangle',.45);ns(.22,.45,'lowpass',2200,200,0,1);tn(900,1600,.14,'sine',.14,.05);break;
case'jump':tn(260,560,.13,'sine',.28);break;
case'djump':tn(420,900,.16,'sine',.24);ns(.12,.12,'highpass',2500,6000);break;
case'dash':ns(.2,.5,'bandpass',700,2600,0,.9);tn(300,120,.15,'sawtooth',.05);break;
case'land':ns(.07,.28,'lowpass',700,150);tn(130,55,.09,'sine',.3);break;
case'step':ns(.04,.07+Math.random()*.03,'lowpass',400+Math.random()*300,150);break;
case'hurt':tn(320,55,.38,'sawtooth',.4);ns(.28,.55,'lowpass',1800,150);tn(90,40,.3,'sine',.5);break;
case'over':[392,330,262,196].forEach(function(f,k){tn(f,f*.97,.5,'triangle',.3,k*.24)});tn(65,40,1.3,'sine',.5,.2);ns(1,.2,'lowpass',600,60,.2);break;
case'coin':if(t-cT>.9)cN=0;cT=t;var f=1318*Math.pow(1.06,Math.min(cN++,7));tn(f,f,.09,'sine',.22);tn(f*1.5,f*1.5,.16,'sine',.18,.065);break;
case'charge':tn(260+(a||0)*7,330+(a||0)*9,.14,'sine',.18);break;
case'heal':arp([523,659,784,1047,1319],.07,'triangle',.28,.4);ns(.6,.1,'highpass',5000,9000);break;
case'cast':ns(.38,.5,'bandpass',500,2800,0,1);tn(180,900,.3,'sawtooth',.14);tn(600,1200,.25,'sine',.14,.05);break;
case'pad':tn(180,720,.28,'sine',.4);tn(360,1100,.2,'triangle',.18,.04);break;
case'pogo':tn(320,720,.1,'sine',.3);ns(.06,.2,'bandpass',2000,3000);break;
case'warn':tn(880,880,.1,'square',.12);tn(880,880,.1,'square',.12,.17);break;
case'beam':ns(.6,.6,'bandpass',3200,700,0,.8);tn(120,100,.6,'sawtooth',.28);tn(60,50,.6,'sine',.5);break;
case'bossstart':tn(75,38,1.5,'sawtooth',.5);tn(55,40,1.2,'sine',.7);ns(1.2,.4,'lowpass',1400,80,0,1);tn(90,50,.5,'square',.25,.6);break;
case'wave':tn(95,35,.35,'sine',.7);ns(.25,.5,'lowpass',1500,120);break;
case'shot':tn(760,300,.22,'square',.12);ns(.15,.18,'bandpass',1500,500);break;
case'bossdie':ns(1.6,.9,'lowpass',3500,60,0,1);tn(140,28,1.4,'sine',.8);tn(220,50,1,'sawtooth',.25);arp([392,523,659,784,1047],.13,'triangle',.25,.6);break;
case'clear':arp([523,659,784,1047,1319,1568],.11,'triangle',.3,.5);tn(131,131,1.1,'sine',.25,.1);break;
case'win':arp([392,523,659,784,1047,784,1047,1319],.15,'triangle',.3,.6);tn(131,131,2,'sine',.3);tn(196,196,2,'sine',.2,.4);tn(262,262,2.2,'sine',.2,.9);break;
case'start':tn(330,660,.2,'sine',.3);tn(660,990,.3,'sine',.25,.1);break;
case'blip':tn(700,1000,.09,'sine',.25);break}}
/* music: slow generative ambience per level, faster battle loop for bosses */
var MS=[{r:110,s:[0,3,5,7,10],b:68},{r:98,s:[0,2,3,7,9],b:84},{r:123.47,s:[0,2,3,5,7,8,10],b:62},{r:92.5,s:[0,1,3,5,7,8,10],b:76},{r:87.31,s:[0,2,3,5,7,8,11],b:90}];
function nf(m,i){var n=m.s.length,o=Math.floor(i/n),k=((i%n)+n)%n;return m.r*Math.pow(2,(m.s[k]+12*o)/12)}

/* المناطق ونصوص القصة والسجلات من اللعبة الأصلية */
