/* cart.js – shopping cart page */
function renderCart() {
  const prods = DB.get('products');
  const cart = getCart().filter(i => prods.some(p => p.id === i.productId)); cart.forEach(i => { if (i.qty > MAX_QTY) i.qty = MAX_QTY; }); saveCart(cart);
  if (!cart.length) {
    $('cartBox').innerHTML = `<div class="card empty">${ic('cart', 52)}<h3>Your cart is empty</h3><p>Add a few products and they will show up here.</p><a href="shop.html" class="btn btn-primary">Browse products</a></div>`;
    return refreshBadge();
  }
  let sub = 0, items = 0;
  const rows = cart.map(i => {
    const p = prods.find(x => x.id === i.productId), line = p.price * i.qty; sub += line; items += i.qty;
    return `<div class="crow">${imgTag(p.image, p.title)}
      <div><span class="pcat">${esc(catName(p.category))}</span><h4>${esc(p.title)}</h4><div class="muted small">${money(p.price)} each</div>${i.qty >= MAX_QTY ? `<div class="small" style="color:var(--bad);font-weight:600">Maximum ${MAX_QTY} pieces per item</div>` : ''}
        <div class="ctrl"><div class="qty"><button onclick="chg('${p.id}',-1)" aria-label="Decrease quantity">${ic('minus', 16)}</button><span>${i.qty}</span><button onclick="chg('${p.id}',1)" aria-label="Increase quantity" ${i.qty >= MAX_QTY ? 'disabled' : ''}>${ic('plus', 16)}</button></div>
        <button class="rm" onclick="del('${p.id}')">${ic('trash', 15)} Remove</button></div></div>
      <div class="right price">${money(line)}</div></div>`;
  }).join('');
  const ship = shippingFee(sub), total = sub + ship, left = SHIP_FREE_OVER - sub;
  $('cartBox').innerHTML = `<div class="two-col"><div class="card">${rows}</div>
    <aside class="card card-pad sticky-sum"><h3 class="mb">Order summary</h3>
      <div class="sum-row"><span class="muted">Items (${items})</span><span>${money(sub)}</span></div>
      <div class="sum-row"><span class="muted">Delivery</span><span>${ship ? money(ship) : '<b style="color:var(--ok)">Free</b>'}</span></div>
      ${left > 0 ? `<div class="ship-bar"><span style="width:${Math.min(100, sub / SHIP_FREE_OVER * 100)}%"></span></div><div class="small muted">Add <b>${money(left)}</b> more for free delivery</div>` : `<div class="small" style="color:var(--ok);font-weight:700">${ic('check', 15)} You unlocked free delivery</div>`}
      <div class="sum-row sum-total"><span>Total</span><span>${money(total)}</span></div>
      <a href="checkout.html" class="btn btn-primary btn-lg btn-block mt">Proceed to checkout ${ic('arrow', 18)}</a>
      <a href="shop.html" class="btn btn-ghost btn-block" style="margin-top:.5rem">Continue shopping</a></aside></div>`;
  refreshBadge();
}
function chg(id, d) { const c = getCart(), i = c.find(x => x.productId === id); if (!i) return renderCart();
  if (d > 0 && i.qty >= MAX_QTY) { toast(`You can not add more than ${MAX_QTY} pieces of the same item.`, 'warning'); return; }
  i.qty += d; saveCart(c.filter(x => x.qty > 0)); renderCart(); }
function del(id) { saveCart(getCart().filter(x => x.productId !== id)); toast('Item removed', 'info'); renderCart(); }
document.addEventListener('DOMContentLoaded', renderCart);
