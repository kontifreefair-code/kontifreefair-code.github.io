/* Hollow Runner — بناء العالم والتصادم */
/* ===== WORLD: توليد المملكة المترابطة + التصادم الموحّد ===== */
var W_={solids:[],haz:[],pads:[],movers:[],spawns:[],chests:[],benches:[],notes:[],shards:[],secrets:[],fakes:[],altars:[],statues:[],arenas:[],npcs:[],rocks:[],coins:[],doors:[]};
var HASH={},HC_=400;
function hkey(i,j){return i*1000+j}
function addSolid(s){W_.solids.push(s);var x0=s.x/HC_|0,x1=(s.x+s.w)/HC_|0,y0=s.y/HC_|0,y1=(s.y+s.h)/HC_|0;for(var i=x0;i<=x1;i++)for(var j=y0;j<=y1;j++){var k=hkey(i,j);(HASH[k]=HASH[k]||[]).push(s)}return s}
var qStamp=0;
function query(x,y,w,h){var out=[],x0=x/HC_|0,x1=(x+w)/HC_|0,y0=y/HC_|0,y1=(y+h)/HC_|0;qStamp++;for(var i=x0;i<=x1;i++)for(var j=y0;j<=y1;j++){var a=HASH[hkey(i,j)];if(!a)continue;for(var n=0;n<a.length;n++){var s=a[n];if(s._q!==qStamp){s._q=qStamp;out.push(s)}}}return out}
function gateOpen(g){if(g=='names3')return!!F('names3')||bossDead(8);
 if(!g)return true;if(!SV)return false;var p=g.split(':');if(p[0]=='boss')return!!(SV.bosses[p[1]]&&SV.bosses[p[1]].dead);if(p[0]=='ab')return false;return!!SV.flags[g]}
function hasAb(a){for(var i=0;i<NR;i++)if(BOSS[i].ab==a&&SV.bosses[i]&&SV.bosses[i].dead)return true;return false}
function solidActive(s,opts){if(s.off)return false;if(s.ph!==undefined&&s.ph!==MIR.ph&&!bossDead(7))return false;
 if(s.bell!==undefined&&!bellOn(s))return false;
 switch(s.t){case'gate':return!gateOpen(s.req);case'break':return!SV.broken[s.id];case'barrier':return!(opts&&opts.soul);case'door':return!!(s.arena.active);default:return true}}
/* تصادم موحّد لكل الكائنات */
function moveBody(b,dx,dy,opts){opts=opts||{};var res={l:0,r:0,g:0,c:0,on:null},i,s,list;
 if(dx){b.x+=dx;list=query(b.x,b.y,b.w,b.h);for(i=0;i<list.length;i++){s=list[i];if(s.t=='oneway'||!solidActive(s,opts)||!ovl2(b,s))continue;if(dx>0){b.x=s.x-b.w;res.r=s}else{b.x=s.x+s.w;res.l=s}}}
 if(dy){var py=b.y;b.y+=dy;list=query(b.x,b.y,b.w,b.h);for(i=0;i<list.length;i++){s=list[i];if(!solidActive(s,opts)||!ovl2(b,s))continue;
  if(s.t=='oneway'){if(dy>0&&py+b.h<=s.y+6&&!opts.drop){b.y=s.y-b.h;res.g=1;res.on=s}}
  else if(dy>0){if(py+b.h<=s.y+14){b.y=s.y-b.h;res.g=1;res.on=s}}else if(py>=s.y+s.h-14){b.y=s.y+s.h;res.c=s}}}
 return res}
function solidAt(x,y,opts){var list=query(x,y,1,1);for(var i=0;i<list.length;i++){var s=list[i];if(s.t!='oneway'&&solidActive(s,opts)&&x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h)return s}return null}
function floorBelow(x,y,max){var list=query(x,y,1,max),best=1e9;for(var i=0;i<list.length;i++){var s=list[i];if(x>s.x&&x<s.x+s.w&&s.y>=y-8&&s.y<best&&solidActive(s))best=s.y}return best}
/* ---------- توليد المناطق ---------- */
var CHEST_LOOT={
'0c':{item:'r_coin',coins:30},'0a':{item:'m_guard'},'0k':{item:'r_swift',ess:2},'0j':{coins:80,cons:{ore:2}},'0g':{coins:25,cons:{potion:1}},'0h':{coins:25,cons:{ether:1}},
'1c':{item:'a_leather',coins:40},'1a':{item:'w_swift'},'1k':{item:'x_lantern'},'1j':{cons:{ore:3},coins:60},'1g':{coins:35,cons:{spore:2}},'1h':{coins:35,cons:{potion:1}},
'2c':{cons:{ore:3},coins:60},'2a':{item:'m_sage'},'2k':{item:'x_tear',ess:2},'2j':{item:'r_reach'},'2g':{coins:45,cons:{tear:2}},'2h':{coins:45,cons:{potion:2}},
'3c':{item:'a_crystal'},'3a':{item:'x_feather'},'3k':{cons:{ore:5},ess:3},'3j':{coins:150,ess:2},'3g':{coins:50,cons:{dust:3}},'3h':{coins:50,cons:{ether:2}},
'4c':{item:'s_spikes'},'4a':{cons:{ore:5},coins:120},'4k':{item:'m_sun'},'4j':{coins:180,ess:3},'4g':{coins:60,cons:{ember:2}},'4h':{coins:60,cons:{potion:2}},
'5c':{item:'a_mirror'},'5a':{item:'r_blood'},'5k':{ess:8,cons:{ore:5}},'5j':{coins:220},'5g':{coins:70,cons:{dust:4}},'5h':{coins:70,cons:{potion:2}},
'6c':{coins:250,cons:{ore:6}},'6a':{item:'x_ember'},'6k':{ess:6,coins:100},'6j':{item:'s_nova'},'6g':{coins:80,cons:{shell:4}},'6h':{coins:80,cons:{ether:2}},
'7c':{item:'x_prism'},'7a':{ess:8},'7k':{item:'r_crit'},'7j':{coins:300,cons:{ore:6}},'7g':{coins:90,cons:{dust:5}},'7h':{coins:90,cons:{potion:3}},
'8c':{ess:12,coins:300},'8a':{cons:{ore:10}},'8k':{item:'r_king',ess:5},'8j':{coins:500},'8g':{coins:120,cons:{ember:4}},'8h':{coins:120,cons:{potion:3,ether:3}}};
function chest(x,y,id,reg,extra){var c={x:x,y:y,id:id,reg:reg,loot:CHEST_LOOT[id]||{coins:50}};if(extra)for(var k in extra)c[k]=extra[k];W_.chests.push(c)}
function buildWorld(){
 reset15();DYN=[];SEAS=[];VENTS=[];LOWG=[];VOIDS=[];MIRS=[];RIFTS=[];ACT_=[];LABELS=[];
 W_={solids:[],haz:[],pads:[],movers:[],spawns:[],chests:[],benches:[],notes:[],shards:[],secrets:[],fakes:[],altars:[],statues:[],arenas:[],npcs:[],rocks:[],coins:[],doors:[]};HASH={};
 var links=LINKS.map(function(l,i){var o={id:i,a:l.a,b:l.b,v:l.v,g:l.g};return o});
 for(var i=0;i<NR;i++)genRegion(i,links);
 links.forEach(function(l){if(l.v)genShaft(l)});;
 W_.movers.forEach(function(m){hashSpan(m,m.x0-m.range,m.y,m.x0+m.range+m.w,m.y+m.h)})}
function linkOf(i,dir,links){var c=RPOS[i][0],r=RPOS[i][1];for(var k=0;k<links.length;k++){var l=links[k],j=l.a==i?l.b:l.b==i?l.a:-1;if(j<0)continue;var dc=RPOS[j][0]-c,dr=RPOS[j][1]-r;
 if(dir=='L'&&dc<0&&!l.v||dir=='R'&&dc>0&&!l.v||dir=='U'&&dr<0&&l.v||dir=='D'&&dr>0&&l.v)return l}return null}
function genRegion(i,links){if(i==0){gen0(genFrame(0,links));return}if(i<6){GEN15[i](genFrame(i,links));return}var K=genFrame(i,links);[gen6,gen7,gen8][i-6](K)}
function genTemplate(i,links){
 var ox=rox(i),oy=roy(i),r=rng(i*977+13),c=L[i],k,x;
 function S_(x,y,w,h,t,extra){var s={x:ox+x,y:oy+y,w:w,h:h,t:t||'solid',reg:i};if(extra)for(var q in extra)s[q]=extra[q];return addSolid(s)}
 function Hz(x,y,w,h,kind){W_.haz.push({x:ox+x,y:oy+y,w:w,h:h,kind:kind,reg:i})}
 var L_=linkOf(i,'L',links),R_=linkOf(i,'R',links),U_=linkOf(i,'U',links),D_=linkOf(i,'D',links);
 /* السقف والقاع */
 if(U_){S_(0,0,2250,40);S_(2550,0,2250,40)}else S_(0,0,4800,40);
 if(D_){S_(0,1340,2250,60);S_(2550,1340,2250,60)}else S_(0,1340,4800,60);
 /* الجدران الجانبية وأبواب الممرات */
 [[0,L_],[4770,R_]].forEach(function(w){var wx=w[0],ln=w[1];if(ln){S_(wx,40,30,660);S_(wx,960,30,380);if(ln.g){S_(wx,700,30,200,'gate',{req:ln.g,link:ln.id});W_.doors.push({x:ox+wx+15,y:oy+800,req:ln.g,to:ln.a==i?ln.b:ln.a,reg:i})}}else S_(wx,40,30,1300)});
 /* الأرضية الرئيسية بفجوات */
 var pits=[],px=2620+r()*80;while(px<3300){var pw=64+r()*40+i*3;pits.push([px,pw]);px+=pw+230+r()*120}
 px=4480+r()*40;pits.push([px,70+i*4]);
 var cover=(i==2||i==5||i==8)?'break':'plank';
 var holes=[[1000,120]];if(D_)holes.push([2250,300]);
 var cuts=pits.concat(holes).sort(function(a,b){return a[0]-b[0]}),cx=0;
 cuts.forEach(function(cut){if(cut[0]>cx)S_(cx,900,cut[0]-cx,60);cx=cut[0]+cut[1]});S_(cx,900,4800-cx,60);
 pits.forEach(function(p){Hz(p[0],1010,p[1],40,'pit')});
 /* غطاء الكهف المخفي */
 if(cover=='break')S_(1000,900,120,30,'break',{id:'cave'+i,secret:'cave'+i});else S_(1000,900,120,14,'oneway',{plank:1});
 /* فتحة البئر النازلة */
 if(D_){if(D_.g=='ab:pound')S_(2250,900,300,30,'break',{id:'shaft'+i});else{S_(2250,900,300,14,'oneway',{lid:1})}
  if(D_.g&&D_.g!='ab:pound')S_(2250,1340,300,60,'gate',{req:D_.g,link:D_.id});if(D_.g)W_.doors.push({x:ox+2400,y:oy+880,req:D_.g,to:D_.a==i?D_.b:D_.a,reg:i,down:1})}
 if(U_&&U_.g&&U_.g!='ab:pound')W_.doors.push({x:ox+2400,y:oy+880,req:U_.g,to:U_.a==i?U_.b:U_.a,reg:i,up:1});
 /* الكهف السفلي */
 S_(870,960,30,380);S_(2130,960,30,380);
 [[1040,1250],[990,1160],[1060,1065],[1000,975]].forEach(function(s){S_(s[0],s[1],110,12,'oneway')});
 W_.rocks.push({x:ox+30,y:oy+960,w:840,h:380},{x:ox+2160,y:oy+960,w:90,h:380},{x:ox+2550,y:oy+960,w:2220,h:380});
 W_.secrets.push({id:'cave'+i,n:'كهف '+c.n+' المخفي',reg:i,x:ox+900,y:oy+990,w:1230,h:350});
 chest(ox+2060,oy+1340,i+'c',i);
 W_.notes.push({id:'n'+i,x:ox+1930,y:oy+1340,text:NOTES[i],reg:i});
 if(i==0&&true)W_.chests.push({x:ox+1500,y:oy+1340,id:'lantern',reg:i,loot:{flag:'lantern_found'},lantern:1});
 /* الغرفة المغلقة بحاجز روحي */
 S_(1400,680,360,18);S_(1470,580,20,100,'barrier');S_(1470,562,290,18);S_(1740,580,20,100);
 chest(ox+1650,oy+680,i+'a',i,{hint:'soul'});
 /* مدخنة التسلّق */
 S_(1860,300,20,460,'solid',{climb:1});S_(1990,330,20,430,'solid',{climb:1});S_(2010,330,140,16);
 chest(ox+2105,oy+330,i+'k',i,{hint:'claw'});
 /* تحدي القفز */
 [[2660,790,80],[2790,700,70],[2930,620,70],[3200,480,80]].forEach(function(p){S_(p[0],p[1],p[2],14,'oneway',{small:1})});
 W_.movers.push({x:ox+3040,y:oy+550,w:80,h:14,x0:ox+3040,range:90,spd:.018+i*.001,phase:r()*6,reg:i,t:'oneway'});addSolid(W_.movers[W_.movers.length-1]);
 S_(2940,390,130,14);chest(ox+3000,oy+390,i+'j',i);
 if(i>0){Hz(2860,560,30,30,'thorn');Hz(3150,440,30,30,'thorn')}
 /* المنصات الوسطى والعملات */
 var mids=[[780,790,110],[1150,780,150],[1330,785,60],[2620,780,0],[3280,720,110],[4520,780,160],[4620,660,110],[260,760,120]];
 mids.forEach(function(m){if(!m[2])return;var w=m[2];S_(m[0],m[1],w,16,'oneway');for(k=0;k<3;k++)if(w>100)W_.coins.push({id:i+'_'+m[0]+'_'+k,x:ox+m[0]+w/2-30+k*30,y:oy+m[1]-26,reg:i})});
 for(x=4560;x<4720;x+=40)W_.coins.push({id:i+'_f'+x,x:ox+x,y:oy+620,reg:i});
 for(x=1150;x<1900;x+=75)W_.coins.push({id:i+'_cv'+x,x:ox+x,y:oy+1300,reg:i});
 /* قاعة الزعيم العليا */
 [[3420,805,120],[3540,710,110],[3420,610,110]].forEach(function(s){S_(s[0],s[1],s[2],14,'oneway',{stair:1})});
 S_(3700,500,750,40,'solid',{arena:1});S_(4420,180,30,320);
 S_(3820,390,130,16,'oneway');S_(4170,390,130,16,'oneway');
 var ar={boss:i,reg:i,x:ox+3700,G:oy+500,w:720,active:false,trig:ox+3800};W_.arenas.push(ar);
 S_(3670,180,30,320,'door',{arena:ar});
 W_.statues.push({x:ox+3340,y:oy+900,boss:i,reg:i});
 /* شظية الذاكرة */
 S_(2000,720,92,14,'oneway');W_.shards.push({x:ox+2046,y:oy+688,reg:i});
 /* المنطقة الآمنة */
 W_.benches.push({x:ox+360,y:oy+900,reg:i});
 NPC.forEach(function(n){if(n.r==i)W_.npcs.push({x:ox+n.x,y:oy+900,d:n,reg:i})});
 W_.altars.push({x:ox+850,y:oy+900,reg:i,id:'alt'+i});
 chest(ox+2700,oy+900,i+'g',i);chest(ox+4700,oy+900,i+'h',i);
 /* النوابض (المناطق ذات النوابض في الأصل) */
 if(c.mc=='bounce'){[1650,3900,4350].forEach(function(px){W_.pads.push({x:ox+px,y:oy+900,reg:i})})}
 else W_.pads.push({x:ox+4350,y:oy+900,reg:i});
 /* الأشواك */
 [[1260,52],[2150,40],[3740,52],[4100,52]].forEach(function(s,n){if(r()<.55+i*.05)Hz(s[0],884,s[1]+(i>4?26:0),16,'spike')});
 /* نقاط ظهور الأعداء */
 var pool=REG_EN[i],spots=[[900,900],[1200,900],[1550,900],[1800,900],[2160,900],[2660,900],[3000,900],[3500,900],[3850,900],[4200,900],[4580,900],[1180,780],[3330,720],[4560,780],[1350,1340],[1750,1340],[3950,900]];
 if(i==0)spots=spots.filter(function(s,n){return n!=0});
 spots.forEach(function(s,n){var t=pool[(n+(r()*pool.length|0))%pool.length];if(s[1]<900&&!EN[t].fly&&t!='r'&&t!='w')t='f';if(t=='l'&&s[1]!=900)t='w';
  W_.spawns.push({x:ox+s[0],y:oy+s[1],t:t,reg:i,id:i+'s'+n,cave:s[1]>1000})});
 if(i==0||i==1||i==3){var ob=i==0?9:i==1?10:11;var oa={boss:ob,reg:i,x:ox+1300,G:oy+1340,w:800,active:false,trig:ox+1500,opt:1,ymin:oy+1000};W_.arenas.push(oa);
  S_(1270,960,30,380,'door',{arena:oa})}
}
function genShaft(l){var a=RPOS[l.a][1]<RPOS[l.b][1]?l.a:l.b,b=a==l.a?l.b:l.a,ox=rox(a),top=roy(a)+FLOOR,bot=roy(b)+FLOOR;
 addSolid({x:ox+2220,y:top+60,w:30,h:bot-top-260,t:'solid',reg:a});addSolid({x:ox+2550,y:top+60,w:30,h:bot-top-260,t:'solid',reg:a});
 var y=bot-95,n=0;while(y>top+60){addSolid({x:ox+(n%2?2410:2260),y:y,w:130,h:12,t:'oneway',reg:y>roy(b)?b:a,step:1});y-=95;n++}
 addSolid({x:ox+(n%2?2410:2260),y:top+75,w:130,h:12,t:'oneway',reg:a,step:1})}
