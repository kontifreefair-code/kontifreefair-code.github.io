/* لاعب آلي: يقف في منطقة ويمشي ويقفز نحو أهداف بلوحة المفاتيح الحقيقية */
const {open}=require('./env.js');
module.exports=async function(dir){const g=await open(dir,{scale:2}),p=g.page;
await p.evaluate(()=>{window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c=='Space'?' ':c,bubbles:true}));
 window.F1=n=>{for(let i=0;i<(n||1);i++)step()};
 window.TP=(r,x,y)=>{if(state!='PLAY'){UI.close();state='PLAY';deadT=0;paused=false}P.hp=P.mh;endArena();HRT.close&&UI.cur&&HRT.close();['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyZ'].forEach(k=>K(k,0));MX.vine=MX.chain=MX.hold=MX.cart=null;cur=r;teleport(rox(r)+x,roy(r)+y);ens.length=0;populate(r);ens.length=0;F1(20);P.hp=P.mh};
 window.L_=()=>[Math.round(P.x+12-rox(cur)),Math.round(P.y+P.h-roy(cur))];
 /* قفزة (ومزدوجة) نحو نقطة يقف عليها */
 window.GO=(x,y,o)=>{P.hp=P.mh;o=o||{};const r=cur;let f=0,air=0;for(;f<(o.max||170);f++){P.iv=Math.max(P.iv,o.god===0?0:60);ens.length=0;const dx=rox(r)+x-(P.x+12),up=P.y+P.h-(roy(r)+y);
   K('ArrowRight',dx>8);K('ArrowLeft',dx<-8);
   if(f==1&&(up>10||o.jump))K('Space',1);if(f==24)K('Space',0);if(f==26&&!P.g&&(up>-30||o.jump))K('Space',1);if(f==48)K('Space',0);F1();
   if(f>6&&P.g&&Math.abs(P.y+P.h-roy(r)-y)<4&&Math.abs(dx)<14)break;if(!o.jump&&up<-10&&P.g&&f>20&&Math.abs(dx)<12)break}
  ['Space','ArrowRight','ArrowLeft'].forEach(k=>K(k,0));F1(4);return Math.abs(P.y+P.h-roy(r)-y)<5&&Math.abs(P.x+12-rox(r)-x)<45?'ok':'FAIL('+x+','+y+' at '+L_()+')'};
 window.PATH=list=>list.map(q=>GO(q[0],q[1],q[2])).join(' ')});
await p.getByText('لعبة جديدة').click();await p.getByText('ابدأ هنا').first().click();
for(let i=0;i<40&&await p.locator('.story').count();i++)await p.locator('.story').click();
await p.evaluate(()=>{SV.tut=99;F1(5);for(let r=0;r<9;r++){SV.disc[r]=1;SV.seen['ch'+r]=1}});
return g};
