/* يفحص في كل منطقة من ٢ إلى ٦: الآلية الأساسية، الساحة، مدخل قاعة الزعيم، السر العمودي */
const path=require('path'),bot=require('./bot.js');
const out=process.argv[2]||require('os').tmpdir(),only=process.argv[3];
(async()=>{const g=await bot(path.join(__dirname,'..')),p=g.page;const ev=f=>p.evaluate(f),shot=n=>p.screenshot({path:`${out}/${n}.png`});
const test=async(name,f)=>{if(only&&!name.startsWith(only))return;try{console.log(name,await ev(f))}catch(e){console.log(name,'ERR',String(e).slice(0,300))}await shot(name)};
/* ساحات الموجات: تُغلق، وكل الموجات تظهر، ثم تُفتح */
const WAVE=r=>`(()=>{const w=MX.waves[${r}];delete SV.flags['waves${r}'];w.n=-1;TP(${r},(w.x0+w.x1)/2,900);const seen=[];for(let f=0;f<1400&&w.n<9;f++){P.iv=50;cur=${r};const e=ens.filter(e=>e.event=='wave');if(e.length&&!seen[w.n])seen[w.n]=e.length;if(f%80==79)ens=ens.filter(e=>e.event!='wave');F1()}return 'waves '+seen.join(',')+' end='+w.n+' open='+!w.gate.active})()`;
const BOSSIN=(r,pts)=>`(()=>{delete SV.bosses[${r}];TP(${r},${pts[0][0]},${pts[0][1]});const res=PATH(${JSON.stringify(pts.slice(1))});F1(5);const ok=boss&&boss.id==${r};const s=res+' boss='+!!ok;return s})()`;
const END=`(()=>{endArena();ens.length=0;return ''})()`;
/* ٢ */
/* الكروم: نجرّب كل لحظة إفلات ونحسب نسبة النجاح (سماحة التوقيت) */
await test('r1-vines',()=>{const V=()=>MX.vines.filter(v=>v.reg==1);
 const rate=from=>{let ok=0,n=0;for(let d=2;d<=186;d+=4){TP(1,3640,900);const v=V()[from];v.cd=0;MX.vine=v;F1(d);K('ArrowLeft',1);K('Space',1);n++;for(let f=0;f<110;f++){ens.length=0;F1();if(f==14)K('Space',0);if(f==24&&!MX.vine)K('Space',1);if(MX.vine&&MX.vine!==v){ok++;break}if(f>4&&P.g){if(L_()[0]<3010)ok++;break}if(L_()[1]>990)break}K('Space',0);K('ArrowLeft',0)}return Math.round(ok*100/n)+'%'};
 return 'vine1→vine2 '+rate(1)+', vine2→other side '+rate(2)});
/* قفزة إلى فم النبتة */
await test('r1-plants',()=>{const HOP=x=>{const dir=P.x+12<x?'ArrowRight':'ArrowLeft';K(dir,1);let f=0;const d0=dir=='ArrowRight'?-1:1;for(;f<120&&Math.abs(P.x+12-x)>75;f++){ens.length=0;F1()}K('Space',1);for(f=0;f<90&&!MX.hold;f++){ens.length=0;if(Math.abs(P.x+12-x)<8)K(dir,0);if(f==24)K('Space',0);F1()}const caught=!!MX.hold;['Space',dir].forEach(k=>K(k,0));return caught};
 const rest=y=>{for(let f=0;f<200;f++){ens.length=0;F1();if(P.g&&Math.abs(L_()[1]-y)<4&&!MX.hold)break}return L_()+''};
 TP(1,4680,900);GO(4440,900);const walked=!MX.hold;const a=HOP(4560),l1=rest(610);const b=HOP(4690),l2=rest(320);GO(4545,320);return 'walk-past='+walked+' jump1='+a+' '+l1+' jump2='+b+' '+l2+' near='+(findNear()||{o:{}}).o.id});
await test('r1-lever',()=>{delete SV.flags.root1;TP(1,2900,900);const n=findNear();n&&n.o.fn&&n.o.fn();F1(5);return (n&&n.l)+' bridge='+!MX.bridges.find(b=>b.reg==1).off+' walk '+GO(3600,900,{max:300})});
await test('r1-waves',new Function('return '+WAVE(1)));
await test('r1-boss',new Function('return '+BOSSIN(1,[[885,900],[885,805],[1005,710],[885,615],[1005,520],[1260,480]])));await ev(END);
/* ٣ */
await test('r2-lift',()=>{TP(2,900,900);GO(1010,900);for(let f=0;f<200;f++){F1();ens.length=0}const a=L_();return 'lift top '+a+' balcony '+GO(1150,660)});
await test('r2-wheels',()=>{TP(2,2700,900);let f=0,j=-99,lowest=0;
 for(;f<1500&&!(P.g&&L_()[0]>3470);f++){ens.length=0;const [x,y]=L_();lowest=Math.max(lowest,y);const ps=MX.wheels.filter(w=>w.reg==2).flatMap(w=>w.p);
  if(P.g){/* الهدف: أبعد مجداف في المتناول، وإلا الانتظار */
   let t=null;for(const s of ps){const fx=s.x+45-rox(2),fy=s.y-roy(2);if(P.onMover!==s&&fx>x+50&&fx<x+230&&fy>y-170&&fy<y+120&&(!t||fx>t.x+45-rox(2)))t=s}
   if(x>3250&&!t){K('Space',1);j=f;window.__t=null}else if(t){K('Space',1);j=f;window.__t=t}
   else{window.__t=P.onMover}}
  const tx=window.__t?window.__t.x+45:rox(2)+(x>3250?3600:2745);K('ArrowRight',tx-(P.x+12)>8);K('ArrowLeft',tx-(P.x+12)<-8);
  if(f==j+22)K('Space',0);if(f==j+24&&!P.g)K('Space',1);if(f==j+44)K('Space',0);F1()}
 ['Space','ArrowLeft','ArrowRight'].forEach(k=>K(k,0));return 'end '+L_()+' hp='+P.hp+'/'+P.mh+' frames='+f+' lowest='+lowest});
await test('r2-ride',()=>{delete SV.flags.ride2;delete SV.bosses[2];TP(2,3640,900);const a=GO(3840,900);let w=0,max=0;for(let f=0;f<800&&L_()[1]>420;f++){P.iv=50;max=Math.max(max,ens.filter(e=>e.event=='ride').length);if(f%120==119)ens=ens.filter(e=>e.event!='ride');F1()}for(let f=0;f<60;f++)F1();ens.length=0;return a+' top '+L_()+' maxfoes='+max+' flag='+F('ride2')+' into arena '+GO(4150,420)+' boss='+(boss&&boss.id)});await ev(END);
await test('r2-chain',()=>{TP(2,3560,900);K('ArrowUp',1);let f=0;for(;f<200;f++){ens.length=0;F1();if(L_()[1]<=215)break}K('ArrowUp',0);const a=L_();return 'top '+a+' nook '+GO(3450,210,{jump:1})+' near='+(findNear()||{o:{}}).o.id});
/* ٤ */
await test('r3-cart1',()=>{TP(3,2560,900);const a=GO(2650,870);let f=0;const c=MX.carts[0];for(;f<300&&c.d<c.L;f++){ens.length=0;if(L_()[0]>2820&&L_()[0]<2850&&P.g){K('Space',1)}if(!P.g&&f%3==0){}F1();if(P.vy>0)K('Space',0)}return a+' end '+L_()+' d='+Math.round(c.d)+'/'+Math.round(c.L)+' hp='+P.hp});
await test('r3-cart2',()=>{delete SV.flags.rail3;TP(3,3180,900);const c=MX.carts[1];c.d=0;c.st=0;const a=GO(3255,868);let f=0,hp=P.hp,j=0,air=0;const th=[3573,3843,4073];
 for(;f<500&&c.d<c.L;f++){ens.length=0;const x=L_()[0];if(P.g&&th.some(t=>t-x>35&&t-x<75)){K('Space',1);j=f}if(j&&f-j==22)K('Space',0);if(j&&f-j==24&&!P.g)K('Space',1);if(j&&f-j==40)K('Space',0);F1()}K('Space',0);F1(10);return a+' end '+L_()+' hp='+P.hp+'/'+hp+' land '+GO(4420,900)});
await test('r3-lift',()=>{TP(3,4600,900);GO(4715,900);for(let f=0;f<420;f++){ens.length=0;F1()}const a=L_();return 'top '+a+' nook '+GO(4600,280)+' near='+(findNear()||{o:{}}).o.id});
await test('r3-waves',new Function('return '+WAVE(3)));
await test('r3-boss',new Function('return '+BOSSIN(3,[[4320,900],[4320,805],[4430,710],[4320,615],[4430,520],[4150,500]])));await ev(END);
/* ٥ */
await test('r4-flare',()=>{delete SV.bosses[4];delete SV.flags.shade4;const run=x=>{TP(4,x,900);while(fc%480!=300){P.iv=60;F1()}P.hp=P.mh;P.iv=0;const h=P.hp,log=[];for(let f=0;f<150;f++){ens.length=0;zones.length=0;const b=P.hp;F1();if(P.hp<b)log.push(f+'@'+L_())}return (h-P.hp)+'['+log+']'};const open=run(1620),sh=run(1400);return 'damage in open='+open+' in shade='+sh});
await test('r4-vent',()=>{TP(4,4560,900);GO(4678,900,{max:60});let min=900;K('Space',0);for(let f=0;f<900;f++){ens.length=0;P.iv=60;const [x,y]=L_();min=Math.min(min,y);K('ArrowRight',x<4670);K('ArrowLeft',x>4686);const v=VENTS.find(v=>v.reg==4);K('Space',v.live&&y>420);F1();if(y<=430)break}K('Space',0);const a=GO(4600,470);return 'rose to '+min+' nook '+a+' near='+(findNear()||{o:{}}).o.id});
await test('r4-waves',new Function('return '+WAVE(4)));
await test('r4-boss',new Function('return '+BOSSIN(4,[[3565,900],[3565,805],[3685,710],[3565,615],[3685,520],[3920,470]])));await ev(END);
/* ٦ */
await test('r5-teach',()=>{MX.ring={};TP(5,1090,900);K('KeyZ',1);F1(3);K('KeyZ',0);F1(20);const rung=MX.ring[1]>0;return 'rung='+rung+' '+PATH([[1235,800],[1375,710],[1540,620]])});
await test('r5-bridge',()=>{delete SV.flags.bell5;MX.ring={};MX.bells.forEach(b=>b.cd=0);TP(5,2760,900);K('ArrowRight',1);F1(3);K('ArrowRight',0);F1(8);K('KeyZ',1);F1(3);K('KeyZ',0);F1(20);const rung=MX.ring[2]>0,t=MX.ring[2];return 'rung='+rung+' '+PATH([[2920,880],[3070,880],[3220,880],[3380,880],[3580,900]])+' left='+MX.ring[2]});
await test('r5-nook',()=>{MX.ring={};TP(5,4680,900);P.d=1;F1(40);K('KeyZ',1);F1(3);K('KeyZ',0);F1(20);if(!(MX.ring[4]>0))return 'dbg '+[state,!!P.act,P.d,hs,P.atk,UI.cur,L_(),MX.bells.filter(b=>b.grp==4).map(b=>b.cd),ens.length];return 'rung='+(MX.ring[4]>0)+' '+PATH([[4685,800],[4605,710],[4705,620],[4615,530],[4705,440],[4605,360],[4690,280]])+' near='+(findNear()||{o:{}}).o.id});
await test('r5-waves',new Function('return '+WAVE(5)));
await test('r5-boss',new Function('return '+BOSSIN(5,[[3605,900],[3605,805],[3725,710],[3605,615],[3725,520],[3970,490]])));await ev(END);
console.log('errors',g.errors.slice(0,5));await g.close()})().catch(e=>{console.log(String(e.stack).slice(0,900));process.exit(1)});
