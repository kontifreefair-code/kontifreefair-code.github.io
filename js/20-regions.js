/* Hollow Runner — المناطق ٧–٩: بيانات وخرائط يدوية وآليات */
/* ================================================================
   توسعة «ما وراء الرماد» — وحدات منفصلة فوق محرك اللعبة الأصلي
   10 البيانات · 20 العالم · 30 الأعداء · 40 الزعماء · 50 الموسيقى · 60 الأنظمة
   ================================================================ */
/* ===== X10: البيانات ===== */
function wrapFn(base,f){return function(){return f.apply(this,[base].concat([].slice.call(arguments)))}}
function bossDead(i){return!!(SV&&SV.bosses[i]&&SV.bosses[i].dead)}
/* ---------- المناطق ٧ و٨ و٩ ---------- */
L[6].mc='tide';L[7].mc='mirror';L[8].mc='void';L[6].bn='فارس الرماد';L[7].bn='سيدة المرايا';L[8].bn='الملك المجهول';
/* ---------- أعداء جدد ---------- */
EN.div={n:'غطّاس الرماد',hp:42,v:2.3,dmg:1,w:32,h:34,xp:22,c:8};
EN.hrp={n:'صيّاد المرساة',hp:58,v:1.1,dmg:1,w:34,h:46,xp:26,c:10};
EN.mir={n:'راقصة المرآة',hp:50,v:1.6,dmg:1,w:26,h:48,xp:28,c:11};
EN.eye={n:'عين الصمت',hp:46,v:1,dmg:1,w:36,h:34,xp:28,c:11,fly:1};
EN.hal={n:'حارس العرش',hp:95,v:1.1,dmg:1,w:36,h:58,xp:40,c:16};
EN.dum={n:'دمية التدريب',hp:1e6,v:0,dmg:0,w:30,h:48,xp:0,c:0};
WEAK.div=['down','الضرب من فوق عند خروجه'];WEAK.hrp=['dashatk','ضربة الاندفاع'];WEAK.mir=['back','الضرب من الخلف'];WEAK.eye=['up','الضرب للأعلى'];WEAK.hal=['heavy','الضربة الثقيلة'];
REG_EN[6]=['div','hrp','h','b','p'];REG_EN[7]=['mir','g','l','j','mir'];REG_EN[8]=['eye','hal','k','m','g'];
/* ---------- عناصر جديدة ---------- */
it('w_scepter','weapon','صولجان الملك المجهول','mythic',0,'عصا الكسوف. الضربة الأخيرة تفتح هالة فراغ، ومداها هو الأطول بين الأسلحة الثقيلة.',{energyHit:4,spellDmg:.2},{dmg:24,cd:20,reach:124,kb:10,combo:3,snd:'s_silence',col:'#b98cff',nova:1,soul:1});
it('s_void','spell','ثقب الصمت','mythic',0,'يفتح ثقباً أسود أمامك يجذب الأعداء ويسحقهم.',{},{cost:50,snd:'s_nova'});
it('r_tide','ring','خاتم المدّ','epic',0,'مقاومة 40% للضربات الثقيلة و+6% سرعة.',{heavyRes:.4,move:.06});
it('x_truth','relic','وجه المرآة الصادقة','legendary',0,'+12% ضرر، نافذة صدّ أطول، وتفادٍ مثالي أسهل.',{dmg:.12,parry:3,perfect:3});
it('m_name','mask','قناع الاسم المستعاد','mythic',0,'لم تعد فارغاً: +2 قلب، +15% ضرر، +20% خبرة.',{hp:2,dmg:.15,xpMult:.2});
RELICS.push('x_truth');
WSHAPE.w_scepter={k:'staff',len:38,c:'#d9c8ff',g:'#a05cff',aura:1};
WCLASS.w_scepter=WCLASS.w_silence;
/* ---------- الزعماء ---------- */
(function(){var b=BOSS[6];b.n='فارس الرماد';b.w=70;b.h=104;b.hp=1080;b.sub='قبطان السفينة التي لم تُبحر';
 b.ph=[['aSwing','charge','aThrow','leap'],['aSwing','tide','geyser','aThrow','charge'],['tide','geyser','aSwing','aThrow','leap','rain']];
 b=BOSS[7];b.n='سيدة المرايا';b.w=48;b.h=104;b.hp=1180;b.sub='مَن كسرت وجهها كي ترى';
 b.ph=[['waltz','fan','half'],['reflect','laser','waltz','half'],['laser','waltz','reflect','half','fan','laser']];
 b=BOSS[8];b.n='الملك المجهول';b.w=60;b.h=146;b.fly=0;b.hp=2000;b.sub='The Hollow King — آخر من يذكر الأسماء';
 b.ph=[['sweep','kstep','kslam','orbs'],['hands','sweep','spears','kstep','eclipse'],['hole','kstep','spears','hands','kslam','eclipse','sweep']];
 b.items=['m_heart','x_crown','w_scepter'];b.xp=1500;b.coins=600;b.ess=14;
 ['حارس العتبة الأولى','إبرة الحدود','مَن يجمع ما نُسي','ما يراه البلّور لا يُنسى','عينٌ أكلت أسماءها','متعبٌ لا شرير','','','','مَن يمشي خلفك','الحلم الذي يتنفس','كل ما نسيتَه صار له'].forEach(function(s,i){if(s)BOSS[i].sub=s})})();
STORY[6].bq='أنا قبطان هذا الميناء. لا أحد يُبحر... لا أحد يصل.';
STORY[7].bq='انظر جيداً. أيّنا الانعكاس؟';
STORY[8].bq='حملتُ أسماءهم جميعاً حتى نسيتُ اسمي. فمن يحمل اسمي أنا؟';
STORY[6].ep=['انطفأ الفرن في صدر القبطان، وهدأ المدّ. سفينة واحدة انطلقت من الميناء... بلا بحّار.'];
STORY[8].ep=['سقط القناع الملكي. تحته لم يكن وجهٌ، بل آلاف الهمسات — كل اسمٍ أُخذ من المملكة.','التاج عند قدميك الآن. ما زال دافئاً.'];
CXE.forEach(function(e){if(e.t=='ملكة الانعكاس')e.t='سيدة المرايا';if(e.t=='حارس الرماد')e.t='فارس الرماد';if(e.t=='قلب المملكة'){e.t='الملك المجهول';e.b='كان ملكاً طويل القامة بقناعٍ ملكيّ وتاجٍ نما حتى التحم بقرنيه. حين بدأ الوهج يأكل الأسماء، خبّأها كلها في عباءته السوداء... ومع كل اسمٍ أضافه نسي حرفاً من اسمه. لم يعد يذكر سوى أن عليه ألّا يترك التاج.'}
 if(e.t=='فارس الرماد')e.b='قبطان الميناء الذي أمر بإحراق السفن كي لا يُحمل أحدٌ بعيداً. صدره فرنٌ لم ينطفئ، ومرساته آخر ما بقي من سفينته. المدّ الرمادي يرتفع بأنفاسه.';
 if(e.t=='سيدة المرايا')e.b='سيدة الحدائق التي أحاطت نفسها بمرايا تُجمّلها، حتى التقت المرآة الوحيدة الصادقة فكسرتها بوجهها. نصف وجهها خزف، ونصفه مرآة ترى فيها نفسك أنت.';
 if(e.art=='endtrue')e.art='endt'});
/* مدخلات سجلات جديدة */
CXE.push({t:'غطّاسو الرماد',art:'bg6',u:function(){return F('weak_div')||SV.stats.kills>150},b:'عمّال الميناء الذين حاولوا الهرب سباحةً. لم يصلوا إلى الجهة الأخرى قط، لكنهم لم يتوقفوا عن المحاولة.'},
{t:'المرايا الثلاث الصادقة',art:'bg7',u:function(){return F('truth')},b:'ثلاث مرايا لم تُجامل أحداً. من يقف أمامها كلها لا يرى نفسه أجمل ولا أقبح — يراها كما يتذكره الآخرون.'},
{t:'محارق الأسماء',art:'bg8',u:function(){return F('names3')},b:'كان لكل ميتٍ في المملكة شعلة تحمل اسمه. حين أُطفئت، لم يمت أحدٌ من جديد... لكن لم يعد أحدٌ حيّاً تماماً.'},
{t:'الدورة',art:'ch8',u:function(){return F('end_crown')||F('end_break')||F('end_name')},b:'كل ملكٍ مجهول كان فارساً ذات مرة. وكل فارسٍ يرفع التاج يظن أنه الأول.'});
/* ---------- شخصيات ومهام المناطق الجديدة ---------- */
NPC.push({id:'keeper6',r:6,x:680,n:'سَنا حارسة المنارة',col:'#ffd9a0'},{id:'nameless',r:8,x:2860,n:'الذي بلا اسم',col:'#d4b3ff'},{id:'glass',r:7,x:680,n:'طفل الزجاج',col:'#b8fff6',small:1});
qu('q_beacon','side','ضوءٌ لمن لا يصل','المنارة فوق الرصيف الشرقي مطفأة منذ الحريق. أشعلها كي يعرف الغرقى أين الشاطئ.',[['flag','beacon',1,'تسلّق المنارة وأشعلها'],['talk','keeper6',1,'عد إلى سَنا']],{xp:520,coins:260,items:['r_tide']},{giver:'keeper6'});
qu('q_truth','explore','ثلاث مرايا لا تكذب','طفل الزجاج يبحث عن المرايا الصادقة الثلاث في الحدائق.',[['flag','truth',1,'قف أمام المرايا الصادقة الثلاث'],['talk','glass',1,'أخبر طفل الزجاج']],{xp:600,coins:260,items:['x_truth']},{giver:'glass'});
qu('q_names','side','محارق الأسماء','ثلاث محارق مطفأة تُبقي باب العرش مغلقاً.',[['flag','names3',1,'أشعل محارق الأسماء الثلاث'],['talk','nameless',1,'عد إلى الذي بلا اسم']],{xp:750,coins:300,items:['s_void']},{giver:'nameless'});
QU.m7.steps[1][3]='اهزم فارس الرماد في الحوض الجاف';QU.m8.steps[1][3]='اهزم سيدة المرايا تحت الحديقة';QU.m9.steps[1][3]='أشعل المحارق وواجه الملك المجهول';
DLG.keeper6={start:function(){return Q('q_beacon').st=='done'?'done':F('beacon')?'lit':'a'},
a:{t:'كنتُ أُشعلها كل ليلة. ثم أمر القبطان بإحراق السفن، ولم يعد هناك من أُضيء له.',o:[['سأشعلها أنا.',null,['quest:q_beacon','talk']],['ما هذا المدّ؟','tide'],['لاحقاً.',null]]},
tide:{t:'الرماد يتنفس. حين تسمع البوق اصعد: المدّ يرتفع حتى حافة الرصيف. لكنه يرفع القوارب معه... وهذا مفيد لمن لا يخاف.',o:[['فهمت.','a']]},
lit:{t:'أراها! لأول مرة منذ... هل هناك شراعٌ في الأفق؟ أم أنني أحلم؟',o:[['ليس حلماً.',null,['talk']]]},
done:{t:'سأبقى هنا. قد يصل أحدٌ متأخراً.',o:[['سيصلون.',null]]}};
DLG.glass={start:function(){return Q('q_truth').st=='done'?'done':F('truth')?'found':'a'},
a:{t:'كل المرايا هنا تقول إنني وسيم. ثلاثٌ فقط تقول الحقيقة، ولا أحد يزورها.',o:[['سأجدها.',null,['quest:q_truth','talk']],['كيف أعبر الزجاج؟','how'],['وداعاً.',null]]},
how:{t:'اضرب المرآة الواقفة فتنقلب الحديقة: ما كان صلباً يصير صورة، وما كان صورة يصير صلباً.',o:[['مفهوم.','a']]},
found:{t:'ماذا قالت لك؟ ...لا، لا تخبرني. وجهك يكفي.',o:[['تفضّل.',null,['talk']]]},
done:{t:'صرتُ أحب وجهي قليلاً.',o:[['وأنا أيضاً.',null]]}};
DLG.nameless={start:function(){return Q('q_names').st=='done'?'done':F('names3')?'lit':'a'},
a:{t:'كان لي اسم. إنه في عباءته الآن، مع البقية. الباب لن يُفتح ما دامت المحارق مطفأة.',o:[['سأشعلها.',null,['quest:q_names','talk']],['أين هي؟','where'],['وداعاً.',null]]},
where:{t:'واحدة غرباً حيث تتساقط الحجارة. واحدة شرقاً على الجزيرة العالية. والثالثة حيث يخفّ وزنك.',o:[['سأجدها.','a']]},
lit:{t:'سمعتُه! للحظة... سمعتُ أحداً يناديني.',o:[['خذ وقتك.',null,['talk']]]},
done:{t:'إن جلستَ على ذلك العرش فلا تنسَ أن تنهض.',o:[['لن أنسى.',null]]}};
SLOTS.mask=SLOTS.mask;
/* ===== X20: العالم — ثلاث مناطق مصممة يدوياً، لكل منها هندستها وآليتها ===== */
var DYN=[],SEAS=[],VENTS=[],LOWG=[],VOIDS=[],MIRS=[],RIFTS=[],ACT_=[],LABELS=[];
var MIR={ph:0,cd:0,fx:0},TIDE={lv:1010,c:0,s:0};
function hashSpan(s,x0,y0,x1,y1){for(var i=x0/HC_|0;i<=(x1/HC_|0);i++)for(var j=y0/HC_|0;j<=(y1/HC_|0);j++){var k=hkey(i,j),a=HASH[k]=HASH[k]||[];if(a.indexOf(s)<0)a.push(s)}}
/* منصة متحركة: x0 معرّف كي يحملها محرك اللاعب ولا تُرسم مع الثوابت */
function addDyn(s,box){s.x0=s.x;s.dx=0;s.dy=0;s.t='oneway';DYN.push(s);W_.solids.push(s);hashSpan(s,box[0],box[1],box[2],box[3]);return s}

/* إطار مشترك: السقف والجدران والبوابات فقط */
function genFrame(i,links){var ox=rox(i),oy=roy(i),K={i:i,ox:ox,oy:oy,n:0};
 K.S=function(x,y,w,h,t,e){var s={x:ox+x,y:oy+y,w:w,h:h,t:t||'solid',reg:i};if(e)for(var q in e)s[q]=e[q];return addSolid(s)};
 K.H=function(x,y,w,h,k){W_.haz.push({x:ox+x,y:oy+y,w:w,h:h,kind:k,reg:i})};
 K.C=function(x,y,k,e){chest(ox+x,oy+y,i+k,i,e)};
 K.E=function(t,x,y,cave){W_.spawns.push({x:ox+x,y:oy+y,t:t,reg:i,id:i+'s'+(K.n++),cave:!!cave})};
 K.coins=function(x,y,n,dx,dy){for(var k=0;k<n;k++)W_.coins.push({id:i+'_x'+x+'_'+y+'_'+k,x:ox+x+k*dx,y:oy+y+k*(dy||0),reg:i})};
 K.act=function(o){o.x+=ox;o.y+=oy;o.reg=i;ACT_.push(o)};
 K.npcs=function(y){NPC.forEach(function(n){if(n.r==i)W_.npcs.push({x:ox+n.x,y:oy+y,d:n,reg:i})})};
 var S=K.S,Lk=linkOf(i,'L',links),R=linkOf(i,'R',links),U=linkOf(i,'U',links),D=linkOf(i,'D',links);
 if(U){S(0,0,2250,40);S(2550,0,2250,40)}else S(0,0,4800,40);
 if(D){S(0,1340,2250,60);S(2550,1340,2250,60)}else S(0,1340,4800,60);
 [[0,Lk],[4770,R]].forEach(function(w){var x=w[0],l=w[1];if(l){S(x,40,30,660);S(x,960,30,380);if(l.g){S(x,700,30,200,'gate',{req:l.g,link:l.id});W_.doors.push({x:ox+x+15,y:oy+800,req:l.g,to:l.a==i?l.b:l.a,reg:i})}}else S(x,40,30,1300)});
 if(D&&D.g=='ab:pound')S(2250,900,300,30,'break',{id:'shaft'+i});else if(D){S(2250,900,300,14,'oneway',{lid:1});if(D.g){S(2250,1340,300,60,'gate',{req:D.g,link:D.id});W_.doors.push({x:ox+2400,y:oy+880,req:D.g,to:D.a==i?D.b:D.a,reg:i,down:1})}}
 if(U&&U.g&&U.g!='ab:pound')W_.doors.push({x:ox+2400,y:oy+880,req:U.g,to:U.a==i?U.b:U.a,reg:i,up:1});
 return K}
function mkArena(K,x,w,G,o){var a={boss:K.i,reg:K.i,x:K.ox+x,G:K.oy+G,w:w,active:false,trig:K.ox+(o.trig||x+100)};if(o.ymin)a.ymin=K.oy+o.ymin;if(o.flip)a.flip=1;a.sp={x:K.ox+o.sx,y:K.oy+o.sy};W_.arenas.push(a);return a}

/* ---------- المنطقة ٧: مرافئ الرماد — مدّ متحرك، قوارب، رافعات، منارة ---------- */
function gen6(K){var S=K.S,ox=K.ox,oy=K.oy;
 S(30,900,870,440);SEAS.push({x:ox+900,w:1230,reg:6},{x:ox+2900,w:100,reg:6},{x:ox+3180,w:110,reg:6});
 /* السفينة الغارقة: السطح والعنبر المخفي */
 S(1230,850,300,30,'solid',{ship:1});S(1530,850,110,30,'break',{id:'cave6',secret:'cave6'});S(1640,850,260,30,'solid',{ship:1});
 S(1230,880,30,330,'solid',{ship:1});S(1870,880,30,330,'solid',{ship:1});S(1230,1210,670,40,'solid',{ship:1});
 S(1530,945,110,12,'oneway');S(1420,1030,110,12,'oneway');S(1300,1120,120,12,'oneway');
 W_.secrets.push({id:'cave6',n:'عنبر السفينة الغارقة',reg:6,x:ox+1260,y:oy+910,w:610,h:300});
 K.C(1820,1210,'c');W_.notes.push({id:'n6',x:ox+1700,y:oy+1210,text:NOTES[6],reg:6});K.E('div',1500,1210,1);
 S(1190,930,40,12,'oneway');S(1900,930,40,12,'oneway');
 S(1420,470,18,300,'solid',{climb:1});S(1350,455,170,12,'oneway');S(1560,640,150,12,'oneway',{sail:1});S(1190,590,130,12,'oneway',{sail:1});S(1740,520,120,12,'oneway',{sail:1});
 K.C(1490,455,'k',{hint:'claw'});W_.shards.push({x:ox+1800,y:oy+484,reg:6});
 [[935,90],[1080,95],[1955,110]].forEach(function(b,n){var s=addDyn({x:ox+b[0],y:oy+1000,w:b[1],h:14,kind:'barge',reg:6,sink:0,n:n},[ox+b[0],oy+820,ox+b[0]+b[1],oy+1180])});
 /* الرصيف الأوسط وساحة الرافعات */
 S(2130,900,770,440);S(3000,900,180,440);S(3290,900,130,440);
 S(2620,560,130,14,'oneway');S(2660,700,90,14,'oneway');
 [[2860,330,270,1.5],[3060,250,300,0]].forEach(function(c){addDyn({x:ox+c[0]-45,y:oy+c[1]+c[2],w:90,h:14,kind:'crate',px:ox+c[0],py:oy+c[1],len:c[2],ph_:c[3],reg:6},[ox+c[0]-c[2]-50,oy+c[1],ox+c[0]+c[2]+50,oy+c[1]+c[2]+20])});
 VENTS.push({x:ox+2790,y:oy+900,w:56,h:330,per:300,on:130,ph:0,reg:6},{x:ox+3310,y:oy+900,w:56,h:400,per:340,on:150,ph:120,reg:6});
 S(3190,520,220,14);S(3190,400,220,14);S(3396,414,14,106);S(3190,414,14,106,'barrier');K.C(3340,520,'a',{hint:'soul'});K.C(3300,400,'j');K.H(2990,470,30,30,'thorn');
 K.C(2720,900,'g');
 /* الحوض الجاف: قاعة الزعيم تحت الجسر */
 S(3420,900,110,14,'oneway',{plank:1});S(3530,900,1240,30);S(3420,1240,1010,100);
 [980,1070,1160].forEach(function(y){S(3430,y,90,12,'oneway')});
 var a=mkArena(K,3560,840,1240,{trig:3670,ymin:940,sx:3345,sy:900});S(3530,930,30,310,'door',{arena:a});S(4400,930,370,310);
 S(3680,1130,120,14,'oneway',{arena:1});S(3920,1045,120,14,'oneway',{arena:1});S(4160,1130,120,14,'oneway',{arena:1});
 W_.statues.push({x:ox+3380,y:oy+900,boss:6,reg:6});
 /* المنارة */
 S(3960,380,20,430);S(4170,380,20,430);[[3980,800],[4090,705],[3980,610],[4090,515],[3980,425]].forEach(function(p){S(p[0],p[1],80,12,'oneway')});
 S(3930,366,290,14,'oneway');K.act({x:4075,y:366,id:'beacon',l:'أشعل المنارة',show:function(){return!F('beacon')},fn:function(){setFlag('beacon');sfx('legend');shake=8;burst(ox+4075,oy+300,'#ffd9a0',70,9);toast('المنارة تضيء الميناء من جديد — هدأ المدّ قليلاً','#ffd9a0');gainXP(200);writeSave('beacon')}});
 K.C(4660,900,'h');W_.pads.push({x:ox+4420,y:oy+900,reg:6});S(4500,770,150,14,'oneway');
 W_.benches.push({x:ox+360,y:oy+900,reg:6});K.npcs(900);W_.altars.push({x:ox+840,y:oy+900,reg:6,id:'alt6'});
 K.coins(950,960,4,60);K.coins(1580,600,3,40);K.coins(3990,760,2,30);K.coins(4540,740,3,35);K.coins(1300,1170,6,60);
 [['div',2350,900],['hrp',2200,900],['h',2640,900],['b',1650,850],['hrp',1780,850],['div',3080,900],['b',3080,700],['f',2000,900],['div',3700,900],['p',3860,900],['hrp',4300,900],['div',4560,900],['f',1100,800],['h',1330,850]].forEach(function(e){K.E(e[0],e[1],e[2])})}

/* ---------- المنطقة ٨: حدائق المرايا — مستوى متناظر وانقلاب الانعكاس ---------- */
function gen7(K){var S=K.S,ox=K.ox,oy=K.oy;
 function both(x,y,w,h,t,e){S(x,y,w,h,t,e);var e2=e;if(e&&e.ph!==undefined){e2={};for(var k in e)e2[k]=e[k];e2.ph=1-e.ph}S(4800-x-w,y,w,h,t,e2)}
 function mir(x,y,hang){[x,4800-x].forEach(function(q){MIRS.push({x:ox+q,y:oy+y,w:26,h:54,hang:hang,reg:7})})}
 S(30,900,530,60);S(560,900,100,30,'break',{id:'cave7',secret:'cave7'});S(660,900,340,60);both(1000,900,120,14,'oneway',{plank:1});S(1120,900,2560,60,'solid',{glass:1});S(3800,900,970,60);
 /* غرفة الوجه الصادق (سرّ) والغرفة المقابلة خلف حاجز روحي */
 S(870,960,30,380);[[560,1240],[650,1145],[555,1050],[600,975]].forEach(function(p){S(p[0],p[1],95,12,'oneway')});
 W_.secrets.push({id:'cave7',n:'غرفة الوجه الصادق',reg:7,x:ox+30,y:oy+990,w:840,h:350});K.C(130,1340,'c');W_.notes.push({id:'n7',x:ox+280,y:oy+1340,text:NOTES[7],reg:7});
 S(3900,960,30,250);S(3905,1210,20,130,'barrier');K.C(4600,1340,'a',{hint:'soul'});S(4300,1230,140,12,'oneway');K.E('mir',4350,1340,1);
 /* الحديقة السفلية المقلوبة والقاعة في مركز التناظر */
 var a=mkArena(K,1980,840,1340,{trig:2010,ymin:990,sx:1180,sy:900});both(1950,960,30,380,'door',{arena:a});
 both(2090,1220,120,14,'oneway',{arena:1});S(2330,1130,140,14,'oneway',{arena:1});
 both(1000,1245,100,12,'oneway');both(1090,1150,100,12,'oneway');both(1000,1055,100,12,'oneway');both(1010,978,90,12,'oneway');
 both(1320,1240,110,12,'oneway',{ph:0});both(1500,1180,110,12,'oneway',{ph:1});both(1700,1240,110,12,'oneway',{ph:0});
 [1380,1620].forEach(function(x){K.H(x,1324,78,16,'spike');K.H(4800-x-78,1324,78,16,'spike')});mir(1260,1340);mir(1840,1340);
 /* برجا الحديقة العلوية: منصّات الطور */
 both(1180,790,110,12,'oneway',{ph:0});both(1340,700,110,12,'oneway',{ph:1});both(1180,605,110,12,'oneway',{ph:0});both(1340,510,110,12,'oneway',{ph:1});both(1080,410,220,14,'oneway');
 mir(1160,900);mir(1315,640,1);mir(1480,900);mir(1120,410);
 S(1050,380,18,360,'solid',{climb:1});S(4800-1068,380,18,360,'solid',{climb:1});K.C(1220,410,'k',{hint:'claw'});
 both(1470,440,100,12,'oneway',{ph:0});both(1630,400,100,12,'oneway',{ph:1});both(1790,360,100,12,'oneway',{ph:0});both(1950,340,200,14,'oneway');mir(1740,330,1);
 W_.shards.push({x:ox+2050,y:oy+306,reg:7});K.C(2750,340,'j');
 both(1700,780,130,14,'oneway');both(1880,680,120,14,'oneway');
 K.C(1960,900,'g');K.C(4690,900,'h');[1560,4800-1560-44].forEach(function(x){W_.pads.push({x:ox+x,y:oy+900,reg:7})});
 S(4400,780,130,14,'oneway');S(4240,680,110,14,'oneway');S(4420,580,150,14,'oneway');
 [[2400,900],[1000,380],[4500,580]].forEach(function(p,n){if(n==1)S(930,380,110,14,'oneway');K.act({x:p[0],y:p[1],id:'tm'+n,tm:1,l:'انظر في المرآة الصادقة',show:function(){return!F('tm'+n)},fn:function(){setFlag('tm'+n);sfx('secret');slowT=30;MIR.fx=20;var c=[0,1,2].filter(function(k){return F('tm'+k)}).length;toast(['«أنت لست أول من لبس هذا القناع.»','«كنتَ تضحك. كان لضحكتك صوت.»','«العباءة الحمراء كانت راية أحدٍ أحبّك.»'][n]+'  ('+c+'/3)','#c6fffa');if(c==3)setFlag('truth');gainXP(120);writeSave('mirror')}})});
 W_.statues.push({x:ox+1210-80,y:oy+900,boss:7,reg:7});
 W_.benches.push({x:ox+360,y:oy+900,reg:7});K.npcs(900);W_.altars.push({x:ox+850,y:oy+900,reg:7,id:'alt7'});
 K.coins(1200,570,3,35);K.coins(4800-1290,570,3,35);K.coins(1990,310,4,35);K.coins(1100,1300,5,45);K.coins(4800-1300,1300,5,45);K.coins(1720,750,3,35);
 [['mir',1400,900],['g',1750,900],['mir',2100,900],['j',2700,900],['g',3000,900],['mir',3300,900],['l',3150,900],['mir',4000,900],['j',4250,900],['l',1650,900],['mir',1250,1340],['g',1780,1340],['mir',3450,1340],['g',3000,1340],['f',1850,560],['f',2900,560],['k',4550,900]].forEach(function(e){K.E(e[0],e[1],e[2],e[2]>1000)})}

/* ---------- المنطقة ٩: ما وراء الصمت — جزر فوق الفراغ، جاذبية ضعيفة، صدوع ---------- */
function gen8(K){var S=K.S,ox=K.ox,oy=K.oy;
 VOIDS.push({x:ox+30,y:oy+1170,w:2190,reg:8},{x:ox+2580,y:oy+1170,w:1220,reg:8});
 function isle(x,y,w,h){return S(x,y,w,h||44,'solid',{isle:1})}
 function crumb(x,y,w){DYN.push(S(x,y,w||90,14,'oneway',{kind:'crumb',c:0,isle:1}))}
 isle(2080,900,170,60);isle(2550,900,420,60);
 /* الطريق الشرقي */
 isle(3070,890,170);crumb(3290,860);crumb(3430,830);isle(3560,800,190);S(3800,900,400,60);S(4200,900,110,30,'break',{id:'cave8',secret:'cave8'});S(4310,900,460,60);
 S(3800,960,30,380);[[4210,1240],[4310,1145],[4200,1050],[4215,975]].forEach(function(p){S(p[0],p[1],95,12,'oneway')});
 W_.secrets.push({id:'cave8',n:'قبو الأسماء',reg:8,x:ox+3830,y:oy+990,w:940,h:350});K.C(3920,1340,'c');W_.notes.push({id:'n8',x:ox+4060,y:oy+1340,text:NOTES[8],reg:8});K.E('hal',4500,1340,1);
 LOWG.push({x:ox+3000,y:oy+120,w:1750,h:620,reg:8},{x:ox+2000,y:oy+120,w:850,h:620,reg:8},{x:ox+1360,y:oy+200,w:560,h:560,reg:8});
 isle(3760,660,130,30);isle(3980,540,150,30);isle(4260,430,140,30);isle(4500,300,170,30);K.C(4600,300,'j');
 S(3460,560,220,16);S(3460,440,220,16);S(3664,456,16,104);S(3460,456,16,104,'barrier');K.C(3600,560,'a',{hint:'soul'});S(3320,705,100,12,'oneway');S(3340,570,100,12,'oneway');
 S(3280,330,18,360,'solid',{climb:1});S(3298,330,150,16);K.C(3400,330,'k',{hint:'claw'});
 isle(2340,650,120,24);isle(2180,520,110,24);isle(2500,500,110,24);W_.shards.push({x:ox+2400,y:oy+420,reg:8});
 /* الصعود الغربي إلى العرش */
 isle(1890,900,130);crumb(1750,870);isle(1560,810,140);isle(1740,670,110,30);isle(1540,560,120,30);
 S(1340,520,170,50);S(270,120,1240,40);S(270,160,30,360);S(270,520,1070,60,'solid',{arena:1});S(1346,160,24,360,'gate',{req:'names3',names:1});
 var a=mkArena(K,300,1000,520,{trig:310,ymin:200,flip:1,sx:1440,sy:520});S(1300,160,30,360,'door',{arena:a});
 S(440,395,130,14,'oneway',{arena:1});S(1030,395,130,14,'oneway',{arena:1});
 W_.statues.push({x:ox+1420,y:oy+520,boss:8,reg:8});
 /* تحت العرش */
 crumb(1400,900);crumb(1240,900);isle(980,900,190);crumb(850,860);isle(620,820,170);isle(300,900,200);crumb(520,870,80);K.C(340,900,'g');K.C(1080,900,'h');isle(700,700,110,24);
 /* المحارق الثلاث */
 [[1630,810],[3655,800],[4055,540]].forEach(function(p,n){K.act({x:p[0],y:p[1],id:'py'+n,pyre:n,l:'أشعل محرقة الأسماء',show:function(){return!F('py'+n)},fn:function(){setFlag('py'+n);sfx('heal');shake=6;burst(ox+p[0],oy+p[1]-40,'#d4b3ff',60,8);var c=[0,1,2].filter(function(k){return F('py'+k)}).length;toast('اشتعلت المحرقة ('+c+'/3): '+['«مَرْجان... يونس... هالة...»','«سليم... نَوى... قمر...»','«...وأنت.»'][n],'#d4b3ff');if(c==3){setFlag('names3');toast('باب العرش يُفتح في الغرب','#ffe9a8');sfx('legend')}gainXP(150);writeSave('pyre')}})});
 /* الصدوع */
 RIFTS.push({x:ox+2120,y:oy+900,x2:ox+1480,y2:oy+520,flag:'rift8',reg:8},{x:ox+4700,y:oy+900,x2:ox+4330,y2:oy+430,reg:8});
 W_.benches.push({x:ox+2690,y:oy+900,reg:8});K.npcs(900);W_.altars.push({x:ox+3960,y:oy+900,reg:8,id:'alt8'});
 W_.pads.push({x:ox+2590,y:oy+900,reg:8});
 K.coins(3090,860,4,40);K.coins(3990,500,4,35);K.coins(4270,390,3,40);K.coins(1000,860,4,40);K.coins(640,780,4,35);K.coins(3900,1300,6,60);K.coins(2220,480,2,30);
 [['hal',3920,900],['eye',3150,800],['k',4450,900],['m',4600,900],['eye',3650,700],['g',3300,760],['eye',4060,500],['g',4330,420],['eye',1950,800],['hal',1040,900],['eye',1150,820],['m',700,820],['eye',420,820],['g',1620,700],['k',3860,900],['eye',2400,560]].forEach(function(e){K.E(e[0],e[1],e[2])});
 K.act({x:800,y:520,id:'throne',l:'قف أمام العرش',show:function(){return !!(SV.bosses[8]&&SV.bosses[8].dead)&&!boss},fn:function(){UI.open('ending')}})}

/* ---------- تحديث الآليات ---------- */
function seaAt(){var c=TIDE.c;if(bossDead(6))return 1012+Math.sin(fc*.02)*6;var k=c>1140?c<1230?(c-1140)/90:c<1420?1:c<1500?1-(c-1420)/80:0:0;k=k*k*(3-2*k);return 1012+Math.sin(fc*.025)*14-k*118}
function inHull(x,y){var ox=rox(6),oy=roy(6);return x>ox+1230&&x<ox+1900&&y>oy+850}
function updateWorldX(){if(MIR.cd>0)MIR.cd--;if(MIR.fx>0)MIR.fx--;var i,s,r=cur;
 if(r==0)upd0();else leave0();
 leave15(r);if(r>=1&&r<=5)upd15();
 if(r==6){if(++TIDE.c>=(F('beacon')?2400:1500))TIDE.c=0;if(TIDE.c==1060&&!bossDead(6)&&!(boss&&boss.active)){sfx('horn');toast('بوق الميناء... المدّ قادم!','#ff9b62')}TIDE.lv=seaAt()}
 for(i=0;i<DYN.length;i++){s=DYN[i];if(s.reg!=r)continue;
  if(s.kind=='barge'){var on=P.onMover===s&&P.g;s.sink=clamp(s.sink+(on?.5:-.6),0,46);var ny=roy(6)+TIDE.lv-16+s.sink+Math.sin(fc*.05+s.n*2)*3;s.dy=clamp(ny-s.y,-3.4,3.4);s.y+=s.dy;if(on)P.y+=s.dy}
  else if(s.kind=='crate'){var a=Math.sin(fc*.017+s.ph_)*.72,nx=s.px+Math.sin(a)*s.len-s.w/2,ny2=s.py+Math.cos(a)*s.len;s.dx=nx-s.x;s.dy=ny2-s.y;s.x=nx;s.y=ny2;s.a=a;if(P.onMover===s&&P.g)P.y+=s.dy}
  else if(s.kind=='crumb'){if(s.off){if(--s.c<=0){s.off=0;s.c=0}}else if(s.c>0){s.c++;if(s.c>36){s.off=1;s.c=150;burst(s.x+s.w/2,s.y+6,'#c5a6ff',14,3);sfx('land')}}else if(P.g&&Math.abs(P.y+P.h-s.y)<3&&P.x+P.w>s.x&&P.x<s.x+s.w){s.c=1;sfx('step')}}}
 var px=P.x+12,feet=P.y+P.h;
 for(i=0;i<VENTS.length;i++){s=VENTS[i];if(s.reg!=r)continue;var t=(fc+s.ph)%s.per;s.live=t<s.on;s.pre=t>s.per-40;if(s.live){if(px>s.x-6&&px<s.x+s.w+6&&feet>s.y-s.h&&feet<s.y+20&&P.dt<=0){P.vy=Math.max(P.vy-1.25,-10);P.jumps=Math.max(P.jumps,1);P.pound=0}if(fc%2==0&&QLV<2)burst(s.x+Math.random()*s.w,s.y-Math.random()*s.h*.7,'#ffcfa0',1,1.4);if(t==0&&Math.abs(px-s.x)<500)sfx('vent')}}
 P.lowg=0;for(i=0;i<LOWG.length;i++){s=LOWG[i];if(s.reg==r&&px>s.x&&px<s.x+s.w&&P.y>s.y&&P.y<s.y+s.h)P.lowg=1}
 if(P.lowg&&!P.g&&P.dt<=0&&!P.pound){P.vy-=.3;if(P.vy>4.6)P.vy=4.6}
 /* السقوط في البحر أو الفراغ */
 if(r>=6&&P.hp>0){var fell=0;for(i=0;i<SEAS.length;i++){s=SEAS[i];if(s.reg==r&&px>s.x&&px<s.x+s.w&&feet-14>roy(6)+TIDE.lv&&!inHull(px,P.y+20))fell=1}
  for(i=0;i<VOIDS.length;i++){s=VOIDS[i];if(s.reg==r&&px>s.x&&px<s.x+s.w&&P.y>s.y)fell=1}
  if(fell){burst(px,feet-10,L[r].c,40,8);P.iv=0;hurt(1,undefined,{env:1});if(P.hp>0){var g=P.vs&&P.vs.r==r?P.vs:{x:P.safeX,y:P.safeY};P.x=g.x;P.y=g.y;P.vx=P.vy=0;P.iv=90;P.dt=0;P.pound=0;P.act=null}}
  else if(P.g&&fc%6==0&&!P.onMover){var q=query(P.x+4,feet,P.w-8,4);for(i=0;i<q.length;i++){s=q[i];if(s.kind||s.x0!==undefined||s.ph!==undefined||s.t=='break'||s.w<100||!solidActive(s))continue;if(Math.abs(s.y-feet)<3&&px>s.x+16&&px<s.x+s.w-16&&!(s.lid)){P.vs={x:P.x,y:P.y-2,r:r};break}}}}
 /* الصدوع */
 if(P.rcd>0)P.rcd--;for(i=0;i<RIFTS.length;i++){s=RIFTS[i];if(s.reg!=r)continue;[[s.x,s.y,s.x2,s.y2,0],[s.x2,s.y2,s.x,s.y,1]].forEach(function(e){if(P.rcd>0||Math.abs(px-e[0])>20||Math.abs(feet-e[1])>50)return;if(s.flag&&!F(s.flag)){if(e[4]){setFlag(s.flag);toast('استيقظ صدعٌ يعود إلى المقعد','#c5a6ff')}else return}
   if(!P.inR){burst(px,feet-20,'#c5a6ff',26,6);P.x=e[2]-12;P.y=e[3]-P.h-2;P.vy=-3;P.rcd=50;P.inR=1;sfx('s_nova');burst(e[2],e[3]-24,'#c5a6ff',26,6);if(Math.abs(e[3]-e[1])>300)camY=P.y-280}})}
 if(P.inR&&P.rcd<=0&&!RIFTS.some(function(s){return Math.abs(px-s.x)<34&&Math.abs(feet-s.y)<60||Math.abs(px-s.x2)<34&&Math.abs(feet-s.y2)<60}))P.inR=0;else if(P.inR&&P.rcd<=0)P.rcd=2}
function flipMirror(m){if(MIR.cd>0)return;MIR.cd=16;MIR.ph=1-MIR.ph;MIR.fx=16;sfx('mirrorflip');burst(m.x,m.y-28,MIR.ph?'#ff9be6':'#7ffaf0',30,7)}

/* قذائف اللاعب تقلب المرايا أيضاً */

function shotsHitMirrors(){if(cur==7&&MIR.cd<=0)for(var i=0;i<fps.length;i++)for(var j=0;j<MIRS.length;j++){var m=MIRS[j],o=fps[i],my=m.hang?m.y+27:m.y-27;if(Math.abs(o.x-m.x)<26&&Math.abs(o.y-my)<36){flipMirror(m);return}}}

/* مظلم فقط داخل الغرف السرية في المناطق الجديدة */
function isUnder(r){var y=P.y+P.h-roy(r),x=P.x-rox(r);if(r<6)return y>960;if(r==6)return inHull(P.x,P.y+20)&&y>890;if(r==7)return y>960&&(x<880||x>3910);return y>970&&x>3800}
/* أحداث العالم لا تظهر فوق البحر أو الفراغ */

/* ---------- الرسم ---------- */

function poly(p,fill,stroke){ctx.beginPath();for(var i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1]);ctx.closePath();if(fill)ctx.fill();if(stroke)ctx.stroke()}
function decoBack(r){var ox=rox(r),oy=roy(r),i,x;ctx.save();
 if(r==6){/* السفينة */if(onScreen(ox+1100,oy+300,900,960)){var tl=Math.sin(fc*.012)*3;ctx.fillStyle='#1a0e09';ctx.strokeStyle='#5a3322';ctx.lineWidth=2;poly([ox+1190,oy+840,ox+1940,oy+820,ox+1900,oy+1250,ox+1240,oy+1250],1,1);ctx.strokeStyle='rgba(255,155,98,.13)';for(i=0;i<9;i++){ctx.beginPath();ctx.moveTo(ox+1200,oy+880+i*42);ctx.lineTo(ox+1920,oy+870+i*42);ctx.stroke()}
   [[1429,300,850],[1640,430,850]].forEach(function(m){ctx.fillStyle='#24130c';ctx.fillRect(ox+m[0]-5,oy+m[1],10,m[2]-m[1])});
   ctx.fillStyle='rgba(74,40,26,.75)';ctx.strokeStyle='#7a4630';[[1190,590,240,120],[1560,640,150,150],[1740,520,120,170]].forEach(function(s,n){ctx.beginPath();ctx.moveTo(ox+s[0],oy+s[1]+6);ctx.quadraticCurveTo(ox+s[0]+s[2]/2+tl*4,oy+s[1]+s[3]*.6,ox+s[0]+8+tl,oy+s[1]+s[3]);ctx.lineTo(ox+s[0]+s[2]*.4,oy+s[1]+s[3]*.72);ctx.lineTo(ox+s[0]+s[2]*.62,oy+s[1]+s[3]*.95);ctx.quadraticCurveTo(ox+s[0]+s[2]*.8+tl*3,oy+s[1]+s[3]*.5,ox+s[0]+s[2],oy+s[1]+6);ctx.closePath();ctx.fill();ctx.stroke()})}
  /* الرافعات */[[2860,330],[3060,250]].forEach(function(c){if(!onScreen(ox+c[0]-300,oy+c[1]-60,600,720))return;ctx.strokeStyle='#3a2216';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(ox+c[0]+90,oy+900);ctx.lineTo(ox+c[0]+70,oy+c[1]-30);ctx.lineTo(ox+c[0]-60,oy+c[1]);ctx.moveTo(ox+c[0]+76,oy+c[1]+90);ctx.lineTo(ox+c[0]-10,oy+c[1]-6);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#6b3f28';for(i=0;i<9;i++){ctx.beginPath();ctx.moveTo(ox+c[0]+72,oy+c[1]+i*62);ctx.lineTo(ox+c[0]+90,oy+c[1]+31+i*62);ctx.stroke()}});
  /* المنارة */if(onScreen(ox+3800,oy+80,600,850)){ctx.fillStyle='#1c100b';ctx.strokeStyle='#6b3f28';ctx.lineWidth=2;poly([ox+3950,oy+900,ox+4200,oy+900,ox+4190,oy+380,ox+3960,oy+380],1,1);ctx.fillStyle='#2a170f';poly([ox+3990,oy+366,ox+4160,oy+366,ox+4140,oy+250,ox+4010,oy+250],1,1);poly([ox+3990,oy+250,ox+4075,oy+180,ox+4160,oy+250],1,1);var lit=F('beacon');ctx.fillStyle=lit?'#ffe2b0':'#120a07';ctx.fillRect(ox+4035,oy+272,80,74);if(lit){glow(ox+4075,oy+308,190,'#ffc27a',.7);ctx.globalCompositeOperation='lighter';var ba=Math.sin(fc*.011)*.5;[0,Math.PI].forEach(function(q){ctx.save();ctx.translate(ox+4075,oy+308);ctx.rotate(ba+q);var g=ctx.createLinearGradient(0,0,900,0);g.addColorStop(0,'rgba(255,214,150,.3)');g.addColorStop(1,'rgba(255,214,150,0)');ctx.fillStyle=g;poly([0,-14,900,-110,900,110,0,14],1);ctx.restore()});ctx.globalCompositeOperation='source-over'}}
  /* الحوض الجاف */if(onScreen(ox+3420,oy+930,980,310)){ctx.fillStyle='#120907';ctx.fillRect(ox+3420,oy+930,980,310);ctx.strokeStyle='rgba(120,66,42,.5)';ctx.lineWidth=5;for(i=0;i<9;i++){x=ox+3600+i*95;ctx.beginPath();ctx.moveTo(x,oy+1240);ctx.quadraticCurveTo(x+(i-4)*7,oy+1080,x+(i-4)*22,oy+935);ctx.stroke()}for(i=0;i<4;i++)glow(ox+3640+i*220,oy+950,70,'#ff8a3c',.35+.08*Math.sin(fc*.08+i))}}
 else if(r==7){/* أقواس متناظرة وماء */for(i=0;i<9;i++){x=ox+300+i*525;if(!onScreen(x-130,oy+420,260,480))continue;ctx.strokeStyle='rgba(18,58,66,.95)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(x-90,oy+900);ctx.lineTo(x-90,oy+600);ctx.quadraticCurveTo(x-80,oy+490,x,oy+450);ctx.quadraticCurveTo(x+80,oy+490,x+90,oy+600);ctx.lineTo(x+90,oy+900);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(99,230,220,.35)';ctx.stroke();var sh=.05+.04*Math.sin(fc*.02+i);ctx.fillStyle='rgba(150,240,235,'+sh+')';ctx.fillRect(x-82,oy+600,164,300)}
  if(onScreen(ox+900,oy+960,3000,380)){var g=ctx.createLinearGradient(0,oy+960,0,oy+1340);g.addColorStop(0,'rgba(4,20,26,.96)');g.addColorStop(1,'rgba(10,52,60,.92)');ctx.fillStyle=g;ctx.fillRect(ox+30,oy+960,4740,380);for(i=0;i<12;i++){x=ox+1000+i*255;ctx.strokeStyle='rgba(99,230,220,.16)';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-60,oy+960);ctx.lineTo(x-60,oy+1120);ctx.quadraticCurveTo(x,oy+1240,x+60,oy+1120);ctx.lineTo(x+60,oy+960);ctx.stroke()}
   /* مرايا القاعة */for(i=0;i<5;i++){x=ox+2080+i*160;ctx.fillStyle='rgba(160,245,240,'+(.08+.05*Math.sin(fc*.03+i))+')';ctx.strokeStyle='#2c8088';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,oy+1090,38,82,0,0,6.3);ctx.fill();ctx.stroke()}}}
 else if(r==8){/* قاعة العرش */if(onScreen(ox+270,oy+120,1100,460)){var g2=ctx.createLinearGradient(0,oy+160,0,oy+520);g2.addColorStop(0,'rgba(10,6,22,.97)');g2.addColorStop(1,'rgba(38,24,72,.95)');ctx.fillStyle=g2;ctx.fillRect(ox+300,oy+160,1040,360);for(i=0;i<7;i++){x=ox+350+i*160;ctx.fillStyle='#171029';ctx.strokeStyle='rgba(197,166,255,.3)';ctx.lineWidth=1.5;ctx.fillRect(x-13,oy+160,26,360);ctx.strokeRect(x-13,oy+160,26,360);ctx.fillStyle='#241a40';ctx.fillRect(x-20,oy+500,40,20);ctx.fillRect(x-20,oy+160,40,16);if(i%2){ctx.fillStyle='rgba(90,16,36,.75)';poly([x+30,oy+176,x+76,oy+176,x+76,oy+330,x+53,oy+305,x+30,oy+330],1)}}
   /* العرش المكسور */x=ox+800;ctx.fillStyle='#0d0819';ctx.strokeStyle='#6b4fa8';ctx.lineWidth=2;poly([x-120,oy+520,x-96,oy+496,x+96,oy+496,x+120,oy+520],1,1);poly([x-58,oy+496,x-66,oy+300,x-40,oy+232,x-22,oy+276,x-6,oy+206,x+12,oy+262,x+34,oy+300,x+58,oy+290,x+58,oy+496],1,1);glow(x,oy+330,150,'#8a4dff',.3+.08*Math.sin(fc*.04))}}
 ctx.restore()}
function decoFront(r){var ox=rox(r),oy=roy(r),i,s,x,j;ctx.save();
 for(i=0;i<DYN.length;i++){s=DYN[i];if(s.reg!=r||(s.kind!='barge'&&s.kind!='crate')||!onScreen(s.x-20,s.y-360,s.w+40,420))continue;
  if(s.kind=='barge'){ctx.fillStyle='#3a2115';ctx.strokeStyle='#ff9b62';ctx.lineWidth=1.4;poly([s.x-6,s.y,s.x+s.w+6,s.y,s.x+s.w-8,s.y+26,s.x+8,s.y+26],1,1);ctx.fillStyle='#6b3f28';for(j=0;j<4;j++)ctx.fillRect(s.x+4+j*(s.w-10)/4,s.y+3,(s.w-20)/4,4);glow(s.x+s.w-10,s.y-16,20,'#ffb36d',.7);ctx.fillStyle='#24130c';ctx.fillRect(s.x+s.w-12,s.y-18,3,18)}
  else{ctx.strokeStyle='#8a6a58';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(s.px,s.py);ctx.lineTo(s.x+s.w/2,s.y-26);ctx.moveTo(s.x+s.w/2,s.y-26);ctx.lineTo(s.x+4,s.y);ctx.moveTo(s.x+s.w/2,s.y-26);ctx.lineTo(s.x+s.w-4,s.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#4a2a1a';ctx.strokeStyle='#ff9b62';ctx.lineWidth=1.5;ctx.fillRect(s.x,s.y,s.w,34);ctx.strokeRect(s.x,s.y,s.w,34);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+s.w,s.y+34);ctx.moveTo(s.x+s.w,s.y);ctx.lineTo(s.x,s.y+34);ctx.globalAlpha=.4;ctx.stroke();ctx.globalAlpha=1}}
 for(i=0;i<VENTS.length;i++){s=VENTS[i];if(s.reg!=r||!onScreen(s.x-20,s.y-s.h,s.w+40,s.h+20))continue;ctx.fillStyle='#24130c';ctx.fillRect(s.x-4,s.y-6,s.w+8,8);if(s.live){var g=ctx.createLinearGradient(0,s.y-s.h,0,s.y);g.addColorStop(0,'rgba(255,220,190,0)');g.addColorStop(1,'rgba(255,190,140,.4)');ctx.fillStyle=g;var w=Math.sin(fc*.3)*4;poly([s.x+4,s.y,s.x+s.w-4,s.y,s.x+s.w+12+w,s.y-s.h,s.x-12+w,s.y-s.h],1)}else if(s.pre)glow(s.x+s.w/2,s.y-8,44,'#ff9b62',.7)}
 if(r==6){for(i=0;i<SEAS.length;i++){s=SEAS[i];if(!onScreen(s.x,oy+800,s.w,560))continue;var y0=oy+TIDE.lv,calm=bossDead(6);var pass=function(a,b){if(b<=a)return;var g=ctx.createLinearGradient(0,y0,0,y0+230);g.addColorStop(0,calm?'rgba(80,110,140,.9)':'rgba(214,98,44,.92)');g.addColorStop(.12,calm?'rgba(40,60,84,.94)':'rgba(96,38,20,.95)');g.addColorStop(1,'rgba(14,7,5,.98)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a,oy+1340);for(var q=a;q<=b;q+=14)ctx.lineTo(q,y0+Math.sin(q*.03+fc*.05)*4+Math.sin(q*.011-fc*.03)*3);ctx.lineTo(b,y0);ctx.lineTo(b,oy+1340);ctx.fill()};
    var a=Math.max(s.x,vis.x-20),b=Math.min(s.x+s.w,vis.x+vis.w+20);if(i==0){pass(a,Math.min(b,ox+1236));pass(Math.max(a,ox+1894),b)}else pass(a,b);
    if(!calm&&TIDE.c>1060&&TIDE.c<1420){ctx.globalAlpha=.3+.2*Math.sin(fc*.3);ctx.fillStyle='#ff5a1a';ctx.fillRect(a,oy+896,b-a,2);ctx.globalAlpha=1}}}
 if(r==7){/* المرايا القابلة للقلب */for(i=0;i<MIRS.length;i++){s=MIRS[i];if(!onScreen(s.x-40,s.y-70,80,140))continue;var my=s.hang?s.y+27:s.y-29,col=MIR.ph?'#ff9be6':'#7ffaf0';glow(s.x,my,46,col,.45);ctx.fillStyle='#0a1d22';ctx.strokeStyle='#cfeeea';ctx.lineWidth=2;if(s.hang){ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x,s.y-60);ctx.stroke()}else ctx.fillRect(s.x-9,s.y-5,18,5);ctx.beginPath();ctx.ellipse(s.x,my,12,24,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=col;ctx.globalAlpha=.55+.2*Math.sin(fc*.07+i);ctx.beginPath();ctx.ellipse(s.x,my,8.5,20,0,0,6.3);ctx.fill();ctx.globalAlpha=.9;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(s.x-4,my-12);ctx.lineTo(s.x+1,my-15);ctx.lineTo(s.x-3,my+4);ctx.fill();ctx.globalAlpha=1}
  /* انعكاس البطل في الأرضية الزجاجية */var gy=oy+900;if(QLV<2&&P.x>ox+1110&&P.x<ox+3690&&P.y+P.h<=gy+4&&P.y>gy-260&&state!='DEAD'){ctx.save();ctx.beginPath();ctx.rect(vis.x,gy+2,vis.w,58);ctx.clip();ctx.translate(0,2*gy+2);ctx.scale(1,-1);ctx.globalAlpha=.4;if(HERO.pose){drawRig(P.x+12+Math.sin(fc*.09)*1.5,P.y+P.h+1,P.d,HERO.pose,MIR.ph?PAL_SHADOW:PAL_HERO,{weapon:SV.equip.weapon})}ctx.restore();ctx.globalAlpha=1}}
 if(r==8){/* الفراغ والصدوع والجاذبية */for(i=0;i<VOIDS.length;i++){s=VOIDS[i];if(!onScreen(s.x,s.y-170,s.w,400))continue;var g3=ctx.createLinearGradient(0,s.y-170,0,s.y+60);g3.addColorStop(0,'rgba(10,4,24,0)');g3.addColorStop(1,'rgba(4,1,12,1)');ctx.fillStyle=g3;ctx.fillRect(s.x,s.y-170,s.w,oy+1400-s.y+170);ctx.strokeStyle='rgba(168,120,255,.25)';ctx.lineWidth=1.5;for(j=0;j<3;j++){ctx.beginPath();for(x=Math.max(s.x,vis.x);x<Math.min(s.x+s.w,vis.x+vis.w)+16;x+=16)ctx.lineTo(Math.min(x,s.x+s.w),s.y-30+j*26+Math.sin(x*.012+fc*.02+j*2)*13);ctx.stroke()}}
  if(QLV<2)for(i=0;i<LOWG.length;i++){s=LOWG[i];if(!onScreen(s.x,s.y,s.w,s.h))continue;ctx.fillStyle='#d4b3ff';for(j=0;j<26;j++){x=s.x+((j*173.3+Math.sin(fc*.01+j)*20)%s.w);var yy=s.y+s.h-((fc*(.25+j%3*.12)+j*91)%s.h);if(!onScreen(x,yy,3,3))continue;ctx.globalAlpha=.25+.25*Math.sin(fc*.04+j);ctx.fillRect(x,yy,2,5)}ctx.globalAlpha=1}
  for(i=0;i<RIFTS.length;i++){s=RIFTS[i];[[s.x,s.y],[s.x2,s.y2]].forEach(function(e,n){if(!onScreen(e[0]-50,e[1]-90,100,100))return;var on=!s.flag||F(s.flag)||n;ctx.save();ctx.translate(e[0],e[1]-32);glow(0,0,on?64:26,'#a05cff',on?.6:.25);ctx.strokeStyle=on?'#d4b3ff':'#4b3a70';ctx.lineWidth=2.4;for(j=0;j<(on?3:1);j++){ctx.save();ctx.rotate(Math.sin(fc*.03+j)*.3);ctx.beginPath();ctx.ellipse(0,0,17-j*5,31-j*8,0,0,6.3);ctx.stroke();ctx.restore()}ctx.restore()})}
  /* بوابة الأسماء */x=ox+1358;if(!gateOpen('names3')&&Math.abs(P.x-x)<340)txt('🔒 أشعل محارق الأسماء الثلاث',x+70,oy+420,13,'#ffe9a8')}
 for(i=0;i<ACT_.length;i++){s=ACT_[i];if(s.reg!=r||!onScreen(s.x-60,s.y-110,120,120))continue;
  if(s.pyre!==undefined){var lit=F('py'+s.pyre);ctx.fillStyle='#1a1230';ctx.strokeStyle='#8a6bd6';ctx.lineWidth=1.5;poly([s.x-15,s.y,s.x-8,s.y-30,s.x-18,s.y-38,s.x+18,s.y-38,s.x+8,s.y-30,s.x+15,s.y],1,1);if(lit){glow(s.x,s.y-54,60,'#b98cff',.8);ctx.fillStyle='#f1eaff';ctx.beginPath();var fl_=Math.sin(fc*.2+i)*3;ctx.moveTo(s.x-9,s.y-38);ctx.quadraticCurveTo(s.x-11,s.y-56,s.x+fl_,s.y-76);ctx.quadraticCurveTo(s.x+11,s.y-54,s.x+9,s.y-38);ctx.fill()}}
  else if(s.tm){var sn=F(s.id);glow(s.x,s.y-44,64,sn?'#ffffff':'#ffe9a8',.4);ctx.fillStyle='#0a1d22';ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(s.x,s.y-46,24,44,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,246,220,.2)';ctx.beginPath();ctx.ellipse(s.x,s.y-46,19,38,0,0,6.3);ctx.fill();if(Math.abs(P.x+12-s.x)<90&&HERO.pose){ctx.save();ctx.beginPath();ctx.ellipse(s.x,s.y-46,19,38,0,0,6.3);ctx.clip();ctx.globalAlpha=.75;drawRig(s.x-(P.x+12-s.x)*.12,s.y-12,-P.d,idlePose(),PAL_HERO,{weapon:'w_old'});ctx.restore()}}}
 if(MIR.fx>0&&r==7&&!SET.calm){ctx.globalAlpha=MIR.fx/50;ctx.fillStyle=MIR.ph?'#ff9be6':'#7ffaf0';ctx.fillRect(vis.x,vis.y,vis.w,vis.h);ctx.globalAlpha=1}
 ctx.restore()}

function drawSpecialSolid(p){if(p.kind=='span')return drawSpan(p);
 if(p.bell!==undefined)return drawBellPlat(p);if(p.kind=='bridge')return drawBridge(p);if(p.awn)return drawAwn(p);
 if(p.kind=='crumb'){if(p.off)return true;var j=p.c?Math.sin(fc*1.7)*2:0;ctx.save();ctx.translate(j,0);ctx.fillStyle='#2b2050';ctx.strokeStyle='#c5a6ff';ctx.lineWidth=1.3;poly([p.x,p.y,p.x+p.w,p.y,p.x+p.w-14,p.y+18,p.x+p.w*.55,p.y+12,p.x+p.w*.4,p.y+24,p.x+12,p.y+14],1,1);ctx.beginPath();ctx.moveTo(p.x+p.w*.3,p.y);ctx.lineTo(p.x+p.w*.36,p.y+9);ctx.moveTo(p.x+p.w*.7,p.y);ctx.lineTo(p.x+p.w*.62,p.y+10);ctx.stroke();ctx.restore();return true}
 if(p.ph!==undefined){var on=solidActive(p),c=p.ph?'255,155,230':'127,250,240';ctx.save();ctx.lineWidth=1.6;ctx.strokeStyle='rgba('+c+','+(on?.95:.28)+')';if(on){ctx.fillStyle='rgba('+c+',.34)';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(p.x+3,p.y+1,p.w-6,2);glow(p.x+p.w/2,p.y+6,p.w*.6,'rgb('+c+')',.22)}else ctx.setLineDash([6,5]);ctx.strokeRect(p.x,p.y,p.w,p.h);ctx.restore();return true}
 if(p.isle&&p.h>16){ctx.save();var x=p.x,y=p.y,w=p.w,d=26+w*.22;ctx.fillStyle='#1b1336';ctx.strokeStyle='#7d5fc4';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-10,y+p.h*.7);ctx.lineTo(x+w*.7,y+p.h*.7+d*.4);ctx.lineTo(x+w*.52,y+p.h*.6+d);ctx.lineTo(x+w*.3,y+p.h*.7+d*.5);ctx.lineTo(x+9,y+p.h*.7);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=L[8].e;ctx.fillRect(x,y,w,3);ctx.globalAlpha=.3;ctx.fillRect(x,y+3,w,5);ctx.globalAlpha=1;ctx.restore();return true}
 if(p.glass){var x0=Math.max(p.x,vis.x-10),x1=Math.min(p.x+p.w,vis.x+vis.w+10);if(x1<=x0)return true;var g=ctx.createLinearGradient(0,p.y,0,p.y+p.h);g.addColorStop(0,'#12434d');g.addColorStop(1,'#061a20');ctx.fillStyle=g;ctx.fillRect(x0,p.y,x1-x0,p.h);ctx.fillStyle='#9ffcf2';ctx.fillRect(x0,p.y,x1-x0,2);ctx.globalAlpha=.16;for(var q=Math.ceil(x0/70)*70;q<x1;q+=70)ctx.fillRect(q+Math.sin(fc*.03+q)*8,p.y+10+(q%3)*13,34,2);ctx.globalAlpha=1;return true}
 if(p.ship){var a0=Math.max(p.x,vis.x-10),a1=Math.min(p.x+p.w,vis.x+vis.w+10);if(a1<=a0)return true;ctx.fillStyle='#3a2115';ctx.fillRect(a0,p.y,a1-a0,p.h);ctx.fillStyle='#8a5236';ctx.fillRect(a0,p.y,a1-a0,3);ctx.fillStyle='rgba(0,0,0,.35)';if(p.w>p.h)for(var u=Math.ceil(a0/46)*46;u<a1;u+=46)ctx.fillRect(u,p.y+3,2,p.h);else for(u=p.y+20;u<p.y+p.h;u+=34)ctx.fillRect(p.x,u,p.w,2);return true}
 return false}
/* شرط الظهور قرب الزعيم بعد السقوط حسب تصميم كل قاعة */
function bossSpot(a){return a.sp||{x:rox(a.reg)+3330,y:roy(a.reg)+FLOOR}}
