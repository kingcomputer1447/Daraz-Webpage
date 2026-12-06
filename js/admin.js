/* admin.js – dashboard, categories, products, orders */
const apage = document.body.dataset.page;

function dashboard() {
  const o = DB.get('orders'), revenue = o.filter(x => x.status === 'Completed').reduce((s, x) => s + x.total, 0);
  const S = [
    ['Products', DB.get('products').length, 'box'], ['Categories', DB.get('categories').length, 'tag'],
    ['Customers', DB.get('users').filter(u => u.role === 'customer').length, 'users'], ['Total orders', o.length, 'receipt'],
    ['Pending orders', o.filter(x => x.status === 'Pending').length, 'hourglass'], ['Revenue (completed)', money(revenue), 'wallet']];
  $('stats').innerHTML = S.map(([t, n, i]) => `<div class="stat"><div class="vi">${ic(i, 24)}</div><div><div class="num">${n}</div><span>${t}</span></div></div>`).join('');
  const recent = o.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  $('recent').innerHTML = recent.length ? recent.map(x => `<tr><td class="fw">${esc(x.id)}</td><td>${esc(x.customerName)}</td><td>${new Date(x.date).toLocaleDateString()}</td><td>${money(x.total)}</td><td>${statusBadge(x.status)}</td></tr>`).join('')
    : `<tr><td colspan="5" class="center muted" style="padding:2rem">No orders yet.</td></tr>`;
}

/* ---- categories ---- */
function renderCats() {
  const c = DB.get('categories'), p = DB.get('products');
  $('catRows').innerHTML = c.length ? c.map(x => `<tr><td class="muted">${esc(x.id)}</td><td class="fw">${esc(x.name)}</td><td>${p.filter(y => y.category === x.id).length}</td>
    <td class="right nowrap"><button class="icon-btn" onclick="editCat('${x.id}')" aria-label="Edit">${ic('edit', 16)}</button> <button class="icon-btn danger" onclick="delCat('${x.id}')" aria-label="Delete">${ic('trash', 16)}</button></td></tr>`).join('')
    : `<tr><td colspan="4" class="center muted" style="padding:2rem">No categories yet. Add your first one.</td></tr>`;
}
function newCat() { $('catId').value = ''; $('catNameIn').value = ''; $('catTitle').textContent = 'Add category'; openModal('catModal'); $('catNameIn').focus(); }
function editCat(id) { const c = DB.get('categories').find(x => x.id === id); $('catId').value = id; $('catNameIn').value = c.name; $('catTitle').textContent = 'Edit category'; openModal('catModal'); }
function saveCat() {
  const name = $('catNameIn').value.trim(); if (!name) return toast('Category name is required', 'error');
  const list = DB.get('categories');
  if (list.some(c => c.name.toLowerCase() === name.toLowerCase() && c.id !== $('catId').value)) return toast('That category already exists', 'error');
  if ($('catId').value) list.find(c => c.id === $('catId').value).name = name; else list.push({ id: uid('CAT'), name });
  DB.set('categories', list); closeModal('catModal'); renderCats(); toast('Category saved');
}
function delCat(id) {
  if (DB.get('products').some(p => p.category === id)) return toast('Move or delete the products in this category first', 'warning');
  if (!confirm('Delete this category?')) return;
  DB.set('categories', DB.get('categories').filter(c => c.id !== id)); renderCats(); toast('Category deleted', 'info');
}

/* ---- products ---- */
let prodLimit = 50;
function renderProds() {
  const q = ($('prodSearch').value || '').toLowerCase();
  const all = DB.get('products').filter(x => !q || x.title.toLowerCase().includes(q) || x.id.toLowerCase().includes(q)), p = all.slice(0, prodLimit);
  $('prodCount').textContent = `Showing ${p.length} of ${all.length}`;
  $('prodMore').innerHTML = all.length > p.length ? '<button class="btn btn-ghost" style="margin:1rem" onclick="prodLimit+=50;renderProds()">Show 50 more</button>' : '';
  $('prodRows').innerHTML = p.length ? p.map(x => `<tr><td>${imgTag(x.image, '', 'thumb')}</td><td><div class="fw">${esc(x.title)}</div><small class="muted">${esc(x.id)}</small></td>
    <td>${esc(catName(x.category))}</td><td>${money(x.price)}${x.was ? `<span class="was">${money(x.was)}</span>` : ''}</td>
    <td class="right nowrap"><button class="icon-btn" onclick="editProd('${x.id}')" aria-label="Edit">${ic('edit', 16)}</button> <button class="icon-btn danger" onclick="delProd('${x.id}')" aria-label="Delete">${ic('trash', 16)}</button></td></tr>`).join('')
    : `<tr><td colspan="5" class="center muted" style="padding:2rem">No products yet. Add your first one.</td></tr>`;
}
function fillCatSelect() { $('pCat').innerHTML = '<option value="">Select category</option>' + DB.get('categories').map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join(''); }
function newProd() { $('prodForm').reset(); $('pId').value = ''; $('prodTitle').textContent = 'Add product'; fillCatSelect(); openModal('prodModal'); }
function editProd(id) { const p = DB.get('products').find(x => x.id === id); fillCatSelect(); $('pId').value = id; $('pImg').value = p.image; $('pTitle').value = p.title; $('pDesc').value = p.description; $('pPrice').value = p.price; $('pWas').value = p.was || ''; $('pCat').value = p.category; $('prodTitle').textContent = 'Edit product'; openModal('prodModal'); }
function saveProd() {
  const was = Number($('pWas').value) || 0;
  const d = { image: $('pImg').value.trim(), title: $('pTitle').value.trim(), description: $('pDesc').value.trim(), price: Number($('pPrice').value), category: $('pCat').value };
  if (!d.image || !d.title || !d.description || !d.category || !(d.price > 0)) return toast('Fill in all fields. Price must be above 0.', 'error');
  if (d.price > 10000000) return toast('Price is too large (maximum Rs. 10,000,000).', 'error');
  if (was && was <= d.price) return toast('Original price must be higher than the selling price.', 'error');
  if (!/^(https?:\/\/|data:image|assets\/|\.\.\/assets\/)/i.test(d.image)) return toast('Image must be a valid URL', 'error');
  const list = DB.get('products');
  const rec = was ? { ...d, was } : d;
  if ($('pId').value) { const t = list.find(p => p.id === $('pId').value); delete t.was; Object.assign(t, rec); } else list.push({ id: uid('PRD'), ...rec });
  if (!DB.set('products', list)) return; closeModal('prodModal'); renderProds(); toast('Product saved');
}
function delProd(id) { if (!confirm('Delete this product?')) return; DB.set('products', DB.get('products').filter(p => p.id !== id)); renderProds(); toast('Product deleted', 'info'); }

/* ---- orders ---- */
const NEXT = { Pending: ['Approved', 'Rejected'], Approved: ['Processing', 'Completed'], Processing: ['Completed'], Rejected: [], Completed: [], Cancelled: [] };
const BTN = { Approved: ['btn-ok', 'check', 'Approve'], Rejected: ['btn-bad', 'x', 'Reject'], Processing: ['btn-info', 'box', 'Processing'], Completed: ['btn-dark', 'truck', 'Complete'] };
function renderOrders() {
  const list = DB.get('orders').sort((a, b) => b.date.localeCompare(a.date));
  $('orderRows').innerHTML = list.length ? list.map(o => `<tr><td class="fw nowrap">${esc(o.id)}</td><td>${esc(o.customerName)}</td><td>${esc(o.customerEmail)}</td><td class="nowrap">${new Date(o.date).toLocaleDateString()}</td>
    <td class="small">${o.items.map(i => `${esc(i.title)} &times; ${i.qty}`).join('<br>')}</td><td class="nowrap">${money(o.total)}</td><td>${statusBadge(o.status)}</td>
    <td class="nowrap"><button class="icon-btn" onclick="viewOrder('${o.id}')" title="View details" aria-label="View details">${ic('eye', 16)}</button> ${NEXT[o.status].map(s => `<button class="btn btn-sm ${BTN[s][0]}" onclick="setStatus('${o.id}','${s}')">${ic(BTN[s][1], 14)} ${BTN[s][2]}</button>`).join(' ')}</td></tr>`).join('')
    : `<tr><td colspan="8" class="center muted" style="padding:2rem">No orders yet.</td></tr>`;
}
function setStatus(id, s) { const l = DB.get('orders'); l.find(o => o.id === id).status = s; DB.set('orders', l); renderOrders(); toast(`Order ${id} marked ${s}`); }
function viewOrder(id) {
  const o = DB.get('orders').find(x => x.id === id);
  $('orderDetail').innerHTML = `<div class="flex between mb"><div><h3>${esc(o.id)}</h3><small class="muted">${new Date(o.date).toLocaleString()} &middot; ${esc(o.payment || 'Cash on delivery')}</small></div>${statusBadge(o.status)}</div>
    <div class="form-grid small mb"><div><b>Customer</b><br>${esc(o.customerName)}<br>${esc(o.customerEmail)}<br>${esc(o.phone)}</div><div><b>Delivery address</b><br>${esc(o.address)}</div></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th class="right">Subtotal</th></tr></thead><tbody>${o.items.map(i => `<tr><td>${esc(i.title)}</td><td>${money(i.price)}</td><td>${i.qty}</td><td class="right">${money(i.price * i.qty)}</td></tr>`).join('')}</tbody></table></div>
    ${o.shipping != null ? `<div class="sum-row"><span class="muted">Delivery</span><span>${o.shipping ? money(o.shipping) : 'Free'}</span></div>` : ''}
    <div class="sum-row sum-total"><span>Total</span><span>${money(o.total)}</span></div>`;
  openModal('orderModal');
}

document.addEventListener('DOMContentLoaded', () => {
  if (apage === 'admin-dashboard') dashboard();
  if (apage === 'admin-categories') renderCats();
  if (apage === 'admin-products') renderProds();
  if (apage === 'admin-orders') { renderOrders(); window.addEventListener('storage', e => e.key === APP.ns + 'orders' && renderOrders()); }
});
