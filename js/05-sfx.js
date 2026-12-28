/* Hollow Runner — توسعة المؤثرات */
/* ===== توسعة الصوت: سلاح/عدو/زعيم/منطقة/أحداث ===== */
MS.push({r:82.41,s:[0,2,3,6,7,10],b:72},{r:130.81,s:[0,2,4,6,7,9,11],b:66},{r:103.83,s:[0,1,4,5,7,8,11],b:80},{r:77.78,s:[0,1,3,6,8,10],b:58});
function bossTune(m,id){var k=1+((id*5)%7-3)*.035;return{r:m.r*k,s:m.s,b:m.b+(id%4)*7}}
var lastSfx={};
function sfxExtended(n,a){if(!AC||muted||AC.state!='running'||SET.vs<=0)return;var now=AC.currentTime;if(lastSfx[n]&&now-lastSfx[n]<.035)return;lastSfx[n]=now;
 switch(n){
 case's_swift':ns(.09,.4,'highpass',2600,7000);tn(700,300,.08,'triangle',.08);break;
 case's_heavy':ns(.26,.6,'lowpass',1400,200);tn(150,60,.24,'sawtooth',.16);break;
 case's_soul':ns(.16,.3,'bandpass',900,3000);tn(520,1040,.18,'sine',.16);tn(780,1560,.14,'sine',.08,.03);break;
 case's_needle':tn(1300,500,.1,'sawtooth',.07);ns(.12,.35,'bandpass',3500,1800,0,3);break;
 case's_fang':ns(.06,.35,'highpass',4000,8000);tn(1500,900,.05,'square',.06);tn(1900,1200,.05,'square',.05,.04);break;
 case's_anchor':tn(80,35,.4,'sine',.6);ns(.35,.6,'lowpass',900,90);tn(200,90,.2,'square',.12,.05);break;
 case's_sun':ns(.22,.5,'bandpass',600,2400);tn(330,110,.2,'sawtooth',.14);break;
 case's_mirror':tn(1760,1760,.12,'sine',.12);tn(2637,2637,.16,'sine',.08,.02);ns(.1,.25,'highpass',3000,9000);break;
 case's_silence':tn(196,98,.3,'triangle',.3);ns(.18,.3,'bandpass',400,4000);tn(1175,587,.2,'sine',.1,.04);break;
 case's_nova':tn(150,600,.35,'sine',.35);ns(.4,.45,'bandpass',300,2500);break;
 case's_spikes':[0,.06,.12,.18].forEach(function(d){ns(.09,.4,'lowpass',2000,200,d);tn(120,70,.1,'square',.14,d)});break;
 case's_blades':arp([880,1109,1319],.05,'sawtooth',.07,.18);break;
 case's_rain':arp([1568,1319,1047,880],.06,'sine',.18,.3);break;
 case'parry':tn(1800,1800,.18,'square',.16);tn(2400,2400,.3,'sine',.22,.01);ns(.08,.5,'highpass',5000,8000);break;
 case'parryswing':ns(.07,.18,'highpass',1800,4000);break;
 case'block':tn(300,200,.1,'square',.18);ns(.05,.3,'highpass',3000,3000);break;
 case'perfect':arp([1047,1568,2093],.05,'sine',.2,.35);break;
 case'charged':tn(600,1400,.2,'sine',.2);break;
 case'break':ns(.5,.8,'lowpass',2500,100);tn(100,40,.4,'square',.25);break;
 case'chest':arp([523,784,1047,1568],.08,'triangle',.25,.35);ns(.12,.3,'lowpass',900,300);break;
 case'secret':arp([659,831,988,1319,1661],.12,'sine',.22,.6);break;
 case'quest':arp([523,659,784,659,1047],.1,'triangle',.26,.35);break;
 case'quest_new':arp([440,554,659],.09,'triangle',.2,.3);break;
 case'quest_step':arp([659,880],.08,'sine',.2,.25);break;
 case'levelup':arp([392,494,587,784,988,1175],.07,'triangle',.3,.45);break;
 case'ach':arp([784,988,1175,1568],.09,'sine',.2,.4);break;
 case'legend':arp([262,392,523,659,784,1047],.12,'triangle',.3,.8);tn(65,65,1.2,'sine',.4);break;
 case'pickup':tn(880,1320,.1,'sine',.2);break;
 case'buy':tn(988,988,.07,'square',.1);tn(1319,1319,.12,'square',.1,.07);break;
 case'anvil':tn(1200,1180,.25,'square',.14);tn(1210,1190,.25,'square',.14,.18);ns(.05,.6,'highpass',3000,3000,.18);break;
 case'equip':ns(.1,.25,'bandpass',1500,600);tn(440,660,.1,'sine',.18);break;
 case'skill':arp([440,660,880,1320],.06,'sine',.22,.3);break;
 case'bench':arp([392,494,587],.18,'sine',.2,.9);break;
 case'travel':ns(.6,.3,'bandpass',300,3000);arp([523,784,1047],.1,'sine',.2,.4);break;
 case'talk':tn(520,620,.07,'triangle',.18);tn(440,500,.07,'triangle',.16,.09);break;
 case'deny':tn(180,140,.16,'square',.14);break;
 case'combo':arp([784,1047,1319],.05,'square',.1,.15);break;
 case'ui':tn(900,1100,.04,'sine',.12);break;
 case'e_shot':tn(600,240,.18,'square',.09);break;
 case'e_heavy':tn(110,70,.25,'sawtooth',.2);break;
 case'e_jump':tn(200,420,.12,'square',.07);break;
 case'e_spore':ns(.25,.3,'lowpass',800,200);tn(160,110,.2,'sine',.25);break;
 case'e_ghost':tn(900,300,.4,'sine',.1);tn(915,310,.4,'sine',.1);break;
 default:
  if(n.indexOf('die_')==0){var t=n.slice(4),f={w:240,f:700,r:420,h:130,j:520,c:110,b:300,s:180,t:260,g:900,k:200,m:640,l:480,moth:1200}[t]||300;tn(f,f*.35,.22,t=='f'||t=='g'||t=='moth'?'sine':t=='h'||t=='c'||t=='s'?'sawtooth':'square',.12,.03);ns(.1,.2,'bandpass',f*3,f);return}
  if(n.indexOf('roar_')==0){var k=+n.slice(5),b=[55,180,130,95,70,48][k]||70;tn(b*1.6,b*.6,.9,k==1||k==2?'triangle':'sawtooth',.3);tn(b*2.4,b,.6,'square',.1,.12);ns(.9,.35,'bandpass',b*12,b*3,0,k==3?6:1);return}
  if(n.indexOf('amb_')==0){var r=+n.slice(4),m=MS[r]||MS[0];arp([m.r*2,m.r*3,m.r*4],.22,r==3||r==7?'sine':'triangle',.16,.9);return}
  sfxClassic(n,a)}}
Bus.on('levelup',function(e){sfx('levelup');toast('⬆ المستوى '+e.l+' — حصلت على نقاط تطوير','#ffe9a8')});
Bus.on('region',function(e){sfx('amb_'+e.r)});

function toggleMute(){muted=!muted;Store.set('hr_mute',muted?'1':'0');aUnlock();applyVol();if(!muted)sfx('blip')}
