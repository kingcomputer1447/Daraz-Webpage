/* storage.js – daraz: LocalStorage helpers, seed data, icons, shared utilities */
const APP = { name: 'daraz', ns: 'daraz.', seed: '1' };
const ADMIN_EMAIL = 'daraz.admin@gmail.com';   // admin login email
const ADMIN_PASS = 'admin123';                 // admin login password
const SHIP_FREE_OVER = 5000, SHIP_FEE = 250;
const MAX_QTY = 20;                              // max pieces of one product a customer can order
const CANCELLABLE = ['Pending', 'Approved'];     // customer can cancel only while the order is in these statuses

/* Wipe everything the previous version of this site stored in the browser.
   daraz keeps its own data under the "daraz." prefix, so none of these keys are ever reused. */
(function purgeLegacy() {
  try { ['users', 'products', 'categories', 'orders', 'cart', 'currentUser', 'theme', 'seedV', 'messages'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage blocked */ }
})();

const $ = id => document.getElementById(id);
const DB = {
  get(k, d = []) {
    try {
      const v = JSON.parse(localStorage.getItem(APP.ns + k));
      if (v == null) return d;
      if (Array.isArray(d) && !Array.isArray(v)) return d;
      return v;
    } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem(APP.ns + k, JSON.stringify(v)); return true; }
    catch (e) { if (window.toast) window.toast('Browser storage is full. Remove some data or use a smaller image.', 'error'); return false; }
  },
  remove(k) { try { localStorage.removeItem(APP.ns + k); } catch (e) { /* ignore */ } }
};
const uid = p => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
const money = n => 'Rs. ' + Number(n).toLocaleString('en-US');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const shippingFee = subtotal => (subtotal <= 0 || subtotal >= SHIP_FREE_OVER) ? 0 : SHIP_FEE;

/* ---------- theme (light / dark) ---------- */
const getTheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(APP.ns + 'theme', t); } catch (e) { /* storage blocked */ }
}
const toggleTheme = () => setTheme(getTheme() === 'dark' ? 'light' : 'dark');
if (!document.documentElement.dataset.theme) {
  let t = 'light';
  try { t = localStorage.getItem(APP.ns + 'theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); } catch (e) { /* ignore */ }
  document.documentElement.dataset.theme = t;
}

/* ---------- icons (inline SVG, 24px grid) ---------- */
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.4 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5l1.5-7H6.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  truck: '<path d="M2 6h12v10H2zM14 9h4.5L22 12.5V16h-8"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.7 3.2 7.9 7.5 9.5 4.3-1.6 7.5-4.8 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  headset: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.2"/><rect x="17" y="14" width="4" height="6" rx="1.2"/>',
  tag: '<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  chevd: '<path d="m6 9 6 6 6-6"/>',
  chevr: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 10v10h12V10"/>',
  store: '<path d="M4 9 5.5 4h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 12v8h14v-8"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9"/>',
  wallet: '<path d="M4 7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M16 14h2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  undo: '<path d="M9 7H4v5"/><path d="M4 12a8 8 0 1 1 2.3 5.7"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 9v11M3.5 13h17M12 9S10 3.5 7.5 5 9 9 12 9zm0 0s2-5.5 4.5-4S15 9 12 9z"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 19h19"/>',
  shirt: '<path d="M8 4 3 7l2 4 3-1.5V20h8V9.5L19 11l2-4-5-3a4 4 0 0 1-8 0z"/>',
  watch: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4"/>',
  sofa: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3zM6 17v2M18 17v2"/>',
  dumbbell: '<path d="M6 8v8M18 8v8M3.5 10v4M20.5 10v4M6 12h12"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  shoe: '<path d="M3 15c3 0 4-3 5-6l3 2 3 1c2.5.7 5 1.5 5 4v1H3z"/>'
};
const CAT_ICON = { Electronics: 'bolt', Computers: 'laptop', Fashion: 'shirt', Footwear: 'shoe', Accessories: 'watch', Bags: 'bag', 'Home & Living': 'sofa', 'Sports & Fitness': 'dumbbell', Beauty: 'sparkle', Books: 'book', Mobiles: 'mobile' };
const ic = (name, size = 18, cls = '') => `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.tag}</svg>`;
/* turn <i data-i="name" data-s="20"> placeholders into SVG icons */
function hydrateIcons(scope = document) {
  scope.querySelectorAll('i[data-i]').forEach(el => {
    const t = document.createElement('template');
    t.innerHTML = ic(el.dataset.i, el.dataset.s || 18, el.className);
    el.replaceWith(t.content.firstChild);
  });
}

/* ---------- images ---------- */
const IMG_FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3ede9"/><stop offset="1" stop-color="#fff3c4"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><g fill="none" stroke="#0f766e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="translate(150 140)"><path d="M10 30h80l-7 70H17z"/><path d="M33 30v-6a17 17 0 0 1 34 0v6"/></g></svg>');
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=70`;
function fbImg(el) { el.onerror = null; el.src = IMG_FALLBACK; }
const imgTag = (src, alt = '', cls = '') => `<img src="${esc(src)}" alt="${esc(alt)}" class="${cls}" loading="lazy" onerror="fbImg(this)">`;

/* ---------- seed data (fresh daraz catalogue) ---------- */
const CAT_LIST = [['CAT-1', 'Electronics'], ['CAT-2', 'Computers'], ['CAT-3', 'Fashion'], ['CAT-4', 'Footwear'], ['CAT-5', 'Accessories'], ['CAT-6', 'Bags'], ['CAT-7', 'Home & Living'], ['CAT-8', 'Sports & Fitness'], ['CAT-9', 'Beauty'], ['CAT-10', 'Books'], ['CAT-11', 'Mobiles']];
/* [photo id, title, description, price, category, original price (optional, shows a deal badge)] */
const SEED_PRODUCTS = [
  ['photo-1505740420928-5e560c06d30e', 'Pulse ANC Headphones', 'Over-ear wireless headphones with active noise cancelling and 40 hours of playback.', 16900, 'CAT-1', 21500],
  ['photo-1496181133206-80ce9b88a853', 'Nimbus 14 Ultrabook', 'Featherweight 14-inch laptop with 16GB RAM and a 512GB SSD for work on the move.', 174000, 'CAT-2'],
  ['photo-1521572163474-6864f9cf17ab', 'Everyday Cotton Tee', 'Breathable combed-cotton tee with a relaxed, easy fit.', 1400, 'CAT-3'],
  ['photo-1542291026-7eec264c27ff', 'Sprint Red Runners', 'Cushioned road-running shoes that stay light mile after mile.', 3800, 'CAT-4', 4900],
  ['photo-1523275335684-37898b6baf30', 'Slate Analog Watch', 'Minimal dial, scratch-resistant glass and a soft leather strap.', 2400, 'CAT-5'],
  ['photo-1593305841991-05c297ba4575', 'Arc Wireless Gamepad', 'Low-latency wireless gamepad with adaptive triggers and a 20 hour battery.', 8900, 'CAT-1'],
  ['photo-1584917865442-de89df76afd3', 'Crimson Leather Tote', 'Structured tote in glossy faux leather with a zip-secured inner pocket.', 5900, 'CAT-6', 7400],
  ['photo-1567538096630-e0c55bd6374c', 'Amber Lounge Chair', 'Mid-century lounge chair with solid wood legs and a deep, soft seat.', 29500, 'CAT-7'],
  ['photo-1517836357463-d25dfeac3438', 'Adjustable Dumbbell Pair', 'Space-saving adjustable dumbbells for a full home workout.', 11800, 'CAT-8'],
  ['photo-1526170375885-4d8ecf77b99f', 'Snap Instant Camera', 'Retro instant camera that prints your photos in seconds.', 13900, 'CAT-1', 16500],
  ['photo-1546435770-a3e426bf472b', 'Studio Mix Headphones', 'Closed-back studio headphones with balanced, detailed sound.', 11500, 'CAT-1'],
  ['photo-1517336714731-489689fd1ca8', 'Forge Pro 15 Laptop', 'Thin aluminium laptop with a bright display and all-day battery.', 238000, 'CAT-2'],
  ['photo-1587829741301-dc798b83add3', 'Click Mechanical Keyboard', 'Tactile mechanical switches with per-key RGB backlighting.', 8400, 'CAT-2', 9900],
  ['photo-1527864550417-7fd91fc51a46', 'Glide Wireless Mouse', 'Whisper-quiet wireless mouse with a rechargeable battery.', 2600, 'CAT-2'],
  ['photo-1583743814966-8936f5b7be1a', 'Midnight Crew Tee', 'Heavyweight black crew-neck tee that keeps its shape wash after wash.', 1500, 'CAT-3'],
  ['photo-1556821840-3a63f95609a7', 'Cloud Fleece Hoodie', 'Fleece-lined hoodie, warm and soft for cool evenings.', 4200, 'CAT-3', 5200],
  ['photo-1491553895911-0055eca6402d', 'Street Pace Sneakers', 'Everyday sneakers with a grippy sole and a breathable knit upper.', 7200, 'CAT-4'],
  ['photo-1560343090-f0409e92791a', 'Court Classic Trainers', 'Clean, comfortable trainers that go with everything.', 6400, 'CAT-4'],
  ['photo-1546868871-7041f2a55e12', 'Pulse Smartwatch', 'Heart-rate and sleep tracking with a bright display and silicone strap.', 14900, 'CAT-5', 18900],
  ['photo-1572635196237-14b3f281503f', 'Halo Round Sunglasses', 'UV400 round sunglasses in a lightweight frame.', 3200, 'CAT-5'],
  ['photo-1553062407-98eeb64c6a62', 'Commuter Backpack', 'Roomy backpack with a padded laptop sleeve and hidden zip pocket.', 5100, 'CAT-6'],
  ['photo-1555041469-a586c61ea9bc', 'Haven 3-Seater Sofa', 'Deep, comfortable three-seater in soft stain-resistant fabric.', 74000, 'CAT-7'],
  ['photo-1503602642458-232111445657', 'Oak Dining Chair', 'Solid wood chair with a smooth, hand-finished seat.', 9200, 'CAT-7'],
  ['photo-1596462502278-27bfdc403348', 'Glow Makeup Set', 'Soft brushes and a blendable palette for easy everyday looks.', 4500, 'CAT-9'],
  ['photo-1556228720-195a672e8a03', 'Dew Skincare Serum Set', 'Gentle daily serum trio for hydrated, glowing skin.', 6100, 'CAT-9', 7500],
  ['photo-1512820790803-83ca734da794', 'Bestseller Book Bundle', 'A hand-picked stack of this year’s most-read titles.', 3000, 'CAT-10'],
  ['photo-1511707171634-5f897ff02aa9', 'Orbit 5G Smartphone', 'Fast 5G phone with a sharp camera, 128GB storage and a bright display.', 112000, 'CAT-11', 124000]
];

function seedData() {
  if (DB.get('seedV', '') !== APP.seed) {
    const custom = DB.get('products').filter(p => !/^PRD-\d+$/.test(p.id));
    const customCats = DB.get('categories').filter(c => !/^CAT-\d+$/.test(c.id));
    DB.set('categories', CAT_LIST.map(([id, name]) => ({ id, name })).concat(customCats));
    DB.set('products', SEED_PRODUCTS.map(([img, title, description, price, category, was], i) => ({ id: 'PRD-' + (i + 1), image: U(img), title, description, price, category, ...(was ? { was } : {}) })).concat(custom));
    DB.set('seedV', APP.seed);
  }
  const users = DB.get('users');
  if (!users.some(u => u.role === 'admin')) {
    users.push({ id: 'USR-ADMIN', name: 'daraz Admin', email: ADMIN_EMAIL, password: ADMIN_PASS, role: 'admin' });
    DB.set('users', users);
  }
}
seedData();

/* ---------- session, cart, labels ---------- */
const getUser = () => DB.get('currentUser', null);
const getCart = () => DB.get('cart').filter(i => i && i.userId === (getUser() || {}).id);
function saveCart(items) { const me = (getUser() || {}).id; DB.set('cart', DB.get('cart').filter(i => i.userId !== me).concat(items)); }
const cartCount = () => { const ids = new Set(DB.get('products').map(p => p.id)); return getCart().filter(i => ids.has(i.productId)).reduce((s, i) => s + i.qty, 0); };
const catName = id => (DB.get('categories').find(c => c.id === id) || { name: 'Uncategorized' }).name;
const statusBadge = s => `<span class="st st-${String(s).toLowerCase()}">${esc(s)}</span>`;
