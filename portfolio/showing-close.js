(() => {
  const link = document.querySelector('.showing-close');
  if (!link) return;

  // Clamp Safari's rubber-band overscroll so it never looks like a reversal.
  const position = () => {
    const scroller = document.scrollingElement;
    return Math.max(0, Math.min(window.scrollY, scroller.scrollHeight - scroller.clientHeight));
  };
  let last = position();
  let direction = 0;
  let distance = 0;
  const show = (visible) => {
    link.classList.toggle('is-visible', visible);
    link.tabIndex = visible ? 0 : -1;
  };

  window.addEventListener('scroll', () => {
    const y = position();
    const delta = y - last;
    last = y;
    if (!delta) return;
    const next = Math.sign(delta);
    if (next !== direction) {
      direction = next;
      distance = 0;
    }
    distance += Math.abs(delta);
    if (distance >= 8 || (next < 0 && y === 0)) show(next < 0);
  }, { passive: true });

  window.addEventListener('pageshow', () => {
    last = position();
    direction = 0;
    distance = 0;
    show(false);
  });

  // Preserve the user's place when they opened this from Projects in this tab.
  // If they came by a shared link, the href takes them to the Projects grid.
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const previous = document.referrer ? new URL(document.referrer) : null;
    const projects = new URL(link.href);
    if (previous?.origin === projects.origin && previous.pathname === projects.pathname
        && window.history.length > 1) {
      const activation = window.navigation?.activation;
      if (activation && activation.navigationType !== 'push') return;
      event.preventDefault();
      window.history.back();
    }
  });
})();
