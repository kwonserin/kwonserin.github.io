(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.portfolio-footer-art').forEach(art => {
    const button = art.querySelector('.portfolio-footer-up');
    if (!button) return;
    const footer = art.closest('footer') || art;
    const isWork = footer.classList.contains('portfolio-work-footer');
    document.body.append(button);
    let anchor = Math.max(0, window.scrollY);
    let goingUp = false;
    let pending = false;

    function render() {
      pending = false;
      const y = Math.max(0, window.scrollY);
      if (Math.abs(y - anchor) >= 4) {
        goingUp = y < anchor;
        anchor = y;
      }
      // Wait until a meaningful part of the footer has entered the viewport.
      const rect = footer.getBoundingClientRect();
      let boundary = window.innerHeight - Math.min(88, rect.height * 0.3);
      if (isWork) {
        // The reference puts the center 146px into the 576px footer.
        const bottom = rect.height * (430 / 576);
        button.style.bottom = bottom + 'px';
        boundary = window.innerHeight - bottom - button.offsetHeight / 2;
      }
      const footerInView = rect.top <= boundary && rect.bottom > 0;
      button.classList.toggle('is-visible', footerInView && !goingUp);
      const bounds = art.getBoundingClientRect();
      art.classList.toggle('footer-in-view', bounds.top < window.innerHeight && bounds.bottom > 0);
    }

    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(render);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('pageshow', schedule);
    render();

    button.addEventListener('click', () => {
      goingUp = true;
      anchor = Math.max(0, window.scrollY);
      button.classList.remove('is-visible');
      const heading = document.querySelector('h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex','-1');
        heading.focus({preventScroll:true});
      }
      window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
    });
  });
})();
