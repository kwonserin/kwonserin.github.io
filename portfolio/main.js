import {TrailScene,clamp} from './motion.mjs';
const hero=document.querySelector('.hero'),type=document.querySelector('.typography-stage'),trail=document.querySelector('.project-trail');
const cards=[...document.querySelectorAll('.project-card')].sort((a,b)=>Number(a.dataset.index)-Number(b.dataset.index));
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),finePointer=matchMedia('(hover: hover) and (pointer: fine)');
const scene=new TrailScene(cards.length),dialog=document.querySelector('#projects-dialog');
let frameId=0,lastTime=performance.now(),visible=true,scrollY=window.scrollY;
function render(){
  const progress=clamp(scrollY/scene.height,0,1),lift=reduced.matches?0:scrollY*.12;
  const cx=scene.camera.x,cy=scene.camera.y;
  cards.forEach((card,i)=>{
    const point=scene.cards[i];
    card.style.transform='translate3d('+(point.x-scene.cardWidth/2+cx).toFixed(3)+'px,'+(point.y-scene.cardHeight/2+cy-lift*.8).toFixed(3)+'px,0)';
  });
  type.style.transform='translate3d('+(cx*1.25).toFixed(3)+'px,'+(cy-lift).toFixed(3)+'px,0)';
  trail.style.opacity=String(reduced.matches?1:1-clamp((progress-.12)/.68,0,1));
}
function tick(now){
  frameId=0;const dt=Math.min(Math.max((now-lastTime)/1000,.001),.04);lastTime=now;
  scene.step(now,dt,reduced.matches);render();
  if(visible&&!document.hidden&&!reduced.matches&&!dialog.open)frameId=requestAnimationFrame(tick);
}
function wake(){if(!frameId&&!document.hidden){lastTime=performance.now();frameId=requestAnimationFrame(tick);}}
function resize(){
  const r=hero.getBoundingClientRect();scene.resize(r.width,r.height,cards[0].getBoundingClientRect().width,performance.now());render();wake();
}
hero.addEventListener('pointermove',event=>{
  if(reduced.matches||!finePointer.matches||event.pointerType==='touch')return;
  const r=hero.getBoundingClientRect();scene.move(event.clientX-r.left,event.clientY-r.top);wake();
},{passive:true});
hero.addEventListener('pointerleave',()=>{scene.release();wake();});
hero.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch'||reduced.matches)return;
  const r=hero.getBoundingClientRect();scene.move(event.clientX-r.left,event.clientY-r.top);wake();
},{passive:true});
hero.addEventListener('pointerup',event=>{if(event.pointerType==='touch'){scene.release();wake();}},{passive:true});
hero.addEventListener('pointercancel',()=>{scene.release();wake();},{passive:true});
window.addEventListener('blur',()=>{scene.release();});
window.addEventListener('scroll',()=>{scrollY=window.scrollY;wake();},{passive:true});
window.addEventListener('resize',resize,{passive:true});
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)wake();else if(frameId){cancelAnimationFrame(frameId);frameId=0;}
}).observe(hero);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frameId);frameId=0;scene.release();}else resize();
});
reduced.addEventListener('change',()=>{scene.release();resize();});
document.querySelector('#open-projects').addEventListener('click',()=>{scene.release();dialog.showModal();});
document.querySelector('#close-projects').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{wake();});
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
});
document.querySelectorAll('a[href="#main"]').forEach(link=>link.addEventListener('click',()=>{scene.release();wake();}));
resize();
