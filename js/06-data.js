/* Hollow Runner — المعدات والمهارات والأعداء والزعماء */
/* ===== DATA: المناطق، المعدات، المهارات، الأعداء، الزعماء، المهام ===== */
var NR=9,RW=4800,RH=1400,FLOOR=900,COLS=3;
/* موقع كل منطقة في شبكة العالم (عمود، صف) */
var RPOS=[[1,1],[0,1],[2,1],[2,2],[2,0],[1,0],[0,2],[1,2],[0,0]];
function rox(i){return RPOS[i][0]*RW}function roy(i){return RPOS[i][1]*RH}
function regionAt(x,y){var c=clamp(x/RW|0,0,2),r=clamp(y/RH|0,0,2);for(var i=0;i<NR;i++)if(RPOS[i][0]==c&&RPOS[i][1]==r)return i;return 0}
/* الروابط: a,b مناطق ؛ v=رأسي ؛ g=شرط البوابة */
var LINKS=[
{a:1,b:0,g:null},{a:0,b:2,g:'boss:1'},{a:8,b:5,g:'boss:7'},{a:5,b:4,g:'boss:4'},{a:6,b:7,g:'boss:6'},{a:7,b:3,g:'boss:7'},
{a:8,b:1,v:1,g:'boss:7'},{a:1,b:6,v:1,g:'boss:5'},{a:5,b:0,v:1,g:'boss:5'},{a:0,b:7,v:1,g:'boss:7'},{a:4,b:2,v:1,g:'boss:3'},{a:2,b:3,v:1,g:'ab:pound'}];
var ABIL={pound:{n:'الضربة الأرضية',d:'في الهواء: اضغط أسفل + اندفاع. تحطّم الأرضيات المتشققة.'},claw:{n:'مخالب التسلّق',d:'التصق بالجدران المضيئة واقفز عنها.'},soul:{n:'الاندفاع الروحي',d:'يعبر اندفاعك الحواجز البنفسجية.'},glide:{n:'أجنحة العباءة',d:'استمر بضغط القفز أثناء السقوط لتحلّق.'},lantern:{n:'فانوس الذاكرة',d:'يبدد ظلام الأعماق.'}};
var RAR={common:{n:'عادي',en:'Common',c:'#cbd5e1',up:3,b:{},sell:15},uncommon:{n:'غير شائع',en:'Uncommon',c:'#4ade80',up:4,b:{crit:.02},sell:40},rare:{n:'نادر',en:'Rare',c:'#60a5fa',up:5,b:{energyHit:2},sell:90},epic:{n:'ملحمي',en:'Epic',c:'#c084fc',up:5,b:{dmg:.05},sell:180},legendary:{n:'أسطوري',en:'Legendary',c:'#fb923c',up:6,b:{crit:.04,xpMult:.08},sell:400},mythic:{n:'خرافي',en:'Mythic',c:'#f87171',up:7,b:{dmg:.08,coinMult:.15},sell:900}};
var SLOTS={weapon:'السلاح',spell:'التعويذة',mask:'القناع',armor:'الدرع',ring1:'خاتم ١',ring2:'خاتم ٢',relic:'الأثر'};
/* عنصر: s=الفتحة، p=السعر، st=الإحصائيات */
var IT={};
function it(id,s,n,rar,p,d,st,x){IT[id]={id:id,s:s,n:n,rar:rar,p:p,d:d,st:st||{}};if(x)for(var k in x)IT[id][k]=x[k]}
/* الأسلحة: dmg الضرر، cd إطارات التعافي، reach المدى، kb الدفع، combo عدد الضربات، fx */
it('w_old','weapon','نصل الحرس القديم','common',0,'السيف الأول: متوازن في كل شيء.',{},{dmg:10,cd:16,reach:86,kb:7,combo:3,snd:'slash',col:'#ffffff'});
it('w_swift','weapon','نصل الريح','uncommon',140,'سريع جداً، ضرره أقل، سلسلة من أربع ضربات.',{crit:.03},{dmg:7,cd:10,reach:70,kb:4,combo:4,snd:'s_swift',col:'#b6ffd0'});
it('w_great','weapon','مطرقة الفارس الزائف','rare',320,'بطيئة لكنها ساحقة، تدفع الأعداء وتكسر الدروع.',{},{dmg:22,cd:30,reach:96,kb:13,combo:2,snd:'s_heavy',col:'#ffd9a0',breaker:1});
it('w_soul','weapon','سيف الأرواح','rare',380,'ضرر روحي يخترق الدروع، ويطلق موجة روح في الضربة الأخيرة.',{energyHit:4},{dmg:10,cd:17,reach:90,kb:6,combo:3,snd:'s_soul',col:'#9ad0ff',soul:1,wave:1});
it('w_needle','weapon','إبرة سِدرة','epic',0,'مدى طويل جداً. مكافأة حارسة الحدود.',{},{dmg:11,cd:15,reach:128,kb:5,combo:3,snd:'s_needle',col:'#d4ffe4'});
it('w_fang','weapon','أنياب البلّور','epic',900,'خنجران سريعان وحرجان.',{crit:.18,critDmg:.3},{dmg:8,cd:9,reach:66,kb:3,combo:5,snd:'s_fang',col:'#ffd1ff'});
it('w_anchor','weapon','مرساة الرماد','epic',0,'أثقل سلاح في المملكة. تهز الأرض مع الضربة الأخيرة.',{},{dmg:28,cd:34,reach:104,kb:15,combo:2,snd:'s_anchor',col:'#ff9b62',breaker:1,quake:1});
it('w_sun','weapon','سيف الوهج','legendary',0,'ضربات حارقة تترك ناراً على العدو.',{},{dmg:16,cd:16,reach:94,kb:8,combo:3,snd:'s_sun',col:'#ffd23f',burn:1});
it('w_mirror','weapon','شفرة المرآة','legendary',0,'تنعكس بها المقذوفات بضعف قوتها.',{parry:4,reflect:1},{dmg:13,cd:13,reach:88,kb:6,combo:4,snd:'s_mirror',col:'#c6fffa'});
it('w_silence','weapon','حدّ الصمت','mythic',0,'النصل الأخير. ضربته الثالثة تفجّر هالة صمت.',{crit:.12,energyHit:3},{dmg:20,cd:14,reach:100,kb:9,combo:3,snd:'s_silence',col:'#e8e8ff',nova:1,soul:1});
/* التعاويذ (زر القدرة) */
it('s_bolt','spell','رمح الروح','common',0,'التعويذة الأصلية: قذيفة روح تخترق الأعداء.',{},{cost:33,snd:'cast'});
it('s_nova','spell','انفجار الروح','rare',350,'حلقة طاقة حولك تضرب كل الجهات.',{},{cost:45,snd:'s_nova'});
it('s_spikes','spell','أشواك الأعماق','epic',600,'أشواك تنطلق على الأرض في الاتجاهين.',{},{cost:40,snd:'s_spikes'});
it('s_blades','spell','أنصال حارسة','epic',0,'ثلاثة أنصال تلاحق أقرب عدو.',{},{cost:40,snd:'s_blades'});
it('s_rain','spell','مطر الشظايا','legendary',0,'شظايا نور تهطل أمامك.',{},{cost:55,snd:'s_rain'});
/* الأقنعة */
it('m_empty','mask','القناع الفارغ','common',0,'قناعك الأول.',{});
it('m_hunter','mask','قناع الصياد','uncommon',180,'+8% ضربة حرجة.',{crit:.08});
it('m_guard','mask','قناع الحارس','rare',260,'+1 قلب.',{hp:1});
it('m_sage','mask','قناع الحكيم','epic',500,'+25% ضرر التعاويذ و+20 طاقة.',{spellDmg:.25,energy:20});
it('m_moth','mask','قناع العثة','epic',0,'+45% تجميع العملات والخبرة +15%.',{coinMult:.45,xpMult:.15});
it('m_sun','mask','قناع الشمس','legendary',0,'+15% ضرر، +1 قلب.',{dmg:.15,hp:1});
it('m_heart','mask','قناع قلب المملكة','mythic',0,'+2 قلب، +20% ضرر، +30 طاقة.',{hp:2,dmg:.2,energy:30});
/* الدروع */
it('a_cloak','armor','عباءة الرحّال','common',0,'عباءتك الأصلية.',{});
it('a_leather','armor','درع اليرقة','uncommon',220,'+1 قلب.',{hp:1});
it('a_crystal','armor','صدرية البلّور','rare',450,'12% صدّ تلقائي و+15 طاقة.',{block:.12,energy:15});
it('a_ash','armor','درع الرماد','epic',0,'مقاومة عالية لضربات الزعماء الثقيلة.',{heavyRes:.6,hp:1});
it('a_mirror','armor','رداء المرآة','legendary',1400,'نافذة صد أطول ومناعة أطول بعد الإصابة.',{parry:4,iframes:20,hp:1});
/* الخواتم */
it('r_coin','ring','خاتم الجامع','common',90,'+20% عملات.',{coinMult:.2});
it('r_soul','ring','خاتم الروح','uncommon',160,'+4 طاقة لكل ضربة.',{energyHit:4});
it('r_swift','ring','خاتم الريح','uncommon',200,'+8% سرعة.',{move:.08});
it('r_crit','ring','خاتم العين','rare',300,'+10% حرج و+25% ضرر حرج.',{crit:.1,critDmg:.25});
it('r_reach','ring','خاتم الصدى','rare',320,'+18% مدى السلاح.',{reach:.18});
it('r_blood','ring','خاتم الدم','epic',650,'10% فرصة استعادة قلب عند القتل.',{lifeSteal:.1});
it('r_dash','ring','خاتم البرق','epic',0,'اندفاع أطول وتعافٍ أسرع.',{dashLen:2,dashCd:6});
it('r_king','ring','خاتم ملك الصمت','legendary',0,'+12% ضرر و+12% تسارع هجوم.',{dmg:.12,spd:.12});
/* الآثار السحرية */
it('x_compass','relic','بوصلة التائه','uncommon',0,'تكشف صناديق المنطقة على الخريطة.',{compass:1});
it('x_lantern','relic','فانوس قديم','rare',0,'يوسّع ضوءك ويزيد الطاقة.',{energy:15,light:1});
it('x_tear','relic','دمعة المدينة','rare',0,'الشفاء أسرع بكثير.',{healSpeed:.4});
it('x_prism','relic','موشور البلّور','epic',0,'+30% ضرر التعاويذ.',{spellDmg:.3});
it('x_feather','relic','ريشة العثة','epic',0,'تفادٍ مثالي أسهل ومكافأته أكبر.',{perfect:5});
it('x_ember','relic','جمرة أبدية','legendary',0,'+10% ضرر، وتحترق الأعداء عند الصد.',{dmg:.1,parryBurn:1});
it('x_eye','relic','عين الوهج','legendary',0,'+20% خبرة و+10% ضرر حرج.',{xpMult:.2,crit:.1});
it('x_crown','relic','شوكة التاج','mythic',0,'تعود للحياة مرة واحدة كل استراحة.',{revive:1,hp:1});
var RELICS=Object.keys(IT).filter(function(k){return IT[k].s=='relic'});
var CONS={potion:{n:'قارورة شفاء',p:35,d:'تعيد قلبين.',max:9},ether:{n:'قارورة روح',p:30,d:'تملأ الطاقة.',max:9},ore:{n:'خام شاحب',p:60,d:'لترقية الأسلحة.',max:99,sell:25},
dust:{n:'غبار بلّوري',d:'غنيمة تُباع.',sell:20,max:999},spore:{n:'عيّنة أبواغ',d:'يحتاجها العشّاب.',sell:8,max:999},ember:{n:'جمرة متحجرة',d:'غنيمة ثمينة.',sell:35,max:999},tear:{n:'دمعة متجمدة',d:'تُجمع من مدينة الدموع.',sell:15,max:999},shell:{n:'صدفة قديمة',d:'تُباع للتاجر.',sell:12,max:999}};
/* مهارات: br الفرع ، cost نقاط لكل مستوى ، req متطلبات ، st لكل مستوى */
var BR_N={atk:'⚔ الهجوم',def:'🛡 الدفاع',mov:'🌀 الحركة',spi:'✦ الطاقة الروحية',spc:'★ القدرات الخاصة'};
var SK={};
function sk(id,br,n,max,cost,d,st,req,lv){SK[id]={id:id,br:br,n:n,max:max,cost:cost,d:d,st:st,req:req||{},lv:lv||1}}
sk('blade','atk','صقل النصل',5,1,'+8% ضرر السيف',{dmg:.08});
sk('tempo','atk','إيقاع سريع',3,1,'-7% وقت التعافي بين الضربات',{spd:.07},{blade:1});
sk('keen','atk','عين حادة',4,1,'+4% ضربة حرجة',{crit:.04},{blade:2},4);
sk('finisher','atk','ضربة الختام',3,2,'+25% ضرر الضربة الأخيرة في السلسلة',{finisher:.25},{tempo:1},6);
sk('charge','atk','شحنة كاملة',3,2,'+35% ضرر الهجوم المشحون وشحن أسرع',{charge:.35},{keen:1},8);
sk('vigor','def','صلابة',4,2,'+1 قلب',{hp:1});
sk('grace','def','مهلة النجاة',3,1,'+12 إطار مناعة بعد الإصابة',{iframes:12},{vigor:1});
sk('guard','def','حارس متقن',3,1,'+3 إطارات لنافذة الصد',{parry:3},{vigor:1});
sk('ward','def','ختم الزعماء',3,2,'25% تقليل ضرر الأشعة والموجات الثقيلة',{heavyRes:.25},{grace:1},7);
sk('shell','def','قشرة',3,2,'6% صدّ تلقائي',{block:.06},{ward:1},12);
sk('stride','mov','خطى خفيفة',4,1,'+5% سرعة الحركة',{move:.05});
sk('longdash','mov','اندفاع طويل',3,1,'اندفاع أطول',{dashLen:2},{stride:1});
sk('quickdash','mov','اندفاع متكرر',3,1,'تعافي الاندفاع أسرع',{dashCd:4},{longdash:1},4);
sk('airjump','mov','قفزة إضافية',1,3,'قفزة إضافية في الهواء',{jumps:1},{stride:2},6);
sk('slam','mov','زلزال',3,2,'+40% ضرر ونطاق الضربة الأرضية',{slam:.4},{longdash:1},5);
sk('reservoir','spi','خزّان الروح',4,1,'+20 طاقة قصوى',{energy:20});
sk('siphon','spi','امتصاص',3,1,'+8 طاقة عند هزيمة عدو',{energyKill:8},{reservoir:1});
sk('focus','spi','تركيز',3,1,'شفاء أسرع',{healSpeed:.18},{reservoir:1});
sk('arcane','spi','رمح أقوى',4,2,'+15% ضرر التعاويذ (بما فيها الهجوم البعيد)',{spellDmg:.15},{siphon:1},5);
sk('frugal','spi','اقتصاد الروح',2,2,'-10% تكلفة التعاويذ',{costRed:.1},{arcane:1},9);
sk('shadow','spc','ظل مثالي',3,1,'نافذة تفادٍ مثالي أوسع وإبطاء أطول',{perfect:3});
sk('counter','spc','ردّ قاتل',3,2,'+40% ضرر على العدو المترنّح',{counter:.4},{shadow:1},4);
sk('magnet','spc','جاذبية',2,1,'تجذب العملات من بعيد',{magnet:80});
sk('storm','spc','عاصفة الأنصال',1,3,'اضغط أسفل + قدرة: دوامة تضرب ما حولك',{storm:1},{counter:1},10);
sk('rebirth','spc','نفَس ثانٍ',1,4,'تنجو من ضربة قاتلة مرة كل استراحة',{revive:1},{shadow:2},15);
/* متجر الوعاء: ترقيات اللعبة الأصلية الستة كما هي */
var SH=[{n:"قلب إضافي",c:20,k:'h',m:2},{n:"قفزة إضافية في الهواء",c:35,k:'j',m:1},{n:"ضربة أقوى",c:30,k:'d',m:2},{n:"نصل الروح (سحر أقوى)",c:40,k:'w',m:2},{n:"اندفاع أسرع",c:45,k:'x',m:2},{n:"شفاء أرخص",c:35,k:'m',m:2}];
/* المتاجر: need = عدد الزعماء المهزومين لفتح العنصر */
var SHOPS={
general:{n:'دكّان المسافر',goods:['potion','ether','ore','r_coin','r_soul','a_leather','m_hunter'],upg:1},
smith:{n:'حدّاد الحدود',goods:['ore','w_swift','w_great','w_soul',['w_fang',4]],smith:1},
mask:{n:'صانعة الأقنعة',goods:['m_guard',['m_sage',3],'r_swift',['a_crystal',2],'potion']},
relic:{n:'تاجر الآثار',goods:['s_nova',['s_spikes',3],'r_crit','r_reach',['r_blood',4],['a_mirror',6,'e']],essence:1}};
/* الأعداء: الأنواع السبعة الأصلية + أنواع جديدة */
var EN={
w:{n:'زاحف',hp:20,v:1.2,dmg:1,w:32,h:30,xp:6,c:3},
f:{n:'طائر العتمة',hp:20,v:1.6,dmg:1,w:32,h:30,xp:7,c:3,fly:1},
r:{n:'قاذف',hp:20,v:1.2,dmg:1,w:32,h:30,xp:9,c:4},
h:{n:'ثقيل الأنياب',hp:45,v:1.6,dmg:1,w:36,h:30,xp:12,c:5},
j:{n:'قافز',hp:25,v:1.2,dmg:1,w:32,h:30,xp:8,c:4},
c:{n:'ناطح',hp:55,v:.65,dmg:2,w:40,h:30,xp:15,c:6},
b:{n:'منفجر',hp:18,v:.95,dmg:2,w:32,h:30,xp:11,c:4,fly:1},
s:{n:'حامل الدرع',hp:50,v:.8,dmg:1,w:34,h:40,xp:16,c:7},
t:{n:'زهرة السم',hp:35,v:0,dmg:1,w:34,h:34,xp:10,c:5},
g:{n:'طيف',hp:30,v:1,dmg:1,w:30,h:36,xp:14,c:5,fly:1},
k:{n:'فارس ضائع',hp:60,v:1.5,dmg:1,w:30,h:44,xp:22,c:9},
m:{n:'ساحر الصمت',hp:40,v:0,dmg:1,w:28,h:44,xp:20,c:8,fly:1},
l:{n:'متربص السقف',hp:28,v:1.8,dmg:1,w:30,h:26,xp:12,c:5},
moth:{n:'العثة الذهبية',hp:40,v:2.6,dmg:0,w:30,h:26,xp:60,c:60,fly:1,rare:1}};
var REG_EN=[['w','w','f','w','f'],['w','f','r','j','t','w'],['w','r','h','g','j','f'],['h','c','j','s','l','f'],['b','c','f','k','r','j'],['k','s','m','c','g','r'],['h','b','l','s','t','c'],['m','g','k','j','l','s'],['k','s','m','c','b','g','h','l']];
var DROP_REG=['shell','spore','tear','dust','ember','dust','ember','dust','ember'];
var AFFIX={swift:{n:'خاطف',v:1.4},armored:{n:'مصفّح',hp:1.6},volatile:{n:'متفجر'},vamp:{n:'ماصّ',hp:1.2},fury:{n:'غاضب',dmg:1}};
/* الزعماء: moves لكل مرحلة؛ art = رسم اللعبة الأصلي */
var BOSS=[
{n:'الفارس الزائف',art:0,hp:220,w:70,h:92,ph:[['leap','charge','leap'],['leap','charge','swipe','shock'],['leap','combo','charge','rain','swipe']],ab:'pound',items:['w_great'],xp:120,coins:60,ess:2},
{n:'سِدرة حارسة الحدود',art:1,hp:300,w:56,h:80,fly:1,ph:[['aim','aim','dive'],['aim','dive','swipe','charge'],['fan','dive','combo','thread','charge']],ab:'claw',items:['w_needle','s_blades'],xp:180,coins:70,ess:2},
{n:'سيّد الأرواح',art:2,hp:400,w:70,h:92,fly:1,ph:[['wave','tele','wave'],['wave','tele','orbs','summon'],['tele','orbs','rain','wave','tele']],ab:'soul',items:['x_tear'],xp:250,coins:90,ess:3},
{n:'حارس البلّور',art:3,hp:500,w:76,h:92,fly:1,ph:[['rain','rain','slam'],['rain','aim','slam','spikes'],['rain','beams','slam','spikes','swipe']],ab:'glide',items:['x_prism'],xp:330,coins:110,ess:3},
{n:'الوهج الأخير',art:4,hp:640,w:80,h:92,fly:1,ph:[['beams','ring'],['beams','ring','fan','rain'],['beams','ring','spiral','beams','dive']],ab:'lantern',items:['w_sun','x_eye'],xp:450,coins:140,ess:4},
{n:'ملك الصمت',art:5,hp:760,w:70,h:92,ph:[['charge','leap','swipe'],['charge','leap','combo','silence'],['combo','silence','leap','summon','beams','charge']],items:['r_king','w_silence'],xp:560,coins:170,ess:5},
{n:'حارس الرماد',art:6,hp:840,w:74,h:92,ph:[['charge','shock','leap'],['shock','combo','rain','charge'],['leap','shock','combo','spikes','rain']],items:['w_anchor','a_ash'],xp:650,coins:190,ess:5},
{n:'ملكة الانعكاس',art:7,hp:900,w:56,h:84,fly:1,ph:[['aim','combo','dive'],['clones','fan','swipe','dive'],['clones','thread','combo','beams','fan']],items:['w_mirror','s_rain'],xp:760,coins:220,ess:6},
{n:'قلب المملكة',art:8,hp:1200,w:84,h:92,fly:1,ph:[['fan','ring','tele','wave'],['charge','leap','shock','combo'],['spiral','beams','leap','summon','silence','charge','clones']],items:['m_heart','x_crown'],xp:1200,coins:400,ess:10},
/* زعماء سريون اختياريون */
{n:'ظلّ الفارس',art:'shadow',hp:380,w:30,h:46,opt:1,reg:0,ph:[['charge','swipe'],['combo','charge','aim','tele'],['combo','clones','charge','swipe','tele']],items:['r_dash'],xp:300,coins:150,ess:4},
{n:'أمّ الأبواغ',art:'spore',hp:460,w:110,h:80,opt:1,reg:1,ph:[['orbs','summon','shock'],['spikes','orbs','summon','shock'],['spikes','rain','summon','ring']],items:['m_moth','x_feather'],xp:340,coins:160,ess:4},
{n:'جامع النسيان',art:'collector',hp:820,w:64,h:96,fly:1,opt:1,reg:3,ph:[['tele','aim','summon'],['tele','ring','swipe','orbs'],['silence','tele','combo','spiral','summon']],items:['x_ember','x_lantern'],xp:700,coins:300,ess:8}];
