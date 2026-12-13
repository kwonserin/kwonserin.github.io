(() => {
  const link = document.querySelector('.showing-close');
  if (!link) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  const failed = new WeakSet();
  const posterImages = new Map();
  const color = value => {
    if (value === 'black') return [0,0,0,1];
    if (value === 'white') return [255,255,255,1];
    const match = /^rgba?\(([\d., /]+)\)$/.exec(value);
    if (!match) return null;
    const parts = match[1].split(/[, /]+/).map(Number);
    return [parts[0], parts[1], parts[2], parts[3] ?? 1];
  };
  function mediaAt(el, x, y, style) {
    if (!ctx || failed.has(el)) return null;
    let source = el;
    if (el instanceof HTMLVideoElement && el.readyState < 2) {
      if (!el.poster || new URL(el.poster).origin !== location.origin) return null;
      if (!posterImages.has(el.poster)) {
        const img = new Image();
        img.src = el.poster;
        posterImages.set(el.poster, img);
      }
      source = posterImages.get(el.poster);
    }
    const w = source.videoWidth || source.naturalWidth, h = source.videoHeight || source.naturalHeight;
    const url = source.currentSrc || source.src;
    if (!w || !h || !url || !['blob:','data:',location.protocol].includes(new URL(url).protocol)) return null;
    if (new URL(url).origin !== location.origin && !/^(data:|blob:)/.test(url) && !source.crossOrigin) return null;
    const r = el.getBoundingClientRect();
    let dw = r.width, dh = r.height;
    if (!dw || !dh) return null;
    const scale = style.objectFit === 'cover' ? Math.max(dw/w,dh/h) : Math.min(dw/w,dh/h);
    if (style.objectFit === 'contain' || style.objectFit === 'cover') {dw=w*scale;dh=h*scale;}
    if (style.objectFit === 'none') {dw=w;dh=h;}
    if (style.objectFit === 'scale-down') {dw=w*Math.min(1,scale);dh=h*Math.min(1,scale);}
    const [px='50%',py='50%'] = style.objectPosition.split(' ');
    const offset = (token, space) => token.endsWith('%') ? parseFloat(token)*space/100 : parseFloat(token) || 0;
    const sx = (x-r.left-offset(px,r.width-dw))*w/dw;
    const sy = (y-r.top-offset(py,r.height-dh))*h/dh;
    if(sx<0 || sy<0 || sx>=w || sy>=h) return null;
    try {
      ctx.clearRect(0,0,1,1);
      ctx.drawImage(source,Math.floor(sx),Math.floor(sy),1,1,0,0,1,1);
      const [r,g,b,a] = ctx.getImageData(0,0,1,1).data;
      return [r,g,b,a/255];
    } catch {
      failed.add(el);
      canvas.width = 1;
      return null;
    }
  }
  function sample(x,y) {
    let alpha = 0, rgb = [0,0,0];
    for (const el of document.elementsFromPoint(x,y)) {
      if (el === link || link.contains(el)) continue;
      const css = getComputedStyle(el);
      if(css.visibility !== 'visible' || Number(css.opacity) === 0) continue;
      const media = el.matches('img, video') ? mediaAt(el,x,y,css) : null;
      const fill = el.matches('rect,path,polygon,circle,ellipse') ? color(css.fill) : null;
      const bg = color(css.backgroundColor);
      for (const pixel of [media,fill,bg]) {
        if (!pixel) continue;
        const add = (1-alpha)*pixel[3]*Number(css.opacity);
        alpha += add;
        for(let i=0;i<3;i++) rgb[i] += pixel[i]*add;
        if(alpha > .995) break;
      }
      if(alpha > .995) break;
    }
    const linear = v => v < .04045 ? v/12.92 : ((v+.055)/1.055)**2.4;
    const [r,g,b] = rgb.map(v => linear((v+(1-alpha)*255)/255));
    return .2126*r+.7152*g+.0722*b;
  }
  function update() {
    if (document.hidden || !link.classList.contains('is-visible')) return;
    const r = link.getBoundingClientRect();
    const values = [[.5,.5],[.3,.5],[.7,.5],[.5,.3],[.5,.7]]
      .map(([x,y])=>sample(r.left+r.width*x,r.top+r.height*y)).sort((a,b)=>a-b);
    const dark = link.classList.contains('is-on-dark');
    link.classList.toggle('is-on-dark', values[2] < (dark ? .20 : .16));
  }
  new MutationObserver(update).observe(link,{attributes:true,attributeFilter:['tabindex']});
  window.addEventListener('resize', update, {passive:true});
  window.setInterval(update,180);
})();
