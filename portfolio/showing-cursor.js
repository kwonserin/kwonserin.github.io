(() => {
  const root = document.documentElement;
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const cursor = document.createElement('div');
  cursor.className = 'showing-custom-cursor';
  cursor.hidden = true;
  cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);

  const hide = () => {
    cursor.hidden = true;
    root.classList.remove('has-showing-cursor');
  };
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !pointer.matches) { hide(); return; }
    cursor.style.transform = 'translate3d(' + (event.clientX - 12) + 'px,' + (event.clientY - 12) + 'px,0)';
    cursor.hidden = false;
    root.classList.add('has-showing-cursor');
  }, {passive:true});
  root.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('pagehide', hide);
  pointer.addEventListener('change', hide);
})();
