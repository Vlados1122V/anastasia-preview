import { animate, measure, plainClick } from './dom.js';

const section = document.querySelector('[data-works]');
if (section) {
  const links = [...section.querySelectorAll('[data-case]')];
  const projects = [...section.querySelectorAll('[data-project]')];
  const aliases = new Map(projects.map((project, index) => [project.id, index]));
  const toolbar = section.querySelector('[data-case-arrows]');
  const status = section.querySelector('[data-case-status]');
  const navigation = section.querySelector('.task-nav');
  let chosen = 0;
  let useHash = true;

  function selectProject(index, userSelected = false) {
    chosen = (index + projects.length) % projects.length;
    for (const [i, project] of projects.entries()) {
      project.hidden = i !== chosen;
      if (i === chosen) links[i].setAttribute('aria-current', 'true');
      else links[i].removeAttribute('aria-current');
    }
    const project = projects[chosen];
    const title = project.querySelector('h3').textContent;
    status.textContent = String(chosen + 1).padStart(2, '0') + ' / ' + String(projects.length).padStart(2, '0') + ' · ' + title;
    if (userSelected) {
      animate(project, 12, 360);
      measure('case_select', project.dataset.project);
    }
  }

  const indexFromHash = () => aliases.get(location.hash.slice(1));
  const initial = indexFromHash();
  selectProject(initial ?? 0);
  toolbar.hidden = false;
  if (initial !== undefined) requestAnimationFrame(() => projects[initial].scrollIntoView());

  navigation.addEventListener('keydown', event => {
    const link = event.target.closest('[data-case]');
    if (!link) return;
    const directions = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const step = directions[event.key];
    if (step === undefined && event.key !== 'Home' && event.key !== 'End') return;
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? projects.length - 1 : links.indexOf(link) + step;
    event.preventDefault();
    selectProject(index, true);
    links[chosen].focus({ preventScroll: true });
  });

  toolbar.addEventListener('click', event => {
    const button = event.target.closest('[data-case-step]');
    if (!button) return;
    selectProject(chosen + Number(button.dataset.caseStep), true);
  });

  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || !plainClick(event)) return;
    const index = aliases.get(anchor.hash.slice(1));
    if (index === undefined) return;
    if (anchor.hasAttribute('data-case')) {
      event.preventDefault();
      selectProject(index, true);
      return;
    }
    selectProject(index, true);
    if (anchor.hash === location.hash) projects[index].scrollIntoView();
    useHash = false;
    requestAnimationFrame(() => {
      projects[index].querySelector('h3').focus({ preventScroll: true });
      useHash = true;
    });
  });
  addEventListener('hashchange', () => {
    const index = indexFromHash();
    if (index === undefined || !useHash) return;
    selectProject(index);
    projects[index].scrollIntoView();
  });
}

const booking = document.querySelector('[data-booking-options]');
if (booking) {
  const options = JSON.parse(booking.dataset.bookingOptions);
  const select = booking.querySelector('select');
  select.addEventListener('change', () => {
    const model = select.value;
    const data = options[model];
    const project = booking.closest('[data-project]');
    booking.querySelector('[data-booking-scope]').textContent = data.scope;
    project.querySelector('[data-work-price]').textContent = data.price;
    document.dispatchEvent(new CustomEvent('brief:route-option', { detail: { model } }));
  });
  booking.hidden = false;
}

const ring = document.querySelector('[data-ring-demo]');
if (ring) {
  const config = JSON.parse(ring.dataset.ringDemo);
  const drawing = ring.querySelector('[data-ring-drawing]');
  const output = ring.querySelector('[data-ring-output]');
  const scales = { '16': 0.9, '17': 1, '18': 1.1, unknown: 1 };
  ring.addEventListener('change', () => {
    const size = ring.querySelector('input:checked').value;
    output.textContent = size === 'unknown' ? config.unsized : config.sized.replace('{size}', size);
    const scale = scales[size];
    drawing.setAttribute('transform', 'translate(52 42) scale(' + scale + ') translate(-52 -42)');
    animate(output);
  });
  for (const control of ring.querySelectorAll('[data-demo-controls]')) control.hidden = false;
}

const cart = document.querySelector('[data-cart-demo]');
if (cart) {
  const { items, remove, plurals } = JSON.parse(cart.dataset.cartDemo);
  const quantity = Object.fromEntries(Object.keys(items).map(id => [id, 0]));
  const list = cart.querySelector('[data-cart-items]');
  const total = cart.querySelector('[data-cart-total]');
  const clear = cart.querySelector('[data-cart-clear]');
  const uk = document.documentElement.lang === 'uk';
  const locale = uk ? 'uk-UA' : 'en-GB';
  const numbers = new Intl.NumberFormat(locale);
  const plural = new Intl.PluralRules(locale);
  const currency = amount => uk ? numbers.format(amount) + '\u00a0грн' : 'UAH\u00a0' + numbers.format(amount);
  const buttons = [...cart.querySelectorAll('[data-product]')];

  function render() {
    const active = Object.keys(items).filter(id => quantity[id] > 0);
    const count = active.reduce((sum, id) => sum + quantity[id], 0);
    const cost = active.reduce((sum, id) => sum + quantity[id] * items[id].price, 0);
    total.textContent = count + ' ' + plurals[plural.select(count)] + ' · ' + currency(cost);
    list.replaceChildren(...active.map(id => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = items[id].name + ' × ' + quantity[id];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'text-link';
      button.dataset.remove = id;
      button.textContent = remove;
      button.setAttribute('aria-label', remove + ': ' + items[id].name);
      row.append(name, button);
      return row;
    }));
    clear.disabled = count === 0;
  }
  cart.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === clear) {
      for (const id of Object.keys(quantity)) quantity[id] = 0;
      render();
      buttons[0].focus();
      return;
    }
    if (button.dataset.product) {
      quantity[button.dataset.product]++;
      render();
    }
    if (button.dataset.remove) {
      const id = button.dataset.remove;
      quantity[id]--;
      render();
      (list.querySelector('[data-remove="' + id + '"]') || buttons.find(item => item.dataset.product === id)).focus();
    }
  });
  for (const control of cart.querySelectorAll('[data-demo-controls]')) control.hidden = false;
  const extras = cart.closest('.demo-stack').querySelector('[data-store-options]');
  if (extras) extras.hidden = false;
}
