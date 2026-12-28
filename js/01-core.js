/* Hollow Runner — الأساسيات: اللوحة، الأحداث، أدوات مساعدة */
/* ===== CORE: globals, events, utilities ===== */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.rect(x,y,w,h)};
var cv=document.getElementById('c'),ctx=cv.getContext('2d'),W=800,H=400,S=1,VW=800,G=900;
var QLV=0,qh=[720,480,320];
var fc=0,cur=0,state='MENU',paused=false,cam=0,camY=0,shake=0,hs=0,zp=0,lt=0,fl=0,slowT=0;
var P=null,plats=[],boss=null,muted=false;
(function(){try{var D=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');if(!D)return;Object.defineProperty(ctx,'shadowBlur',{configurable:true,get:function(){return D.get.call(ctx)},set:function(v){D.set.call(ctx,QLV>0?0:v)}})}catch(e){}})();
function rs(){var vv=window.visualViewport;W=Math.round(vv&&vv.width||innerWidth);H=Math.round(vv&&vv.height||innerHeight);if(!W||!H){W=screen.width;H=screen.height}var d=Math.min(devicePixelRatio||1,3,Math.max(.5,qh[QLV]/H));cv.width=W*d|0;cv.height=H*d|0;ctx.setTransform(d,0,0,d,0,0);S=H/460;VW=W/S}
addEventListener('resize',rs);addEventListener('orientationchange',function(){setTimeout(rs,200);setTimeout(rs,600)});if(window.visualViewport)visualViewport.addEventListener('resize',rs);addEventListener('load',function(){setTimeout(rs,60)});rs();
/* ناقل أحداث داخلي: المنطق يعلن، والعرض/المهام/الإنجازات تستمع */
var Bus={m:{},on:function(n,f){(this.m[n]=this.m[n]||[]).push(f)},emit:function(n,d){var a=this.m[n];if(a)for(var i=0;i<a.length;i++){try{a[i](d||{})}catch(e){reportError2(e,'event:'+n)}}}};
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function ovl2(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function dist(ax,ay,bx,by){return Math.hypot(ax-bx,ay-by)}
function sgn(v){return v<0?-1:1}
function pick(a){return a[Math.random()*a.length|0]}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
/* مخزن محلي آمن (يعمل حتى لو كان التخزين محظوراً) */
var Store={mem:{},get:function(k){try{var v=localStorage.getItem(k);return v===null?(k in this.mem?this.mem[k]:null):v}catch(e){return k in this.mem?this.mem[k]:null}},
set:function(k,v){this.mem[k]=String(v);try{localStorage.setItem(k,v);return true}catch(e){return false}},
del:function(k){delete this.mem[k];try{localStorage.removeItem(k)}catch(e){}}};
/* تجميع الكائنات (Object Pool) للجسيمات والأرقام الطائرة */
function Pool(make,max){this.live=[];this.free=[];this.make=make;this.max=max}
Pool.prototype.get=function(){if(this.live.length>=this.max)return null;var o=this.free.pop()||this.make();this.live.push(o);return o};
Pool.prototype.sweep=function(fn){var a=this.live,n=0;for(var i=0;i<a.length;i++){var o=a[i];if(fn(o))a[n++]=o;else this.free.push(o)}a.length=n};
Pool.prototype.clear=function(){while(this.live.length)this.free.push(this.live.pop())};
var parts=new Pool(function(){return{x:0,y:0,vx:0,vy:0,l:0,m:36,s:2,c:'#fff'}},300);
var nums=new Pool(function(){return{x:0,y:0,t:'',c:'#fff',l:0,s:14}},40);
function burst(x,y,col,n,sp){if(SET.calm)n=Math.ceil(n/3);if(QLV>=2)n=Math.ceil(n/3);else if(QLV==1)n=Math.ceil(n*.6);for(var i=0;i<n;i++){var p=parts.get();if(!p)return;var a=Math.random()*6.283,v=(.3+Math.random()*.7)*(sp||5);p.x=x;p.y=y;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-1;p.l=20+Math.random()*16;p.m=36;p.s=2+Math.random()*3.5;p.c=col}}
function floatText(x,y,t,c,s){var n=nums.get();if(!n){nums.sweep(function(o){return o.l>20});n=nums.get();if(!n)return}n.x=x+Math.random()*16-8;n.y=y;n.t=t;n.c=c||'#fff';n.l=48;n.s=s||14}
var toasts=[];
function toast(msg,col){if(toasts.some(function(t){return t.t==msg}))return;toasts.push({t:msg,c:col||'#ffe6a6',l:150});if(toasts.length>6)toasts.splice(1,1)}
var errLog=[];
function reportError2(e,where){var m=(where||'')+': '+(e&&e.stack||e);errLog.push(m);if(window.console)console.error(m)}

/* استُخرج حرفياً من HOLLOW RUNNER الأصلي (رسم العالم والشخصيات) */
