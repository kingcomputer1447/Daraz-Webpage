/* home.js – landing page sections */
(function () {
  const prods = DB.get('products'), cats = DB.get('categories');
  const by = id => prods.find(p => p.id === id);

  /* hero mosaic */
  const mos = [by('PRD-1'), by('PRD-27'), by('PRD-7')].filter(Boolean);
  $('mosaic').innerHTML = mos.map(p => `<a class="m" href="shop.html?q=${encodeURIComponent(p.title.split(' ')[0])}">${imgTag(p.image, p.title)}<span class="tagp">${esc(p.title)}<b>${money(p.price)}</b></span></a>`).join('');

  /* categories */
  $('catTiles').innerHTML = cats.map(c => {
    const n = prods.filter(p => p.category === c.id).length;
    return `<a class="ctile" href="shop.html?cat=${c.id}"><div class="ci">${ic(CAT_ICON[c.name] || 'tag', 24)}</div>${esc(c.name)}<small>${n} item${n === 1 ? '' : 's'}</small></a>`;
  }).join('');

  /* deals + picks */
  const deals = prods.filter(p => pct(p) > 0).sort((a, b) => pct(b) - pct(a)).slice(0, 4);
  $('dealGrid').innerHTML = deals.map(productCard).join('');
  const dealIds = new Set(deals.map(p => p.id));
  $('pickGrid').innerHTML = prods.filter(p => !dealIds.has(p.id)).slice(0, 8).map(productCard).join('');

  /* promo images */
  const h = by('PRD-11'), c = by('PRD-10');
  if (h) $('promoImgA').innerHTML = imgTag(h.image, h.title);
  if (c) $('promoImgB').innerHTML = imgTag(c.image, c.title);

  /* call to action for signed-in visitors */
  const u = getUser();
  if (u) {
    $('ctaTitle').textContent = 'Welcome back, ' + u.name.split(' ')[0] + '!';
    $('ctaText').textContent = 'Pick up where you left off and find something new today.';
    const s = $('ctaSignup'); if (s) s.remove();
  }
})();
