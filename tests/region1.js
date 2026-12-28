/* لاعب آلي يختبر آليات المنطقة الأولى */
const {open}=require('./env.js');const out=process.argv[2]||require('os').tmpdir();
(async()=>{const g=await open(require('path').join(__dirname,'..'),{scale:2}),p=g.page;
const ev=f=>p.evaluate(f);const shot=n=>p.screenshot({path:`${out}/r0-${n}.png`});
await ev(()=>{window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c=='Space'?' ':c,bubbles:true}));window.F1=n=>{for(let i=0;i<(n||1);i++)__frame()}});
await p.getByText('لعبة جديدة').click();await p.getByText('ابدأ هنا').first().click();
for(let i=0;i<40&&await p.locator('.story').count();i++)await p.locator('.story').click();
await ev(()=>{SV.tut=99;F1(5)});
const tp=(x,y)=>p.evaluate(([x,y])=>{UI.close&&UI.cur&&HRT.close();teleport(rox(0)+x,roy(0)+y);ens=ens.filter(e=>Math.abs(e.x-rox(0)-x)>700);F1(40)},[x,y]);
/* ١: المطاردة */
const chase=async(walk)=>{await tp(2460,900);return p.evaluate(walk=>{const log=[];let hp=P.hp,f=0,jf=0;K('ArrowRight',1);
  for(;f<600;f++){const px=P.x+12-rox(0);ens.length=0;
   if(P.g&&floorBelow(P.x+P.w+14,P.y+P.h-4,20)>1e8){K('Space',1);jf=f}if(jf&&f-jf==24){K('Space',0)}
   if(walk&&CH0.st==1){K('ArrowRight',0)}F1();
   if(f%20==0)log.push([f,Math.round(P.x+12-rox(0)),Math.round(P.y+P.h-roy(0)),CH0.st,Math.round(CH0.front),P.hp]);
   if(CH0.st==2||(walk&&P.hp<hp))break}
  K('ArrowRight',0);K('Space',0);return{frames:f,st:CH0.st,hp:P.hp,x:Math.round(P.x-rox(0)),log:log.slice(-6)}},walk)};
console.log('run',JSON.stringify(await chase(false)));
await ev(()=>{F1(20)});await shot('after-chase');
console.log('lever',await ev(()=>{teleport(rox(0)+3302,roy(0)+900);F1(30);const n=findNear();if(n&&n.l=='أنزل الجسر'){n.o.fn();F1(5);return 'ok, spans up: '+bridge0().filter(s=>!s.off).length+'/7'}return n&&n.l}));
await ev(()=>{delete SV.flags.bridge0;resetBridge0();P.hp=P.mh});
console.log('idle-walk (stop on bridge)',JSON.stringify(await chase(true)));
await ev(()=>{P.hp=P.mh;resetBridge0()});
/* لقطة أثناء المطاردة */
await tp(2460,900);await ev(()=>{K('ArrowRight',1);let j=0;for(let i=0;i<75;i++){ens.length=0;if(P.g&&floorBelow(P.x+P.w+14,P.y+P.h-4,20)>1e8){K('Space',1);j=i}if(i-j==24)K('Space',0);F1()}K('ArrowRight',0);K('Space',0)});await shot('chase');
/* ٢: الموجات */
await ev(()=>{resetBridge0();setFlag('bridge0');P.hp=P.mh});await tp(4050,900);
console.log('waves',await ev(()=>{const r=['n='+WV0.n+' active='+WV0.active];let seen={};for(let f=0;f<900&&WV0.n<9;f++){P.iv=50;const e=ens.filter(e=>e.event=='wave0');if(WV0.n>=0&&e.length&&!seen[WV0.n]){seen[WV0.n]=1;F1(20);r.push('wave'+WV0.n+': '+e.map(q=>q.t+'@'+Math.round(q.x-rox(0))+','+Math.round(q.y+q.h-roy(0))).join(' '));window.__w=WV0.n}
   if(seen[WV0.n]&&f%90==89)ens.forEach(e=>{if(e.event=='wave0')e.hp=0}),ens=ens.filter(e=>!(e.event=='wave0'&&e.hp<=0));F1()}r.push('end n='+WV0.n+' flag='+F('waves0')+' walls='+WV0.active);return r.join('\n')}));
await ev(()=>{delete SV.flags.waves0;WV0.n=-1;P.hp=P.mh});await tp(4050,900);await ev(()=>{for(let i=0;i<110;i++){P.iv=50;F1()}});await shot('waves');
await ev(()=>{endWaves0(true)});
/* ٣: المسار السري بالقفز فقط */
console.log('secret',await ev(()=>{const spots=[[4695,795],[4615,690],[4705,585],[4615,480],[4700,375],[4610,285]];teleport(rox(0)+4560,roy(0)+900);F1(30);let res=[];for(const [x,y] of spots){let f=0,air=0;for(;f<150;f++){const dx=rox(0)+x-(P.x+12);K('ArrowRight',dx>8);K('ArrowLeft',dx<-8);if(f==1)K('Space',1);if(f==22)K('Space',0);if(f==24&&!P.g)K('Space',1);if(f==44)K('Space',0);ens.length=0;F1();if(f>8&&P.g&&Math.abs(P.y+P.h-roy(0)-y)<3)break}['Space','ArrowRight','ArrowLeft'].forEach(k=>K(k,0));F1(3);res.push(y+':'+(f<150?'ok':'FAIL '+Math.round(P.y+P.h-roy(0))))}
  teleport(rox(0)+4525,roy(0)+285);F1(10);const n=findNear();return res.join(' ')+' | near='+(n&&n.k+' '+n.o.id)}));
await shot('secret');
await tp(1150,900);await ev(()=>F1(60));await shot('lesson');
await tp(2420,900);await ev(()=>{ens.length=0;F1(60)});await shot('tower');
console.log('errors',g.errors.slice(0,5));await g.close()})().catch(e=>{console.log(String(e.stack).slice(0,900));process.exit(1)});
