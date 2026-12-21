import { identity, projects, jobs, films, reviews } from './content.js';

const select = (query, parent = document) => parent.querySelector(query);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function externalLink(link, href) {
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

const portraitVideo = select('.portrait-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function updatePortraitMotion() {
  if (reducedMotion.matches) portraitVideo.pause();
  else portraitVideo.play().catch(() => {});
}
reducedMotion.addEventListener('change', updatePortraitMotion);
updatePortraitMotion();

for (const node of document.querySelectorAll('[data-name]')) node.textContent = identity.name;
for (const link of document.querySelectorAll('[data-cv]')) {
  link.href = identity.cv;
  link.target = '_blank';
  link.rel = 'noopener';
}

const contact = select('#contact');
const casePanel = select('#case');
const reviewOriginal = select('#review-original');

function openPanel(panel) {
  if (!panel.open) panel.showModal();
}

for (const button of document.querySelectorAll('[data-contact]')) {
  button.addEventListener('click', () => openPanel(contact));
}

for (const [label, href] of identity.contacts) {
  if (!href) {
    const button = element('button', '', label);
    button.type = 'button';
    button.setAttribute('aria-label', 'MAX — скопировать номер телефона');
    button.addEventListener('click', async () => {
      const status = select('#contact-status');
      try {
        await navigator.clipboard.writeText(identity.maxPhone);
        status.textContent = 'Номер для MAX скопирован: ' + identity.maxPhone;
      } catch {
        status.textContent = 'Номер для MAX: ' + identity.maxPhone;
      }
    });
    select('#contact-links').append(button);
    continue;
  }
  const link = element('a', '', label);
  if (href.startsWith('https:')) externalLink(link, href);
  else link.href = href;
  select('#contact-links').append(link);
}

for (const panel of [contact, casePanel, reviewOriginal]) {
  select('.close', panel).addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) panel.close();
  });
}

function media(source) {
  if (source) {
    const image = element('img');
    image.src = source;
    image.alt = '';
    return image;
  }
  const placeholder = element('span', 'media-placeholder');
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.append(element('span', 'device'));
  return placeholder;
}

for (const project of projects) {
  const card = element('article', 'project reveal');
  const cover = element(project.href ? 'a' : 'button', 'cover ' + project.theme);
  const label = project.href ? 'Читать кейс' : 'Подробнее';
  cover.setAttribute('aria-label', label + ' — ' + project.title);
  if (project.href) externalLink(cover, project.href);
  else {
    cover.type = 'button';
    cover.addEventListener('click', () => openCase(project));
  }
  const tags = element('span', 'tags');
  tags.setAttribute('aria-hidden', 'true');
  for (const tag of project.tags) tags.append(element('span', '', tag));
  const coverImage = project.cover || project.theme !== 'diagimo' ? media(project.cover) : element('span', 'cover-wordmark', project.title);
  if (coverImage instanceof HTMLImageElement) {
    coverImage.loading = 'lazy';
    coverImage.decoding = 'async';
  }
  cover.append(coverImage);
  if (project.theme === 'alpine' && project.cover) {
    const grass = coverImage.cloneNode();
    grass.classList.add('alpine-grass');
    cover.append(grass);
  }
  cover.append(tags, element('span', 'case-cta', label));
  card.append(cover, element('h3', '', project.title), element('p', '', project.description));
  select('#projects').append(card);
}

for (const [company, dates, title, description, statistic] of jobs) {
  const job = element('article', 'job reveal');
  const header = element('div', 'job-header');
  header.append(element('span', '', company), element('span', '', dates));
  job.append(header, element('h3', '', title), element('p', '', description));
  if (statistic) job.append(element('p', 'job-statistic', statistic));
  select('#jobs').append(job);
}

const filmstrip = select('#filmstrip');
const track = element('div', 'film-track');
const visibleFilms = new Set();

function updateFilmMotion(video) {
  if (reducedMotion.matches || !visibleFilms.has(video)) {
    if (!video.paused) video.pause();
    return;
  }
  video.play().catch(() => {});
}

const filmObserver = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visibleFilms.add(target);
    else visibleFilms.delete(target);
    updateFilmMotion(target);
  }
}, { threshold: 0.1 });

reducedMotion.addEventListener('change', () => {
  for (const video of visibleFilms) updateFilmMotion(video);
});

for (const copy of [0, 1, 2]) {
  const group = element('div', 'film-group');
  if (copy) {
    group.classList.add('film-copy');
    group.setAttribute('aria-hidden', 'true');
  }
  for (const [label, slug] of films) {
    const tile = element('figure', 'frame');
    const video = element('video');
    video.src = 'film--' + slug + '.mp4';
    video.poster = 'film--' + slug + '.webp';
    video.preload = 'none';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    tile.append(video, element('figcaption', '', label));
    group.append(tile);
    filmObserver.observe(video);
  }
  track.append(group);
}
filmstrip.append(track);

const gallery = select('.gallery');
const galleryMedia = select('.case-media');
const dots = select('.dots');
const previousSlide = select('.previous', gallery);
const nextSlide = select('.next', gallery);
let activeProject;
let activeSlide;
let slideCount;

function showSlide(index) {
  activeSlide = (index + slideCount) % slideCount;
  galleryMedia.className = 'case-media ' + activeProject.theme;
  galleryMedia.style.setProperty('--frame', activeSlide);
  select('video', galleryMedia)?.pause();
  const slide = activeProject.gallery?.[activeSlide];
  if (slide?.video) {
    const player = element('video');
    player.src = slide.video;
    if (slide.poster) player.poster = slide.poster;
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.setAttribute('aria-label', slide.label ?? 'Видео проекта ' + activeProject.title);
    galleryMedia.replaceChildren(player);
  } else {
    galleryMedia.replaceChildren(media(slide));
  }
  for (const [number, dot] of [...dots.children].entries()) {
    dot.setAttribute('aria-current', String(number === activeSlide));
  }
}

function openCase(project) {
  activeProject = project;
  slideCount = project.gallery?.length ?? project.slides ?? 0;
  casePanel.dataset.theme = project.theme;
  gallery.hidden = slideCount === 0;
  dots.hidden = slideCount < 2;
  previousSlide.hidden = nextSlide.hidden = slideCount < 2;
  select('#case-title').textContent = project.caseTitle;
  gallery.classList.toggle('gallery-photos', Boolean(project.gallery));
  const intro = select('#case-intro');
  intro.textContent = project.analysis ? project.description : '';
  intro.hidden = !project.analysis;
  const website = select('#case-website');
  website.hidden = !project.website;
  if (project.website) externalLink(website, project.website);
  else website.removeAttribute('href');
  const analysis = select('#case-analysis');
  select('p', analysis).textContent = project.analysis ?? '';
  analysis.hidden = !project.analysis;
  select('#brief').textContent = project.brief;
  select('#solution').textContent = project.solution;
  const features = select('#case-features');
  features.hidden = !project.features?.length;
  select('ul', features).replaceChildren(...(project.features ?? []).map(feature => element('li', '', feature)));
  select('#case-outcome').textContent = project.outcome ?? '';
  dots.replaceChildren();
  for (let index = 0; index < slideCount; index++) {
    const dot = element('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Кадр ' + (index + 1));
    dot.addEventListener('click', () => showSlide(index));
    dots.append(dot);
  }
  if (slideCount) showSlide(0);
  else galleryMedia.replaceChildren();
  openPanel(casePanel);
  casePanel.scrollTop = 0;
}

previousSlide.addEventListener('click', () => showSlide(activeSlide - 1));
nextSlide.addEventListener('click', () => showSlide(activeSlide + 1));
casePanel.addEventListener('close', () => select('video', galleryMedia)?.pause());
casePanel.addEventListener('keydown', event => {
  if (slideCount < 2 || event.target.closest('video')) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showSlide(activeSlide + (event.key === 'ArrowRight' ? 1 : -1));
});

let touchStart;
gallery.addEventListener('touchstart', event => {
  if (slideCount > 1 && !event.target.closest('video')) touchStart = event.changedTouches[0].clientX;
}, { passive: true });
gallery.addEventListener('touchend', event => {
  if (touchStart === undefined) return;
  const delta = event.changedTouches[0].clientX - touchStart;
  touchStart = undefined;
  if (Math.abs(delta) > 40) showSlide(activeSlide + (delta < 0 ? 1 : -1));
}, { passive: true });

function splitLetters(node, start = 0) {
  let index = start;
  for (const child of [...node.childNodes]) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      if (child.tagName !== 'BR') index = splitLetters(child, index);
      continue;
    }
    const parts = child.textContent.split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      if (!part || /^\s+$/.test(part)) {
        fragment.append(part);
        continue;
      }
      const word = element('span', 'word');
      word.setAttribute('aria-hidden', 'true');
      for (const character of part) {
        const letter = element('span', 'letter', character);
        letter.style.setProperty('--letter', index++);
        word.append(letter);
      }
      fragment.append(word);
    }
    child.replaceWith(fragment);
  }
  return index;
}

for (const title of document.querySelectorAll('h1,h2.reveal')) {
  title.setAttribute('aria-label', title.innerText.trim().replace(/\s+/g, ' '));
  splitLetters(title);
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }
}, { threshold: .12 });

for (const target of document.querySelectorAll('.reveal')) observer.observe(target);
requestAnimationFrame(() => requestAnimationFrame(() => select('h1').classList.add('visible')));

if (reviews.length) {
  const section = select('#reviews');
  const layout = element('div', 'review-layout');
  const topics = element('nav', 'review-topics');
  topics.setAttribute('aria-label', 'Темы отзывов');
  const card = element('article', 'review-card');
  const category = element('p', 'review-category');
  category.setAttribute('aria-live', 'polite');
  const quote = element('blockquote', 'review-quote');
  const author = element('p', 'review-author');
  const details = element('details', 'review-details');
  const fullText = element('p');
  details.append(element('summary', '', 'Читать отзыв целиком'), fullText);
  const original = element('button', 'review-source', 'Посмотреть оригинал');
  original.type = 'button';
  original.setAttribute('aria-haspopup', 'dialog');
  const actions = element('div', 'review-actions');
  actions.append(details, original);
  const controls = element('div', 'review-controls');
  const count = element('span', 'review-count');
  const previous = element('button', '', 'Назад');
  const next = element('button', '', 'Далее');
  previous.type = next.type = 'button';
  controls.append(count, previous, next);
  card.append(category, quote, author, actions, controls);
  layout.append(topics, card);
  section.replaceChildren(layout);

  let current = 0;
  const buttons = reviews.map((review, index) => {
    const button = element('button', '', review.topic);
    button.type = 'button';
    button.addEventListener('click', () => showReview(index));
    topics.append(button);
    return button;
  });

  function showReview(index) {
    const review = reviews[index];
    current = index;
    category.textContent = review.topic;
    quote.textContent = '«' + review.quote + '»';
    author.textContent = review.author ?? '';
    author.hidden = !review.author;
    fullText.textContent = review.text ?? '';
    details.open = false;
    details.hidden = !review.text;
    original.hidden = !review.image;
    count.textContent = (index + 1) + ' / ' + reviews.length;
    previous.disabled = index === 0;
    next.disabled = index === reviews.length - 1;
    buttons.forEach((button, number) => button.setAttribute('aria-current', String(index === number)));
  }

  previous.addEventListener('click', () => showReview(current - 1));
  next.addEventListener('click', () => showReview(current + 1));
  original.addEventListener('click', () => {
    const { image, topic } = reviews[current];
    const photo = select('img', reviewOriginal);
    photo.alt = 'Скриншот отзыва «' + topic + '»';
    photo.src = image;
    openPanel(reviewOriginal);
    reviewOriginal.scrollTop = 0;
  });
  showReview(0);
}
