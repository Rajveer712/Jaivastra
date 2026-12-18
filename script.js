(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-toggle');
  const nav = $('.main-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Hero slider ---------- */
  const slides = $$('.hero-slide');
  if (slides.length > 1) {
    let current = slides.findIndex(s => s.classList.contains('active'));
    if (current < 0) current = 0;
    setInterval(() => {
      slides[current].classList.remove('active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('active');
    }, 5000);
  }

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  /* ---------- Cart ---------- */
  const STORAGE_KEY = 'jaivastra-cart';
  const money = n => `$${n.toFixed(2)}`;
  const loadCart = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  };
  let cart = loadCart();
  const saveCart = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));

  const drawer = $('#cartDrawer');
  const overlay = $('#cartOverlay');
  const itemsEl = $('#cartItems');
  const totalEl = $('#cartTotal');

  function renderCart() {
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    $$('.cart-count').forEach(el => el.textContent = count);

    if (!itemsEl) return;
    if (!cart.length) {
      itemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    } else {
      itemsEl.innerHTML = '';
      cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <div>
            <strong></strong><br>
            <small>Qty: ${item.qty} × ${money(item.price)}</small>
          </div>
          <button type="button">Remove</button>`;
        row.querySelector('strong').textContent = item.name;
        row.querySelector('button').addEventListener('click', () => removeItem(item.id));
        itemsEl.appendChild(row);
      });
    }
    const total = cart.reduce((sum, i) => sum + i.qty * i.price, 0);
    if (totalEl) totalEl.textContent = money(total);
  }

  function addToCart({ id, name, price }) {
    const existing = cart.find(i => i.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, name, price: Number(price), qty: 1 });
    saveCart();
    renderCart();
    showToast(`${name} added to cart`);
  }

  function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
  }

  function openCart() {
    drawer?.classList.add('open');
    overlay?.classList.add('show');
    drawer?.setAttribute('aria-hidden', 'false');
  }
  function closeCart() {
    drawer?.classList.remove('open');
    overlay?.classList.remove('show');
    drawer?.setAttribute('aria-hidden', 'true');
  }

  $$('[data-open-cart]').forEach(btn => btn.addEventListener('click', openCart));
  $('.cart-close')?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });

  $('#checkoutBtn')?.addEventListener('click', () => {
    if (!cart.length) return showToast('Your cart is empty');
    showToast('Checkout is not connected in this demo');
  });

  /* ---------- Search ---------- */
  const searchForm = $('#searchForm');
  searchForm?.addEventListener('submit', e => {
    e.preventDefault();
    const q = $('#searchInput').value.trim();
    if (!q) return showToast('Please enter a search term');
    window.location.href = `Product.html?q=${encodeURIComponent(q)}`;
  });

  /* ---------- Public API for product pages ---------- */
  window.Jaivastra = { addToCart, showToast, openCart };

  renderCart();
})();