(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.portfolio-footer-art').forEach(art => {
    const button = art.querySelector('.portfolio-footer-up');
    if (!button) return;
    const show = inView => {
      button.classList.toggle('is-visible', inView);
      art.classList.toggle('footer-in-view', inView);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => show(entry.isIntersecting), {threshold: 0.08}).observe(art);
    } else {
      show(true);
    }
    button.addEventListener('click', () => {
      const heading = document.querySelector('h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex','-1');
        heading.focus({preventScroll:true});
      }
      window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
    });
  });
})();
