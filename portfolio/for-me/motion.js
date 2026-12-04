const video = document.querySelector('.gallery-motion');

if (video) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;

  const syncPlayback = () => {
    if (reducedMotion.matches || !visible) {
      video.pause();
      video.classList.remove('is-playing');
      return;
    }

    video.muted = true;
    video.play().catch(() => video.classList.remove('is-playing'));
  };

  video.addEventListener('playing', () => video.classList.add('is-playing'));
  video.addEventListener('error', () => video.classList.remove('is-playing'));
  reducedMotion.addEventListener('change', syncPlayback);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }, { threshold: 0.2 });

  observer.observe(video.closest('.composite'));
}
