import { graphicCategories } from './graphics-content.js';

const section = document.querySelector('.graphics');
const find = selector => section.querySelector(selector);
const tabs = find('.graphics-tabs');
const panel = find('.graphics-panel');
const projectView = find('.graphics-project');
const stage = find('.graphics-stage');
const projectCounter = find('[data-graphics-project-count]');
const slideCounter = find('[data-graphics-slide-count]');
const slider = find('.graphics-slider');
const lightbox = find('.graphics-lightbox');
const enlarged = lightbox.querySelector('img');
const subtitle = find('[data-graphics-subtitle]');
const results = find('.graphics-results');
const outcome = find('[data-graphics-outcome]');
const client = find('.graphics-client');
const clientLink = client.querySelector('a');
const audience = find('[data-graphics-audience]');

find('.graphics-lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close();
});
const projectButtons = [...section.querySelectorAll('[data-graphics-project]')];
const slideButtons = [...section.querySelectorAll('[data-graphics-slide]')];
let categoryIndex = 0;
let projectIndex = 0;
let slideIndex = 0;

const currentProjects = () => graphicCategories[categoryIndex].projects;
const currentProject = () => currentProjects()[projectIndex];
const cycle = (index, length) => (index + length) % length;
const count = (index, length) => {
  const format = number => String(number).padStart(2, '0');
  return format(index + 1) + ' / ' + format(length);
};

const tabButtons = graphicCategories.map((category, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'graphics-tab-' + index;
  button.textContent = category.title;
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', 'graphics-category-panel');
  button.addEventListener('click', () => selectCategory(index));
  tabs.append(button);
  return button;
});
panel.id = 'graphics-category-panel';

function selectCategory(index) {
  categoryIndex = index;
  projectIndex = 0;
  tabButtons.forEach((button, number) => {
    button.setAttribute('aria-selected', String(number === index));
    button.tabIndex = number === index ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tabButtons[index].id);
  renderProject();
}

function renderProject() {
  const project = currentProject();
  const total = currentProjects().length;
  projectView.hidden = !project;
  find('.graphics-empty').hidden = Boolean(project);
  projectCounter.textContent = total ? 'Проект ' + count(projectIndex, total) : '';
  projectButtons.forEach(button => { button.disabled = total < 2; });
  if (!project) {
    stage.replaceChildren();
    return;
  }
  find('[data-graphics-title]').textContent = project.title;
  find('[data-graphics-brief]').textContent = project.brief;
  find('[data-graphics-solution]').textContent = project.solution;
  subtitle.textContent = project.subtitle ?? '';
  subtitle.hidden = !project.subtitle;
  const metrics = project.results ?? [];
  client.hidden = !project.client;
  client.querySelector('span').textContent = project.client ?? '';
  const link = project.clientLink ?? (project.instagram
    ? { href: project.instagram, label: 'Instagram клиента ↗' }
    : null);
  clientLink.hidden = !link;
  clientLink.textContent = link?.label ?? '';
  if (link) clientLink.href = link.href;
  else clientLink.removeAttribute('href');
  audience.hidden = !project.audience;
  audience.querySelector('p').textContent = project.audience ?? '';
  outcome.textContent = project.outcome ?? '';
  outcome.hidden = !project.outcome;
  results.hidden = !metrics.length && !project.outcome;
  results.querySelector('ul').hidden = !metrics.length;
  results.querySelector('ul').replaceChildren(...metrics.map(({ value, label }) => {
    const item = document.createElement('li');
    const number = document.createElement('strong');
    const caption = document.createElement('span');
    number.textContent = value;
    caption.textContent = label;
    item.append(number, caption);
    return item;
  }));
  slideIndex = 0;
  renderSlide();
}

function renderSlide() {
  const slides = currentProject().slides;
  const slide = slides[slideIndex];
  slider.hidden = slides.length < 2;
  stage.hidden = !slide;
  stage.style.aspectRatio = slide?.aspectRatio ?? '';
  slideButtons.forEach(button => { button.disabled = slides.length < 2; });
  if (!slide) {
    stage.replaceChildren();
    return;
  }
  slideCounter.textContent = 'Кадр ' + count(slideIndex, slides.length);
  const frame = document.createElement(slide.src ? 'button' : 'div');
  frame.className = 'graphics-frame';
  if (slide.src) {
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = slide.src;
    image.alt = slide.alt ?? '';
    frame.type = 'button';
    frame.classList.add('graphics-enlarge');
    frame.setAttribute('aria-label', 'Увеличить изображение: ' + image.alt);
    frame.setAttribute('aria-haspopup', 'dialog');
    frame.append(image);
    frame.addEventListener('click', () => {
      enlarged.src = image.src;
      enlarged.alt = image.alt;
      lightbox.showModal();
    });
  } else {
    frame.classList.add('graphics-placeholder');
    frame.dataset.variant = (categoryIndex + projectIndex + slideIndex) % 4;
    const label = document.createElement('span');
    label.textContent = slide.label ? 'Заглушка · ' + slide.label : 'Заглушка изображения';
    frame.append(label);
  }
  stage.replaceChildren(frame);
}

for (const button of projectButtons) {
  button.addEventListener('click', () => {
    projectIndex = cycle(projectIndex + Number(button.dataset.graphicsProject), currentProjects().length);
    renderProject();
  });
}

function stepSlide(direction) {
  const length = currentProject()?.slides.length ?? 0;
  if (length < 2) return;
  slideIndex = cycle(slideIndex + direction, length);
  renderSlide();
}

for (const button of slideButtons) {
  button.addEventListener('click', () => stepSlide(Number(button.dataset.graphicsSlide)));
}

tabs.addEventListener('keydown', event => {
  const keys = {
    ArrowLeft: cycle(categoryIndex - 1, tabButtons.length),
    ArrowRight: cycle(categoryIndex + 1, tabButtons.length),
    Home: 0,
    End: tabButtons.length - 1,
  };
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  selectCategory(keys[event.key]);
  tabButtons[keys[event.key]].focus();
});

let start;
stage.addEventListener('touchstart', event => {
  const { clientX, clientY } = event.changedTouches[0];
  start = [clientX, clientY];
}, { passive: true });
stage.addEventListener('touchend', event => {
  if (!start) return;
  const { clientX, clientY } = event.changedTouches[0];
  const dx = clientX - start[0];
  const dy = clientY - start[1];
  start = undefined;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) stepSlide(dx < 0 ? 1 : -1);
}, { passive: true });
stage.addEventListener('touchcancel', () => { start = undefined; });

if (tabButtons.length) selectCategory(0);
else section.hidden = true;
