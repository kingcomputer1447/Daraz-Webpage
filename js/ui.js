/* ui.js – daraz shell: navbar, drawer, footer, toasts, modals, dropdowns, route guards */
(function () {
  const body = document.body;
  const root = body.dataset.root || '';
  const page = body.dataset.page || '';
  const role = body.dataset.role || '';
  const user = getUser();

  /* route guards */
  if (role === 'customer' && !user) location.replace(root + 'login.html');
  if (role === 'admin' && (!user || user.role !== 'admin')) location.replace(root + 'login.html');

  /* ---------- toasts ---------- */
  window.toast = (msg, type = 'success') => {
    let box = $('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'toast t-' + type;
    el.setAttribute('role', 'status');
    el.innerHTML = ic(type === 'success' ? 'check' : 'info', 18) + '<span>' + esc(msg) + '</span>';
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2800);
  };

  /* ---------- modals ---------- */
  window.openModal = id => { $(id).classList.add('open'); body.classList.add('noscroll'); };
  window.closeModal = m => {
    (typeof m === 'string' ? $(m) : m).classList.remove('open');
    if (!document.querySelector('.modal.open')) body.classList.remove('noscroll');
  };

  /* ---------- session ---------- */
  window.logout = () => { DB.remove('currentUser'); location.href = root + 'index.html'; };
  window.refreshBadge = () => {
    const b = $('cartBadge'); if (!b) return;
    const n = cartCount(); b.textContent = n > 99 ? '99+' : n; b.hidden = !n;
  };

  /* ---------- global click handling: dropdowns, modal close, drawer ---------- */
  document.addEventListener('click', e => {
    const dd = e.target.closest('[data-dd]');
    document.querySelectorAll('.dd.open').forEach(d => { if (!dd || d !== dd.closest('.dd')) d.classList.remove('open'); });
    if (dd) dd.closest('.dd').classList.toggle('open');
    const cl = e.target.closest('[data-close]');
    if (cl) closeModal(cl.closest('.modal'));
    if (e.target.classList && e.target.classList.contains('modal') && !e.target.hasAttribute('data-static')) closeModal(e.target);
    if (e.target.closest('[data-drawer]')) body.classList.toggle('drawer-open');
    if (e.target.closest('[data-theme-toggle]')) toggleTheme();
    if (e.target.classList && e.target.classList.contains('scrim')) body.classList.remove('drawer-open');
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal.open:not([data-static])').forEach(closeModal);
    body.classList.remove('drawer-open');
  });

  /* ---------- navbar ---------- */
  function navbar() {
    const cats = DB.get('categories');
    const first = user ? esc(user.name.split(' ')[0]) : '';
    const on = (...p) => p.includes(page) ? 'active' : '';
    const links = [
      ['index.html', 'Home', on('home')],
      ['shop.html', 'Shop', on('shop')],
      ['about.html', 'About', on('about')],
      ['contact.html', 'Contact', on('contact')]
    ];
    if (user && user.role === 'customer') links.push(['my-orders.html', 'My orders', on('orders')]);
    if (user && user.role === 'admin') links.push(['admin/dashboard.html', 'Admin', page.startsWith('admin') ? 'active' : '']);

    const account = user
      ? `<div class="dd dd-right"><button class="hbtn" data-dd aria-haspopup="true">${ic('user', 22)}<span class="hl"><small>Hello,</small>${first} ${ic('chevd', 14)}</span></button>
          <div class="dd-menu">
            ${user.role === 'admin' ? `<a href="${root}admin/dashboard.html">${ic('gauge')}Admin dashboard</a>` : `<a href="${root}my-orders.html">${ic('box')}My orders</a>`}
            <button class="danger" onclick="logout()">${ic('logout')}Log out</button>
          </div></div>`
      : `<a class="hbtn" href="${root}login.html">${ic('user', 22)}<span class="hl"><small>Welcome</small>Log in</span></a><a class="btn btn-primary btn-sm hide-sm" href="${root}signup.html">Sign up</a>`;

    $('nav').innerHTML = `
    <div class="announce"><div class="wrap"><span>${ic('truck', 15)} Free delivery on orders over Rs. 5,000</span><span class="hide-sm">Cash on delivery &middot; 7-day easy returns</span></div></div>
    <header class="site-header">
      <div class="wrap hdr-main">
        <button class="hbtn burger" data-drawer aria-label="Open menu">${ic('menu', 24)}</button>
        <a class="brand" href="${root}index.html" aria-label="daraz home"><img class="logo-light" src="${root}assets/logo.svg" alt="daraz" height="34"><img class="logo-dark" src="${root}assets/logo-light.svg" alt="daraz" height="34"></a>
        <form class="hsearch" id="navSearch" role="search">
          <select id="navCat" aria-label="Category"><option value="all">All</option>${cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
          <input id="navSearchInput" placeholder="Search for products, brands and more" aria-label="Search products" autocomplete="off">
          <button type="submit" aria-label="Search">${ic('search', 20)}</button>
        </form>
        <div class="hact"><button class="hbtn theme-btn" data-theme-toggle aria-label="Switch between light and dark theme" title="Light / dark theme"><i data-i="moon" data-s="22" class="i-moon"></i><i data-i="sun" data-s="22" class="i-sun"></i></button>${account}
          <a class="hbtn" href="${root}cart.html" aria-label="Cart">${ic('cart', 24)}<span class="badge-n" id="cartBadge" hidden>0</span><span class="hl hide-sm"><small>My</small>Cart</span></a>
        </div>
      </div>
      <nav class="wrap hdr-nav" aria-label="Main">
        <div class="dd"><button data-dd>${ic('grid', 16)} Categories ${ic('chevd', 14)}</button>
          <div class="dd-menu">${cats.map(c => `<a href="${root}shop.html?cat=${c.id}">${ic(CAT_ICON[c.name] || 'tag', 17)}${esc(c.name)}</a>`).join('')}</div></div>
        ${links.map(([h, t, a]) => `<a class="${a}" href="${root}${h}">${t}</a>`).join('')}
        <span class="nav-note">${ic('gift', 16)} New deals every day</span>
      </nav>
    </header>
    <div class="scrim"></div>
    <aside class="drawer" aria-label="Menu">
      <div class="drawer-head"><img class="logo-light" src="${root}assets/logo.svg" alt="daraz" height="30"><img class="logo-dark" src="${root}assets/logo-light.svg" alt="daraz" height="30"><button class="hbtn" data-drawer aria-label="Close menu">${ic('x', 22)}</button></div>
      <div class="drawer-body">
        ${links.map(([h, t, a]) => `<a class="${a}" href="${root}${h}">${t}</a>`).join('')}
        <h6>Categories</h6>
        ${cats.map(c => `<a href="${root}shop.html?cat=${c.id}">${ic(CAT_ICON[c.name] || 'tag', 17)}${esc(c.name)}</a>`).join('')}
        <h6>Account</h6>
        ${user ? `<button onclick="logout()">${ic('logout', 17)}Log out</button>` : `<a href="${root}login.html">Log in</a><a href="${root}signup.html">Sign up</a>`}
      </div>
    </aside>`;

    $('navSearch').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('navSearchInput').value.trim(), c = $('navCat').value;
      if (page === 'shop' && window.applySearch) window.applySearch(q, c);
      else location.href = `${root}shop.html?q=${encodeURIComponent(q)}${c !== 'all' ? '&cat=' + c : ''}`;
    });
    refreshBadge();
  }

  /* ---------- footer ---------- */
  function footer() {
    const f = $('foot'); if (!f) return;
    const cats = DB.get('categories').slice(0, 6);
    f.innerHTML = `<footer class="site-footer"><div class="wrap foot-grid">
      <div><img src="${root}assets/logo-light.svg" alt="daraz" height="34"><p>Your everyday marketplace. Honest prices, cash on delivery and orders you can follow from checkout to your door.</p></div>
      <div><h6>Shop</h6>${cats.map(c => `<a href="${root}shop.html?cat=${c.id}">${esc(c.name)}</a>`).join('')}</div>
      <div><h6>Company</h6><a href="${root}about.html">About daraz</a><a href="${root}contact.html">Contact us</a><a href="${root}my-orders.html">Track an order</a><a href="${root}cart.html">Your cart</a></div>
      <div><h6>Get in touch</h6><span>${ic('mail', 16)} hello@daraz.example</span><span>${ic('pin', 16)} Lahore, Pakistan</span><span>${ic('clock', 16)} Mon–Sat, 10am–8pm</span></div>
    </div><div class="wrap foot-base"><span>&copy; ${new Date().getFullYear()} daraz. All rights reserved.</span><span>Demo store &middot; data is saved in your browser only</span></div></footer>`;
  }

  /* ---------- admin sidebar ---------- */
  function adminSide() {
    const s = $('adminSide'); if (!s) return;
    const L = [['dashboard', 'gauge', 'Dashboard'], ['products', 'box', 'Products'], ['categories', 'tag', 'Categories'], ['orders', 'receipt', 'Orders']];
    const cur = page.replace('admin-', '');
    s.outerHTML = `<aside class="aside">${L.map(([p, i, t]) => `<a class="alink ${cur === p ? 'active' : ''}" href="${p}.html">${ic(i, 19)}${t}</a>`).join('')}<a class="alink" href="../index.html">${ic('store', 19)}View store</a></aside>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if ($('nav')) navbar();
    footer(); adminSide(); hydrateIcons();
  });
})();
