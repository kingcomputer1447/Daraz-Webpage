/* orders.js – customer order tracking */
const FLOW = ['Pending', 'Approved', 'Processing', 'Completed'];
const FLOW_ICON = ['hourglass', 'check', 'box', 'truck'];
function trackerHTML(status) {
  if (status === 'Rejected') return `<div class="track"><div class="tk done"><div class="dot">${ic('check', 16)}</div>Pending</div><div class="tk bad"><div class="dot">${ic('x', 16)}</div>Rejected</div></div>`;
  if (status === 'Cancelled') return `<div class="track"><div class="tk done"><div class="dot">${ic('check', 16)}</div>Pending</div><div class="tk bad"><div class="dot">${ic('x', 16)}</div>Cancelled</div></div>`;
  const idx = FLOW.indexOf(status);
  return `<div class="track">${FLOW.map((s, i) => `<div class="tk ${i <= idx ? 'done' : ''}"><div class="dot">${ic(FLOW_ICON[i], 16)}</div>${s}</div>`).join('')}</div>`;
}
function renderMyOrders() {
  const u = getUser(); if (!u) return;
  const list = DB.get('orders').filter(o => o.userId === u.id).sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) { $('ordersBox').innerHTML = `<div class="card empty">${ic('box', 52)}<h3>No orders yet</h3><p>When you place an order it will appear here.</p><a href="shop.html" class="btn btn-primary">Start shopping</a></div>`; return; }
  $('ordersBox').innerHTML = list.map(o => `<section class="card order">
    <div class="order-top"><div><h4>Order ${esc(o.id)}</h4><div class="muted small">${new Date(o.date).toLocaleString()} &middot; ${esc(o.payment || 'Cash on delivery')}</div></div>
      <div class="right">${statusBadge(o.status)}<div class="price" style="margin-top:.3rem">${money(o.total)}</div></div></div>
    ${trackerHTML(o.status)}
    <div class="order-items">${o.items.map(i => `<div class="sum-item">${imgTag(i.image || '', i.title)}<div class="t">${esc(i.title)}<small>Qty ${i.qty} &middot; ${money(i.price)} each</small></div><b>${money(i.price * i.qty)}</b></div>`).join('')}</div>
    ${o.address ? `<div class="muted small" style="margin-top:.8rem">${ic('pin', 15)} Delivering to ${esc(o.address)}</div>` : ''}
    ${CANCELLABLE.includes(o.status) ? `<div class="right" style="margin-top:.8rem"><button class="btn btn-sm btn-bad" onclick="askCancel('${esc(o.id)}')">${ic('x', 14)} Cancel order</button></div>` : ''}</section>`).join('');
}
let cancelId = null;
function askCancel(id) { cancelId = id; $('cancelOrderId').textContent = id; openModal('cancelModal'); }
function confirmCancel() {
  const list = DB.get('orders'), o = list.find(x => x.id === cancelId && x.userId === (getUser() || {}).id);
  closeModal('cancelModal');
  if (!o) return;
  if (!CANCELLABLE.includes(o.status)) { toast(`Sorry, this order is already ${o.status} and can not be cancelled now.`, 'warning'); return renderMyOrders(); }
  o.status = 'Cancelled'; o.cancelledAt = new Date().toISOString();
  if (DB.set('orders', list)) toast(`Order ${o.id} has been cancelled.`, 'info');
  renderMyOrders();
}
document.addEventListener('DOMContentLoaded', renderMyOrders);
window.addEventListener('storage', e => { if (e.key === APP.ns + 'orders') renderMyOrders(); });
