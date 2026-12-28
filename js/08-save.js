/* Hollow Runner — الحفظ ذو الإصدارات والإعدادات */
/* ===== حالة اللعبة + نظام الحفظ ذو الإصدارات ===== */
var SAVE_VER=3,NSLOTS=3,SV=null,slot=0,saveWarn='',dirtyT=0;
var UP={h:0,j:0,d:0,w:0,x:0,m:0};
function F(k){return SV&&SV.flags[k]}
function setFlag(k){if(!SV.flags[k]){SV.flags[k]=1;Bus.emit('flag',{k:k})}}
function blankSave(){var s={ver:SAVE_VER,created:Date.now(),updated:Date.now(),playtime:0,ng:0,
pl:{x:320,y:0,region:0,bench:0,hp:5,so:50,level:1,xp:0,sp:0},coins:0,essence:0,
skills:{},inv:{w_old:1,s_bolt:1,m_empty:1,a_cloak:1},cons:{potion:1},up:{},equip:{weapon:'w_old',spell:'s_bolt',mask:'m_empty',armor:'a_cloak',ring1:null,ring2:null,relic:null},
UP:{h:0,j:0,d:0,w:0,x:0,m:0},quests:{},flags:{},bosses:{},chests:{},broken:{},disc:{},benches:{},cells:{},shards:[0,0,0,0,0,0,0,0,0],notes:{},secrets:{},ach:{},
got:{},stats:{kills:0,elite:0,bossKills:0,coinsTotal:0,comboBest:0,quests:0,deaths:0,parries:0,perfects:0,challenges:0,events:0,chests:0},
daily:{key:'',list:[]},weekly:{key:'',list:[]},login:{last:'',streak:0},seen:{},score:0,best:{}};
 s.marks=[];s.rush={best:0,wins:0};s.ends={};return s}
/* ترقية البيانات: كل دالة ترفع الإصدار خطوة واحدة */
var MIGRATE={
1:function(o){/* الإصدار 1 = مفاتيح اللعبة الأصلية */var s=blankSave();s.ver=2;var up=o.up||{};for(var k in s.UP)s.UP[k]=+up[k]||0;
 var lv=clamp(+o.lv||0,0,8);for(var i=0;i<lv;i++){s.bosses[i]={dead:1,kills:1};s.stats.bossKills++;s.disc[i]=1;s.benches[i]=1}s.disc[lv]=1;s.benches[lv]=1;
 s.pl.region=lv;s.pl.bench=lv;s.score=+o.best||0;s.ach=o.ach||{};s.stats.comboBest=+o.combo||0;s.seen.pro=o.seen?1:0;
 (o.shd||[]).forEach(function(v,i){if(i<9)s.shards[i]=v?1:0});s.best=o.bt||{};
 if(lv>0){s.flags.met_elder=1;s.pl.level=1+lv*3;s.pl.sp=lv*3;s.coins=lv*60;var g=['w_great','w_needle'];if(lv>0)s.inv[g[0]]=1;if(lv>1)s.inv[g[1]]=1}
 s.flags.legacy=1;return s},
2:function(o){o.ver=3;return o}};
function deepFill(dst,def){for(var k in def){if(!(k in dst)||dst[k]===null&&def[k]!==null&&typeof def[k]=='object')dst[k]=JSON.parse(JSON.stringify(def[k]));else if(def[k]&&typeof def[k]=='object'&&!Array.isArray(def[k]))deepFill(dst[k],def[k])}return dst}
function upgradeSave(o){if(!o||typeof o!='object')throw new Error('bad save');var v=+o.ver||1;if(v>SAVE_VER){var e=new Error('newer');e.newer=true;throw e}
 while(v<SAVE_VER){o=MIGRATE[v](o);v=+o.ver}
 var b=blankSave(),eq=o.equip,inv=o.inv;deepFill(o,b);if(!eq){o.equip=b.equip}if(!inv)o.inv=b.inv;
 for(var s in o.equip){var id=o.equip[s];if(id&&!IT[id])o.equip[s]=b.equip[s]}if(!o.equip.weapon)o.equip.weapon='w_old';return o}
function skey(i){return'hr3_slot_'+i}
function readSlot(i){var keys=[skey(i),skey(i)+'_bak'];for(var j=0;j<2;j++){var s=Store.get(keys[j]);if(!s)continue;try{var o=upgradeSave(JSON.parse(s));o._bak=j==1;return o}catch(e){if(e.newer)return{_newer:true};reportError2(e,'load slot '+i)}}return Store.get(skey(i))?{_corrupt:true}:null}
function writeSave(reason){if(!SV||SV._nosave)return false;
 try{SV.updated=Date.now();if(P){SV.pl.hp=P.hp;SV.pl.so=Math.round(P.so);SV.pl.region=cur;SV.pl.x=Math.round(P.safeX);SV.pl.y=Math.round(P.safeY)}
 SV.UP=UP;var s=JSON.stringify(SV,function(k,v){return k.charAt(0)=='_'?undefined:v});
 var old=Store.get(skey(slot));if(old){try{JSON.parse(old);Store.set(skey(slot)+'_bak',old)}catch(e){}}
 var ok=Store.set(skey(slot),s);Store.set('hr3_last',slot);saveWarn=ok?'':'التخزين غير متاح — صدّر الحفظ من الإعدادات';if(reason)Bus.emit('saved',{r:reason});return ok}catch(e){reportError2(e,'save');saveWarn='تعذّر الحفظ';return false}}
function deleteSlot(i){Store.del(skey(i));Store.del(skey(i)+'_bak')}
function legacySnapshot(){var has=['hr_lv','hr_up','hr_best','hr_ach','hr_shd','hr_seen'].some(function(k){return Store.get(k)!==null});if(!has)return null;
 function j(k,d){try{return JSON.parse(Store.get(k)||'null')||d}catch(e){return d}}
 return{ver:1,lv:+Store.get('hr_lv')||0,up:j('hr_up',{}),best:+Store.get('hr_best')||0,ach:j('hr_ach',{}),combo:+Store.get('hr_combo')||0,shd:j('hr_shd',[]),seen:Store.get('hr_seen')=='1',bt:j('hr_bt',{})}}
function migrateLegacy(){if(Store.get('hr3_migrated'))return;var o=legacySnapshot();if(o){for(var i=0;i<NSLOTS;i++)if(!Store.get(skey(i))){try{var s=upgradeSave(o);Store.set(skey(i),JSON.stringify(s));Store.set('hr3_last',i);toast('تم استيراد تقدمك من النسخة السابقة إلى الخانة '+(i+1))}catch(e){reportError2(e,'legacy')}break}}Store.set('hr3_migrated','1')}
function exportSave(i){var s=Store.get(skey(i));return s?btoa(unescape(encodeURIComponent(s))):''}
function importSave(i,txt){var o=JSON.parse(decodeURIComponent(escape(atob(String(txt).trim()))));if(!o.pl||!o.ver)throw new Error('ليست بيانات حفظ');o=upgradeSave(o);var old=Store.get(skey(i));if(old)Store.set(skey(i)+'_bak',old);Store.set(skey(i),JSON.stringify(o));return true}
/* ===== الإعدادات (مشتركة بين الخانات) ===== */
var DEF_KEYS={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:'Space',atk:'KeyJ',heavy:'KeyU',dash:'KeyK',parry:'KeyL',special:'KeyI',heal:'KeyH',interact:'KeyE',item:'KeyQ',map:'KeyN',inv:'KeyB',pause:'Escape'};
var ALT_KEYS={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',KeyZ:'atk',KeyV:'heavy',KeyX:'dash',KeyC:'heal',ShiftLeft:'dash',KeyP:'pause'};
var SET={ver:1,vm:.8,vs:.9,q:'auto',df:1,btn:1,sens:1,dead:.22,layout:{},keys:{},vib:1,nums:1,shk:1,minimap:1,tracker:1};
function loadSet(){try{var s=JSON.parse(Store.get('hr3_settings')||'null');if(s)for(var k in s)SET[k]=s[k];else{var d=Store.get('hr_df');if(d!==null)SET.df=+d||0}}catch(e){}for(var k2 in DEF_KEYS)if(!SET.keys[k2])SET.keys[k2]=DEF_KEYS[k2];muted=Store.get('hr_mute')=='1';applyQ()}
function saveSet(){Store.set('hr3_settings',JSON.stringify(SET))}
function applyQ(){QLV=SET.q=='auto'?clamp(+Store.get('hr_q')||0,0,2):+SET.q;rs()}
