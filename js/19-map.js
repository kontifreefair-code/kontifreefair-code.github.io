/* Hollow Runner — شاشة الخريطة */
/* ===== MAP: خريطة المملكة والمناطق مع ضباب وتكبير وانتقال سريع ===== */
var MAP={z:0,x:0,y:0,cv:null,cx:null,sel:null,w:0,h:0,dpr:1,ptr:{},moved:0,legend:false};
function mapFit(r){if(r===undefined){MAP.z=Math.min(MAP.w/(3*RW),MAP.h/(3*RH))*.97;MAP.x=1.5*RW;MAP.y=1.5*RH}else{MAP.z=Math.min(MAP.w/RW,MAP.h/RH)*.96;MAP.x=rox(r)+RW/2;MAP.y=roy(r)+RH/2}}
SCREENS.map=function(){atlPrune();
 MAP.mark=0;var el=mapShell(),bar=el.querySelector('.mbar'),b=B('📌 علامة',function(){MAP.mark=!MAP.mark;b.classList.toggle('sel',!!MAP.mark);mapInfo(MAP.mark?'المس الخريطة لوضع علامة، والمس علامةً موجودة لتغيير لونها ثم حذفها.':undefined)},'sm');bar.appendChild(b);
 var c=el.querySelector('.mapc');el.className+=' atlas';
 bar.appendChild(B(SET.live?'✦ أخفِ الخريطة الحيّة':'✦ خريطة حيّة',function(){SET.live=SET.live?0:1;if(SET.live){SET.minimap=1;toast('الخريطة الحيّة مفعّلة: تحرّك وشاهد','#ffe6a3')}saveSet();UI.close()},'sm'));
 c.onpointerup=c.onpointercancel=function(e){delete MAP.ptr[e.pointerId];if(e.type=='pointerup'&&MAP.moved<8){var r=c.getBoundingClientRect();atlTap(e.clientX-r.left,e.clientY-r.top)}};
 setTimeout(function(){if(UI.cur!='map')return;MAP.sel=null;mapInfo();atlLoop()},0);return el};
function mapShell(){var c=h('canvas',{cls:'mapc'}),info=h('div',{cls:'minfo'});MAP.cv=c;MAP.info=info;MAP.sel=null;
 var el=h('div',{cls:'mapwrap'},c,h('div',{cls:'mbar'},B('‹ رجوع',UI.back,'sm'),B('+',function(){mapZoom(1.4)},'sm'),B('−',function(){mapZoom(1/1.4)},'sm'),B('المملكة',function(){mapFit();mapDraw()},'sm'),B('منطقتي',function(){mapFit(cur);mapDraw()},'sm')),info);
 setTimeout(function(){if(UI.cur!='map')return;MAP.dpr=Math.min(2,devicePixelRatio||1);var r=c.getBoundingClientRect();MAP.w=r.width;MAP.h=r.height;c.width=r.width*MAP.dpr;c.height=r.height*MAP.dpr;MAP.cx=c.getContext('2d');mapFit(cur);mapDraw();mapInfo()},0);
 c.onpointerdown=function(e){c.setPointerCapture(e.pointerId);MAP.ptr[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(MAP.ptr).length==1)MAP.moved=0};
 c.onpointermove=function(e){var p=MAP.ptr[e.pointerId];if(!p)return;var ids=Object.keys(MAP.ptr);if(ids.length>=2){var o=MAP.ptr[ids[0]==e.pointerId?ids[1]:ids[0]];var d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d0>10)mapZoom(d1/d0);MAP.moved=99}else{MAP.x-=(e.clientX-p.x)/MAP.z;MAP.y-=(e.clientY-p.y)/MAP.z;MAP.moved+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y);mapDraw()}p.x=e.clientX;p.y=e.clientY};
 c.onpointerup=c.onpointercancel=function(e){delete MAP.ptr[e.pointerId];if(e.type=='pointerup'&&MAP.moved<8){var r=c.getBoundingClientRect(),wx=(e.clientX-r.left-MAP.w/2)/MAP.z+MAP.x,wy=(e.clientY-r.top-MAP.h/2)/MAP.z+MAP.y;mapPick(wx,wy)}};
 c.onwheel=function(e){e.preventDefault();mapZoom(e.deltaY<0?1.2:1/1.2)};return el}
function mapZoom(f){MAP.z=clamp(MAP.z*f,Math.min(MAP.w/(3*RW),MAP.h/(3*RH))*.85,.4);mapDraw()}
function mapPick(x,y){if(MAP.mark){if(x<0||y<0||x>=3*RW||y>=3*RH)return;var rr=16/MAP.z;for(var i=0;i<SV.marks.length;i++){var m=SV.marks[i];if(Math.hypot(m.x-x,m.y-y)<rr){if(m.c<MKC.length-1)m.c++;else SV.marks.splice(i,1);writeSave('mark');mapDraw();return}}if(SV.marks.length>=40){mapInfo('الحد الأقصى 40 علامة.');return}SV.marks.push({x:Math.round(x),y:Math.round(y),c:0});sfx('ui');writeSave('mark');mapDraw();return}
 if(x<0||y<0||x>=3*RW||y>=3*RH)return;var r=regionAt(x,y);if(!SV.disc[r]){MAP.sel=null;mapInfo('منطقة غير مكتشفة.');return}MAP.sel=r;mapDraw();mapInfo()}
function mapInfo(msg,info){var el=MAP.info;if(!el)return;el.innerHTML='';var r=MAP.sel;if(msg){el.appendChild(h('span',null,msg));return}
 if(info){el.appendChild(h('span',null,h('b',{style:'color:#ffe6a3'},info.t)));if(info.go)el.appendChild(B('⤳ انتقل إلى هنا',function(){inkGo(info.r)},'sm pri'));if(info.boss!==undefined&&SV.bosses[info.boss]&&SV.bosses[info.boss].dead)el.appendChild(B('أعد القتال',function(){rematch(info.boss);UI.close()},'sm'));return}
 if(r===null){el.appendChild(h('span',{cls:'dim'},'المس أي رمز أو منطقة · اسحب للتحريك · قرّب بإصبعين'));return}
 var dead=SV.bosses[r]&&SV.bosses[r].dead;el.appendChild(h('span',null,h('b',{style:'color:'+L[r].c},L[r].n),' · إكمال '+regionPct(r)+'% · '+BOSS[r].n+(dead?' ✔':'')));el.appendChild(B('⤳ انتقال سريع',function(){inkGo(r)},'sm pri'))}
function mapDraw(){var g=MAP.cx;if(!g||UI.cur!='map')return;var t=performance.now();g.setTransform(MAP.dpr,0,0,MAP.dpr,0,0);g.globalAlpha=1;inkPaper(g,MAP.w,MAP.h);INK.hits=[];
 inkWorld(g,{x:MAP.x,y:MAP.y,z:MAP.z,cx:MAP.w/2,cy:MAP.h/2},t,{hits:1});
 g.strokeStyle='rgba(255,230,163,.35)';g.lineWidth=1;g.strokeRect(6.5,6.5,MAP.w-13,MAP.h-13);[[6,6,1,1],[MAP.w-6,6,-1,1],[6,MAP.h-6,1,-1],[MAP.w-6,MAP.h-6,-1,-1]].forEach(function(c){g.beginPath();g.moveTo(c[0],c[1]+c[3]*26);g.quadraticCurveTo(c[0]+c[2]*3,c[1]+c[3]*3,c[0]+c[2]*26,c[1]);g.moveTo(c[0]+c[2]*6,c[1]+c[3]*16);g.arc(c[0]+c[2]*9,c[1]+c[3]*9,3,0,6.3);g.stroke()});
 if(MAP.w>900){atlText(g,'المملكة المجوّفة',86,30,17,'#ffe6a3')}}
addEventListener('resize',function(){if(UI.cur=='map'||UI.cur=='layout')setTimeout(function(){if(UI.cur=='map'||UI.cur=='layout')UI.render()},60)});
