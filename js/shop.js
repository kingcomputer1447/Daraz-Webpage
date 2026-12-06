/* shop.js – product listing: search, category, price filter, sort */
const PAGE = 24;
const state = { cat: 'all', q: '', sort: 'featured', min: '', max: '', limit: PAGE };
const cats = () => DB.get('categories'), prods = () => DB.get('products');

function renderCats() {
  const p = prods();
  $('catList').innerHTML = `<button class="fcat ${state.cat === 'all' ? 'active' : ''}" data-c="all">${ic('grid', 17)}All products<span class="n">${p.length}</span></button>` +
    cats().map(c => `<button class="fcat ${state.cat === c.id ? 'active' : ''}" data-c="${c.id}">${ic(CAT_ICON[c.name] || 'tag', 17)}<span class="clamp-2">${esc(c.name)}</span><span class="n">${p.filter(x => x.category === c.id).length}</span></button>`).join('');
  $('catList').querySelectorAll('.fcat').forEach(b => b.onclick = () => { state.cat = b.dataset.c; state.limit = PAGE; update(); });
}

function filtered() {
  const q = state.q.toLowerCase(), min = Number(state.min) || 0, max = Number(state.max) || Infinity;
  const list = prods().filter(p => (state.cat === 'all' || p.category === state.cat) && (p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)) && p.price >= min && p.price <= max);
  if (state.sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (state.sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (state.sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title));
  else if (state.sort === 'deal') list.sort((a, b) => pct(b) - pct(a));
  return list;
}

function renderGrid() {
  const list = filtered(), shown = list.slice(0, state.limit);
  $('grid').innerHTML = list.length ? shown.map(productCard).join('') :
    `<div class="empty card" style="grid-column:1/-1">${ic('search', 44)}<h3>No products found</h3><p>Try another search, category or price range.</p><button class="btn btn-primary" onclick="resetFilters()">Clear filters</button></div>`;
  $('count').textContent = `Showing ${shown.length} of ${list.length} product${list.length === 1 ? '' : 's'}`;
  $('moreWrap').innerHTML = list.length > shown.length ? `<button class="btn btn-ghost btn-lg" onclick="state.limit+=PAGE;renderGrid()">Load ${Math.min(PAGE, list.length - shown.length)} more</button>` : '';
  const cur = cats().find(c => c.id === state.cat);
  $('shopTitle').textContent = cur ? cur.name : (state.q ? `Results for “${state.q}”` : 'All products');
}

function update() { renderCats(); renderGrid(); }
window.resetFilters = () => { Object.assign(state, { cat: 'all', q: '', min: '', max: '', limit: PAGE }); $('searchIn').value = ''; $('minP').value = ''; $('maxP').value = ''; const n = $('navSearchInput'); if (n) n.value = ''; update(); };
window.applySearch = (q, c) => { state.q = q; state.cat = c || 'all'; state.limit = PAGE; $('searchIn').value = q; update(); $('grid').scrollIntoView({ behavior: 'smooth', block: 'start' }); };

document.addEventListener('DOMContentLoaded', () => {
  const sp = new URLSearchParams(location.search);
  state.q = sp.get('q') || '';
  if (cats().some(c => c.id === sp.get('cat'))) state.cat = sp.get('cat');
  if (['deal', 'low', 'high', 'az'].includes(sp.get('sort'))) { state.sort = sp.get('sort'); $('sortSel').value = state.sort; }
  $('searchIn').value = state.q;
  const n = $('navSearchInput'); if (n) n.value = state.q;
  const nc = $('navCat'); if (nc) nc.value = state.cat;
  update();
  $('searchIn').addEventListener('input', e => { state.q = e.target.value.trim(); state.limit = PAGE; renderGrid(); });
  $('sortSel').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });
  ['minP', 'maxP'].forEach(id => $(id).addEventListener('input', () => { state.min = $('minP').value; state.max = $('maxP').value; state.limit = PAGE; renderGrid(); }));
  $('filterToggle').addEventListener('click', () => $('filters').classList.toggle('show'));
});
