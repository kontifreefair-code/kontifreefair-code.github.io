/* Hollow Runner — رسم العالم والأعداء */
/* ===== RENDER: العالم (يعيد استخدام رسم اللعبة الأصلية) ===== */
EP.push(["#c8683a","#1f0c06"],["#3fc4ba","#062024"],["#8d6bd6","#120a24"]);
var PATS={},fadeR=0,fadeT=0,lastR=0;
function patFor(i){if(!PATS[i]){var s=cur;cur=i;PATS[i]=mkPat(L[i]);cur=s}return PATS[i]}
var vis={x:0,y:0,w:0,h:0};
function onScreen(x,y,w,h){return x+w>vis.x&&x<vis.x+vis.w&&y+h>vis.y&&y<vis.y+vis.h}
function drawBG(r){var c=L[r],i,j,g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c.a);g.addColorStop(1,c.b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.scale(S,S);var saveG=370;
 if(c.orb){var ox=VW*.68-((cam*.02)%200),oy=120;glow(ox,oy,300,c.orb,.35);if(QLV<2){ctx.save();ctx.translate(ox,oy);ctx.rotate(fc*.002);ctx.globalCompositeOperation="lighter";ctx.fillStyle=c.orb;ctx.globalAlpha=.07;for(j=0;j<12;j++){ctx.rotate(.5236);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(500,-30);ctx.lineTo(500,30);ctx.fill()}ctx.restore()}ctx.fillStyle=c.orb;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(ox,oy,r==4?54:34,0,6.3);ctx.fill();ctx.globalAlpha=1}
 if(r!=4){ctx.fillStyle="#fff";for(i=0;i<(QLV?30:70);i++){ctx.globalAlpha=.3+.4*Math.abs(Math.sin(fc*.03+i*1.7));ctx.fillRect((i*97)%VW,(i*53)%230,i%4?1:1.8,i%4?1:1.8)}ctx.globalAlpha=1}
 if(!bgl(r)){ridge(.05,310,130,c.m,r,.4);if(QLV<2)fogb(150,200,.1,c.c);ridge(.12,340,100,c.m,r*2+1,.55);if(QLV<2)fogb(200,170,.12,c.e);ridge(.22,365,80,c.f,r*3+2,.8)}
 ctx.fillStyle=c.f;for(i=-1;i<VW/70+2;i++){var sx=i*70-((cam*.2)%70),hh=40+((i*37)%5+5)*14;ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx+40,0);ctx.lineTo(sx+20,hh);ctx.fill()}
 var R=rng(r*977+13);
 ctx.fillStyle=c.f;var off=cam*.4,first=Math.floor(off/190)-1;for(i=first;i<first+VW/190+3;i++){var R2=rng(r*131+i*7+999),h=90+R2()*150,w=22+R2()*26,x=i*190+R2()*80-off;sil(c.k,x,saveG+10,h*.8,w*.8)}
 off=cam*.7;first=Math.floor(off/230)-1;ctx.fillStyle=c.m;for(i=first;i<first+VW/230+3;i++){var R3=rng(r*53+i*11+7),h2=90+R3()*150,w2=22+R3()*26,x2=i*230+R3()*90-off;sil(c.k,x2,saveG+10,h2,w2);if(R3()<.5&&(c.k=='lamp'||c.k=='crystal')){glow(x2+w2*.15,saveG-h2*.8,50,c.c,.22);ctx.fillStyle=c.m}}
 var fg=ctx.createLinearGradient(0,saveG-120,0,saveG+90);fg.addColorStop(0,"rgba(0,0,0,0)");fg.addColorStop(1,c.b);ctx.fillStyle=fg;ctx.fillRect(0,saveG-120,VW,210);
 ctx.restore()}
function drawSolid(p){if(!drawSpecialSolid(p))drawPlainSolid(p)}
function drawPlainSolid(p){var c=L[p.reg],j,i;if(p.t=='door'){if(p.arena.active){ctx.fillStyle=c.e;ctx.globalAlpha=.55+.2*Math.sin(fc*.2);ctx.fillRect(p.x+8,p.y,p.w-16,p.h);ctx.globalAlpha=1;glow(p.x+15,p.y+p.h/2,90,c.c,.5)}return}
 if(p.t=='gate'){if(gateOpen(p.req)){ctx.fillStyle=c.e;ctx.globalAlpha=.2;ctx.fillRect(p.x,p.y,4,p.h);ctx.fillRect(p.x+p.w-4,p.y,4,p.h);ctx.globalAlpha=1;return}ctx.fillStyle='#0c1020';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle=c.c;ctx.lineWidth=2;if(p.w>p.h){for(i=p.x+10;i<p.x+p.w;i+=22){ctx.beginPath();ctx.moveTo(i,p.y);ctx.lineTo(i,p.y+p.h);ctx.stroke()}}else for(i=p.y+12;i<p.y+p.h;i+=22){ctx.beginPath();ctx.moveTo(p.x,i);ctx.lineTo(p.x+p.w,i);ctx.stroke()}mask(p.x+p.w/2,p.y+p.h/2,11,true);glow(p.x+p.w/2,p.y+p.h/2,60,c.e,.4);return}
 if(p.t=='barrier'){ctx.globalAlpha=.55+.25*Math.sin(fc*.12);var g=ctx.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,'rgba(160,90,255,0)');g.addColorStop(.5,'#b47bff');g.addColorStop(1,'rgba(160,90,255,0)');ctx.fillStyle=g;ctx.fillRect(p.x-6,p.y,p.w+12,p.h);ctx.globalAlpha=1;return}
 if(p.t=='break'){if(SV.broken[p.id])return;ctx.fillStyle=patFor(p.reg);ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2;ctx.beginPath();for(i=p.x+12;i<p.x+p.w;i+=34){ctx.moveTo(i,p.y);ctx.lineTo(i+9,p.y+10);ctx.lineTo(i-2,p.y+18);ctx.lineTo(i+10,p.y+p.h)}ctx.stroke();return}
 var x0=Math.max(p.x,vis.x-20),x1=Math.min(p.x+p.w,vis.x+vis.w+20),ww=x1-x0;if(ww<=0)return;
 ctx.fillStyle=patFor(p.reg);ctx.fillRect(x0,p.y,ww,p.h);
 if(p.h>30&&p.w>100){var sg=ctx.createLinearGradient(0,p.y,0,p.y+Math.min(p.h,170));sg.addColorStop(0,"rgba(0,0,0,0)");sg.addColorStop(1,c.a);ctx.globalAlpha=.9;ctx.fillStyle=sg;ctx.fillRect(x0,p.y,ww,p.h);ctx.globalAlpha=1}
 if(p.climb){ctx.fillStyle='#c5a6ff';ctx.globalAlpha=.8;ctx.fillRect(p.x,p.y,4,p.h);ctx.fillRect(p.x+p.w-4,p.y,4,p.h);for(i=p.y+14;i<p.y+p.h;i+=28){ctx.fillRect(p.x+5,i,p.w-10,3)}ctx.globalAlpha=1;return}
 if(p.h>p.w*2){ctx.strokeStyle=c.e;ctx.globalAlpha=.35;ctx.lineWidth=2;ctx.strokeRect(p.x+1,p.y,p.w-2,p.h);ctx.globalAlpha=1;return}
 ctx.fillStyle=c.e;ctx.globalAlpha=.95;ctx.fillRect(x0,p.y,ww,p.plank?3:4);ctx.globalAlpha=.3;ctx.fillRect(x0,p.y+4,ww,5);ctx.globalAlpha=1;
 if(p.plank){/* ألواح متشققة: تلميح خفي لمدخل سري */ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x+40,p.y);ctx.lineTo(p.x+46,p.y+8);ctx.lineTo(p.x+42,p.y+14);ctx.moveTo(p.x+78,p.y);ctx.lineTo(p.x+72,p.y+14);ctx.stroke();return}
 if(QLV<2){ctx.strokeStyle=c.e;ctx.lineWidth=1.4;ctx.globalAlpha=.7;ctx.beginPath();for(j=p.x+3+Math.ceil((x0-p.x)/9)*9;j<x1-3;j+=9){var bh=3+((j*13)%7)*1.4,sw=Math.sin(fc*.04+j*.3)*1.8;ctx.moveTo(j,p.y+1);ctx.quadraticCurveTo(j+sw*.5,p.y-bh*.6,j+sw+((j*7)%5-2),p.y-bh)}ctx.stroke();ctx.globalAlpha=1;
  if(p.t=='oneway'&&!p.step){ctx.fillStyle=c.a;for(j=p.x+8;j<p.x+p.w-6;j+=19){var dl=6+((j*11)%5)*3;ctx.beginPath();ctx.moveTo(j,p.y+p.h);ctx.lineTo(j+4,p.y+p.h+dl);ctx.lineTo(j+8,p.y+p.h);ctx.fill()}}
  if(p.h>=40&&p.w>200&&!p.arena)for(j=p.x+30+Math.ceil((x0-p.x)/157)*157;j<x1-24;j+=157){var fh=10+((j*5)%4)*4,fs=Math.sin(fc*.03+j)*2;ctx.strokeStyle=c.e;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(j,p.y);ctx.quadraticCurveTo(j+fs,p.y-fh*.6,j+fs*1.5,p.y-fh);ctx.stroke();ctx.globalAlpha=1;glow(j+fs*1.5,p.y-fh,14,c.c,.8)}}}
function drawNPC(n){var x=n.x,y=n.y,d=n.d,s=d.small?.7:1,b=Math.sin(fc*.04+x)*1.5;ctx.save();ctx.translate(x,y);ctx.scale(s,s);glow(0,-26,44,d.col,.3);
 ctx.fillStyle='#0d1226';ctx.strokeStyle=d.col;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-12,-28+b,0,-30+b);ctx.quadraticCurveTo(12,-28+b,15,0);ctx.closePath();ctx.fill();ctx.stroke();
 mask(0,-36+b,10,true);if(d.id=='smith'){ctx.fillStyle=d.col;ctx.fillRect(14,-22,4,22);ctx.fillRect(9,-28,14,8)}if(d.id=='merchant'||d.id=='keeper'){ctx.fillStyle='#5a4520';ctx.beginPath();ctx.arc(-16,-16,9,0,6.3);ctx.fill();ctx.stroke()}if(d.id=='pip'){glow(16,-14,22,'#ffd23f',F('pip_kept')?1:.3)}
 ctx.restore();var q=false;for(var id in SV.quests){var Qd=SV.quests[id];if(Qd.st=='active'){var st=QU[id].steps[Qd.step];if(st&&st[0]=='talk'&&st[1]==d.id)q=true}}
 txt(q?'❗':d.shop?'◈':'…',x,y-62*s+Math.sin(fc*.1)*2,15,q?'#ffd23f':d.col)}
function drawChest(x,y,open,rare){ctx.save();ctx.translate(x,y);var col=rare?'#ffd23f':'#c8a86a';if(!open)glow(0,-12,34,col,.4+.2*Math.sin(fc*.08));ctx.fillStyle='#2a1c10';ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(-16,-18,32,18,3);ctx.fill();ctx.stroke();
 ctx.beginPath();if(open){ctx.moveTo(-16,-18);ctx.lineTo(-18,-32);ctx.lineTo(14,-34);ctx.lineTo(16,-18)}else{ctx.moveTo(-16,-18);ctx.quadraticCurveTo(0,-32,16,-18)}ctx.closePath();ctx.fill();ctx.stroke();if(!open){ctx.fillStyle=col;ctx.fillRect(-3,-19,6,8)}ctx.restore()}
function drawWorldObjects(){var r=cur;if(r>=6)decoBack(r);else if(r==0)back0(rox(0),roy(0));else back15(r);drawObjects();if(r>=6)decoFront(r);else if(r==0)front0();else front15(r)}
function drawObjects(){var i,o;
 for(i=0;i<W_.rocks.length;i++){o=W_.rocks[i];if(!onScreen(o.x,o.y,o.w,o.h))continue;ctx.fillStyle=L[regionAt(o.x,o.y)].a;ctx.fillRect(o.x,o.y,o.w,o.h)}
 /* داخل الكهف أغمق؛ ويبقى مخفياً حتى يُكتشف */
 for(i=0;i<W_.secrets.length;i++){o=W_.secrets[i];if(!onScreen(o.x,o.y,o.w,o.h))continue;if(SV.secrets[o.id]){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(o.x,o.y-30,o.w,o.h+30)}}
 var list=query(vis.x-10,vis.y-10,vis.w+20,vis.h+20);for(i=0;i<list.length;i++)if(list[i].x0===undefined&&onScreen(list[i].x-10,list[i].y-20,list[i].w+20,list[i].h+40))drawSolid(list[i]);
 for(i=0;i<W_.movers.length;i++){o=W_.movers[i];if(onScreen(o.x,o.y,o.w,o.h)){drawSolid(o);glow(o.x+o.w/2,o.y+14,40,L[o.reg].c,.35)}}
 /* إخفاء الكهف غير المكتشف */
 for(i=0;i<W_.secrets.length;i++){o=W_.secrets[i];if(SV.secrets[o.id]||!onScreen(o.x,o.y,o.w,o.h))continue;ctx.fillStyle=patFor(o.reg);ctx.fillRect(o.x,o.y-30,o.w,o.h+30);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(o.x,o.y-30,o.w,o.h+30)}
 /* أبواب مقفلة: لافتة الشرط */
 for(i=0;i<W_.doors.length;i++){o=W_.doors[i];if(gateOpen(o.req)||!onScreen(o.x-100,o.y-60,200,100))continue;var rq=o.req.split(':');if(Math.abs(o.x-P.x)<300)txt('🔒 '+(rq[0]=='boss'?'يُفتح بهزيمة '+BOSS[rq[1]].n:'يتطلب '+ABIL[rq[1]].n),clamp(o.x,vis.x+130,vis.x+vis.w-130),o.y-(o.down?30:130),13,'#ffe9a8')}
 for(i=0;i<W_.haz.length;i++){o=W_.haz[i];if(!onScreen(o.x,o.y-40,o.w,o.h+60))continue;var c=L[o.reg];
  if(o.kind=='pit'){var pg=ctx.createLinearGradient(0,o.y-50,0,o.y+30);pg.addColorStop(0,'rgba(0,0,0,0)');pg.addColorStop(1,c.e);ctx.globalAlpha=.35;ctx.fillStyle=pg;ctx.fillRect(o.x,o.y-50,o.w,80);ctx.globalAlpha=1}
  ctx.fillStyle="#0b0f1a";ctx.strokeStyle=c.e;ctx.lineWidth=1.4;
  if(o.kind=='thorn'){ctx.save();ctx.translate(o.x+o.w/2,o.y+o.h/2);ctx.rotate(fc*.02);ctx.beginPath();for(var s=0;s<16;s++){var rr=s%2?9:19,a=s*.3927;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
  else for(var j=o.x;j<o.x+o.w-2;j+=13){ctx.beginPath();ctx.moveTo(j,o.y+16);ctx.lineTo(j+6.5,o.y-4);ctx.lineTo(j+13,o.y+16);ctx.fill();ctx.stroke()}}
 for(i=0;i<W_.pads.length;i++){o=W_.pads[i];if(!onScreen(o.x,o.y-30,60,40))continue;var c2=L[o.reg],sq=Math.sin(fc*.08+i)*2;glow(o.x+22,o.y-10,50,c2.c,.5);ctx.fillStyle="#1a0d2e";ctx.strokeStyle=c2.c;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(o.x+22,o.y-8,26,12+sq,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillStyle=c2.c;for(var k=0;k<4;k++){ctx.beginPath();ctx.arc(o.x+8+k*10,o.y-14,2,0,6.3);ctx.fill()}ctx.fillRect(o.x+19,o.y-8,6,8)}
 for(i=0;i<W_.coins.length;i++){o=W_.coins[i];if(!onScreen(o.x-10,o.y-10,20,20)||hidden(o.x,o.y))continue;var cs=Math.abs(Math.cos(fc*.06+o.x*.1));coinShape(o.x,o.y+Math.sin(fc*.07+o.x)*2.5,cs)}
 for(i=0;i<W_.benches.length;i++){o=W_.benches[i];if(!onScreen(o.x-40,o.y-50,80,50))continue;var on=SV.benches[o.reg];glow(o.x,o.y-20,60,on?'#ffe9a8':'#8899bb',on?.5:.25);ctx.fillStyle='#232b45';ctx.fillRect(o.x-24,o.y-12,48,5);ctx.fillRect(o.x-20,o.y-7,5,7);ctx.fillRect(o.x+15,o.y-7,5,7);ctx.fillRect(o.x-24,o.y-28,48,4);ctx.fillStyle=on?'#ffe9a8':'#64748b';ctx.beginPath();ctx.arc(o.x+34,o.y-44,5,0,6.3);ctx.fill();ctx.fillRect(o.x+33,o.y-40,2,40)}
 for(i=0;i<W_.altars.length;i++){o=W_.altars[i];if(!onScreen(o.x-30,o.y-60,60,60))continue;var done=SV.flags['trial_'+o.reg];glow(o.x,o.y-30,40,done?'#8cffb0':'#ff6b6b',.45);ctx.fillStyle='#1a0e14';ctx.strokeStyle=done?'#8cffb0':'#ff6b6b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x-18,o.y);ctx.lineTo(o.x-10,o.y-24);ctx.lineTo(o.x+10,o.y-24);ctx.lineTo(o.x+18,o.y);ctx.closePath();ctx.fill();ctx.stroke();txt('⚔',o.x,o.y-30+Math.sin(fc*.05)*2,18,done?'#8cffb0':'#ff9a9a')}
 for(i=0;i<W_.statues.length;i++){o=W_.statues[i];if(!onScreen(o.x-30,o.y-70,60,70))continue;var dead=SV.bosses[o.boss]&&SV.bosses[o.boss].dead;ctx.fillStyle='#1a2036';ctx.fillRect(o.x-16,o.y-14,32,14);ctx.fillRect(o.x-8,o.y-44,16,30);mask(o.x,o.y-50,12,!!dead);if(dead)glow(o.x,o.y-50,30,L[o.reg].c,.5);else txt('↗ قاعة '+BOSS[o.boss].n,o.x,o.y-70,11,'rgba(226,232,240,.6)')}
 for(i=0;i<W_.notes.length;i++){o=W_.notes[i];if(!onScreen(o.x-20,o.y-30,40,30)||hidden(o.x,o.y-4))continue;glow(o.x,o.y-12,24,'#d4b3ff',SV.notes[o.id]?.2:.6);ctx.fillStyle='#e8dcc0';ctx.fillRect(o.x-7,o.y-16,14,16);ctx.fillStyle='#6b5a40';for(var l=0;l<3;l++)ctx.fillRect(o.x-4,o.y-13+l*4,8,1.5)}
 for(i=0;i<W_.chests.length;i++){o=W_.chests[i];if(!onScreen(o.x-20,o.y-40,40,40)||hidden(o.x,o.y-4))continue;drawChest(o.x,o.y,SV.chests[o.id],o.loot.item)}
 for(i=0;i<W_.shards.length;i++){o=W_.shards[i];if(SV.shards[o.reg]||!onScreen(o.x-40,o.y-70,80,100))continue;var pu=.75+.25*Math.sin(fc*.06);glow(o.x,o.y,44,'#bfe3ff',.55*pu);ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.sin(fc*.02)*.2);ctx.fillStyle='#eaf6ff';ctx.strokeStyle='#9ad0ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,0);ctx.lineTo(0,16);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();txt('✦',o.x,o.y-26,13,'#fff')}
 for(i=0;i<W_.npcs.length;i++){o=W_.npcs[i];if(onScreen(o.x-40,o.y-80,80,80))drawNPC(o)}
 var e=WEV.cur;if(e&&e.kind=='chest')drawChest(e.x,e.y,false,true);if(e&&e.kind=='rift'){ctx.save();ctx.translate(e.x,e.y-42);glow(0,0,80,'#b47bff',.6);ctx.rotate(fc*.04);ctx.strokeStyle='#d4b3ff';ctx.lineWidth=3;for(var q=0;q<3;q++){ctx.beginPath();ctx.ellipse(0,0,30-q*8,42-q*11,q,0,6.3);ctx.stroke()}ctx.restore()}
 if(trial){glow(trial.a.x,trial.a.y-20,120,'#ff6b6b',.35)}}
function hidden(x,y){for(var i=0;i<W_.secrets.length;i++){var s=W_.secrets[i];if(!SV.secrets[s.id]&&x>s.x&&x<s.x+s.w&&y>s.y-30&&y<=s.y+s.h)return true}return false}
function coinShape(x,y,cs){glow(x,y,22,"#bfe3ff",.45);ctx.fillStyle="#f1f5f9";ctx.strokeStyle="#7aa7d8";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+5*cs+1,y);ctx.lineTo(x,y+7);ctx.lineTo(x-5*cs-1,y);ctx.closePath();ctx.fill();ctx.stroke()}
/* ---------- الأعداء الجدد ---------- */
function drawNewEnemy(e,c){var fn=NDR[e.t];if(fn)drawSpecialEnemy(e,c,fn);else drawClassicNewEnemy(e,c)}
function drawClassicNewEnemy(e,c){var f=e.hf>0,pa=EP[e.reg],t=fc,w=e.w,h=e.h;ctx.save();ctx.translate(e.x+w/2,e.y+h/2);ctx.scale(e.d,1);var g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,f?'#fff':pa[0]);g.addColorStop(1,f?'#fff':pa[1]);ctx.fillStyle=g;ctx.strokeStyle=c.c;ctx.lineWidth=1.4;
 var eye=function(x,y,col){glow(x,y,14,col||'#fde68a',.8);ctx.fillStyle='#fff7c2';ctx.beginPath();ctx.arc(x,y,2.6,0,6.3);ctx.fill();ctx.fillStyle=g};
 if(e.t=='s'){ctx.beginPath();ctx.roundRect(-w/2+2,-h/2+6,w-12,h-12,8);ctx.fill();ctx.stroke();ctx.fillRect(-10,h/2-8,6,8);ctx.fillRect(2,h/2-8,6,8);mask(-4,-h/2+6,9,true);var lift=e.st==1?-6:0;ctx.fillStyle=f?'#fff':'#64748b';ctx.beginPath();ctx.moveTo(8,-h/2+4+lift);ctx.quadraticCurveTo(22,-h/2+8+lift,20,h/2-10+lift);ctx.lineTo(12,h/2-2+lift);ctx.lineTo(7,h/2-10+lift);ctx.closePath();ctx.fill();ctx.stroke()}
 else if(e.t=='t'){ctx.fillRect(-4,0,8,h/2);var op=e.tm<30?10:3;for(var i=0;i<6;i++){ctx.save();ctx.translate(0,-4);ctx.rotate(i*1.047+Math.sin(t*.03)*.1);ctx.beginPath();ctx.ellipse(12+op/2,0,10,5,0,0,6.3);ctx.fill();ctx.stroke();ctx.restore()}eye(0,-4,'#5cf29a')}
 else if(e.t=='g'){ctx.globalAlpha=e.faded?.28:.9;ctx.beginPath();ctx.moveTo(-14,h/2);for(var k=0;k<4;k++)ctx.quadraticCurveTo(-11+k*7,h/2+(k%2?7:-5)+Math.sin(t*.2+k)*3,-7+k*7,h/2);ctx.quadraticCurveTo(18,-h/2,0,-h/2);ctx.quadraticCurveTo(-18,-h/2,-14,h/2);ctx.fill();ctx.stroke();eye(-4,-6,'#d4f0ff');eye(6,-6,'#d4f0ff')}
 else if(e.t=='k'){ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(10,-6);ctx.lineTo(13,h/2-4);ctx.lineTo(-13,h/2-4);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillRect(-9,h/2-5,5,6);ctx.fillRect(4,h/2-5,5,6);mask(0,-14,10,true);ctx.save();ctx.translate(8,2);ctx.rotate(e.st==1?-1.6:e.st==2?.5:.9);ctx.fillStyle='#dbe4f5';ctx.fillRect(2,-2,32,3);ctx.restore()}
 else if(e.t=='m'){ctx.beginPath();ctx.moveTo(0,-h/2-6);ctx.lineTo(14,h/2);ctx.quadraticCurveTo(0,h/2-8,-14,h/2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#05060c';ctx.beginPath();ctx.ellipse(1,-8,7,8,0,0,6.3);ctx.fill();eye(3,-8,'#c5a6ff');var a=e.st==1?1:.4;glow(14,-2+Math.sin(t*.1)*4,18,'#c5a6ff',a)}
 else if(e.t=='l'){if(e.hang){ctx.strokeStyle='rgba(226,232,240,.4)';ctx.beginPath();ctx.moveTo(0,-h/2);ctx.lineTo(0,-h/2-30);ctx.stroke();ctx.strokeStyle=c.c}for(var n=-2;n<=2;n++){if(!n)continue;ctx.beginPath();ctx.moveTo(0,0);var s=Math.sin(t*.3+n)*3;ctx.lineTo(n*9,-8+s);ctx.lineTo(n*11,h/2);ctx.stroke()}ctx.beginPath();ctx.ellipse(0,0,12,10,0,0,6.3);ctx.fill();ctx.stroke();eye(5,-2,'#ff6b6b');eye(10,-1,'#ff6b6b')}
 else if(e.t=='moth'){var fl=Math.sin(t*.7)*9;glow(0,0,46,'#ffd23f',.6);ctx.fillStyle='rgba(255,224,130,.75)';ctx.strokeStyle='#fff3c0';[-1,1].forEach(function(q){ctx.beginPath();ctx.moveTo(-2,0);ctx.quadraticCurveTo(-22,q*(18+fl*q),-20,q*4);ctx.quadraticCurveTo(-12,q*2,-2,0);ctx.fill();ctx.stroke()});ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.ellipse(3,0,11,6,0,0,6.3);ctx.fill();ctx.fillStyle='#3a2a00';ctx.fillRect(8,-3,3,3)}
 ctx.restore()}
function drawEnemy(e){var cx=e.x+e.w/2,by=e.y+e.h,sx=1,sy=1,rot=0;
 if(e.det>0){sy=1+Math.sin(e.det/22*Math.PI)*.18;sx=2-sy}
 else if(e.stagger>30){rot=Math.sin(fc*.18+e.b)*.14;sy=.92}
 else if(e.warnT>0){rot=-e.d*.14*(1-e.warnT/30);sy=.9;sx=1.1}
 else if(attackingNow(e)){rot=e.d*.13;sx=1.12;sy=.93}
 else if(e.hf>0){rot=-e.d*.1}
 else if(Math.abs(e.vx||0)>.3&&!EN[e.t].fly){sy=1+Math.sin(e.b*4)*.045;rot=e.d*.04}
 else{sy=1+Math.sin(e.b)*.02}
 ctx.save();ctx.translate(cx,by);ctx.rotate(rot);ctx.scale(sx,sy);ctx.translate(-cx,-by);drawEnemyShape(e);ctx.restore();
 if(e.guard>0){ctx.strokeStyle='#cbd5e1';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx+e.d*4,e.y+e.h/2,e.w*.75,e.d>0?-1.1:2.05,e.d>0?1.1:4.25);ctx.stroke()}
 if(e.elite||e.hp<e.mhp){bar(cx-16,e.y-10,32,3.5,e.hp/e.mhp,e.ai=='stunned'?'#ffe08a':e.ai=='recover'?'#9ad0ff':'#ff6b6b','rgba(0,0,0,.55)')};
 /* علامة «!» فوق العدو قبل هجومه (وضع سهولة الوصول) */
 if(SET.mark&&e.warnT>0){ctx.save();ctx.font='900 22px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText('!',e.x+e.w/2,e.y-12);ctx.fillStyle='#fff';ctx.fillText('!',e.x+e.w/2,e.y-12);ctx.restore()}}
function drawEnemyShape(e){var c=L[e.reg];if(hidden(e.x+e.w/2,e.y+e.h/2))return;var s=cur;cur=e.reg;
 if(e.elite){glow(e.x+e.w/2,e.y+e.h/2,e.w*1.3,'#ffd23f',.4+.15*Math.sin(fc*.15))}
 var ey=e.y+(e.t=='f'?Math.sin(e.b)*8:0);
 if('wfrhjcb'.indexOf(e.t)>=0&&e.t.length==1){var o={t:e.t,x:e.x,y:e.y,w:e.w,h:e.h,d:e.d,hf:e.hf,b:e.b,st2:e.t=='c'?e.st2:0};if(e.elite){ctx.save();ctx.translate(e.x+e.w/2,e.y+e.h);ctx.scale(1.25,1.25);o.w/=1.25;o.h/=1.25;o.x=-o.w/2;o.y=-o.h;enemy(o,c);ctx.restore()}else enemy(o,c);if(e.t=='r'||e.t=='j')glow(e.x+e.w/2,e.y-6,22,e.t=='r'?"#ff5a5a":"#5aff9a",.7+.2*Math.sin(fc*.2))}
 else if(e.t=='p'||e.t=='x')drawAIEnemy(e);else drawNewEnemy(e,c);cur=s;
 if(e.warnT>0)txt('!',e.x+e.w/2,ey-16,20+e.warnT*.2,e.warnC);
 if(e.stagger>30)txt('✶ ✶',e.x+e.w/2,ey-6,12,'#ffe08a');

 if(e.elite)txt('★ '+AFFIX[e.affix].n,e.x+e.w/2,ey-14,10,'#ffd23f');if(e.burn>0&&fc%5==0)burst(e.x+e.w/2,ey+4,'#ff9b62',2,2)}
function drawBossAt(b){if(b.id<6||b.id>8){drawBasicBoss(b);return}
 if(b.dark&&!SET.calm){var g=ctx.createRadialGradient(b.x+b.w/2,b.y+60,60,b.x+b.w/2,b.y+60,520);g.addColorStop(0,'rgba(3,0,10,.1)');g.addColorStop(1,'rgba(3,0,10,.62)');ctx.fillStyle=g;ctx.fillRect(vis.x-20,vis.y-20,vis.w+40,vis.h+40)}
 (b.id==6?drawAshKnight:b.id==7?drawMirrorLady:drawKing)(b);
 /* إشارات القتال المشتركة */var c=b.clones,art=b.art;b.clones=null;b.art='none';var m=b.atk;if(b.atk){var k=b.id==8?'#c8a0ff':'#fff';ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.strokeStyle=k;ctx.lineWidth=16;ctx.beginPath();var cx=b.x+b.w/2,cy=b.y+b.h*.55,r=b.atk.w*.8;ctx.arc(cx,cy,r,b.d>0?-1:2.1,b.d>0?1:4.2);ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore()}
 b.clones=c;b.art=art;var tc,pr;
 if(b.tele){tc=b.tele.c;pr=1-b.tele.t/b.tele.max;ctx.strokeStyle=tc;ctx.lineWidth=3;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,b.h*(1.05-pr*.45),0,6.3);ctx.stroke();ctx.globalAlpha=1;txt(tc=='#ffd23f'?'⚠ صُدَّها':tc=='#c5a6ff'?'✦':'‼ تفادَ',b.x+b.w/2,b.y-(b.id==8?84:44),16,tc)}
 if(b.weak>0&&!b.stagger)txt('◎ نقطة ضعف',b.x+b.w/2,b.y-(b.id==8?66:30),13,'#8cffb0');if(b.stagger>0)txt('✶ مترنّح ✶',b.x+b.w/2,b.y-(b.id==8?66:30),14,'#ffe08a')}
function drawBasicBoss(b){var c=L[b.arena.reg],s=cur;cur=b.arena.reg;
 if(typeof b.art=='number'){var dummy={x:b.x,y:b.y,w:b.w,h:b.h,hf:b.hf,st:(b.mv=='charge'&&b.t>30)?2:0,art:b.art};if(b.art==1){ctx.save();bossDraw(dummy,c);ctx.restore()}else bossDraw(dummy,c)}
 else if(b.art=='shadow'){ctx.save();glow(b.x+15,b.y+23,70,'#9a6bff',.6);var sp=idlePose(),dd=P.x<b.x?-1:1;if(Math.abs(b.vx)>1){var wv=Math.sin(fc*.3);sp.lF=wv*.8;sp.lB=-wv*.8;sp.lean=.3}if(b.tele){sp.aF=-2.4;sp.sw=-2;sp.lean=-.2}ctx.globalAlpha=b.hf>0?.6:1;drawCloak(cloakFan(b.x+15-dd*2,b.y+18,dd),dd,PAL_SHADOW,1.1);drawRig(b.x+15,b.y+b.h,dd*1,sp,PAL_SHADOW,{weapon:'w_old'});ctx.globalAlpha=1;ctx.restore()}
 else if(b.art=='spore'){var cx=b.x+b.w/2,sw=Math.sin(fc*.05)*4;glow(cx,b.y+30,110,'#5cf29a',.4);ctx.fillStyle=b.hf>0?'#fff':'#14402a';ctx.strokeStyle='#8cffb0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-22,b.y+b.h);ctx.quadraticCurveTo(cx-14,b.y+44,cx-18,b.y+32);ctx.lineTo(cx+18,b.y+32);ctx.quadraticCurveTo(cx+14,b.y+44,cx+22,b.y+b.h);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(cx,b.y+34,b.w/2+sw,34,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillStyle='#b6ffd0';[[-30,16],[0,8],[28,18],[-10,24],[14,26]].forEach(function(p){ctx.beginPath();ctx.arc(cx+p[0],b.y+p[1],4,0,6.3);ctx.fill()});mask(cx,b.y+52,12,true)}
 else{var x=b.x+b.w/2,y=b.y,fl=Math.sin(fc*.06)*5;glow(x,y+44,100,'#c5a6ff',.45);ctx.fillStyle=b.hf>0?'#fff':'#120c24';ctx.strokeStyle='#c5a6ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+34,y+18,x+32,y+b.h+fl);ctx.lineTo(x+12,y+b.h-14);ctx.lineTo(x,y+b.h+6);ctx.lineTo(x-12,y+b.h-14);ctx.lineTo(x-32,y+b.h-fl);ctx.quadraticCurveTo(x-34,y+18,x,y);ctx.fill();ctx.stroke();mask(x,y+28,13,true);for(var i=0;i<5;i++){var a=fc*.03+i*1.256;mask(x+Math.cos(a)*48,y+44+Math.sin(a)*22,5,true)}}
 cur=s;
 if(b.clones)for(var k=0;k<b.clones.length;k++){var cl=b.clones[k],ss=cur;cur=b.arena.reg;ctx.globalAlpha=.8;bossDraw({x:cl.x,y:cl.y,w:cl.w,h:cl.h,hf:0,st:0,art:b.art===7?7:b.art},c);ctx.globalAlpha=1;cur=ss}
 if(b.tele){var tc=b.tele.c;var pr=1-b.tele.t/b.tele.max;ctx.strokeStyle=tc;ctx.lineWidth=3;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)*(1.25-pr*.55),0,6.3);ctx.stroke();ctx.globalAlpha=1;txt(tc=='#ffd23f'?'⚠ صُدَّها':tc=='#c5a6ff'?'✦':'‼ تفادَ',b.x+b.w/2,b.y-18,16,tc)}
 if(b.atk){ctx.globalAlpha=.35;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(b.atk.x+b.atk.w/2,b.atk.y+b.atk.h/2,b.atk.w/2,b.atk.h/2.6,0,0,6.3);ctx.fill();ctx.globalAlpha=1}
 if(b.weak>0&&!b.stagger)txt('◎ نقطة ضعف',b.x+b.w/2,b.y-34,13,'#8cffb0');if(b.stagger>0)txt('✶ مترنّح ✶',b.x+b.w/2,b.y-34,14,'#ffe08a');if(b.invul>0){ctx.strokeStyle='rgba(200,220,255,.5)';ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,b.h*.7,0,6.3);ctx.stroke()}}
function drawProjs(){drawShots();drawBossHazards();drawUltimateFx()}
function drawShots(){var i,o,c=L[cur],j;
 for(i=0;i<zones.length;i++){o=zones[i];var warn=o.t>0;ctx.save();
  if(o.kind=='beam'){if(warn){ctx.globalAlpha=.25+.3*Math.abs(Math.sin(o.t*.3));ctx.fillStyle=o.color;ctx.fillRect(o.x+o.w/2-1.5,o.y,3,o.h);ctx.fillStyle='#ff5a5a';ctx.fillRect(o.x,o.y+o.h-5,o.w,5)}else{ctx.globalCompositeOperation='lighter';var bg=ctx.createLinearGradient(o.x,0,o.x+o.w,0);bg.addColorStop(0,'rgba(255,200,60,0)');bg.addColorStop(.5,'#fff');bg.addColorStop(1,'rgba(255,200,60,0)');ctx.fillStyle=bg;ctx.fillRect(o.x,o.y,o.w,o.h)}}
  else if(o.kind=='circle'){ctx.globalAlpha=warn?.35+.35*Math.abs(Math.sin(o.t*.3)):.75;ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(o.x,o.y,warn?o.r*(1-o.t/80):o.r,0,6.3);ctx.fill();ctx.strokeStyle=o.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.3);ctx.stroke()}
  else if(o.kind=='mark'){ctx.globalAlpha=.4+.4*Math.abs(Math.sin(o.t*.3));ctx.fillStyle=o.color;ctx.fillRect(o.x,o.y,o.w,o.h)}
  else if(o.kind=='espike'||o.kind=='pspike'){if(warn){ctx.globalAlpha=.5;ctx.fillStyle=o.kind=='espike'?'#ff5a5a':'#bfe3ff';ctx.fillRect(o.x,o.y+o.h-4,o.w,4)}else{ctx.fillStyle=o.kind=='espike'?o.color:'#eaf6ff';for(j=0;j<3;j++){ctx.beginPath();ctx.moveTo(o.x+j*o.w/3,o.y+o.h);ctx.lineTo(o.x+j*o.w/3+o.w/6,o.y+(j==1?0:18));ctx.lineTo(o.x+(j+1)*o.w/3,o.y+o.h);ctx.fill()}}}
  else if(o.kind=='cloud'){ctx.globalAlpha=Math.min(.45,o.dur/60);glow(o.x,o.y,o.r*1.6,'#5cf29a',.6)}
  else if(o.kind=='pnova'&&!warn){var k=1-o.dur/14;ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#bfe3ff';ctx.lineWidth=8*(1-k)+2;ctx.globalAlpha=1-k*.7;ctx.beginPath();ctx.arc(o.x,o.y,o.r*(.3+.7*Math.min(1,k*1.4)),0,6.3);ctx.stroke()}
  ctx.restore()}
 for(i=0;i<projs.length;i++){o=projs[i];if(o.delay>0)continue;if(o.t==1){var wg=ctx.createLinearGradient(0,o.y,0,o.y+o.h);wg.addColorStop(0,"rgba(255,255,255,.95)");wg.addColorStop(1,c.c);ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(o.x,o.y+o.h);ctx.lineTo(o.x+o.w/2,o.y);ctx.lineTo(o.x+o.w,o.y+o.h);ctx.fill()}
  else{var col=o.friendly?'#ffe08a':o.parry?c.e:'#ff4d4d';glow(o.x,o.y,o.r*2.6,col,.85);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x,o.y,o.r*.55,0,6.3);ctx.fill();if(o.parry&&!o.friendly){ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.3);ctx.stroke()}}}
 for(i=0;i<fps.length;i++){o=fps[i];ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(o.x,o.y);var ang=Math.atan2(o.vy,o.vx);ctx.rotate(ang);
  if(o.kind=='ground'){glow(0,0,26,'#ffd9a0',.9);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-10,12);ctx.lineTo(4,-14);ctx.lineTo(10,12);ctx.fill()}
  else if(o.kind=='blade'){glow(0,0,20,'#c6fffa',.8);ctx.fillStyle='#eaffff';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-6,-4);ctx.lineTo(-2,0);ctx.lineTo(-6,4);ctx.fill()}
  else if(o.kind=='rain'){ctx.fillStyle='#eaf6ff';ctx.fillRect(-20,-2,34,4);glow(8,0,16,'#bfe3ff',.9)}
  else{glow(0,0,46,'#9ad0ff',.7);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(30,0);ctx.quadraticCurveTo(0,-17,-34,0);ctx.quadraticCurveTo(0,17,30,0);ctx.fill();if(o.kind=='wave'){ctx.strokeStyle='#bfe3ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-6,0,26,-1.2,1.2);ctx.stroke()}}ctx.restore()}}
function drawPlayerFx(){var i,j;for(i=0;i<afts.length;i++){var a=afts[i];drawGhost(a.x,a.y,a.d,a.l/11)}
 if(state!='DEAD'){if(P.iv>0&&Math.floor(P.iv/5)%2&&state=='PLAY'){}else drawHero();
  if(P.parry>0||P.parryFx>0){ctx.strokeStyle='#ffe08a';ctx.lineWidth=P.parryFx?4:2.5;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(P.x+12+P.d*8,P.y+20,26+(16-P.parryFx)*(P.parryFx?1.5:0),P.d>0?-1.2:1.95,P.d>0?1.2:4.35);ctx.stroke();ctx.globalAlpha=1}
  if(P.critBuff>0)glow(P.x+12,P.y+18,30,'#ffd23f',.3);if(P.hc>0){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(P.x+12,P.y+20,34-P.hc*.4,0,6.3);ctx.stroke()}}
 for(i=0;i<sls.length;i++){var sl=sls[i],pr=1-sl.l/11,ea=1-Math.pow(1-pr,3);ctx.save();ctx.translate(sl.x,sl.y);ctx.rotate(sl.a*1.57);ctx.scale((sl.a?1:sl.d)*sl.k,sl.k*(sl.alt?-1:1));ctx.globalCompositeOperation="lighter";
  for(j=0;j<(QLV?2:3);j++){var R2=48+j*13+ea*16,sA=-1.1,eA=sA+2.2*ea,gr=ctx.createRadialGradient(0,0,R2-30,0,0,R2);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(1,j?sl.col:"#fff");ctx.globalAlpha=(1-pr)*(j?.5:1);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,R2,sA,eA);ctx.arc(-14,0,R2-22+j*3,eA,sA,true);ctx.closePath();ctx.fill()}
  if(sl.fin){ctx.globalAlpha=1-pr;ctx.strokeStyle="#fff";ctx.lineWidth=2;for(j=0;j<5;j++){var an=-.9+j*.45+ea*.35;ctx.beginPath();ctx.moveTo(Math.cos(an)*(54+ea*18),Math.sin(an)*(54+ea*18));ctx.lineTo(Math.cos(an)*(80+ea*44),Math.sin(an)*(80+ea*44));ctx.stroke()}}ctx.restore()}
 for(i=0;i<fx.length;i++){var f=fx[i],k=1-f.l/14;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-k;ctx.strokeStyle="#fff";ctx.lineWidth=3*(1-k);ctx.beginPath();ctx.moveTo(-14-k*50,0);ctx.lineTo(14+k*50,0);ctx.moveTo(0,-8-k*30);ctx.lineTo(0,8+k*30);ctx.stroke();ctx.lineWidth=2*(1-k);ctx.beginPath();ctx.arc(0,0,8+k*34,0,6.3);ctx.stroke();ctx.restore()}}
function drawPickups(){for(var i=0;i<pickups.length;i++){var p=pickups[i];if(!onScreen(p.x-10,p.y-10,20,20))continue;if(p.kind=='coin')coinShape(p.x,p.y,.8);else{var col=p.kind=='gear'?RAR[IT[p.id].rar].c:p.id=='potion'?'#8cffb0':p.id=='ore'?'#cbd5e1':'#ffd9a0';glow(p.x,p.y-4,20,col,.8);ctx.fillStyle=col;ctx.beginPath();if(p.id=='potion'){ctx.roundRect(p.x-5,p.y-10,10,12,3);ctx.rect(p.x-2,p.y-14,4,4)}else{ctx.moveTo(p.x,p.y-11);ctx.lineTo(p.x+7,p.y-3);ctx.lineTo(p.x,p.y+3);ctx.lineTo(p.x-7,p.y-3)}ctx.fill()}}}
function drawWorld(){var r=cur,c=L[r],i;
 if(r!=lastR){fadeR=lastR;fadeT=40;lastR=r}
 drawBG(r);if(fadeT>0){ctx.globalAlpha=fadeT/40;drawBG(fadeR);ctx.globalAlpha=1;fadeT--}
 ctx.save();if(shake>0){if(state=='PLAY')shake--;if(SET.shk)ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8)}if(zp>.002&&SET.shk){ctx.translate(W/2,H/2);ctx.scale(1+zp,1+zp);ctx.translate(-W/2,-H/2)}
 ctx.scale(S,S);ctx.translate(-Math.round(cam*S)/S,-Math.round(camY*S)/S);vis={x:cam,y:camY,w:VW,h:460};ctx.textBaseline='alphabetic';
 drawWorldObjects();
 for(i=0;i<ens.length;i++){var e=ens[i];if(!e.dead&&onScreen(e.x-30,e.y-30,e.w+60,e.h+60)){var fy=floorBelow(e.x+e.w/2,e.y+e.h-4,200);if(fy<1e8&&!hidden(e.x,e.y)){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(e.x+e.w/2,fy+1,e.w*.5,4,0,0,6.3);ctx.fill()}drawEnemy(e)}}
 drawCorpses();if(boss&&boss.hp>0)drawBossAt(boss);
 drawProjs();drawPickups();drawPlayerFx();
 ctx.globalCompositeOperation="lighter";
 var a=parts.live;for(i=0;i<a.length;i++){var p=a[i];ctx.globalAlpha=p.l/p.m;ctx.fillStyle=p.c;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
 if(QLV<2){var mc=SV.bosses[r]&&SV.bosses[r].dead?'#ffe9a8':c.c;ctx.fillStyle=mc;for(i=0;i<(QLV?16:36);i++){var mx=((i*211.7+Math.sin(fc*.01+i)*30-cam)%(VW+40)+VW+40)%(VW+40)+cam-20,my=((i*97.3-fc*(.1+i%4*.08)-camY)%460+460)%460+camY;ctx.globalAlpha=.25+.2*Math.sin(fc*.05+i);ctx.fillRect(mx,my,2,2)}ctx.globalAlpha=1}
 var n=nums.live;for(i=0;i<n.length;i++){var t=n[i];ctx.globalAlpha=Math.min(1,t.l/20);ctx.font='bold '+t.s+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(t.t,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.t,t.x,t.y)}ctx.globalAlpha=1;
 if(near&&state=='PLAY'){var o=near.o;txt('▲ '+near.l,o.x,o.y-(near.k=='npc'?80:54),13,'#fff')}
 ctx.restore();
 if(fl>0){ctx.fillStyle="rgba(255,60,60,"+fl/50+")";ctx.fillRect(0,0,W,H);fl--}
 if(slowT>0){ctx.fillStyle='rgba(120,200,255,.08)';ctx.fillRect(0,0,W,H)}
 if(WEV.moon>0){ctx.fillStyle='rgba(120,0,20,.14)';ctx.fillRect(0,0,W,H)}
 var under=isUnder(r);
 if(QLV<2&&!under)wxf(c);if(QLV==0)bloom();ovl(c);
 var dark=c.mc=='dark'&&!(SV.bosses[r]&&SV.bosses[r].dead)||under;
 if(dark){var big=hasAb('lantern')||ST_.light,dx=(P.x+12-cam)*S,dy=(P.y+20-camY)*S,dg=ctx.createRadialGradient(dx,dy,H*(big?.3:.14),dx,dy,H*(big?1.3:.8));dg.addColorStop(0,"rgba(6,0,12,0)");dg.addColorStop(.55,"rgba(6,0,12,"+(big?.3:.68)+")");dg.addColorStop(1,"rgba(4,0,8,"+(big?.6:.94)+")");ctx.fillStyle=dg;ctx.fillRect(0,0,W,H)}}
