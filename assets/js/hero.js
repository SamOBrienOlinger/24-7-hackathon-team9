const display = document.querySelector('.carousel-display');
const control = display.querySelector('.motion-control');
const video = document.querySelector('.welcome-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setPlaying(playing) {
  display.classList.toggle('is-playing', playing);
  control.textContent = playing ? 'Pause animation' : 'Play animation';
  if (playing) {
    // The photos can still rotate if the browser blocks video playback.
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}

control.addEventListener('click', () => {
  setPlaying(!display.classList.contains('is-playing'));
});
reducedMotion.addEventListener('change', () => setPlaying(!reducedMotion.matches));
setPlaying(!reducedMotion.matches);
control.hidden = false;
