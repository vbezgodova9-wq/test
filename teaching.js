const section = document.querySelector('#teaching-in-frame');
const sticky = section.querySelector('.teaching-sticky');
const timeline = section.querySelector('.teaching-timeline');
const buttons = [...timeline.querySelectorAll('button[data-video]')];
const stage = section.querySelector('#teaching-player');
const video = stage.querySelector('video');
const placeholder = stage.querySelector('.teaching-placeholder');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let selected = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
let centers = [];
let distance = 0;
let pinTop = 0;
let scrollIndex = null;
let manualIndex = null;
let frame = 0;

function showIndicator(position) {
  timeline.style.setProperty('--indicator-y', position + 'px');
}

function selectClip(button) {
  if (button === selected) return;
  selected.setAttribute('aria-pressed', 'false');
  selected = button;
  selected.setAttribute('aria-pressed', 'true');

  renderClip();
}

function renderClip(autoplay = true) {
  const source = selected.dataset.video;
  const poster = source?.replace(/\.mp4$/, '.webp');
  const title = selected.textContent.trim();
  video.pause();
  video.muted = true;
  video.setAttribute('aria-label', title);
  if (poster) video.poster = poster;
  else video.removeAttribute('poster');
  video.hidden = !source;
  placeholder.hidden = Boolean(source);
  placeholder.textContent = title + ' · Видео скоро';

  if (source) {
    if (video.getAttribute('src') !== source) video.src = source;
    if (autoplay) {
      video.play().catch(() => {
        // Playback remains available through the native controls.
      });
    }
  } else if (video.hasAttribute('src')) {
    video.removeAttribute('src');
    video.load();
  }
}

function updateScroll() {
  frame = 0;
  if (!distance) return;
  const travelled = pinTop - section.getBoundingClientRect().top;
  if ((travelled < 0 || travelled > distance) && scrollIndex === null) return;

  const progress = Math.max(0, Math.min(1, travelled / distance));
  const position = progress * (buttons.length - 1);
  const index = Math.round(position);
  if (manualIndex !== null && manualIndex === index) return;
  manualIndex = null;

  if (index !== scrollIndex) {
    scrollIndex = index;
    selectClip(buttons[index]);
  }

  section.setAttribute('data-scrolling', '');
  const start = Math.floor(position);
  const end = Math.min(start + 1, centers.length - 1);
  showIndicator(centers[start] + (centers[end] - centers[start]) * (position - start));

  if (travelled < 0 || travelled > distance) scrollIndex = null;
}

function scheduleScroll() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}

function measure() {
  centers = buttons.map(button => button.parentElement.offsetTop + button.offsetHeight / 2);
  const height = sticky.offsetHeight;
  const viewport = document.documentElement.clientHeight;
  pinTop = Math.max(12, Math.round((viewport - height) / 2));
  distance = !reducedMotion.matches && height + 24 <= viewport
    ? Math.round(viewport * 1.15)
    : 0;
  section.toggleAttribute('data-sticky', Boolean(distance));
  section.style.setProperty('--teaching-panel-height', height + 'px');
  section.style.setProperty('--teaching-scroll-distance', distance + 'px');
  section.style.setProperty('--teaching-pin-top', pinTop + 'px');
  showIndicator(centers[buttons.indexOf(selected)]);
  scheduleScroll();
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    manualIndex = scrollIndex;
    section.removeAttribute('data-scrolling');
    if (button === selected && button.dataset.video && video.paused) {
      video.muted = true;
      video.play().catch(() => {});
    } else {
      selectClip(button);
    }
    showIndicator(centers[buttons.indexOf(button)]);
  });
}

timeline.style.setProperty('--timeline-items', buttons.length);
renderClip(false);
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', measure);
reducedMotion.addEventListener('change', measure);
new ResizeObserver(measure).observe(sticky);
measure();
