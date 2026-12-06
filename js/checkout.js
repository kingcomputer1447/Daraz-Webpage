/* checkout.js – checkout + order placement */
let placed = false;
const validPhone = v => /^[+0-9\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15;
document.addEventListener('DOMContentLoaded', () => {
  const u = getUser(); if (!u) return;
  const prods = DB.get('products'), cart = getCart().filter(i => prods.some(p => p.id === i.productId));
  if (!cart.length) { $('checkoutBox').innerHTML = `<div class="card empty">${ic('bag', 52)}<h3>Nothing to check out</h3><p>Your cart is empty.</p><a href="shop.html" class="btn btn-primary">Browse products</a></div>`; $('steps').hidden = true; return; }
  const lines = cart.map(i => { const p = prods.find(x => x.id === i.productId); return { productId: p.id, title: p.title, image: p.image, price: p.price, qty: Math.min(i.qty, MAX_QTY) }; });
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0), shipping = shippingFee(subtotal), total = subtotal + shipping;
  $('cName').value = u.name; $('cEmail').value = u.email;
  $('summary').innerHTML = lines.map(l => `<div class="sum-item">${imgTag(l.image, l.title)}<div class="t">${esc(l.title)}<small>Qty ${l.qty}</small></div><b>${money(l.price * l.qty)}</b></div>`).join('') +
    `<div class="sum-row" style="margin-top:.6rem"><span class="muted">Subtotal</span><span>${money(subtotal)}</span></div>
     <div class="sum-row"><span class="muted">Delivery</span><span>${shipping ? money(shipping) : '<b style="color:var(--ok)">Free</b>'}</span></div>
     <div class="sum-row sum-total"><span>Total</span><span>${money(total)}</span></div>`;

  $('checkoutForm').addEventListener('submit', e => {
    e.preventDefault();
    if (placed) return;
    const name = $('cName').value.trim(), email = $('cEmail').value.trim(), phone = $('cPhone').value.trim(), addr = $('cAddr').value.trim(), city = $('cCity').value.trim();
    const err = $('formErr');
    if (!name || !emailRe.test(email) || addr.length < 8 || !city || !validPhone(phone)) {
      err.textContent = 'Check your details: name, valid email, a 10–15 digit phone number, city and a delivery address (8+ characters) are required.'; err.hidden = false; return;
    }
    err.hidden = true;
    const order = { id: uid('ORD'), userId: u.id, customerName: name, customerEmail: email, address: `${addr}, ${city}`, phone, items: lines, subtotal, shipping, total, payment: 'Cash on delivery', status: 'Pending', date: new Date().toISOString() };
    const btn = $('checkoutForm').querySelector('button[type=submit]');
    placed = true; btn.disabled = true;
    if (!DB.set('orders', [...DB.get('orders'), order])) { placed = false; btn.disabled = false; return; }
    saveCart([]); refreshBadge();
    $('orderIdText').textContent = order.id;
    openModal('doneModal');
  });
});
