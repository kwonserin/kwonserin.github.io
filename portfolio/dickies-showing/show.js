(()=>{'use strict';const videos=[...document.querySelectorAll('video[data-src]')],toggle=document.querySelector('.motion-toggle'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),active=new Set();let enabled=!reduce.matches;
const load=v=>{if(!v.getAttribute('src')){v.src=v.dataset.src;v.muted=true;}};const update=()=>{for(const v of videos){if(enabled&&active.has(v)&&!document.hidden){load(v);v.play().catch(()=>{});}else v.pause();}toggle.textContent=enabled?'모션 정지':'모션 재생';toggle.setAttribute('aria-pressed',String(!enabled));};
for(const v of videos){v.addEventListener('playing',()=>v.classList.add('ready'));v.addEventListener('error',()=>v.classList.remove('ready'));}
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)active.add(e.target);else active.delete(e.target);}update();},{threshold:[0,.12]});for(const v of videos)observer.observe(v);
toggle.addEventListener('click',()=>{enabled=!enabled;update();});document.addEventListener('visibilitychange',update);reduce.addEventListener('change',()=>{enabled=!reduce.matches;update();});update();})();
document.querySelector('.back-to-top').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  document.getElementById('top').focus({preventScroll:true});
  window.scrollTo({top:0,left:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
