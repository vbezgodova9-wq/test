'use strict';

const endpoint = 'https://script.google.com/macros/s/AKfycbxB6wKAaOPShyuukC-IJc1KJ9s9-ZO6tfE6gSaRfRqO_eUgVIAslwHf3zHaGJLDEus/exec';
const fields = {
  name: { label: 'Имя', required: true, autocomplete: 'given-name' },
  contacts: { label: 'Контакты', required: true, placeholder: 'Telegram, WhatsApp или email', autocomplete: 'off' },
  notes: { label: 'Дополнительные пожелания', kind: 'textarea' },
  direction: { label: 'Направление', kind: 'multi', required: true, options: ['Веб-дизайн', 'Графический дизайн', 'Figma', 'Соцсети', 'Презентации', 'Нейросети', 'Пока не определились'] },
};

const flows = {
  client: {
    title: 'Бриф на дизайн',
    columns: ['name', 'company', 'contacts', 'projectType', 'description', 'budget', 'deadline', 'references'],
    steps: [
      ['Знакомство', {
        name: { ...fields.name, placeholder: 'Как к вам обращаться?' },
        company: { label: 'Компания или бренд', autocomplete: 'organization', placeholder: 'Название вашей компании' },
        industry: { label: 'Сфера деятельности', required: true, placeholder: 'Чем занимается ваш бизнес?' },
      }],
      ['Тип проекта', {
        projectType: { label: 'Что нужно разработать?', kind: 'multi', required: true, options: ['Лендинг', 'Корпоративный сайт', 'Интернет-магазин', 'Редизайн', 'Дизайн соцсетей', 'Презентации', 'Баннеры', 'Рекламные креативы', 'Гайды', 'Чек-листы', 'Другое'] },
        projectOther: { label: 'Уточните тип проекта', when: answers => answers.projectType?.includes('Другое'), required: true },
      }],
      ['Цели', {
        goals: { label: 'Что должен решить проект?', kind: 'multi', required: true, options: ['Привлечение клиентов', 'Увеличение заявок', 'Повышение доверия', 'Презентация продукта', 'Обновление стиля', 'Запуск проекта', 'Свой вариант'] },
        goalOther: { label: 'Опишите свою цель', when: answers => answers.goals?.includes('Свой вариант'), required: true },
      }],
      ['О проекте', {
        description: { label: 'Описание проекта', kind: 'textarea', required: true },
        audience: { label: 'Целевая аудитория', kind: 'textarea' },
        materials: { label: 'Какие материалы уже есть?', kind: 'multi', options: ['Логотип', 'Тексты', 'Фото', 'Видео', 'Сайт'] },
      }],
      ['Визуальный стиль', {
        style: { label: 'Какой стиль вам ближе?', kind: 'multi', options: ['Минималистичный', 'Премиальный', 'Деловой', 'Креативный', 'Современный', 'Доверяю дизайнеру'] },
        references: { label: 'Ссылки на референсы', kind: 'textarea', placeholder: 'Вставьте ссылки на понравившиеся примеры' },
      }],
      ['Бюджет и сроки', {
        budget: { label: 'Бюджет', kind: 'single', required: true, options: ['До 15 000 ₽', '15–30 тыс. ₽', '30–50 тыс. ₽', '50–100 тыс. ₽', 'От 100 тыс. ₽', 'Готов обсудить'] },
        deadline: { label: 'Сроки', kind: 'single', required: true, options: ['Срочно', '2 недели', 'Месяц', 'Гибкие'] },
      }],
      ['Контакты', { contacts: fields.contacts, notes: fields.notes }],
    ],
  },
  student: {
    title: 'Анкета на обучение',
    columns: ['name', 'age', 'contacts', 'direction', 'level', 'goal'],
    steps: [
      ['Знакомство', {
        learner: { label: 'Кто будет учиться?', kind: 'single', required: true, options: ['Я сам(а)', 'Мой ребёнок'] },
        name: { ...fields.name, label: 'Имя ученика' },
        age: { label: 'Возраст ученика', kind: 'number', required: true },
      }],
      ['Направление', { direction: { ...fields.direction, label: 'Что хотите изучать?' } }],
      ['Подготовка', {
        level: { label: 'Ваш уровень', kind: 'single', required: true, options: ['С нуля', 'Есть самостоятельный опыт', 'Знаком(а) с редакторами', 'Создаю собственные проекты', 'Хочу повысить навыки'] },
      }],
      ['Цели обучения', {
        goal: { label: 'Чего хотите достичь?', kind: 'multi', required: true, options: ['Творчество', 'Креативное мышление', 'Новая профессия', 'Создание сайтов', 'Портфолио', 'Заработок', 'Полезный досуг'] },
      }],
      ['Формат', {
        format: { label: 'Как удобнее заниматься?', kind: 'single', required: true, options: ['Индивидуально', 'Небольшая группа', 'Обсудить'] },
        frequency: { label: 'Периодичность', kind: 'single', required: true, options: ['Раз в неделю', '2 раза в неделю', '3 раза в неделю', 'Гибкий график'] },
        computer: { label: 'Есть ли компьютер?', kind: 'single', required: true, options: ['Да', 'Нет'] },
      }],
      ['Контакты', {
        parent: { label: 'Имя родителя или законного представителя', required: true, when: needsRepresentative },
        representative: { label: 'Я родитель или законный представитель ученика и заполняю анкету от его имени.', kind: 'check', required: true, when: needsRepresentative },
        contacts: fields.contacts,
        notes: fields.notes,
      }],
    ],
  },
  consultation: {
    title: 'Бесплатная консультация',
    columns: ['name', 'contacts', 'direction', 'question'],
    steps: [
      ['Ваш вопрос', {
        name: fields.name,
        contacts: fields.contacts,
        direction: { label: 'Направление', kind: 'single', required: true, options: ['Дизайн', 'Обучение', 'Пока не определились'] },
        question: { label: 'Вопрос', kind: 'textarea', required: true },
      }],
    ],
  },
};

function needsRepresentative(answers) {
  return answers.learner === 'Мой ребёнок' || (answers.age && Number(answers.age) < 18);
}

const type = new URLSearchParams(location.search).get('type');
if (Object.hasOwn(flows, type)) startFlow(type);
else location.replace(document.querySelector('#choose-link').href);

function startFlow(type) {
  const flow = flows[type];
  const storageKey = 'portfolio:brief:v1:' + type;
  const last = flow.steps.length - 1;
  const form = document.querySelector('#form');
  const stepContent = document.querySelector('#step-content');
  const back = document.querySelector('#back');
  const next = document.querySelector('#next');
  const status = document.querySelector('#status');
  const progress = document.querySelector('#progress');
  const counter = document.querySelector('#step-counter');
  const confirmation = document.querySelector('#confirmation');
  const choose = document.querySelector('#choose-link');
  const stored = readDraft(storageKey);
  let answers = stored.answers ?? {};
  let step = Number.isInteger(stored.step) ? Math.min(last, Math.max(0, stored.step)) : 0;
  let sending = false;

  document.querySelector('#form-view').hidden = false;
  document.querySelector('#flow-title').textContent = flow.title;
  choose.hidden = false;
  form.noValidate = true;
  progress.max = flow.steps.length;
  const percentage = document.querySelector('#step-percentage');
  if (stored.submitted) showConfirmation();
  else renderStep(false);

  function saveDraft() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ answers, step }));
    } catch {
      // The form still works if session storage is unavailable.
    }
  }

  function renderStep(focus) {
    const [title, stepFields] = flow.steps[step];
    const studentTitles = ['Давайте познакомимся', 'Что хотелось бы изучать?', 'Какой у вас опыт?', 'Чего хочется достичь?', 'Подберём удобный формат', 'Начнём со знакомства'];
    const stepTitle = type === 'student' ? studentTitles[step] : type === 'client' && step === 0 ? 'О вашем бизнесе' : title;
    const heading = element('h2', stepTitle);
    heading.id = 'step-title';
    heading.tabIndex = -1;
    const controls = Object.entries(stepFields).map(([key, definition]) => renderField(key, definition, answers[key]));
    if (step === last) controls.push(renderConsent(answers.consent));
    const intro = type === 'client' && step === 0 ? 'Основная информация о вашей компании.'
      : type === 'student' && step === 1 ? 'Можно выбрать несколько направлений'
      : type === 'student' && step === last ? 'На бесплатной консультации обсудим ваши цели и подберём подходящий формат обучения.' : '';
    stepContent.replaceChildren(heading, ...(intro ? [element('p', intro, 'brief-note')] : []), ...controls);
    percentage.textContent = Math.round((step + 1) / flow.steps.length * 100) + '%';
    updateConditions();
    counter.textContent = 'Этап ' + String(step + 1).padStart(2, '0') + ' / ' + String(flow.steps.length).padStart(2, '0');
    progress.value = step + 1;
    back.hidden = step === 0;
    next.textContent = step === last ? 'Отправить заявку' : 'Продолжить';
    showStatus('');
    if (focus) heading.focus();
  }

  function updateConditions() {
    for (const [key, definition] of Object.entries(flow.steps[step][1])) {
      if (!definition.when) continue;
      const control = stepContent.querySelector('[data-field="' + key + '"]');
      control.hidden = !definition.when(answers);
      control.querySelectorAll('input, textarea').forEach(input => { input.disabled = control.hidden; });
    }
  }

  function updateAnswer(event) {
    const input = event.target;
    if (!stepContent.contains(input) || !input.name) return;
    const key = input.name;
    const definition = flow.steps[step][1][key];
    if (definition?.kind === 'multi') {
      answers[key] = Array.from(stepContent.querySelectorAll('input[name="' + key + '"]:checked'), option => option.value);
    } else if (input.type === 'checkbox') {
      answers[key] = input.checked;
    } else if (input.type !== 'radio' || input.checked) {
      answers[key] = input.value;
    }
    stepContent.querySelectorAll('input, textarea').forEach(control => control.setCustomValidity(''));
    updateConditions();
    saveDraft();
  }

  function validateStep() {
    for (const [key, definition] of Object.entries(flow.steps[step][1])) {
      if (definition.when && !definition.when(answers)) continue;
      const input = stepContent.querySelector('[name="' + key + '"]');
      const value = answers[key];
      if (definition.required && definition.kind === 'multi' && !value?.length) {
        input.setCustomValidity('Выберите хотя бы один вариант.');
      } else if (definition.required && typeof value === 'string' && !value.trim()) {
        input.setCustomValidity('Заполните это поле.');
      }
    }
    return form.reportValidity();
  }

  function showStatus(message, error = false) {
    status.textContent = message;
    status.toggleAttribute('data-error', error);
  }

  function showConfirmation() {
    form.hidden = true;
    progress.parentElement.hidden = true;
    confirmation.hidden = false;
    confirmation.querySelector('h2').focus();
  }

  form.addEventListener('input', updateAnswer);
  form.addEventListener('change', updateAnswer);

  back.addEventListener('click', () => {
    if (sending || step === 0) return;
    step -= 1;
    saveDraft();
    renderStep(true);
  });

  choose.addEventListener('click', event => {
    if (sending) event.preventDefault();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !validateStep()) return;
    if (step < last) {
      step += 1;
      saveDraft();
      renderStep(true);
      return;
    }

    const website = form.elements.website.value.trim();
    if (website) {
      showStatus('Не удалось отправить заявку. Проверьте автозаполнение формы.', true);
      return;
    }
    const payload = makePayload(type, flow, answers, website);
    sending = true;
    next.disabled = true;
    back.disabled = true;
    form.setAttribute('aria-busy', 'true');
    next.textContent = 'Отправляем…';
    showStatus('Отправляем заявку…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        mode: 'cors',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const result = await response.json();
      if (result?.success !== true) throw new Error('Unconfirmed submission');
      answers = {};
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({ submitted: true }));
      } catch {
        // The confirmation remains available on this page.
      }
      showConfirmation();
    } catch {
      showStatus('Сервис не подтвердил получение заявки. Черновик сохранён в этой вкладке.', true);
    } finally {
      sending = false;
      next.disabled = false;
      back.disabled = false;
      form.removeAttribute('aria-busy');
      next.textContent = 'Отправить заявку';
    }
  });
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderField(key, definition, value) {
  const caption = definition.label + (definition.required ? ' *' : '');
  if (definition.options) {
    const group = element('fieldset', '', 'brief-fieldset');
    group.dataset.field = key;
    const options = element('div', '', 'brief-options');
    group.append(element('legend', caption), options);
    for (const option of definition.options) {
      const label = element('label', '', 'brief-option');
      const input = element('input');
      input.type = definition.kind === 'single' ? 'radio' : 'checkbox';
      input.name = key;
      input.value = option;
      input.required = definition.kind === 'single' && Boolean(definition.required);
      input.checked = Array.isArray(value) ? value.includes(option) : value === option;
      label.append(input, element('span', option));
      options.append(label);
    }
    return group;
  }

  const isCheck = definition.kind === 'check';
  const label = element('label', '', isCheck ? 'brief-consent' : 'brief-field');
  label.dataset.field = key;
  const input = element(definition.kind === 'textarea' ? 'textarea' : 'input');
  input.name = key;
  input.required = Boolean(definition.required);
  if (input.tagName === 'INPUT') input.type = isCheck ? 'checkbox' : definition.kind ?? 'text';
  if (isCheck) {
    input.checked = value === true;
    label.append(input, element('span', caption));
    return label;
  }
  input.value = value ?? '';
  if (definition.kind === 'number') {
    input.min = '1';
    input.max = '120';
    input.step = '1';
  } else {
    input.maxLength = definition.kind === 'textarea' ? 3000 : 250;
  }
  if (definition.placeholder) input.placeholder = definition.placeholder;
  if (definition.autocomplete) input.autocomplete = definition.autocomplete;
  label.append(element('span', caption), input);
  return label;
}

function renderConsent(checked) {
  const label = renderField('consent', { label: '', kind: 'check', required: true }, checked);
  const text = label.querySelector('span');
  const link = element('a', 'политикой обработки персональных данных');
  link.href = 'privacy.html';
  link.target = '_blank';
  link.rel = 'noopener';
  text.replaceChildren('Согласен(на) на обработку персональных данных в соответствии с ', link, ' *');
  return label;
}

function readDraft(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

function makePayload(type, flow, answers, website) {
  const payload = { type, website };
  const additional = [];
  for (const [, stepFields] of flow.steps) {
    for (const [key, definition] of Object.entries(stepFields)) {
      if (definition.when && !definition.when(answers)) continue;
      const raw = answers[key];
      const value = Array.isArray(raw) ? raw.join(', ') : raw === true ? 'Да' : String(raw ?? '').trim();
      if (flow.columns.includes(key)) payload[key] = value;
      else if (value) additional.push(definition.label + '\n' + value);
    }
  }
  if (answers.consent) additional.push('Согласие на обработку персональных данных\nДа');
  payload.brief = additional.join('\n\n');
  return payload;
}
