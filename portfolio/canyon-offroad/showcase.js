const motion=matchMedia('(prefers-reduced-motion: reduce)');
const media=[...document.querySelectorAll('video[data-autoplay]')];
let audible=null;
const visible=new Set();
const hoverSections=new Map();
const hovered=new Set();
function control(v, selector){
  return v.closest('.controlled')?.querySelector(selector);
}
function play(v){
  return v.play().catch(error=>{
    if(error.name!=='AbortError')display(v);
  });
}
function setVideoIcon(button,name,label){
  button.querySelector('use').setAttribute('href','#video-'+name);
  button.setAttribute('aria-label',label);
}
function display(v){
  const toggle=control(v,'[data-toggle]');
  if(toggle)setVideoIcon(toggle,v.paused ? 'play' : 'pause',v.paused ? '영상 재생' : '영상 일시 정지');
  const audio=control(v,'[data-audio]');
  if(audio){
    setVideoIcon(audio,v.muted ? 'muted' : 'sound',v.muted ? '소리 켜기' : '소리 끄기');
    audio.setAttribute('aria-pressed',String(!v.muted));
  }
}
for(const v of media){
  v.muted=true;
  const wrap=v.closest('.media');
  const toggle=control(v,'[data-toggle]');
  toggle?.addEventListener('click',()=>{
    if(v.paused){delete v.dataset.userPaused;play(v);}
    else {v.dataset.userPaused='1';v.pause();}
    display(v);
  });
  const replay=control(v,'[data-replay]');
  replay?.addEventListener('click',()=>{
    delete v.dataset.userPaused;
    v.currentTime=0;
    play(v);
    display(v);
  });
  const audio=control(v,'[data-audio]');
  if(audio)audio.addEventListener('click',()=>{
    if(!v.muted){v.muted=true;if(audible===v)audible=null;}
    else {
      if(audible && audible!==v){audible.muted=true;display(audible);}
      audible=v;v.muted=false;delete v.dataset.userPaused;play(v);
    }
    display(v);
  });
  for(const ev of ['play','pause','ended','volumechange'])v.addEventListener(ev,()=>display(v));
  v.addEventListener('error',()=>{wrap.classList.add('failed');if(toggle)toggle.hidden=true;if(audio)audio.hidden=true;if(replay)replay.hidden=true;});
  const section=v.closest('[data-playback="hover"]');
  if(section){
    hoverSections.set(section,v);
    section.addEventListener('pointerenter',ev=>{
      if(ev.pointerType==='touch' || ev.buttons)return;
      hovered.add(section);
      delete v.dataset.userPaused;
      if(v.readyState>0) v.currentTime=0;
      if(!motion.matches)play(v);
    });
    section.addEventListener('pointerleave',ev=>{
      if(ev.pointerType==='touch')return;
      hovered.delete(section);resetHover(v);
    });
  }
  display(v);
}
function resetHover(v){
  v.pause();
  if(v.readyState>0)v.currentTime=0;
  if(!v.muted)v.muted=true;
  if(audible===v)audible=null;
  delete v.dataset.userPaused;
  display(v);
}
const hoverObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(!entry.isIntersecting){
    hovered.delete(entry.target);
    resetHover(hoverSections.get(entry.target));
  }
});
for(const section of hoverSections.keys())hoverObserver.observe(section);
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const v=entry.target;
    if(entry.isIntersecting && entry.intersectionRatio>=.26){
      visible.add(v);
      if(!motion.matches && !v.dataset.userPaused)play(v);
    } else {
      visible.delete(v);
      v.pause();
      if(!v.muted){v.muted=true;if(audible===v)audible=null;}
    }
  }
},{threshold:[0,.26]});
media.filter(v=>!v.closest('[data-playback="hover"]')).forEach(v=>observer.observe(v));
motion.addEventListener('change',()=>{
  for(const v of visible){if(motion.matches)v.pause();else if(!v.dataset.userPaused)play(v);}
  for(const section of hovered){
    const v=hoverSections.get(section);
    if(motion.matches)resetHover(v);else if(!v.dataset.userPaused)play(v);
  }
});

document.querySelector('[data-back-to-top]')?.addEventListener('click',ev=>{
  if(ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)return;
  ev.preventDefault();
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
  document.querySelector('#page-title').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
});
