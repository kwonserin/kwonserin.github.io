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

  // Restore the grid position only if the previous entry is proven to be
  // the portfolio page. A fragment jump can also create a history entry.
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const nav = window.navigation;
    if (!nav?.currentEntry || !nav.canGoBack) return;
    const previous = nav.entries().find(entry => entry.index === nav.currentEntry.index - 1);
    if (!previous?.url || previous.sameDocument) return;
    const target = new URL(link.href);
    const from = new URL(previous.url);
    if (from.origin !== target.origin || from.pathname !== target.pathname) return;
    event.preventDefault();
    window.history.back();
  });
})();
