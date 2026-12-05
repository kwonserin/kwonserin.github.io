const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const videos = document.querySelectorAll("[data-play-in-view]");
const inView = new Set();

function updatePlayback(video) {
  if (inView.has(video) && !document.hidden && !reducedMotion.matches) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) {
      inView.add(target);
    } else {
      inView.delete(target);
    }
    updatePlayback(target);
  }
}, { threshold: 0.15, rootMargin: "0px" });

for (const video of videos) {
  observer.observe(video);
}

function updateVisibleVideos() {
  for (const video of inView) {
    updatePlayback(video);
  }
}

reducedMotion.addEventListener("change", updateVisibleVideos);
document.addEventListener("visibilitychange", updateVisibleVideos);
