import { measure, plainClick } from './dom.js';

const brief = document.querySelector('[data-brief-config]');
if (brief) {
  const { t, service, selected, options, bookingModels, telegram } = JSON.parse(brief.dataset.briefConfig);
  const get = attr => brief.querySelector('[data-' + attr + ']');
  const controls = get('brief-controls');
  const format = get('format');
  const stage = get('stage');
  const draft = get('draft');
  const draftLink = get('draft-link');
  const fields = get('draft-facts');
  const status = get('copy-status');
  const plan = get('plan-options');
  const extraChecks = [...plan.querySelectorAll('[data-extra]')];
  const shopChecks = [...document.querySelectorAll('[data-store-extra]')];
  const uk = document.documentElement.lang === 'uk';
  const names = { melt: 'Melt', nymphaea: 'Nymphaea', diva: 'Diva Rituals' };
  const routeExamples = { zapis: 'melt', landing: 'nymphaea', shop: 'diva' };
  const initialExample = routeExamples[service] || '';
  let example = initialExample;
  let model = service === 'zapis' ? 'request' : '';

  function details() {
    const scenario = model ? bookingModels[model] : null;
    const quote = selected[format.value];
    const work = names[example];
    const outside = selected[scenario?.service || format.value].excluded;
    const extras = [...extraChecks, ...(format.value === 'shop' ? shopChecks : [])]
      .filter(check => check.checked).map(check => options[check.value]);
    return { scenario, quote, work, outside, extras };
  }

  function updateSelection() {
    const { scenario, quote, work, extras } = details();
    const summary = get('brief-selection');
    const price = document.createElement('strong');
    price.textContent = scenario?.price || quote.price;
    const line = document.createElement('p');
    line.textContent = [scenario?.title || quote.name, work, scenario?.label].filter(Boolean).join(' · ');
    const note = document.createElement('small');
    note.textContent = [scenario?.goal || quote.goal, extras.join(' · ')].filter(Boolean).join(' ');
    summary.replaceChildren(price, line, note);
  }

  function fitDraft() {
    if (CSS.supports('field-sizing: content') || draft.getClientRects().length === 0) return;
    draft.style.height = 'auto';
    const border = draft.offsetHeight - draft.clientHeight;
    draft.style.height = Math.ceil(draft.scrollHeight + border + 1) + 'px';
  }

  function showStep(review, focus = true) {
    get('brief-choice').hidden = review;
    get('brief-review').hidden = !review;
    if (review) fitDraft();
    if (focus) {
      const title = get(review ? 'review-title' : 'choice-title');
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'start' });
    }
  }

  function makeDraft() {
    const { scenario, quote, work, outside, extras } = details();
    const [formatLabel, goal, exampleLabel, budget, method, excluded, additions] = t.fields;
    const main = [[formatLabel, scenario?.title || quote.name]];
    if (!scenario) main.push([goal, quote.goal]);
    if (work) main.push([exampleLabel, work]);
    if (scenario) main.push([method, scenario.label]);
    main.push([budget, scenario?.price || quote.price]);
    const rows = [];
    if (outside) rows.push([excluded, outside]);
    if (extras.length) rows.push([additions, extras.join(' · ')]);
    get('review-overview').textContent = [scenario?.title || quote.name, scenario?.price || quote.price].join(' · ');
    fields.replaceChildren(...rows.map(([label, value]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      return row;
    }));
    const stageText = t.stages.find(([id]) => id === stage.value)?.[2];
    const content = [t.hello, ...main.map(parts => parts.join(': ')), stageText,
      extras.length ? additions + ': ' + extras.join(' · ') + '.' : '', t.close];
    draft.value = content.filter(Boolean).join('\n');
    fitDraft();
    const chat = new URL(telegram);
    chat.searchParams.set('text', draft.value);
    draftLink.href = chat.href;
    status.textContent = '';
  }

  function chooseFrom(link) {
    const choice = link.dataset.service;
    if (choice && Object.hasOwn(selected, choice)) {
      const previous = format.value;
      format.value = choice;
      example = Object.hasOwn(names, link.dataset.example) ? link.dataset.example : (choice === service ? initialExample : '');
      const workModel = link.hasAttribute('data-use-booking-model') ? document.querySelector('[data-booking-select]')?.value : '';
      const routeModel = link.hasAttribute('data-route-booking-cta') ? document.querySelector('[data-route-model]')?.value : '';
      const nextModel = [link.dataset.bookingModel, workModel, routeModel].find(id => Object.hasOwn(bookingModels, id));
      model = choice === 'zapis' ? (nextModel || (previous === choice && !link.hasAttribute('data-price-select') ? model : '') || 'request') : '';
      if (choice === 'audit' && !stage.value) stage.value = 'site';
    }
    if (link.hasAttribute('data-launch')) {
      extraChecks.find(check => check.value === 'launch').checked = true;
      plan.open = true;
    }
    get('reset-status').textContent = '';
    updateSelection();
    showStep(false, false);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#brief"]');
    if (!link || !plainClick(event)) return;
    if (link.hasAttribute('data-intent') || link.hasAttribute('data-service') || link.hasAttribute('data-launch')) chooseFrom(link);
  });
  document.addEventListener('brief:route-option', event => {
    const next = event.detail?.model;
    if (format.value !== 'zapis' || !Object.hasOwn(bookingModels, next)) return;
    model = next;
    updateSelection();
    if (!get('brief-review').hidden) makeDraft();
  });
  format.addEventListener('change', () => {
    example = '';
    model = '';
    if (format.value === 'audit' && !stage.value) stage.value = 'site';
    updateSelection();
    measure('brief_change', 'format');
    measure('contact_intent', 'brief');
  });
  stage.addEventListener('change', () => {
    measure('brief_change', 'stage');
    measure('contact_intent', 'brief');
  });
  for (const check of extraChecks) check.addEventListener('change', () => {
    updateSelection();
    measure('brief_change', 'extras');
    measure('contact_intent', 'brief');
  });
  for (const check of shopChecks) check.addEventListener('change', () => {
    updateSelection();
    if (!get('brief-review').hidden) makeDraft();
  });
  get('review').addEventListener('click', () => {
    makeDraft();
    showStep(true);
  });
  get('edit').addEventListener('click', () => showStep(false));
  addEventListener('resize', fitDraft);

  function manual(input, note) {
    input.focus();
    input.select();
    input.setSelectionRange(0, input.value.length);
    note.textContent = t.fallback;
  }

  get('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = t.copied;
      measure('draft_copy', 'copied');
      measure('contact_intent', 'draft');
    } catch {
      manual(draft, status);
    }
  });
  get('save').addEventListener('click', () => {
    let url;
    try {
      const anchor = document.createElement('a');
      if (!('download' in anchor)) throw new Error('Downloads unsupported');
      url = URL.createObjectURL(new Blob(['\uFEFF', draft.value], { type: 'text/plain;charset=utf-8' }));
      anchor.href = url;
      anchor.download = uk ? 'anastasia-chernetka.txt' : 'anastasia-project-draft.txt';
      brief.append(anchor);
      anchor.click();
      anchor.remove();
      status.textContent = uk ? 'Файл підготовлено. Якщо завантаження не почалося, скопіюйте текст вручну.' : 'File prepared. If the download doesn’t start, copy the text manually.';
    } catch {
      manual(draft, status);
    } finally {
      if (url) setTimeout(() => URL.revokeObjectURL(url), 15000);
    }
  });

  const reserveCopy = get('reserve-copy');
  if (reserveCopy) {
    const wrapper = get('reserve-manual');
    const input = wrapper.querySelector('input');
    const reserveStatus = get('reserve-status');
    reserveCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(input.value);
        wrapper.hidden = true;
        reserveStatus.textContent = t.copied;
      } catch {
        wrapper.hidden = false;
        manual(input, reserveStatus);
      }
    });
    reserveCopy.hidden = false;
  }
  for (const button of brief.querySelectorAll('[data-brief-reset]')) {
    button.addEventListener('click', () => {
      format.value = service;
      stage.value = '';
      model = service === 'zapis' ? 'request' : '';
      example = initialExample;
      for (const bookingControl of document.querySelectorAll('[data-booking-select], [data-route-model]')) {
        bookingControl.value = 'request';
        bookingControl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      for (const check of [...extraChecks, ...shopChecks]) check.checked = false;
      plan.open = false;
      get('review-details').open = false;
      draft.value = '';
      draftLink.href = telegram;
      fields.replaceChildren();
      status.textContent = '';
      updateSelection();
      showStep(false);
      get('reset-status').textContent = t.resetDone;
    });
  }
  updateSelection();
  get('brief-fallback').hidden = true;
  controls.hidden = false;
}
