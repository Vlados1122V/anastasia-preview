(() => {
  'use strict';

  const page = document.querySelector('[data-route]');
  if (!page) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function reveal(element) {
    element.hidden = false;
    if (!reduceMotion.matches) {
      element.animate(
        [{ opacity: .84, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 220, easing: 'ease-out' },
      );
    }
  }

  function focusStep(element) {
    element.focus({ preventScroll: true });
    const rect = element.getBoundingClientRect();
    if (rect.top < 10 || rect.bottom > innerHeight - 10) {
      element.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }

  function booking() {
    const steps = page.querySelector('[data-booking-steps]');
    const pick = steps.querySelector('[data-booking-pick]');
    const result = steps.querySelector('[data-booking-result]');
    const message = result.querySelector('[data-booking-message]');
    const examplePrice = pick.querySelector('[data-example-service-price]');
    const selectedService = () => pick.querySelector('[name="melt-service"]:checked');

    function updateExamplePrice() {
      examplePrice.textContent = selectedService().dataset.examplePrice;
    }

    pick.addEventListener('change', (event) => {
      if (event.target.name === 'melt-service') updateExamplePrice();
    });

    pick.querySelector('[data-booking-show]').addEventListener('click', () => {
      const service = selectedService().dataset.label;
      const time = pick.querySelector('[name="melt-time"]:checked').value;
      message.textContent = service + ' · ' + time;
      pick.hidden = true;
      reveal(result);
      focusStep(result);
    });

    result.querySelector('[data-booking-back]').addEventListener('click', () => {
      result.hidden = true;
      reveal(pick);
      focusStep(selectedService());
    });
    updateExamplePrice();
    steps.hidden = false;

    const model = page.querySelector('[data-route-model]');
    const price = page.querySelector('[data-route-price]');
    const scope = page.querySelector('[data-route-scope]');
    const calls = page.querySelectorAll('[data-booking-model]');

    function updateModel() {
      const option = model.selectedOptions[0];
      if (!option) return;
      price.textContent = option.dataset.modelPrice;
      scope.textContent = option.dataset.modelScope;
      for (const call of calls) call.dataset.bookingModel = model.value;
    }

    model.addEventListener('change', () => {
      updateModel();
      document.dispatchEvent(new CustomEvent('brief:route-option', { detail: { model: model.value } }));
    });
    updateModel();
    model.closest('[data-booking-model-wrap]').hidden = false;
  }

  function landing() {
    const controls = page.querySelector('[data-ring-controls]');
    const result = page.querySelector('.rt-ring-result');
    const stock = result.querySelector('[data-ring-stock]');
    const question = result.querySelector('[data-ring-question]');

    function updateRing() {
      const selected = controls.querySelector('input:checked');
      stock.textContent = selected.dataset.stock;
      stock.closest('.rt-availability').dataset.stockState = selected.dataset.stockState;
      question.textContent = selected.dataset.question;
    }

    controls.addEventListener('change', updateRing);
    updateRing();
    controls.hidden = false;
  }

  function shop() {
    const store = page.querySelector('[data-shop]');
    const status = store.querySelector('[data-shop-status]');
    const filters = [...store.querySelectorAll('[data-shop-filter]')];
    const emptyFavourites = store.querySelector('[data-shop-empty]');
    const count = store.querySelector('[data-shop-count]');
    const clear = store.querySelector('[data-cart-clear]');
    const emptyCart = store.querySelector('[data-cart-empty]');
    const cartTotal = store.querySelector('[data-cart-total]');
    const cartTitle = store.querySelector('#rt-cart-title');
    const formatter = new Intl.NumberFormat(page.lang === 'uk' ? 'uk-UA' : 'en-GB');
    const stockLimit = 9;
    let filter = 'all';

    const items = [...store.querySelectorAll('[data-shop-item]')].map((article) => {
      const { shopItem, category, amount, name } = article.dataset;
      const row = store.querySelector('[data-cart-row="' + shopItem + '"]');
      return {
        article, row, category, name,
        amount: Number(amount),
        favoured: false,
        qty: 0,
        add: article.querySelector('[data-shop-add]'),
        heart: article.querySelector('[data-shop-save]'),
        quantity: row.querySelector('[data-cart-quantity]'),
        lineTotal: row.querySelector('[data-cart-line-total]'),
        adjust: [...row.querySelectorAll('[data-cart-adjust]')],
      };
    });

    function money(value) {
      const amount = formatter.format(value);
      return page.lang === 'uk' ? amount + '\u00a0грн' : 'UAH\u00a0' + amount;
    }

    function updateFilter() {
      for (const button of filters) {
        button.setAttribute('aria-pressed', String(button.dataset.shopFilter === filter));
      }
      let hasMatches = false;
      for (const item of items) {
        const matches = filter === 'all' || item.category === filter || (filter === 'favourites' && item.favoured);
        item.article.hidden = !matches;
        hasMatches ||= matches;
      }
      emptyFavourites.hidden = hasMatches;
    }

    function updateCart() {
      let totalQuantity = 0;
      let totalAmount = 0;
      for (const item of items) {
        item.row.hidden = item.qty === 0;
        item.quantity.textContent = item.qty;
        item.lineTotal.textContent = money(item.amount * item.qty);
        const atLimit = String(item.qty === stockLimit);
        item.add.setAttribute('aria-disabled', atLimit);
        item.adjust[1].setAttribute('aria-disabled', atLimit);
        totalQuantity += item.qty;
        totalAmount += item.amount * item.qty;
      }

      count.textContent = totalQuantity;
      cartTotal.textContent = money(totalAmount);
      clear.disabled = totalQuantity === 0;
      emptyCart.hidden = totalQuantity > 0;
      return money(totalAmount);
    }

    function adjustItem(item, by, source) {
      const candidate = item.qty + by;
      if (candidate > stockLimit) {
        status.textContent = store.dataset.limit;
        return;
      }
      if (candidate < 0) return;
      item.qty = candidate;
      const total = updateCart();
      const prefix = by > 0 ? store.dataset.added : store.dataset.updated;
      status.textContent = prefix + ' ' + item.name + ' × ' + item.qty + ' · ' + total;
      if (!candidate && item.row.contains(source)) focusStep(cartTitle);
    }

    for (const button of filters) {
      button.addEventListener('click', () => {
        filter = button.dataset.shopFilter;
        updateFilter();
      });
    }
    for (const item of items) {
      item.heart.addEventListener('click', () => {
        item.favoured = !item.favoured;
        item.heart.setAttribute('aria-pressed', String(item.favoured));
        updateFilter();
        if (item.article.hidden) {
          focusStep(filters.find((button) => button.dataset.shopFilter === filter));
        }
        status.textContent = (item.favoured ? store.dataset.saved : store.dataset.unsaved) + ' · ' + item.name;
      });
      item.add.addEventListener('click', () => adjustItem(item, 1, item.add));
      for (const button of item.adjust) {
        button.addEventListener('click', () => adjustItem(item, Number(button.dataset.cartAdjust), button));
      }
    }

    clear.addEventListener('click', () => {
      for (const item of items) item.qty = 0;
      updateCart();
      focusStep(cartTitle);
      status.textContent = store.dataset.cleared;
    });

    updateFilter();
    updateCart();
    for (const element of store.querySelectorAll('[data-shop-controls]')) element.hidden = false;
  }

  if (page.dataset.route === 'zapis') booking();
  if (page.dataset.route === 'landing') landing();
  if (page.dataset.route === 'shop') shop();
})();
