/* Hollow Runner — رسم المناطق ٢–٦: المعالم والآليات */
function lmPos(r,wx,h){var ax=rox(r)+wx;return{x:ax+(vis.x+vis.w/2-ax)*.6,t:roy(r)+h+(vis.y-(roy(r)+620))*.55,g:roy(r)+900}}
function back15(r){if(r<1||r>5)return;var ox=rox(r),oy=roy(r),i,k,x,y,p;ctx.save();
 if(r==1){/* السِّدرة العملاقة */p=lmPos(1,1600,670);x=p.x;y=p.t;if(onScreen(x-330,y-260,660,700)){ctx.fillStyle='#07261a';ctx.strokeStyle='#1f6b45';ctx.lineWidth=2;
   poly([x-70,p.g,x-34,y+90,x-44,y,x-150,y-70,x-130,y-84,x-24,y-24,x-8,y-120,x+10,y-120,x+22,y-20,x+120,y-96,x+142,y-82,x+46,y+4,x+36,y+90,x+78,p.g],1,1);
   ctx.fillStyle='rgba(16,74,45,.8)';[[-160,-92,86],[0,-160,110],[150,-100,84],[-70,-130,74],[80,-140,70]].forEach(function(c){ctx.beginPath();ctx.arc(x+c[0],y+c[1],c[2],0,6.3);ctx.fill()});
   var f=.8+.2*Math.sin(fc*.04);glow(x,y+30,110*f,'#8cffb0',.7);ctx.fillStyle='#d8ffe6';ctx.beginPath();ctx.ellipse(x,y+30,9,15*f,0,0,6.3);ctx.fill();
   for(i=0;i<14;i++)glow(x-220+((i*97+fc*.3)%440),y-160+((i*53+fc*.6)%260),7,'#b6ffd0',.6)}}
 else if(r==2){/* التمثال الباكي */p=lmPos(2,3100,660);x=p.x;y=p.t;if(onScreen(x-200,y-150,400,700)){ctx.fillStyle='#0c1c48';ctx.strokeStyle='#3d6bb8';ctx.lineWidth=2;
   poly([x-110,p.g,x-72,y+70,x-40,y+40,x+40,y+40,x+72,y+70,x+110,p.g],1,1);ctx.beginPath();ctx.ellipse(x,y-28,56,72,0,0,6.3);ctx.fill();ctx.stroke();poly([x-70,y-60,x-40,y-135,x,y-95,x+40,y-135,x+70,y-60],1,1);
   ctx.fillStyle='#8fd8ff';[-22,22].forEach(function(e,n){glow(x+e,y-26,20,'#8fd8ff',.9);ctx.beginPath();ctx.ellipse(x+e,y-26,8,3,0,0,6.3);ctx.fill();for(k=0;k<5;k++){var d=(fc*2.6+k*44+n*20)%220;ctx.globalAlpha=1-d/220;ctx.fillRect(x+e-1.5,y-20+d,3,12);ctx.globalAlpha=1}})}
   /* القناة */if(onScreen(ox+2760,oy+880,700,460)){ctx.fillStyle='#061233';ctx.fillRect(ox+2760,oy+960,700,380)}}
 else if(r==3){/* قلب البلّور */p=lmPos(3,3700,690);x=p.x;y=p.t;if(onScreen(x-200,y-200,400,650)){var b=1+Math.max(0,Math.sin(fc*.07))*.07;glow(x,y,230*b,'#f58bff',.4);ctx.fillStyle='#35105a';ctx.strokeStyle='#d48bff';ctx.lineWidth=2;
   poly([x,y-120*b,x+62*b,y-46,x+40*b,y+66,x,y+128*b,x-46*b,y+60,x-64*b,y-40],1,1);ctx.beginPath();ctx.moveTo(x,y-120*b);ctx.lineTo(x-6,y+128*b);ctx.moveTo(x-64*b,y-40);ctx.lineTo(x+62*b,y-46);ctx.stroke();
   for(i=0;i<7;i++){var a=fc*.006+i*.9;ctx.fillStyle='rgba(245,139,255,.7)';var qx=x+Math.cos(a)*150,qy=y+Math.sin(a)*52;poly([qx,qy-14,qx+6,qy,qx,qy+14,qx-6,qy],1)}}
   if(onScreen(ox+3300,oy+900,1000,440)){ctx.fillStyle='#0b0316';ctx.fillRect(ox+3300,oy+940,1000,400);for(i=0;i<12;i++){x=ox+3340+i*84;ctx.fillStyle='rgba(120,50,160,.55)';poly([x-20,oy+1340,x,oy+1140+(i%3)*50,x+22,oy+1340],1)}}}
 else if(r==4){/* عين الوهج على برجها */p=lmPos(4,2400,672);x=p.x;y=p.t;if(onScreen(x-220,y-160,440,660)){var fl=bossDead(4)?0:flareAt(),open=fl==2?1:fl==1?.55+.2*Math.sin(fc*.4):.14;ctx.fillStyle='#2a0904';ctx.strokeStyle='#a6300c';ctx.lineWidth=2;
   poly([x-60,p.g,x-18,y+70,x+18,y+70,x+60,p.g],1,1);ctx.beginPath();ctx.arc(x,y,78,0,6.3);ctx.fill();ctx.stroke();for(i=0;i<8;i++){var an=i*.785+fc*.004;poly([x+Math.cos(an-.14)*80,y+Math.sin(an-.14)*80,x+Math.cos(an)*124,y+Math.sin(an)*124,x+Math.cos(an+.14)*80,y+Math.sin(an+.14)*80],1,1)}
   glow(x,y,fl==2?330:150,'#ffd23f',fl==2?.8:.45);ctx.fillStyle='#fff1a8';ctx.beginPath();ctx.ellipse(x,y,56,44*open,0,0,6.3);ctx.fill();ctx.fillStyle='#4a0d06';ctx.beginPath();ctx.ellipse(x+clamp((P.x-x)*.02,-18,18),y,9,30*open,0,0,6.3);ctx.fill()}}
 else if(r==5){/* الجرس المعلّق العظيم */p=lmPos(5,2400,640);x=p.x;y=p.t;if(onScreen(x-220,y-300,440,700)){var sw=Math.sin(fc*.018)*.07+(MX.ring[2]>0?Math.sin(fc*.2)*.05:0);ctx.translate(x,y-260);ctx.rotate(sw);ctx.strokeStyle='#6c6c92';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,-200);ctx.lineTo(0,150);ctx.stroke();
   ctx.fillStyle='#22223a';ctx.strokeStyle='#b9b9e0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-34,150);ctx.quadraticCurveTo(-70,170,-78,280);ctx.quadraticCurveTo(-84,340,-126,378);ctx.lineTo(126,378);ctx.quadraticCurveTo(84,340,78,280);ctx.quadraticCurveTo(70,170,34,150);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='rgba(232,232,255,.35)';ctx.beginPath();ctx.moveTo(-86,330);ctx.quadraticCurveTo(0,352,86,330);ctx.stroke();glow(0,400,70,'#e8e8ff',.6);ctx.fillStyle='#e8e8ff';ctx.beginPath();ctx.arc(Math.sin(fc*.018+1)*26,392,13,0,6.3);ctx.fill()}}
 ctx.restore()}
function drawBellPlat(p){var on=solidActive(p),t=MX.ring[p.bell]||0,fix=p.keep&&F(p.keep);ctx.save();
 if(on){var a=fix?1:t>90?1:(fc%12<6?.35:.8);ctx.globalAlpha=a;glow(p.x+p.w/2,p.y+6,p.w*.6,'#fff6c8',.3);ctx.fillStyle='#3b3b5e';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#fff6c8';ctx.fillRect(p.x,p.y,p.w,3)}
 else{ctx.setLineDash([4,6]);ctx.strokeStyle='rgba(232,232,255,.32)';ctx.lineWidth=1.4;ctx.strokeRect(p.x+.5,p.y+.5,p.w-1,p.h-1)}ctx.restore();return true}
function drawBridge(p){var i;if(p.off){if(p.style=='root'){ctx.strokeStyle='rgba(92,242,154,.18)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x+p.w,p.y+40);ctx.quadraticCurveTo(p.x+p.w-60,p.y+10,p.x+p.w-40,p.y+80);ctx.stroke()}return true}
 if(p.style=='root'){ctx.fillStyle='#3a2a18';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#5cf29a';ctx.fillRect(p.x,p.y,p.w,2);ctx.strokeStyle='#6b4a2a';ctx.lineWidth=4;ctx.beginPath();for(i=0;i<=p.w;i+=26)ctx.lineTo(p.x+i,p.y+9+Math.sin(i*.09)*7);ctx.stroke()}
 else{ctx.fillStyle='#2b1140';ctx.fillRect(p.x,p.y,p.w,6);ctx.fillStyle='#d48bff';ctx.fillRect(p.x,p.y,p.w,2);for(i=10;i<p.w;i+=34)ctx.fillRect(p.x+i,p.y+6,8,8)}return true}
function drawAwn(p){ctx.fillStyle='#3a0f08';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#ff8a3c';ctx.fillRect(p.x,p.y,p.w,2);ctx.fillStyle='#57170c';for(var i=0;i<p.w-8;i+=22)poly([p.x+i,p.y+p.h,p.x+i+11,p.y+p.h+11,p.x+i+22,p.y+p.h],1);return true}
function front15(r){if(r<1||r>5)return;var ox=rox(r),oy=roy(r),i,k,s,x,y;ctx.save();
 /* مياه القناة */
 if(r==2&&onScreen(ox+2760,oy+960,700,200)){ctx.fillStyle='rgba(30,90,180,.62)';ctx.beginPath();ctx.moveTo(ox+2760,oy+1340);for(x=0;x<=700;x+=20)ctx.lineTo(ox+2760+x,oy+1040+Math.sin(x*.04+fc*.06)*5);ctx.lineTo(ox+3460,oy+1340);ctx.fill()}
 /* الأعمدة الظليلة والوهج */
 if(r==4&&!bossDead(4)){var fl=flareAt(),cool=F('shade4');
  for(i=0;i<MX.shades.length;i++){s=MX.shades[i];if(s.reg!=4||(s.flag&&!F(s.flag))||!onScreen(s.x,s.y-20,s.w,oy+900-s.y+20))continue;var g=ctx.createLinearGradient(0,s.y,0,oy+900);g.addColorStop(0,'rgba(8,2,12,.55)');g.addColorStop(1,'rgba(8,2,12,.22)');ctx.fillStyle=g;ctx.fillRect(s.x,s.y+14,s.w,oy+886-s.y);
   if(s.flag){ctx.fillStyle='#3a0f08';ctx.fillRect(s.x,s.y,s.w,12);ctx.fillStyle='#ff8a3c';ctx.fillRect(s.x,s.y,s.w,2)}}
  for(i=0;i<MX.plates.length;i++){s=MX.plates[i];if(!onScreen(s.x,s.y-60,s.w,80))continue;var ps=cool?0:plateState(s);ctx.fillStyle=ps==2?'#ffd23f':ps==1?(fc%14<7?'#ff7a2a':'#a6300c'):'#57170c';ctx.fillRect(s.x,s.y-4,s.w,8);ctx.strokeStyle='#ffb36d';ctx.lineWidth=1;ctx.strokeRect(s.x+.5,s.y-3.5,s.w-1,7);if(ps==2){glow(s.x+s.w/2,s.y-12,s.w*.7,'#ff7a2a',.7);for(k=0;k<4;k++){x=s.x+12+k*(s.w-24)/3;var h=22+Math.sin(fc*.4+k*2)*10;ctx.fillStyle='rgba(255,190,70,.85)';poly([x-6,s.y-4,x,s.y-4-h,x+6,s.y-4],1)}}}
  if(fl&&P.x-ox>900&&P.x-ox<4300&&P.y+P.h-oy<=905){ctx.globalAlpha=fl==2?(SET.calm?.1:.22):.07+.05*Math.sin(fc*.3);ctx.fillStyle='#ffd23f';ctx.fillRect(vis.x,vis.y,vis.w,vis.h);ctx.globalAlpha=1;
   if(inShade(P.x+12,P.y,4))txt('في الظل',P.x+12,P.y-12,11,'#bfe3ff')}}
 /* ستائر الأسرار */
 for(i=0;i<MX.curt.length;i++){s=MX.curt[i];if(s.reg!=r||s.col=='none')continue;var inside=P.x+12>s.x&&P.x+12<s.x+s.w&&P.y+P.h>s.y&&P.y<s.y+s.h;s.a+=((inside?.14:.94)-s.a)*.12;if(!onScreen(s.x,s.y,s.w,s.h))continue;ctx.globalAlpha=s.a;
  if(s.col=='leaf'){for(k=0;k<s.w/26;k++){x=s.x+13+k*26;var len=s.h-30-(k*37)%90,sw=Math.sin(fc*.02+k)*5;ctx.strokeStyle=k%2?'#0f4a2c':'#15603a';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(x,s.y);ctx.quadraticCurveTo(x+sw*2,s.y+len/2,x+sw,s.y+len);ctx.stroke()}}
  else if(s.col=='water'){ctx.fillStyle='rgba(30,80,170,.82)';ctx.fillRect(s.x,s.y,s.w,s.h);ctx.fillStyle='rgba(190,230,255,.5)';for(k=0;k<34;k++)ctx.fillRect(s.x+6+(k*47)%(s.w-12),s.y+((fc*7+k*83)%(s.h-30)),2,26)}
  else{ctx.fillStyle='#1b0a30';ctx.strokeStyle='#8a3fb0';ctx.lineWidth=2;for(k=0;k<6;k++){y=s.y+k*s.h/6;poly([s.x,y,s.x+s.w*.55,y+22,s.x+s.w,y-6,s.x+s.w,y+s.h/6+6,s.x,y+s.h/6+10],1,1)}}ctx.globalAlpha=1}
 /* الكروم */
 for(i=0;i<MX.vines.length;i++){s=MX.vines[i];if(s.reg!=r||!onScreen(s.x-s.len,s.y,s.len*2,s.len+30))continue;var tx=s.tx===undefined?s.x:s.tx,ty=s.ty===undefined?s.y+s.len:s.ty;ctx.strokeStyle='#2f8a52';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.quadraticCurveTo((s.x+tx)/2-(s.a||0)*24,(s.y+ty)/2,tx,ty);ctx.stroke();
  ctx.fillStyle='#5cf29a';for(k=1;k<6;k++){var q=k/6;ctx.beginPath();ctx.ellipse(s.x+(tx-s.x)*q+(k%2?6:-6),s.y+(ty-s.y)*q,7,3,k%2?.6:-.6,0,6.3);ctx.fill()}
  ctx.fillStyle='#2b5a36';ctx.fillRect(s.x-16,s.y-8,32,10);glow(tx,ty,26,'#b6ffd0',.8);ctx.fillStyle='#d8ffe6';ctx.beginPath();ctx.arc(tx,ty,7,0,6.3);ctx.fill()}
 /* النباتات */
 for(i=0;i<MX.plants.length;i++){s=MX.plants[i];if(s.reg!=r||!onScreen(s.x-50,s.y-90,100,100))continue;var full=MX.hold===s,sq=full?.8+Math.sin(fc*.6)*.1:s.cd>50?1.25:1;ctx.save();ctx.translate(s.x,s.y);ctx.scale(2-sq,sq);
  ctx.fillStyle='#16603a';poly([-34,0,-20,-16,-8,0],1);poly([34,0,20,-16,8,0],1);ctx.fillStyle='#2a7a4a';ctx.strokeStyle='#8cffb0';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-10,0);ctx.bezierCurveTo(-34,-14,-30,-44,-24,-50);ctx.lineTo(24,-50);ctx.bezierCurveTo(30,-44,34,-14,10,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#7a1f55';ctx.beginPath();ctx.ellipse(0,-50,25,full?3:8,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#e8ffd8';if(!full)for(k=-2;k<3;k++)poly([k*9-4,-55,k*9,-44,k*9+4,-55],1);ctx.restore();
  if(!full&&Math.abs(P.x+12-s.x)<90&&Math.abs(P.y+P.h-s.y)<80)txt('اقفز في فمها',s.x,s.y-104,12,'#d8ffe6');if(!full){ctx.fillStyle='rgba(182,255,208,.7)';var up=(fc*.8)%26;poly([s.x-6,s.y-70-up*.4,s.x,s.y-80-up*.4,s.x+6,s.y-70-up*.4],1)}}
 /* المصاعد والنواعير والسلاسل */
 for(i=0;i<MX.lifts.length;i++){var l=MX.lifts[i];if(l.reg!=r)continue;s=l.s;if(onScreen(s.x-10,l.top-60,s.w+20,l.bot-l.top+80)){ctx.strokeStyle='rgba(150,180,230,.55)';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();[s.x+8,s.x+s.w-8].forEach(function(q){ctx.moveTo(q,l.top-70);ctx.lineTo(q,s.y)});ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle=r==3?'#3a1456':'#1b2f66';ctx.fillRect(s.x,s.y,s.w,16);ctx.fillStyle=L[r].e;ctx.fillRect(s.x,s.y,s.w,3);ctx.fillRect(s.x+8,s.y+16,4,8);ctx.fillRect(s.x+s.w-12,s.y+16,4,8);
   ctx.beginPath();ctx.arc(s.x+s.w/2,l.top-70,14,0,6.3);ctx.stroke()}}
 for(i=0;i<MX.wheels.length;i++){var w=MX.wheels[i];if(w.reg!=r||!onScreen(w.x-w.r-60,w.y-w.r-30,w.r*2+120,w.r*2+60))continue;ctx.strokeStyle='#4d6fae';ctx.lineWidth=5;ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,6.3);ctx.stroke();ctx.lineWidth=3;ctx.beginPath();w.p.forEach(function(p){ctx.moveTo(w.x,w.y);ctx.lineTo(p.x+45,p.y)});ctx.stroke();ctx.fillStyle='#8fd8ff';ctx.beginPath();ctx.arc(w.x,w.y,11,0,6.3);ctx.fill();
  w.p.forEach(function(p){ctx.fillStyle='#24427e';ctx.fillRect(p.x,p.y,p.w,13);ctx.fillStyle='#bfe3ff';ctx.fillRect(p.x,p.y,p.w,3)})}
 for(i=0;i<MX.chains.length;i++){s=MX.chains[i];if(s.reg!=r||!onScreen(s.x-12,s.top,24,s.bot-s.top))continue;ctx.strokeStyle='#cfe4ff';ctx.lineWidth=2.5;for(y=s.top;y<s.bot;y+=15){ctx.beginPath();ctx.ellipse(s.x,y+7,(y/15|0)%2?3:6,9,0,0,6.3);ctx.stroke()}
  if(Math.abs(P.x+12-s.x)<60&&!MX.chain)txt('▲ تسلّق',s.x,s.bot-70,12,'#d4f0ff')}
 /* السكك والعربات */
 for(i=0;i<MX.carts.length;i++){var c=MX.carts[i];if(c.reg!=r)continue;ctx.strokeStyle='#8a5aa8';ctx.lineWidth=4;ctx.beginPath();c.p.forEach(function(q,n){n?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#4a2a66';
  for(k=1;k<c.p.length;k++){var a=c.p[k-1],b=c.p[k],n=Math.hypot(b[0]-a[0],b[1]-a[1])/36|0;ctx.beginPath();for(var j=0;j<n;j++){x=a[0]+(b[0]-a[0])*j/n;y=a[1]+(b[1]-a[1])*j/n;ctx.moveTo(x,y);ctx.lineTo(x,y+9)}ctx.stroke()}
  s=c.s;ctx.fillStyle='#4b2168';ctx.strokeStyle='#f58bff';ctx.lineWidth=1.5;poly([s.x,s.y,s.x+s.w,s.y,s.x+s.w-14,s.y+18,s.x+14,s.y+18],1,1);ctx.fillStyle='#ffd1ff';ctx.fillRect(s.x,s.y,s.w,3);
  [22,s.w-22].forEach(function(q){ctx.fillStyle='#1a0a26';ctx.beginPath();ctx.arc(s.x+q,s.y+19,7,0,6.3);ctx.fill();ctx.stroke()})}
 /* الأجراس */
 for(i=0;i<MX.bells.length;i++){s=MX.bells[i];if(s.reg!=r||!onScreen(s.x-40,s.y-100,80,100))continue;ctx.save();ctx.strokeStyle='#8a8ab5';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(s.x-28,s.y);ctx.lineTo(s.x-28,s.y-76);ctx.lineTo(s.x+28,s.y-76);ctx.lineTo(s.x+28,s.y);ctx.stroke();ctx.translate(s.x,s.y-72);ctx.rotate(Math.sin(fc*.35)*s.sw*.6);
  ctx.fillStyle='#c9b36a';ctx.strokeStyle='#fff6c8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-8,4);ctx.quadraticCurveTo(-18,12,-19,36);ctx.lineTo(-25,46);ctx.lineTo(25,46);ctx.lineTo(19,36);ctx.quadraticCurveTo(18,12,8,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#6b5a2a';ctx.beginPath();ctx.arc(0,50,6,0,6.3);ctx.fill();ctx.restore();
  if(MX.ring[s.grp]>0)glow(s.x,s.y-48,60,'#fff6c8',.6);else if(Math.abs(P.x+12-s.x)<80)txt('اضرب الجرس',s.x,s.y-92,12,'#fff6c8')}
 /* رافعات الطرق المختصرة */
 for(i=0;i<ACT_.length;i++){s=ACT_[i];if(!s.lever||s.reg!=r||!onScreen(s.x-30,s.y-60,60,60))continue;var on=F(s.id)||bossDead(r);ctx.fillStyle='#2a3350';ctx.fillRect(s.x-13,s.y-10,26,10);ctx.strokeStyle='#c9d2ea';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(s.x,s.y-8);ctx.lineTo(s.x+(on?16:-16),s.y-42);ctx.stroke();glow(s.x+(on?16:-16),s.y-44,18,on?'#8cffb0':'#ffd23f',.8)}
 ctx.restore()}
