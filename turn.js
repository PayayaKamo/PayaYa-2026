'use strict';
// One gesture per page. Let dialogs, native controls and longer pages scroll first.
window.bindPageTurns=function({area=document.body,move,blocked=()=>false,visual=()=>area,horizontal=false}){
 const doc=area===document.body||area===document.documentElement;
 const port=doc?document.scrollingElement:area;
 const events=doc?window:area;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ignored=t=>blocked()||!!document.querySelector('dialog[open]')||
    t.closest?.('dialog,select,input,textarea,[contenteditable=true],[data-no-turn]');
 const boundary=(el,dir)=>dir>0?el.scrollTop+el.clientHeight>=el.scrollHeight-2:el.scrollTop<=2;
 function canTurn(t,dir){
  for(let el=t;el&&el!==area&&el instanceof Element;el=el.parentElement){
   if(el.scrollHeight>el.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)&&!boundary(el,dir))return false;
  }
  return boundary(port,dir);
 }
 let track,offset=0,last=0,latched=false,scrolled=false,stamp=-1000,animation;
 const bounce=(value=0)=>{
  if(reduced.matches)return;
  animation?.cancel();
  const el=visual();
  if(!el?.animate)return;
  const y=14*Math.tanh(value/55);
  animation=el.animate([{translate:'0 '+y+'px'},{translate:'0 0'}],{duration:250,easing:'cubic-bezier(.22,.8,.27,1)'});
 };
 events.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.defaultPrevented||ignored(e.target)||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
  const now=performance.now(),d=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?port.clientHeight:1);
  if(now-last>175){offset=0;latched=false;scrolled=false}
  last=now;
  if(latched){if(e.cancelable)e.preventDefault();return}
  if(!canTurn(e.target,Math.sign(d))){scrolled=true;return}
  if(e.cancelable)e.preventDefault();
  if(scrolled||now-stamp<315)return;
  if(Math.sign(d)!==Math.sign(offset))offset=0;
  offset+=d;
  if(Math.abs(offset)<38){bounce(-offset);return}
  latched=true;stamp=now;animation?.cancel();move(Math.sign(offset));
 },{passive:false});
 events.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||ignored(e.target)){track=null;return}
  const t=e.touches[0];
  track={x:t.clientX,y:t.clientY,before:canTurn(e.target,-1),after:canTurn(e.target,1),axis:''};
 },{passive:true});
 function distance(t){
  const x=track.x-t.clientX,y=track.y-t.clientY;
  if(!track.axis&&Math.max(Math.abs(x),Math.abs(y))>7)track.axis=Math.abs(x)>Math.abs(y)?'x':'y';
  if(track.axis==='x')return horizontal?x:0;
  return track.axis==='y'&&(y>0?track.after:track.before)?y:0;
 }
 events.addEventListener('touchmove',e=>{
  if(!track||e.touches.length!==1){track=null;return}
  const d=distance(e.touches[0]);
  if(!d)return;
  if(e.cancelable)e.preventDefault();
  if(reduced.matches)return;
  const pos=-27*Math.tanh(d/130),axis=track.axis;
  const prop=axis==='x'?pos+'px 0':'0 '+pos+'px';
  animation?.cancel();
  animation=visual()?.animate?.([{translate:prop},{translate:prop}],{duration:120,fill:'forwards'});
 },{passive:false});
 events.addEventListener('touchcancel',()=>{track=null;animation?.cancel()},{passive:true});
 events.addEventListener('touchend',e=>{
  animation?.cancel();
  if(!track||!e.changedTouches.length)return;
  const d=distance(e.changedTouches[0]),axis=track.axis;track=null;
  if(ignored(e.target))return;
  if(Math.abs(d)>=(axis==='x'?50:42)){stamp=performance.now();move(Math.sign(d))}
  else if(axis==='y'&&d)bounce(-d);
 },{passive:true});
};
