/* Hollow Runner — المهام والتحديات والتفاعل والتحديث الرئيسي */
/* ===== SYSTEMS: المهام، الإنجازات، أحداث العالم، التحديات، التفاعل ===== */
/* ---------- المهام ---------- */
function Q(id){var q=SV.quests[id];return q||{st:'none',step:0,prog:0}}
function startQuest(id,quiet){var d=QU[id];if(!d||SV.quests[id])return;SV.quests[id]={st:'active',step:0,prog:0};if(!quiet){toast('مهمة جديدة: '+d.n,'#ffe9a8');sfx('quest_new')}questCheck()}
function stepGoal(d,q){return d.steps[q.step]}
/* تقدم الخطوة الحالية من حالة اللعبة (للأنواع القابلة للحساب) */
function stepValue(s,q){var t=s[0],g=s[1];switch(t){
 case'boss':return SV.bosses[g]&&SV.bosses[g].dead?1:0;
 case'discover':return g=='any'?Object.keys(SV.disc).length:(SV.disc[g]?1:0);
 case'chest':return Object.keys(SV.chests).filter(function(k){return k!='lantern'}).length;
 case'flag':return g=='shards5'?(shardCount()>=5?1:0):g=='relics5'?(RELICS.filter(function(r){return SV.inv[r]}).length>=5?1:0):(F(g)?1:0);
 case'collect':return Math.min(s[2],SV.cons[g]||0);
 case'challenge':return SV.stats.challenges;
 case'secret':return Object.keys(SV.notes).length;
 default:return q.prog}}
var qBusy=false;
function questCheck(){if(!SV||qBusy)return;qBusy=true;var again=true;while(again){again=false;
 for(var id in QU){var d=QU[id],q=SV.quests[id];
  if(!q){if(d.auto||d.after&&d.kind=='main'&&Q(d.after).st=='done'){SV.quests[id]={st:'active',step:0,prog:0};toast('مهمة جديدة: '+d.n,'#ffe9a8');again=true}
   else if(d.hidden&&d.steps[0][0]=='boss'&&SV.bosses[d.steps[0][1]]){SV.quests[id]={st:'active',step:0,prog:0};again=true}
   else if(id=='q_shadow'&&bossAvailable(9)){startQuest(id);again=true}else if(id=='q_collect'&&shardCount()>=2){startQuest(id);again=true}continue}
  if(q.st!='active')continue;var s=d.steps[q.step];if(!s)continue;if(s[0]=='talk')continue;
  var v=stepValue(s,q);if(s[0]!='kill')q.prog=Math.min(s[2],v);
  if(q.prog>=s[2]){q.step++;q.prog=0;again=true;if(q.step>=d.steps.length)completeQuest(id);else sfx('quest_step')}}}qBusy=false}
function completeQuest(id){var d=QU[id],q=SV.quests[id];q.st='done';q.step=d.steps.length;SV.stats.quests++;var r=d.rew;
 if(r.xp)gainXP(r.xp);if(r.coins)gainCoins(r.coins);if(r.ess)SV.essence+=r.ess;if(r.cons)for(var k in r.cons)addCons(k,r.cons[k]);if(r.items)r.items.forEach(function(i){giveItem(i)});
 toast('✔ اكتملت المهمة: '+d.n,'#8cffb0');sfx('quest');Bus.emit('questDone',{id:id});writeSave('quest')}
function talkStep(npc){for(var id in SV.quests){var q=SV.quests[id];if(q.st!='active')continue;var d=QU[id],s=d.steps[q.step];if(s&&s[0]=='talk'&&s[1]==npc){
  /* استهلاك العناصر المجموعة عند التسليم */
  var prev=d.steps[q.step-1];if(prev&&prev[0]=='collect'){if((SV.cons[prev[1]]||0)<prev[2])continue;SV.cons[prev[1]]-=prev[2]}
  q.step++;q.prog=0;if(q.step>=d.steps.length)completeQuest(id)}}questCheck()}
Bus.on('kill',function(e){for(var id in SV.quests){var q=SV.quests[id];if(q.st!='active')continue;var s=QU[id].steps[q.step];if(!s||s[0]!='kill')continue;var g=s[1];
  if(g=='elite'?e.elite:g.indexOf('@')>0?(g==e.t+'@'+e.reg):g==e.t){q.prog++;if(q.prog<s[2])floatText(P.x+12,P.y-20,QU[id].n+' '+q.prog+'/'+s[2],'#ffe9a8',12)}}questCheck()});
['boss','collect','item','flag','chest','note','region','challengeDone'].forEach(function(n){Bus.on(n,function(){questCheck()})});
function questPct(id){var d=QU[id],q=Q(id);if(q.st=='done')return 100;if(q.st!='active')return 0;var s=d.steps[q.step];var cur_=s?Math.min(1,(s[0]=='talk'?0:q.prog)/s[2]):0;return Math.round((q.step+cur_)/d.steps.length*100)}
function trackedQuest(){var ids=Object.keys(SV.quests).filter(function(i){return SV.quests[i].st=='active'&&QU[i]});if(!ids.length)return null;if(SV.tracked&&ids.indexOf(SV.tracked)>=0)return SV.tracked;var m=ids.filter(function(i){return QU[i].kind=='main'});return m[0]||ids[0]}
/* ---------- الإنجازات ---------- */
var ACH=[
['first_blood','أول انتصار','اهزم أول عدو',function(){return SV.stats.kills>=1}],
['coin_25','جامع الأرواح','اجمع 25 عملة',function(){return SV.stats.coinsTotal>=25}],
['combo_5','سلسلة خماسية','سلسلة ×5',function(){return SV.stats.comboBest>=5}],
['combo_12','إعصار القتال','سلسلة ×12',function(){return SV.stats.comboBest>=12}],
['boss_one','سقوط أول زعيم','اهزم زعيماً',function(){return SV.stats.bossKills>=1}],
['chapter_9','نهاية الصمت','اهزم الملك المجهول',function(){return!!(SV.bosses[8]&&SV.bosses[8].dead)}],
['no_damage','درع الظلال','اهزم زعيماً دون تلقي ضرر',function(){return Object.keys(SV.bosses).some(function(k){return SV.bosses[k].nohit})}],
['memory','ذاكرة كاملة','اجمع الشظايا التسع',function(){return shardCount()>=9}],
['secret_1','عين تبحث','اكتشف منطقة سرية',function(){return Object.keys(SV.secrets).length>=1}],
['secret_all','لا أسرار بعد الآن','اكتشف جميع الكهوف التسعة',function(){return Object.keys(SV.secrets).length>=9}],
['legend','حامل الأسطورة','احصل على سلاح أسطوري أو خرافي',function(){return Object.keys(SV.inv).some(function(i){var x=IT[i];return x&&x.s=='weapon'&&(x.rar=='legendary'||x.rar=='mythic')})}],
['lv10','المستوى العاشر','صل إلى المستوى 10',function(){return SV.pl.level>=10}],
['lv25','حارس متمرّس','صل إلى المستوى 25',function(){return SV.pl.level>=25}],
['quests_all','لا شيء معلّق','أكمل جميع المهام',function(){return Object.keys(QU).every(function(i){return Q(i).st=='done'})}],
['relics_all','تاج الآثار','اجمع جميع الآثار',function(){return RELICS.every(function(r){return SV.inv[r]})}],
['elite_10','صائد النخبة','اهزم 10 أعداء نخبة',function(){return SV.stats.elite>=10}],
['parry_20','حائط المرآة','نفّذ 20 صدّاً مثالياً',function(){return SV.stats.parries>=20}],
['dodge_15','ظلٌّ لا يُمس','نفّذ 15 تفادياً مثالياً',function(){return SV.stats.perfects>=15}],
['explorer','المملكة كلها','اكتشف المناطق التسع',function(){return Object.keys(SV.disc).length>=9}],
['chests_30','خازن المملكة','افتح 30 صندوقاً',function(){return SV.stats.chests>=30}],
['optional_all','سادة الظلال','اهزم الزعماء السريين الثلاثة',function(){return[9,10,11].every(function(i){return SV.bosses[i]&&SV.bosses[i].dead})}],
['smith_max','نصل مكتمل','رقِّ سلاحاً إلى أقصى مستوى',function(){return Object.keys(SV.up).some(function(i){return IT[i]&&SV.up[i]>=RAR[IT[i].rar].up})}],
['trial_5','سيد المذابح','اجتز 5 تحديات مذبح',function(){return SV.stats.challenges>=5}],
['ngplus','دورة جديدة','ابدأ New Game+',function(){return SV.ng>=1}]];
function achCheck(){if(!SV)return;
 /* مكافأة الاستكشاف الكامل لكل منطقة */
 var full=0;for(var r=0;r<NR;r++){if(SV.flags['full_'+r]){full++;continue}if(SV.disc[r]&&regionPct(r)>=100){SV.flags['full_'+r]=1;full++;gainCoins(250+r*50);SV.essence+=4;addCons('ore',3);toast('★ استكشاف كامل: '+L[r].n+' — مكافأة عملات و4 أرواح و3 خام','#ffd23f');sfx('legend')}}
 if(full>=NR&&!SV.flags.full_all){SV.flags.full_all=1;gainCoins(2000);SV.essence+=30;SV.pl.sp+=5;toast('★★ استكشفتَ المملكة كلها: +2000 عملة و30 روحاً و5 نقاط مهارة','#ffd23f')}
for(var i=0;i<ACH.length;i++){var a=ACH[i];if(!SV.ach[a[0]]&&a[3]()){SV.ach[a[0]]=Date.now();toast('✦ إنجاز جديد: '+a[1],'#ffe6a6');sfx('ach')}}}
/* ---------- التحديات اليومية والأسبوعية ومكافأة الدخول (دون إنترنت) ---------- */
var CH_POOL=[['kill','اهزم {n} عدواً',[25,40],'combat'],['elite','اهزم {n} من النخبة',[2,3],'combat'],['boss','اهزم {n} زعيماً (الإعادة تُحتسب)',[1,2],'boss'],['parry','نفّذ {n} صدّات مثالية',[5,8],'combat'],['perfect','نفّذ {n} تفاديات مثالية',[4,6],'combat'],['combo','حقّق سلسلة ×{n}',[10,15],'combat'],['coins','اجمع {n} عملة',[150,300],'explore'],['chest','افتح {n} صناديق',[2,3],'explore'],['region','زُر {n} مناطق مختلفة',[3,4],'explore'],['challenge','اجتز {n} تحدي مذبح',[1,2],'combat'],['rematch','أعد قتال زعيم {n} مرة',[1,1],'boss']];
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function weekKey(){var d=new Date(),a=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-W'+Math.ceil(((d-a)/864e5+a.getDay()+1)/7)}
function genCh(key,weekly){var r=rng(hashStr(key)),pool=CH_POOL.slice(),out=[];for(var i=0;i<3;i++){var c=pool.splice(r()*pool.length|0,1)[0],n=c[2][r()*c[2].length|0];if(weekly&&c[0]!='combo')n*=c[0]=='region'?2:4;else if(weekly)n+=5;if(c[0]=='region')n=Math.min(9,n);
 out.push({m:c[0],n:n,t:c[1].replace('{n}',n),cat:c[3],p:0,done:0,claimed:0,seen:{},rew:weekly?{coins:400,xp:350,ess:4,ore:4}:{coins:90,xp:80,ess:1,ore:1}})}return out}
function refreshChallenges(){var d=dayKey(),w=weekKey();if(SV.daily.key!==d)SV.daily={key:d,list:genCh('d'+d,false)};if(SV.weekly.key!==w)SV.weekly={key:w,list:genCh('w'+w,true)}}
function chProg(m,v,key){if(!SV)return;refreshChallenges();[SV.daily,SV.weekly].forEach(function(g){g.list.forEach(function(c){if(c.m!=m||c.done)return;if(m=='combo')c.p=Math.max(c.p,v);else if(key!==undefined){if(!c.seen[key]){c.seen[key]=1;c.p++}}else c.p+=v;if(c.p>=c.n){c.p=c.n;c.done=1;toast('اكتمل تحدٍّ: '+c.t+' — استلم مكافأتك من «التحديات»','#c6fffa');sfx('quest')}})})}
Bus.on('kill',function(e){chProg('kill',1);if(e.elite)chProg('elite',1)});Bus.on('boss',function(e){chProg('boss',1);if(e.rematch&&!e.first)chProg('rematch',1)});
Bus.on('parry',function(){chProg('parry',1)});Bus.on('perfect',function(){chProg('perfect',1)});Bus.on('combo',function(e){chProg('combo',e.n)});Bus.on('coins',function(e){chProg('coins',e.n)});Bus.on('chest',function(){chProg('chest',1)});Bus.on('region',function(e){chProg('region',1,e.r)});Bus.on('challengeDone',function(){chProg('challenge',1)});
function claimCh(which,i){var c=SV[which].list[i];if(!c||!c.done||c.claimed)return false;c.claimed=1;var r=c.rew;gainCoins(r.coins);gainXP(r.xp);SV.essence+=r.ess;addCons('ore',r.ore);sfx('chest');writeSave('claim');return true}
var LOGIN_R=[{coins:50},{coins:80,potion:1},{coins:100,ether:2},{coins:120,ore:2},{coins:150,ess:2},{coins:200,potion:2,ore:2},{coins:350,ess:5}];
function loginInfo(){var today=dayKey(),y=new Date();y.setDate(y.getDate()-1);if(SV.login.last===today)return null;var st=SV.login.last===dayKey(y)?SV.login.streak+1:1;return{day:(st-1)%7,streak:st,r:LOGIN_R[(st-1)%7]}}
function claimLogin(){var l=loginInfo();if(!l)return null;SV.login={last:dayKey(),streak:l.streak};var r=l.r;if(r.coins)gainCoins(r.coins);if(r.potion)addCons('potion',r.potion);if(r.ether)addCons('ether',r.ether);if(r.ore)addCons('ore',r.ore);if(r.ess)SV.essence+=r.ess;sfx('chest');writeSave('login');return l}
/* ---------- اكتشاف المناطق والأسرار ---------- */
var CELL_W=240,CELL_H=175,CX_=20,CY_=8;
function revealAt(x,y){var reg=regionAt(x,y),lx=x-rox(reg),ly=y-roy(reg),cx=clamp(lx/CELL_W|0,0,CX_-1),cy=clamp(ly/CELL_H|0,0,CY_-1);
 var s=SV.cells[reg]||new Array(CX_*CY_+1).join('0'),a=s.split(''),ch=false;for(var i=-2;i<=2;i++)for(var j=-1;j<=1;j++){var u=cx+i,v=cy+j;if(u<0||v<0||u>=CX_||v>=CY_)continue;var k=v*CX_+u;
  if(ly<930&&(v*CELL_H+CELL_H/2)>1000)continue;/* لا نكشف الكهوف من الأعلى */
  if(a[k]!='1'){a[k]='1';ch=true}}if(ch)SV.cells[reg]=a.join('')}
function cellSeen(reg,cx,cy){var s=SV.cells[reg];return!!s&&s.charAt(cy*CX_+cx)=='1'}
function discoverSecret(id){if(SV.secrets[id])return;var s=W_.secrets.filter(function(q){return q.id==id})[0];if(!s)return;SV.secrets[id]=1;toast('✧ منطقة سرية: '+s.n,'#d4b3ff');sfx('secret');gainXP(60+s.reg*20);Bus.emit('flag',{});writeSave('secret')}
var regionBanner={t:0,r:0};
function enterRegion(r,first){cur=r;regionBanner={t:200,r:r};var isNew=!SV.disc[r];SV.disc[r]=1;SV.pl.region=r;
 populate(r);Bus.emit('region',{r:r,isNew:isNew});
 if(isNew){gainXP(40+r*25);writeSave('region')}
 if(isNew&&STORY[r]&&!SV.seen['ch'+r]&&!first){SV.seen['ch'+r]=1;showStory(ART['ch'+r],(r+1)+' — '+STORY[r].n,STORY[r].ch,function(){state='PLAY'})}}
/* ---------- التفاعل ---------- */
var near=null;
function findNear(){var px=P.x+12,py=P.y+P.h,best=null,bd=52;function chk(o,kind,label,dx){var d=Math.abs(o.x-px);if(d<(dx||bd)&&Math.abs(o.y-py)<50){bd=d;best={o:o,k:kind,l:label}}}
 W_.npcs.forEach(function(n){chk(n,'npc','تحدّث: '+n.d.n,40)});W_.benches.forEach(function(b){chk(b,'bench','استرح على المقعد',46)});
 W_.chests.forEach(function(c){if(!SV.chests[c.id])chk(c,'chest','افتح الصندوق')});W_.notes.forEach(function(n){chk(n,'note',SV.notes[n.id]?'اقرأ الرسالة':'رسالة مخفية')});
 W_.altars.forEach(function(a){if(!trial)chk(a,'altar','تحدي المذبح',34)});W_.statues.forEach(function(s){if(SV.bosses[s.boss]&&SV.bosses[s.boss].dead)chk(s,'statue','أعد قتال '+BOSS[s.boss].n,40)});
 if(WEV.cur&&WEV.cur.kind=='rift'&&!WEV.cur.on)chk(WEV.cur,'rift','ادخل الصدع',60);if(WEV.cur&&WEV.cur.kind=='chest')chk(WEV.cur,'rchest','صندوق نادر!',50);
 if(best)return best;
 for(var i=0;i<ACT_.length;i++){var o=ACT_[i];if(o.reg==cur&&Math.abs(o.x-P.x-12)<46&&Math.abs(o.y-P.y-P.h)<50&&o.show())return{o:o,k:'xact',l:o.l}}
 return null}
function interact(){if(near&&near.k=='xact'){P.intT=18;P.vx=0;near.o.fn();near=null;questCheck();return}
 if(!near)return;var o=near.o;if(P){P.intT=18;P.vx=0;if(o&&o.x!==undefined)P.d=o.x<P.x+12?-1:1}switch(near.k){
 case'npc':openDialog(o.d.id);break;
 case'bench':restBench(o);break;
 case'chest':openChest(o);break;
 case'note':var first=!SV.notes[o.id];SV.notes[o.id]=1;if(first){gainXP(30);sfx('secret')}UI.note(o.text);Bus.emit('note',{});break;
 case'altar':UI.confirm('تحدي المذبح','ثلاث موجات من الأعداء في هذه المنطقة. انتصر لتكافأ. (منتصر سابقاً: '+(SV.flags['trial_'+o.reg]||0)+')',function(){startTrial(o)});break;
 case'statue':UI.confirm('إعادة المواجهة','هل تريد مواجهة '+BOSS[o.boss].n+' مجدداً؟ أفضل زمن: '+(SV.bosses[o.boss].best||'—')+'ث',function(){rematch(o.boss)});break;
 case'rift':o.on=1;o.wave=1;spawnWave(o.x,o.y,o.reg,3,true,'rift');toast('الصدع يفتح فاه!','#c5a6ff');sfx('s_nova');break;
 case'rchest':WEV.cur=null;var c=gainCoins(150+o.reg*40);SV.essence+=3;addCons('ore',3);toast('الصندوق النادر: +'+c+' عملة، +3 أرواح، +3 خام','#ffd23f');sfx('chest');burst(o.x,o.y-20,'#ffd23f',50,8);SV.stats.events++;break}}
function openChest(c){if(SV.chests[c.id])return;SV.chests[c.id]=1;if(c.id!='lantern')SV.stats.chests++;sfx('chest');burst(c.x,c.y-20,'#ffe08a',34,7);var l=c.loot,msg=[];
 if(l.coins){msg.push(gainCoins(l.coins)+' عملة')}if(l.ess){SV.essence+=l.ess;msg.push(l.ess+' روح')}if(l.cons)for(var k in l.cons){addCons(k,l.cons[k]);msg.push(l.cons[k]+'× '+CONS[k].n)}
 if(msg.length)toast('الصندوق: '+msg.join('، '),'#ffe08a');if(l.item)giveItem(l.item);if(l.flag){setFlag(l.flag);toast('وجدتَ فانوس الطفل!','#ffe9a8')}
 gainXP(20+c.reg*8);Bus.emit('chest',{id:c.id});writeSave('chest')}
function restBench(b){P.hp=P.mh;P.so=Math.max(P.so,66);P.revived=0;SV.benches[b.reg]=1;SV.pl.bench=b.reg;P.safeX=b.x-12;P.safeY=b.y-44;
 regState={};ens=ens.filter(function(e){return e.event});projs.length=0;zones.length=0;populate(cur,true);sfx('bench');burst(b.x,b.y-30,'#c6e2ff',30,5);writeSave('bench');toast('استرحت. تم حفظ اللعبة.','#c6e2ff');UI.open('bench')}
/* ---------- الانتقال السريع واختيار المستوى ---------- */
function canTravel(r){return!!SV.disc[r]}
function teleport(x,y){P.x=x-12;P.y=y-P.h-1;P.vx=P.vy=0;P.safeX=P.x;P.safeY=P.y;P.iv=60;P.dt=0;P.pound=0;cam=clamp(P.x-VW*.45,0,3*RW-VW);camY=P.y-280;
 endArena();trial=null;WEV.cur=null;ens.length=0;pickups.length=0;fps.length=0;regState={}}
function travelTo(r){RUSH.on=0;if(!canTravel(r))return false;var b=W_.benches.filter(function(q){return q.reg==r})[0];teleport(b.x,b.y);cur=r;enterRegion(r,true);state='PLAY';paused=false;sfx('travel');burst(P.x+12,P.y+20,'#c6e2ff',30,6);writeSave('travel');return true}
function rematch(i){var a=arenaOf(i);if(!a)return false;var reg=a.reg;if(!SV.bosses[i]||!SV.bosses[i].dead)return false;teleport(a.x+110,a.G);cur=reg;SV.disc[reg]=1;state='PLAY';paused=false;populate(reg);startBoss(i,true);
 if(boss&&boss.arena.flip){var f=boss.arena;P.x=f.x+f.w-150;P.safeX=P.x;cam=clamp(P.x-VW*.5,0,3*RW-VW)}return true}
/* ---------- الحوار ---------- */
var dlg=null;
function openDialog(npcId){var d=DLG[npcId];var n=NPC.filter(function(q){return q.id==npcId})[0];dlg={id:npcId,n:n,node:typeof d.start=='function'?d.start():d.start};sfx('talk');talkStep(npcId);dlg.node=typeof d.start=='function'?d.start():d.start;UI.open('dialog')}
function dlgChoose(i){var d=DLG[dlg.id],node=d[dlg.node],o=node.o[i];if(!o)return;var shop=null;(o[2]||[]).forEach(function(a){var p=a.split(':');
  if(p[0]=='quest')startQuest(p[1]);else if(p[0]=='flag'){setFlag(p[1]);if(p[1].indexOf('grove')==0)toast('قرارك غيّر المسار الأخضر','#8cffb0')}else if(p[0]=='coins'){gainCoins(+p[1])}else if(p[0]=='xp')gainXP(+p[1]);else if(p[0]=='give')giveItem(p[1]);else if(p[0]=='talk')talkStep(dlg.id);else if(p[0]=='shop')shop=p[1]});
 questCheck();writeSave();if(shop){UI.open('shop',shop);return}if(o[1]){dlg.node=o[1];UI.open('dialog')}else UI.close()}
/* ---------- المتاجر ---------- */
function bossesDown(){var n=0;for(var i=0;i<9;i++)if(SV.bosses[i]&&SV.bosses[i].dead)n++;return n}
function discount(){return F('grove_saved')?.85:1}
function goodInfo(g){var id=Array.isArray(g)?g[0]:g,need=Array.isArray(g)?g[1]:0,ess=Array.isArray(g)&&g[2]=='e';var c=CONS[id],t=IT[id],price=Math.round((c?c.p:t.p)*discount());return{id:id,need:need,locked:bossesDown()<need,price:price,cons:!!c,ess:ess?Math.max(5,Math.round(price/120)):0}}
function buyGood(shop,i){var g=goodInfo(SHOPS[shop].goods[i]);if(g.locked)return'locked';if(!g.cons&&SV.inv[g.id])return'owned';if(g.cons&&(SV.cons[g.id]||0)>=CONS[g.id].max)return'max';
 if(SHOPS[shop].essence&&!g.cons){var e=g.ess||Math.max(3,Math.round(IT[g.id].p/100));if(SV.essence<e)return'poor';SV.essence-=e}else{if(SV.coins<g.price)return'poor';SV.coins-=g.price}
 if(g.cons)addCons(g.id,1);else giveItem(g.id);sfx('buy');writeSave();return'ok'}
function buyUpg(k){var o=SH.filter(function(s){return s.k==k})[0];if(!o||UP[o.k]>=o.m)return'max';var price=Math.round(o.c*(1+UP[o.k]*.8)*discount()*2);if(SV.coins<price)return'poor';SV.coins-=price;UP[o.k]++;sfx('heal');refreshStats();writeSave();return'ok'}
function upgPrice(o){return Math.round(o.c*(1+UP[o.k]*.8)*discount()*2)}
function smithCost(id){var lv=SV.up[id]||0;return{ore:lv+1,coins:60*(lv+1)*(1+Object.keys(RAR).indexOf(IT[id].rar)*.4)|0}}
function upgradeWeapon(id){if(!SV.inv[id]||IT[id].s!='weapon')return'no';var lv=SV.up[id]||0;if(lv>=RAR[IT[id].rar].up)return'max';var c=smithCost(id);if((SV.cons.ore||0)<c.ore||SV.coins<c.coins)return'poor';SV.cons.ore-=c.ore;SV.coins-=c.coins;SV.up[id]=lv+1;sfx('anvil');writeSave();achCheck();return'ok'}
function sellPrice(id){var c=CONS[id];if(c)return c.sell||Math.round((c.p||0)*.4);return RAR[IT[id].rar].sell}
function equippedSomewhere(id){for(var s in SV.equip)if(SV.equip[s]==id)return true;return false}
function canSell(id){if(CONS[id])return(SV.cons[id]||0)>0;return SV.inv[id]&&!equippedSomewhere(id)&&IT[id].s!='relic'&&['w_old','s_bolt','m_empty','a_cloak'].indexOf(id)<0}
function sell(id){if(!canSell(id))return false;var v=sellPrice(id);if(CONS[id])SV.cons[id]--;else delete SV.inv[id];SV.coins+=v;sfx('buy');writeSave();return true}
function equip(slot_,id){if(id&&(!SV.inv[id]))return false;if(id){var s=IT[id].s;if(s=='ring'){if(slot_!='ring1'&&slot_!='ring2')return false}else if(s!=slot_)return false}
 if(slot_=='ring1'&&SV.equip.ring2==id&&id)SV.equip.ring2=null;if(slot_=='ring2'&&SV.equip.ring1==id&&id)SV.equip.ring1=null;
 if(!id&&(slot_=='weapon'||slot_=='spell'||slot_=='mask'||slot_=='armor'))return false;SV.equip[slot_]=id;refreshStats();sfx('equip');writeSave();return true}
/* ---------- المهارات ---------- */
function skillState(id){var s=SK[id],lv=SV.skills[id]||0,why='';if(lv>=s.max)why='max';else if(SV.pl.level<s.lv)why='يتطلب المستوى '+s.lv;else{for(var r in s.req)if((SV.skills[r]||0)<s.req[r]){why='يتطلب «'+SK[r].n+'» '+s.req[r];break}}if(!why&&SV.pl.sp<s.cost)why='نقاط غير كافية';return{lv:lv,why:why}}
function learnSkill(id){var st=skillState(id);if(st.why)return false;SV.pl.sp-=SK[id].cost;SV.skills[id]=st.lv+1;refreshStats();if(P&&SK[id].st.hp)P.hp++;sfx('skill');writeSave();return true}
function respecCost(){return 40+SV.pl.level*15}
function respec(){var c=respecCost();if(SV.coins<c)return false;var back=0;for(var id in SV.skills)back+=SV.skills[id]*(SK[id]?SK[id].cost:0);if(!back)return false;SV.coins-=c;SV.pl.sp+=back;SV.skills={};refreshStats();writeSave();return true}
/* ---------- تحديات المذابح ---------- */
var trial=null;
function spawnWave(x,y,reg,n,elite,ev){var pool=REG_EN[reg].filter(function(t){return t!='t'&&t!='l'});for(var i=0;i<n;i++){var sx=clamp(x+(i%2?1:-1)*(120+i*45),rox(reg)+60,rox(reg)+RW-80);var e=makeEnemy({t:pick(pool),reg:reg,x:sx,y:y},{elite:elite&&i==0,event:ev});e.alert=600;e.hy=y;ens.push(e);burst(sx,y-30,'#ff6b6b',20,5)}}
function startTrial(a){trial={a:a,wave:0,t:40,reg:a.reg};toast('التحدي يبدأ!','#ff8a8a');sfx('bossstart');state='PLAY'}
function updateTrial(){if(!trial)return;var a=trial.a;if(Math.abs(P.x-a.x)>900||Math.abs(P.y+P.h-a.y)>500){toast('غادرتَ ساحة التحدي','#94a3b8');ens=ens.filter(function(e){return e.event!='trial'});trial=null;return}
 if(ens.some(function(e){return e.event=='trial'&&!e.dead}))return;if(--trial.t>0)return;
 if(trial.wave>=3){var reg=trial.reg;var n=SV.flags['trial_'+reg]||0;SV.flags['trial_'+reg]=n+1;SV.stats.challenges++;var c=gainCoins((n?40:120)+reg*20);gainXP((n?40:150)+reg*30);if(!n){SV.essence+=2;addCons('ore',2)}
  toast('✔ اجتزتَ التحدي! +'+c+' عملة','#8cffb0');sfx('clear');trial=null;Bus.emit('challengeDone',{});writeSave('trial');return}
 trial.wave++;trial.t=60;toast('الموجة '+trial.wave+' / 3','#ffb4b4');spawnWave(a.x,a.y,trial.reg,1+trial.wave,trial.wave==3,'trial')}
/* ---------- أحداث العالم ---------- */
var WEV={cur:null,next:45*60,moon:0,moonNext:8*60*60};
function safeZone(x){if(cur==8)return false;var l=x%RW;return l<820}
function triggerEvent(kind){if(cur>=6&&(floorBelow(P.x+12,P.y,200)>1e8||P.onMover))return;
 var reg=cur,y=P.y+P.h,px=P.x+12;var fy=floorBelow(px,y-10,300);if(fy<1e8)y=fy;
 if(!kind){var opts=['ambush','ambush','moth','chest','rift','bounty'];kind=pick(opts)}
 var sx=clamp(px+(P.d>0?260:-260),rox(reg)+850,rox(reg)+RW-150);
 if(kind=='ambush'){toast('⚠ كمين! أعداء يقتربون','#ff8a8a');sfx('warn');spawnWave(px,y,reg,3,Math.random()<.35,'ambush');WEV.cur={kind:'ambush',t:2400,reg:reg}}
 else if(kind=='moth'){var m=makeEnemy({t:'moth',reg:reg,x:sx,y:y,id:'evm'},{life:1300,event:'moth'});ens.push(m);toast('✧ ظهر عدو نادر: العثة الذهبية','#ffd23f');sfx('secret');WEV.cur={kind:'moth',t:1300,reg:reg}}
 else if(kind=='chest'){var gy=floorBelow(sx,y-200,600);if(gy>1e8)gy=y;WEV.cur={kind:'chest',t:1800,x:sx,y:gy,reg:reg};toast('✧ صندوق نادر ظهر قريباً (يختفي بعد 30 ثانية)','#ffd23f');sfx('secret')}
 else if(kind=='rift'){var gy2=floorBelow(sx,y-200,600);if(gy2>1e8)gy2=y;WEV.cur={kind:'rift',t:2700,x:sx,y:gy2,reg:reg,on:0};toast('⌬ صدع مؤقت انفتح — ادخله قبل أن يُغلق','#c5a6ff');sfx('s_nova')}
 else if(kind=='bounty'){var e=makeEnemy({t:pick(['k','h','c','s']),reg:reg,x:sx,y:y},{elite:true,event:'bounty'});e.hp=e.mhp=Math.round(e.hp*1.5);e.alert=900;e.hy=y;ens.push(e);toast('☠ هدف مكافأة: '+EN[e.t].n+' '+AFFIX[e.affix].n,'#ffb46b');sfx('roar_1');WEV.cur={kind:'bounty',t:2700,reg:reg}}
 return kind}
function updateEvents(){if(WEV.moon>0){WEV.moon--;if(WEV.moon==0)toast('انقشع الخسوف','#cbd5e1')}
 if(--WEV.moonNext<=0){WEV.moonNext=10*60*60;WEV.moon=90*60;toast('🌒 خسوف المملكة: العملات مضاعفة والأعداء أشرس (90ث)','#ff8a8a');sfx('roar_0');ens.forEach(function(e){if(!e.event&&Math.random()<.4&&!e.elite){var k=makeEnemy({t:e.t,reg:e.reg,x:e.x+e.w/2,y:e.hy,id:e.sp},{elite:true});for(var q in k)e[q]=k[q]}})}
 var c=WEV.cur;if(c){c.t--;
  if(c.kind=='rift'&&c.on){if(!ens.some(function(e){return e.event=='rift'&&!e.dead})){if(c.wave<2){c.wave++;spawnWave(c.x,c.y,c.reg,4,true,'rift');toast('الموجة الثانية!','#c5a6ff')}else{var coins=gainCoins(120+c.reg*30);SV.essence+=3;gainXP(120+c.reg*30);addCons('ore',2);toast('أُغلق الصدع: +'+coins+' عملة و3 أرواح','#c5a6ff');sfx('clear');SV.stats.events++;WEV.cur=null}}}
  else if((c.kind=='ambush'||c.kind=='bounty')&&!ens.some(function(e){return e.event==c.kind&&!e.dead})){var cc=gainCoins(c.kind=='bounty'?90+c.reg*20:35+c.reg*10);if(c.kind=='bounty')SV.essence+=2;toast('صمدتَ في الحدث: +'+cc+' عملة','#8cffb0');SV.stats.events++;WEV.cur=null}
  else if(c.t<=0||c.reg!=cur){if(c.kind=='rift'||c.kind=='chest')toast('اختفت فرصة الحدث','#94a3b8');ens=ens.filter(function(e){return e.event!=c.kind&&e.event!='rift'});WEV.cur=null}}
 else if(!boss&&!trial&&!safeZone(P.x)&&P.g&&(P.y+P.h)%RH==FLOOR){if(--WEV.next<=0){WEV.next=(55+Math.random()*50)*60;triggerEvent()}}
 /* أشعة المناطق (ميكانيكا اللعبة الأصلية) */
 var m=L[cur].mc;if(m=='beam'&&!boss&&!safeZone(P.x)&&!(SV.bosses[cur]&&SV.bosses[cur].dead)&&fc%200==0){sfx('warn');zones.push({kind:'beam',x:P.x+12+P.vx*18-22,y:roy(cur)+300,w:44,h:620,t:50,dur:22,dmg:1,color:L[cur].c,heavy:1})}}
/* ---------- NG+ ---------- */
function startNGPlus(){var ends=SV&&SV.ends,rush=SV&&SV.rush;if(!(SV.bosses[8]&&SV.bosses[8].dead))return false;var keep={skills:SV.skills,inv:SV.inv,up:SV.up,equip:SV.equip,pl:SV.pl,coins:SV.coins,essence:SV.essence,stats:SV.stats,ach:SV.ach,cons:SV.cons,UP:UP,login:SV.login,daily:SV.daily,weekly:SV.weekly,playtime:SV.playtime,created:SV.created,score:SV.score,best:SV.best,ng:SV.ng+1,seen:{pro:1}};
 var s=blankSave();for(var k in keep)s[k]=keep[k];s.pl.x=320;s.pl.region=0;s.pl.bench=0;s.disc={0:1};s.benches={0:1};s.flags={met_elder:1,ng:1};SV=s;UP=SV.UP;
 SV.essence+=10;loadWorldFromSave();toast('New Game+ '+SV.ng+': المملكة أشد قسوة، والمكافآت أكبر','#ffd23f');achCheck();writeSave('ng');
 SV.ends=ends||{};SV.rush=rush||{best:0,wins:0};refreshStats();writeSave('ng');return true}
/* ---------- نسبة الإكمال ---------- */
function regionPct(r){var chs=W_.chests.filter(function(c){return c.reg==r&&c.id!='lantern'}),open=chs.filter(function(c){return SV.chests[c.id]}).length;
 var bossD=SV.bosses[r]&&SV.bosses[r].dead?1:0,shard=SV.shards[r]?1:0,sec=SV.secrets['cave'+r]?1:0,tr=SV.flags['trial_'+r]?1:0,note=SV.notes['n'+r]?1:0;
 return Math.round(bossD*40+shard*10+(chs.length?open/chs.length*25:25)+sec*10+tr*10+note*5)}
function regionStatus(r){if(!SV.disc[r])return'locked';return SV.bosses[r]&&SV.bosses[r].dead?'done':'found'}
/* بدء/تحميل */
function loadWorldFromSave(){UP=SV.UP;buildWorld();resetEnemies();endArena();trial=null;WEV={cur:null,next:45*60,moon:0,moonNext:8*60*60};combo=0;parts.clear();nums.clear();
 var r=SV.pl.region||0,x=SV.pl.x,y=SV.pl.y;var b=W_.benches.filter(function(q){return q.reg==SV.pl.bench})[0]||W_.benches[0];
 if(!y||!SV.disc[r]||regionAt(x+12,y)!=r){x=b.x-12;y=b.y-44;r=b.reg}
 makePlayer(x,y);if(P.hp<=0)P.hp=P.mh;cur=r;cam=clamp(P.x-VW*.45,0,3*RW-VW);camY=P.y-280;
 /* لا نعيد اللاعب داخل جدار */
 var inside=query(P.x,P.y,P.w,P.h).some(function(s){return s.t!='oneway'&&solidActive(s)&&ovl2(P,s)});if(inside){P.x=b.x-12;P.y=b.y-44;cur=b.reg;P.safeX=P.x;P.safeY=P.y}
 W_.coins=W_.coins.filter(function(c){return!SV.got[c.id]});SV.disc[cur]=1;SV.benches[SV.pl.bench]=1;refreshChallenges();populate(cur);regionBanner={t:180,r:cur};questCheck()}
function respawn(){var died=deathAt,boss_=died&&died.boss!=null&&!died.opt?arenaOf(died.boss):null;
 var b=W_.benches.filter(function(q){return q.reg==SV.pl.bench})[0]||W_.benches[0];var reg=b.reg;
 /* نقطة التفتيش: إن مات قرب قاعة زعيم يعود قربها */
 if(deathAt&&deathAt.boss!=null&&!deathAt.opt){var a=arenaOf(deathAt.boss),bs=bossSpot(a);teleport(bs.x,bs.y);reg=a.reg}else teleport(b.x,b.y);
 cur=reg;P.hp=P.mh;P.so=Math.max(33,P.so);P.revived=0;P.iv=90;state='PLAY';populate(reg,true);writeSave('respawn');
 P.ult=P.ult||0;
 /* العودة قرب قاعة الزعيم الصحيحة */
 if(boss_&&boss_.sp){P.x=boss_.sp.x-12;P.y=boss_.sp.y-P.h-1;P.safeX=P.x;P.safeY=P.y;P.vs=null;cam=clamp(P.x-VW*.45,0,3*RW-VW);camY=P.y-280;writeSave('respawn')}deathAt=null}
var deathAt=null;
Bus.on('death',function(){deathAt=boss?{boss:boss.id,opt:boss.def.opt}:null;if(boss)endArena();if(trial){ens=ens.filter(function(e){return e.event!='trial'});trial=null}writeSave('death')});
Bus.on('hurt',function(){if(boss)boss.nodmg=0});
/* ---------- التحديث الرئيسي ---------- */
var autoT=0;
function update(){if(SET.calm){if(fl>4)fl=4;if(slowT>0)slowT=0;if(shake>3)shake=3;if(hs>2)hs=2;zp=0}
 if(RUSH.on&&state=='VICTORY'&&victoryT<=1){fc++;endArena();state='PLAY';rushNext();return}
 updateGame();if(state=='PLAY'){if(RUSH.on)RUSH.t++;if(fc%240==0&&P.ultT<=0&&boss)addUlt(1)}}
function updateGame(){
 if(state=='VICTORY'){fc++;updateFxOnly();if(--victoryT<=0){var br=bossResult,i=br.id;endArena();state='PLAY';
   if(br.first&&i<9&&STORY[i]){showStory(ART['ch'+i],STORY[i].n+' — ما بعد الزعيم',STORY[i].ep,function(){if(i==8)showEnding();else UI.open('reward')})}else UI.open('reward')}return}
 if(state!='PLAY')return;
 if(slowT>0){slowT--;if(slowT%2)return}
 fc++;playClock++;SV.playtime++;if(hs>0){hs--;return}
 updatePlayer();if(state!='PLAY')return;
 /* لا يغادر اللاعب قاعة الزعيم أثناء القتال */
 if(boss&&boss.active){var ba=boss.arena;if(P.x<ba.x){P.x=ba.x;P.vx=0}else if(P.x>ba.x+ba.w-P.w){P.x=ba.x+ba.w-P.w;P.vx=0}}
 var r=regionAt(P.x+12,P.y+20);if(r!=cur&&!boss)enterRegion(r);
 /* تفعيل الزعماء */
 if(!boss)for(var k=0;k<W_.arenas.length;k++){var a=W_.arenas[k];if(P.x>a.trig&&P.x<a.x+a.w&&P.y+P.h<=a.G+4&&P.y+P.h>a.G-300&&P.y>(a.ymin||-1e9)){var rec=SV.bosses[a.boss];if(!(rec&&rec.dead)&&bossAvailable(a.boss)){startBoss(a.boss,false);break}}}
 /* أسرار وشظايا وعملات */
 if(fc%8==0){revealAt(P.x+12,P.y+20);W_.secrets.forEach(function(s){if(!SV.secrets[s.id]&&ovl2(P,s))discoverSecret(s.id)})}
 W_.shards.forEach(function(s){if(!SV.shards[s.reg]&&Math.hypot(P.x+12-s.x,P.y+21-s.y)<38){SV.shards[s.reg]=1;sfx('heal');burst(s.x,s.y,'#fff',34,8);toast('شظية ذاكرة ('+shardCount()+'/9)','#eaf6ff');gainXP(80);Bus.emit('flag',{});writeSave('shard')}});
 for(var c=0;c<W_.coins.length;c++){var q=W_.coins[c];if(Math.abs(q.x-P.x)>60)continue;if(Math.hypot(P.x+12-q.x,P.y+21-q.y)<28+ST_.magnet*.3)q.taken=1}
 for(c=W_.coins.length-1;c>=0;c--)if(W_.coins[c].taken){var qq=W_.coins[c];W_.coins.splice(c,1);gainCoins(1);sfx('coin');SV.score+=5;P.so=Math.min(ST_.maxE,P.so+4);burst(qq.x,qq.y,'#fff',6,3)}
 /* المنصات المتحركة */
 for(var m=0;m<W_.movers.length;m++){var mv=W_.movers[m];var nx=mv.x0+Math.sin(fc*mv.spd+mv.phase)*mv.range;mv.dx=nx-mv.x;mv.x=nx}
 /* الأعداء (فقط القريبون) */
 for(var i=0;i<ens.length;i++){var e=ens[i];if(e.dead)continue;if(Math.abs(e.x-P.x)>1100||Math.abs(e.y-P.y)>700){e.alert=0;continue}updateEnemy(e);if(state!='PLAY')return}
 ens=ens.filter(function(e){return!e.dead&&(e.event||Math.abs(e.x-P.x)<2600)});
 if(boss)updateBoss();if(state!='PLAY')return;
 updateShots();updateProjs();updatePickups();updateTrial();updateEvents();
 updateFxOnly();
 if(comboTime>0)comboTime--;else combo=0;
 if(bqT>0)bqT--;if(regionBanner.t>0)regionBanner.t--;
 near=findNear();if(inp.interact&&!pv.interact&&near)interact();else if(inp.y<-.8&&!pv.upI&&near&&P.g&&!inp.atk)interact();
 pv.upI=inp.y<-.8;
 /* إعادة ملء المنطقة */
 if(fc%600==0&&!boss){var R=regState[cur];if(R){for(var id in R.dead)if(playClock-R.dead[id]>3600*1.5){var sp=W_.spawns.filter(function(s){return s.id==id})[0];if(sp&&Math.abs(sp.x-P.x)>700){ens.push(makeEnemy(sp,{elite:Math.random()<.08}));delete R.dead[id]}}}}
 if(fc%90==0){achCheck();questCheck()}
 if(++autoT>=60*20){autoT=0;writeSave('auto')}
 camUpdate()}
function updateFxOnly(){parts.sweep(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;return--p.l>0});nums.sweep(function(n){n.y-=.8;return--n.l>0});
 for(var i=sls.length-1;i>=0;i--)if(--sls[i].l<=0)sls.splice(i,1);for(i=afts.length-1;i>=0;i--)if(--afts[i].l<=0)afts.splice(i,1);for(i=fx.length-1;i>=0;i--)if(--fx[i].l<=0)fx.splice(i,1);zp*=.88;
 ageCorpses()}
function camUpdate(){var tx,ty;if(boss&&boss.active){var a=boss.arena;tx=VW<a.w+60?clamp(P.x-VW*.5,a.x-30,a.x+a.w+30-VW):a.x+a.w/2-VW/2;ty=a.G-380}else{tx=P.x+12-VW*.45+P.d*40;ty=P.y+P.h-340;if(inp.y>.7&&P.g&&Math.abs(inp.x)<.2)ty+=110}
 tx=clamp(tx,0,Math.max(0,3*RW-VW));ty=clamp(ty,0,3*RH-460);cam+=(tx-cam)*.12;camY+=(ty-camY)*.14;if(Math.abs(ty-camY)>900)camY=ty}
function showEnding(){state='PLAY';writeSave('boss');UI.open('ending')}
