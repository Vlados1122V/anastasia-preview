'use strict';

const find = selector => document.querySelector(selector);
const findAll = selector => [...document.querySelectorAll(selector)];
const byId = id => document.getElementById(id);
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const chatUrl = 'https://t.me/A_webdesigner';

const projects = new Map(findAll('.project[id]').map(project => [project.id, project]));
const taskLinks = findAll('.task-nav a');
const rates = Object.fromEntries(
  findAll('[data-rate]').map(card => [card.dataset.rate, card.querySelector('.price-value').textContent])
);
const formatPicker = byId('format-picker');
const format = byId('format');
const bookingModel = byId('booking-model');
const planOptions = findAll('input[name="extra"]');
const storeOptions = findAll('input[name="store-extra"]');
const examples = {
  melt: { format: 'booking', name: 'Melt' },
  nymphaea: { format: 'landing', name: 'Nymphaea' },
  diva: { format: 'store', name: 'Diva Rituals' }
};
const goals = {
  booking: 'Отримувати запити на запис.',
  landing: 'Показати послугу або бренд і дати зрозумілий спосіб звернутися.',
  store: 'Допомогти покупцеві знайти товар і оформити замовлення.',
  audit: 'Знайти, що заважає зверненню або замовленню на наявному сайті.',
  idea: 'Визначити, кому потрібна пропозиція і з якого формату почати.',
  video: 'Показати продукт або ідею у короткому AI-відео.'
};
const bookingModels = {
  request: {
    title: 'Сайт із формою запису',
    rate: rates.booking,
    scope: 'Послуги, прайс і форма. Узгодимо, куди надходитиме запит і хто підтверджуватиме час.',
    draftNote: 'Потрібен запит на бажаний час із підтвердженням майстра.'
  },
  existing: {
    title: 'Може підійти лендинг',
    rate: rates.landing,
    scope: 'Перевіримо, чи можна вести клієнта з лендингу до готового сервісу. Вбудовування або інтеграцію оцінюємо окремо.',
    draftNote: 'Потрібно перевірити можливість переходу з лендингу до мого сервісу запису. Інтеграцію оцінімо окремо.',
    project: 'Лендинг із переходом до сервісу запису після перевірки',
    goal: 'Спрямовувати клієнтів у наявний сервіс запису.'
  },
  calendar: {
    title: 'Календар із вільними годинами',
    rate: 'окрема оцінка',
    scope: 'Перевіримо розклад, правила зайнятості та сервіси. Вартість базової форми не покриває календар.',
    draftNote: 'Потрібно перевірити розклад, правила зайнятості та можливість синхронізації.',
    goal: 'Показувати вільні години й керувати доступністю запису.'
  },
  discuss: {
    title: 'Формат запису',
    rate: 'після обговорення',
    scope: 'Уточнимо, як ви приймаєте запити зараз, і підберемо спосіб запису.'
  }
};
const optionNames = {
  launch: 'план запуску під ключ',
  offer: 'упаковка ідеї й перевірка попиту',
  marketing: 'маркетинг: SEO, Google Ads, Meta або TikTok',
  automation: 'чат-боти, CRM і сповіщення',
  content: 'контент, AI-візуал, аналітика або аудит',
  payment: 'онлайн-оплата',
  delivery: 'доставка'
};
const addOnNames = {
  booking: 'календар, платні сервіси, інтеграції та сповіщення',
  landing: 'підготовка матеріалів, додаткові мови й інтеграції',
  store: 'завантаження каталогу, онлайн-оплата, доставка й облік',
  video: 'додаткові формати, матеріали й права використання'
};

let selectedExample = '';

function setVisible(element, visible) {
  element.hidden = !visible;
}

function selectProject(id) {
  for (const [key, project] of projects) setVisible(project, key === id);
  for (const link of taskLinks) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function locationProject() {
  return projects.get(window.location.hash.slice(1));
}

function focusProject(project) {
  project.querySelector('h3').focus({ preventScroll: true });
}

function updateBookingOffer() {
  const model = bookingModels[bookingModel.value];
  const price = document.createElement('strong');
  price.textContent = model.rate;
  byId('booking-offer').replaceChildren(document.createTextNode(model.title + ' '), price);
  byId('booking-scope').textContent = model.scope;
}

function selectedOptions(inputs) {
  return inputs.filter(input => input.checked).map(input => optionNames[input.value]);
}

function projectDetails() {
  const key = format.value;
  const mode = key === 'booking' ? bookingModels[bookingModel.value] : null;
  const name = mode?.project || format.selectedOptions[0].textContent;
  const example = examples[selectedExample]?.name || '';
  const price = mode ? mode.rate : rates[key];
  let quote = price || 'Після уточнення завдання';
  if (key === 'booking' && bookingModel.value === 'existing') quote += ' за лендинг після перевірки';
  if (key === 'booking' && bookingModel.value === 'calendar') quote = 'Окрема оцінка календаря';
  if (key === 'booking' && bookingModel.value === 'discuss') quote = 'Після вибору способу запису';
  return {
    key, name, example, quote,
    goal: mode?.goal || goals[key] || 'Спершу визначимо, що має зробити ваш клієнт.',
    route: mode ? bookingModel.selectedOptions[0].textContent : '',
    options: [...(key === 'store' ? selectedOptions(storeOptions) : []), ...selectedOptions(planOptions)],
    explanation: mode?.scope || '',
    draftNote: mode?.draftNote || (key === 'store' && storeOptions.some(option => option.checked) ? 'Оплату й доставку можна оцінити окремо від базового кошика.' : '')
  };
}

function updateSelection() {
  const details = projectDetails();
  byId('selected-format').textContent = details.name;
  const example = byId('selected-example');
  example.textContent = details.example ? 'Приклад: ' + details.example : '';
  setVisible(example, Boolean(details.example));
  byId('selected-goal').textContent = details.goal;
  const mode = byId('selected-mode');
  const displayMode = details.route || (details.key === 'store' ? selectedOptions(storeOptions).join(', ') : '');
  mode.textContent = displayMode;
  setVisible(mode, Boolean(displayMode));
  const adjustable = details.key === 'booking' || details.key === 'store';
  const adjust = byId('selected-adjust');
  setVisible(adjust, adjustable);
  if (adjustable) {
    adjust.href = '#' + details.key;
    adjust.firstChild.textContent = details.key === 'store' ? 'Оплата й доставка ' : 'Змінити сценарій ';
  }
}

function openStep(step, focus = false) {
  const reviewing = step === 'review';
  setVisible(byId('brief-choice'), !reviewing);
  setVisible(byId('brief-review'), reviewing);
  byId('step-' + (reviewing ? 'choice' : 'review')).removeAttribute('aria-current');
  byId('step-' + step).setAttribute('aria-current', 'step');
  if (focus) byId(step + '-title').focus();
}

function openFormatPicker(open) {
  setVisible(formatPicker, open);
  setVisible(byId('change-format'), !open);
  setVisible(byId('brief-selection'), !open || Boolean(format.value));
  setVisible(byId('selected-format'), !open && Boolean(format.value));
}

function startBrief(key, example) {
  if ([...format.options].some(option => option.value === key)) format.value = key;
  if (examples[example]?.format === key) selectedExample = example;
  else if (examples[selectedExample]?.format !== format.value) selectedExample = '';
  updateSelection();
  openFormatPicker(!format.value);
  byId('reset-status').textContent = '';
  openStep('choice');
}

function displayDraft() {
  const details = projectDetails();
  const mainFacts = [['Формат', details.name]];
  if (details.example) mainFacts.push(['Приклад', details.example]);
  mainFacts.push(['Завдання', details.goal]);
  if (details.route) mainFacts.push(['Спосіб запису', details.route]);
  mainFacts.push(['Орієнтир', details.quote]);
  const facts = [...mainFacts];
  if (details.explanation) facts.push(['Що уточнимо', details.explanation]);
  if (details.options.length) facts.push(['До обговорення', details.options.join(' · ')]);
  const separately = [
    addOnNames[details.key],
    details.options.some(option => option !== optionNames.launch) ? 'обсяг, вартість і виконавця додаткових робіт' : ''
  ].filter(Boolean).join(' · ');
  if (separately) facts.push(['Оцінюємо окремо', separately]);

  byId('draft-facts').replaceChildren(...facts.map(([label, content]) => {
    const row = document.createElement('div');
    const heading = document.createElement('dt');
    const description = document.createElement('dd');
    heading.textContent = label;
    description.textContent = content;
    row.append(heading, description);
    return row;
  }));

  const draft = [
    'Вітаю, Анастасіє! Хочу обговорити проєкт.',
    ...mainFacts.map(([label, content]) => label + ': ' + content),
    ...(details.draftNote ? [details.draftNote] : []),
    ...(details.options.length ? ['Хочу додатково обговорити: ' + details.options.join(' · ') + '.'] : []),
    'Підкажіть, будь ласка, що потрібно для оцінки вартості й термінів?'
  ].join('\n');
  byId('draft').value = draft;
  byId('telegram-draft').href = chatUrl + '?text=' + encodeURIComponent(draft);
  byId('copy-status').textContent = '';
  openStep('review', true);
}

function resetBrief() {
  format.value = '';
  selectedExample = '';
  bookingModel.value = 'request';
  for (const input of [...planOptions, ...storeOptions]) input.checked = false;
  updateBookingOffer();
  startBrief('', '');
  byId('draft-facts').replaceChildren();
  byId('draft').value = '';
  byId('telegram-draft').href = chatUrl;
  byId('copy-status').textContent = '';
  byId('reset-status').textContent = 'Вибір скинуто. Можна зібрати нову чернетку.';
  byId('choice-title').focus();
}

async function copyDraft() {
  const draft = byId('draft');
  const status = byId('copy-status');
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Текст скопійовано.';
  } catch {
    draft.focus();
    draft.select();
    draft.setSelectionRange(0, draft.value.length);
    status.textContent = 'Текст виділено. Скопіюйте його через меню або Ctrl+C.';
  }
}

const initialProject = locationProject();
selectProject(initialProject?.id || 'booking');
if (initialProject) requestAnimationFrame(() => initialProject.scrollIntoView());

window.addEventListener('hashchange', () => {
  const project = locationProject();
  if (!project) return;
  const wasHidden = project.hidden;
  selectProject(project.id);
  if (wasHidden) project.scrollIntoView();
  focusProject(project);
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const project = projects.get(link.hash.slice(1));
  if (project) {
    selectProject(project.id);
    if (window.location.hash === link.hash) focusProject(project);
  }
  if (link.hasAttribute('data-brief')) startBrief(link.dataset.brief, link.dataset.example);
  if (link.hasAttribute('data-launch')) {
    planOptions.find(input => input.value === 'launch').checked = true;
    updateSelection();
    openStep('choice');
  }
});

bookingModel.addEventListener('change', () => {
  updateBookingOffer();
  updateSelection();
});
for (const option of storeOptions) option.addEventListener('change', updateSelection);
format.addEventListener('change', () => {
  if (examples[selectedExample]?.format !== format.value) selectedExample = '';
  updateSelection();
  openFormatPicker(true);
});
byId('change-format').addEventListener('click', () => {
  openFormatPicker(true);
  format.focus();
});
byId('review-draft').addEventListener('click', displayDraft);
byId('edit-draft').addEventListener('click', () => openStep('choice', true));
byId('copy-draft').addEventListener('click', copyDraft);
for (const reset of findAll('[data-reset]')) reset.addEventListener('click', resetBrief);
openFormatPicker(true);

function animateUpdate(element) {
  if (motionPreference.matches || !element.animate) return;
  for (const animation of element.getAnimations()) animation.cancel();
  element.animate([{ opacity: .58, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], {
    duration: 240, easing: 'ease-out'
  });
}

byId('booking-demo').addEventListener('change', () => {
  const service = byId('demo-service').value;
  const time = find('input[name="demo-time"]:checked').value;
  const output = byId('booking-example');
  output.textContent = 'Запит · ' + service + ' · ' + time;
  animateUpdate(output);
});

const ringScales = { 16: .9, 17: 1, 18: 1.1, unknown: 1 };
byId('landing-demo').addEventListener('change', () => {
  const size = find('input[name="ring-size"]:checked').value;
  const request = byId('ring-request');
  request.textContent = size === 'unknown'
    ? 'Вітаю! Підкажіть, як обрати розмір каблучки «Лотос»?'
    : 'Вітаю! Чи є каблучка «Лотос» у розмірі ' + size + '?';
  byId('ring-outline').style.setProperty('--ring-scale', ringScales[size]);
  animateUpdate(request);
});

const money = new Intl.NumberFormat('uk-UA');
const plurals = new Intl.PluralRules('uk-UA');
const itemForms = { one: 'товар', few: 'товари', many: 'товарів', other: 'товару' };
const cart = new Map([
  ['cream', { name: 'Крем для обличчя', price: 420, amount: 0 }],
  ['oil', { name: 'Олія для тіла', price: 360, amount: 0 }]
]);

function renderBasket() {
  let count = 0;
  let cost = 0;
  const items = [];
  for (const [id, item] of cart) {
    if (!item.amount) continue;
    count += item.amount;
    cost += item.price * item.amount;
    const row = document.createElement('li');
    const title = document.createElement('span');
    const remove = document.createElement('button');
    title.textContent = item.name + ' × ' + item.amount;
    remove.type = 'button';
    remove.className = 'text-link';
    remove.dataset.remove = id;
    remove.textContent = 'Відняти 1';
    remove.setAttribute('aria-label', 'Відняти 1: ' + item.name);
    row.append(title, remove);
    items.push(row);
  }
  byId('cart-total').textContent = count + ' ' + itemForms[plurals.select(count)] + ' · ' + money.format(cost) + ' грн';
  byId('cart-items').replaceChildren(...items);
  byId('cart-clear').disabled = count === 0;
}

const productButtons = findAll('[data-product]');
for (const button of productButtons) {
  button.addEventListener('click', () => {
    cart.get(button.dataset.product).amount += 1;
    renderBasket();
  });
}
byId('cart-items').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const product = button.dataset.remove;
  cart.get(product).amount -= 1;
  renderBasket();
  (find('[data-remove="' + product + '"]') || find('[data-product="' + product + '"]')).focus({ preventScroll: true });
});
byId('cart-clear').addEventListener('click', () => {
  for (const item of cart.values()) item.amount = 0;
  renderBasket();
  productButtons[0].focus({ preventScroll: true });
});

const palette = find('.palette');
const paletteButtons = findAll('.palette button');
const portraitPanel = find('.portrait-panel');
const portraitMark = find('.portrait-mark');
const hero = find('.hero');
palette.addEventListener('click', event => {
  const button = event.target.closest('button[data-palette]');
  if (!button) return;
  document.body.dataset.palette = button.dataset.palette;
  for (const swatch of paletteButtons) swatch.setAttribute('aria-pressed', String(swatch === button));
  animateUpdate(portraitMark);
});
let portraitFrame = 0;
function resetPortrait() {
  cancelAnimationFrame(portraitFrame);
  portraitPanel.style.removeProperty('--drift-x');
  portraitPanel.style.removeProperty('--drift-y');
}
hero.addEventListener('pointermove', event => {
  if (motionPreference.matches || event.pointerType !== 'mouse') return;
  cancelAnimationFrame(portraitFrame);
  portraitFrame = requestAnimationFrame(() => {
    const bounds = hero.getBoundingClientRect();
    portraitPanel.style.setProperty('--drift-x', ((event.clientX - bounds.left) / bounds.width - .5) * 14 + 'px');
    portraitPanel.style.setProperty('--drift-y', ((event.clientY - bounds.top) / bounds.height - .5) * 14 + 'px');
  });
});
hero.addEventListener('pointerleave', resetPortrait);
motionPreference.addEventListener('change', resetPortrait);

const player = byId('player');
const video = player.querySelector('video');
let lastFilm;
for (const link of findAll('[data-film]')) {
  if (typeof player.showModal !== 'function') break;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lastFilm = link;
    byId('player-title').textContent = link.querySelector('small').textContent;
    byId('player-file').href = link.getAttribute('href');
    video.src = link.getAttribute('href');
    player.showModal();
    video.play().catch(() => {});
  });
}
byId('player-close').addEventListener('click', () => player.close());
player.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
  lastFilm?.focus({ preventScroll: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) video.pause();
});

for (const element of findAll('[data-enhance]')) setVisible(element, true);
setVisible(palette, true);
