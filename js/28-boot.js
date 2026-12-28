/* Hollow Runner — واجهة الاختبار والإقلاع */
/* واجهة اختبار وتشخيص */
Bus.on('death',function(){deadT=70});
/* تحميل كل الصور مرة واحدة (للاختبارات) مع الاحتفاظ بها */
var PRELOADED=[];
function preloadAll(){var u=[];for(var k in ARTS)u.push(ART[k]);BGD.forEach(function(a){a.forEach(function(s){var m=new Image();m.src=s;u.push(m)})});PRELOADED=u;return Promise.all(u.map(function(m){return m.decode().catch(function(){})})).then(function(){return u.length})}
window.HRT={preload:preloadAll,get:function(){return{state:state,ui:UI.cur,cur:cur,slot:slot,err:errLog,perf:PERF}},sv:function(){return SV},p:function(){return P},boss:function(){return boss},ens:function(){return ens},world:function(){return W_},step:step,render:render,
 ui:function(n,a){UI.open(n,a)},close:function(){UI.close()},inp:inp,kb:function(){return kb}};
boot();var bt=document.getElementById('boot');if(bt)bt.remove();
