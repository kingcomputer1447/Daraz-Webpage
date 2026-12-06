/* catalog.js – product cards, add to cart and product details (used by home and shop) */
const pct = p => p.was && p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;

function productCard(p) {
  const off = pct(p);
  return `<article class="pcard">
    <div class="pimg" onclick="showProduct('${p.id}')">${imgTag(p.image, p.title)}${off ? `<span class="tag-off">-${off}%</span>` : ''}</div>
    <div class="pbody">
      <span class="pcat">${esc(catName(p.category))}</span>
      <h3 class="ptitle clamp-2" onclick="showProduct('${p.id}')">${esc(p.title)}</h3>
      <p class="pdesc clamp-2">${esc(p.description)}</p>
      <div class="pfoot"><div class="price">${p.was ? `<span class="was">${money(p.was)}</span>` : ''}${money(p.price)}</div>
        <button class="add" onclick="addToCart('${p.id}')" aria-label="Add ${esc(p.title)} to cart">${ic('plus', 20)}</button></div>
    </div></article>`;
}

window.addToCart = id => {
  const u = getUser();
  if (!u) { toast('Please log in to add items to your cart.', 'warning'); return setTimeout(() => location.href = 'login.html', 900); }
  if (u.role === 'admin') return toast('Admins cannot shop. Use a customer account.', 'warning');
  const cart = getCart(), it = cart.find(i => i.productId === id);
  if (it && it.qty >= MAX_QTY) return toast(`You can not add more than ${MAX_QTY} pieces of the same item.`, 'warning');
  it ? it.qty++ : cart.push({ userId: u.id, productId: id, qty: 1 });
  saveCart(cart); refreshBadge(); toast('Added to cart');
};

window.showProduct = id => {
  const p = DB.get('products').find(x => x.id === id); if (!p) return;
  const off = pct(p);
  $('pmBody').innerHTML = `<div class="pm"><div class="pimg">${imgTag(p.image, p.title)}${off ? `<span class="tag-off">-${off}%</span>` : ''}</div>
    <div class="flex" style="flex-direction:column;gap:.6rem"><span class="pcat">${esc(catName(p.category))}</span><h2 style="font-size:1.6rem">${esc(p.title)}</h2>
    <p class="muted">${esc(p.description)}</p>
    <div class="price" style="font-size:1.8rem;margin:.4rem 0">${p.was ? `<span class="was">${money(p.was)}</span>` : ''}${money(p.price)}</div>
    <ul class="trust" style="flex-direction:column;gap:.4rem"><li>${ic('truck', 17)} Free delivery over Rs. 5,000</li><li>${ic('shield', 17)} Cash on delivery</li><li>${ic('undo', 17)} 7-day easy returns</li></ul>
    <button class="btn btn-primary btn-lg" style="margin-top:auto" onclick="addToCart('${p.id}')">${ic('cart', 19)} Add to cart</button></div></div>`;
  openModal('productModal');
};
