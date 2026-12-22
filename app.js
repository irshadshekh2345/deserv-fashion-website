'use strict';
/* DESERV Fashion — single-page store. Data persists in localStorage. */
const CATEGORIES = ['Track Jackets','Jackets','Leather Jackets','Hoodies','T-Shirts','Polo T-Shirts','Shirts','Trackpants','Cargos','Caps'];
const SIZES = ['M','L','XL','XXL'];
const LS = { products:'deserv_products_v5', cart:'deserv_cart_v1', orders:'deserv_orders_v1', settings:'deserv_settings_v3' };
const ADMIN_PASSWORD = 'admin123'; // change before real use — see README

function svgImage(title, cat, hue){
  const initials = title.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='hsl(${hue},42%,20%)'/><stop offset='.55' stop-color='hsl(${hue},38%,10%)'/><stop offset='1' stop-color='#0b0b0d'/>
    </linearGradient></defs>
    <rect width='800' height='1000' fill='url(#g)'/>
    <circle cx='650' cy='170' r='230' fill='hsl(${hue},60%,45%)' opacity='.22'/>
    <circle cx='110' cy='880' r='260' fill='#c9a227' opacity='.14'/>
    <rect x='46' y='46' width='708' height='908' fill='none' stroke='#c9a227' stroke-opacity='.55' stroke-width='3'/>
    <text x='400' y='500' font-family='Georgia,serif' font-size='210' fill='#e8c766' text-anchor='middle' opacity='.92'>${initials}</text>
    <text x='400' y='600' font-family='Arial' font-size='34' letter-spacing='8' fill='#f5f2ea' text-anchor='middle'>DESERV FASHION</text>
    <text x='400' y='655' font-family='Arial' font-size='27' letter-spacing='5' fill='#c9c2b4' text-anchor='middle'>${cat.toUpperCase()}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function seedProducts(){
  const rows = [];
  const seeded = rows.map((r,i)=>({
    id:'p'+(i+1), name:r[0], category:r[1], price:r[2], mrp:r[3],
    image:svgImage(r[0],r[1],r[4]), tag:r[5], stock:r[6],
    sizes:[...SIZES], desc:'Premium fabric, sharp fit. Sample product — replace photo, price and stock from the Admin panel.'
  }));
  seeded.unshift({
    id:'adidas-cny-navy', name:'Adidas CNY Jacket — Navy Blue', category:'Track Jackets',
    price:1799, mrp:1799, image:'images/adidas-cny-navy-1.jpg', tag:'new', stock:20,
    sizes:['M','L','XL'],
    desc:'Structured mandarin stand-up collar with decorative pankou Chinese frog-knot toggles over a hidden full-length front zipper. Contrasting 3-Stripes down the outer sleeves with an embroidered Trefoil logo on the left chest. Relaxed, boxy streetwear silhouette with ribbed elastic cuffs and hem. Smooth brushed suede-like spacer fabric: 92% recycled polyester, 8% elastane, with a soft 100% recycled polyester inner lining.'
  });
  return seeded.concat(window.IMPORTED_PRODUCTS || []);
}
const DEFAULT_SETTINGS = {
  offer:'Free delivery in Mira Road & Mumbai on orders above ₹1,999 · Use code DESERV10 for 10% OFF',
  heroTitle:'Crafted for <em>Distinction.</em>',
  heroSub:'Elevated dark-luxury menswear, heavyweight essentials, and curated leather & track outerwear. Available online and at our store in Mira Road East, Mumbai.',
  whatsapp:'918169592839',
  upiId:'paytm.s4dmc6s@pty',
  upiQr:'images/deserv-paytm-qr.jpg',
  storeAddress:'DESERV Fashion, Mira Road East, Mumbai',
  storeTiming:'Open all days · 11 AM – 10 PM'
};
function load(key, fallback){
  try{ const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch(e){ return fallback; }
}
function save(key, val){ try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){ toast('Storage full — image too large. Use a smaller photo.'); } }
let products = load(LS.products, null);
if(!products || !products.length){ products = seedProducts(); save(LS.products, products); }
let cart = load(LS.cart, []);
let orders = load(LS.orders, []);
let settings = Object.assign({}, DEFAULT_SETTINGS, load(LS.settings, {}));

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Number(n||0).toLocaleString('en-IN');
const byId = id => products.find(p=>p.id===id);
function toast(msg){
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2800);
}
function cartCount(){ return cart.reduce((a,i)=>a+i.qty,0); }
function cartTotal(){ return cart.reduce((a,i)=>{ const p=byId(i.id); return a + (p?p.price*i.qty:0); },0); }
function refreshChrome(){
  document.getElementById('cart-count').textContent = cartCount();
  document.getElementById('offer-bar').textContent = settings.offer || '';
  document.getElementById('offer-bar').style.display = settings.offer ? '' : 'none';
  document.getElementById('footer-store').textContent = settings.storeAddress;
  document.getElementById('footer-timing').textContent = settings.storeTiming;
  const wa = document.getElementById('wa-float');
  wa.href = 'https://wa.me/' + String(settings.whatsapp).replace(/\D/g,'') + '?text=' + encodeURIComponent('Hi DESERV Fashion, I want to order.');
}
function productCard(p){
  const off = p.mrp > p.price ? Math.round((1-p.price/p.mrp)*100) : 0;
  const badge = p.stock<=0 ? '<span class="badge out">Sold Out</span>'
    : p.tag==='new' ? '<span class="badge">New Drop</span>'
    : p.tag==='best' ? '<span class="badge">Bestseller</span>' : '';
  return `<article class="card reveal">
    <a class="thumb" href="#/product/${p.id}">${badge}<img src="${p.image}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="card-body">
      <div class="card-cat">${esc(p.category)}</div>
      <a class="card-name" href="#/product/${p.id}">${esc(p.name)}</a>
      <div class="price">${inr(p.price)}${p.mrp>p.price?`<s>${inr(p.mrp)}</s><span class="off">${off}% off</span>`:''}</div>
      <a class="btn small" href="#/product/${p.id}">${p.stock>0?'View & Buy':'View Product'}</a>
    </div></article>`;
}
function observeReveals(){
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

/* ---------- HOME ---------- */
function viewHome(){
  const newDrop = products.filter(p=>p.tag==='new').slice(0,4);
  const best = products.filter(p=>p.tag==='best').slice(0,4);
  const catTiles = CATEGORIES.map((c,i)=>{
    const sample = products.find(p=>p.category===c);
    const count = products.filter(p=>p.category===c).length;
    return `<a class="cat-tile reveal" href="#/shop?cat=${encodeURIComponent(c)}">
      <img src="${sample?sample.image:svgImage(c,c,i*40)}" alt="${esc(c)}" loading="lazy">
      <span>${esc(c)}<small>${count} styles</small></span></a>`;
  }).join('');
  app.innerHTML = `
  <section class="hero"><div class="hero-inner">
    <div>
      <div class="eyebrow">● New Drop · Mira Road East</div>
      <h1>${settings.heroTitle}</h1>
      <p>${esc(settings.heroSub)}</p>
      <div class="hero-cta">
        <a class="btn" href="#/shop">Shop New Drop</a>
        <a class="btn ghost" href="#visit">Visit Store</a>
      </div>
      <div class="hero-stats">
        <div><b>4.9★</b><span>Mira Road Rated</span></div>
        <div><b>240–420</b><span>GSM Heavy Fabrics</span></div>
        <div><b>Same Day</b><span>Mumbai Dispatch</span></div>
      </div>
    </div>
    <div class="hero-art"><img src="${svgImage('DESERV Fashion','Premium Menswear',42)}" alt="DESERV Fashion premium menswear"></div>
  </div></section>
  <div class="marquee"><div class="marquee-track">${('<span><b>DESERV FASHION</b></span><span>Mira Road East, Mumbai</span><span>Leather Jackets</span><span>Hoodies</span><span>Track Jackets</span>').repeat(4)}</div></div>
  <section class="wrap">
    <div class="eyebrow">Just Landed</div><h2>New Drop</h2>
    <p class="section-sub">Fresh styles, limited stock. Once it is gone, it is gone.</p>
    <div class="grid">${newDrop.map(productCard).join('') || '<div class="empty">No new products yet.</div>'}</div>
  </section>
  <section class="wrap" style="padding-top:0">
    <div class="eyebrow">Categories</div><h2>Shop by Category</h2>
    <p class="section-sub">Tees se leather jackets tak — sab kuch ek jagah.</p>
    <div class="cat-grid">${catTiles}</div>
  </section>
  <section class="wrap" style="padding-top:0">
    <div class="eyebrow">Customer Favourites</div><h2>Bestsellers</h2>
    <p class="section-sub">Our best-selling styles, all in one place.</p>
    <div class="grid">${best.map(productCard).join('') || '<div class="empty">No bestsellers yet.</div>'}</div>
  </section>
  <section class="wrap" id="visit" style="padding-top:0">
    <div class="store-band reveal">
      <div>
        <div class="eyebrow">Visit the Store</div>
        <h2>Try it. Feel the fabric.</h2>
        <p>${esc(settings.storeAddress)}<br>${esc(settings.storeTiming)}<br>Order online or visit the store for a trial.</p>
      </div>
      <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent(settings.storeAddress)}">Get Directions</a>
    </div>
  </section>`;
  observeReveals();
}

/* ---------- SHOP ---------- */
const shopState = { cat:'All', size:'', maxPrice:6000, sort:'featured', q:'' };
function viewShop(params){
  if(params.get('cat')) shopState.cat = params.get('cat');
  app.innerHTML = `<section class="wrap">
    <div class="eyebrow">DESERV Fashion</div><h2>Shop All</h2>
    <p class="section-sub" id="shop-count"></p>
    <div class="shop-layout">
      <aside class="filters">
        <h3>Filters</h3>
        <label>Category</label>
        <div class="chip-row" id="f-cats">${['All',...CATEGORIES].map(c=>`<button class="chip ${shopState.cat===c?'on':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <label>Size</label>
        <div class="chip-row" id="f-sizes"><button class="chip ${!shopState.size?'on':''}" data-size="">All</button>${SIZES.map(s=>`<button class="chip ${shopState.size===s?'on':''}" data-size="${s}">${s}</button>`).join('')}</div>
        <label>Max Price: <span id="f-price-label">${inr(shopState.maxPrice)}</span></label>
        <input type="range" id="f-price" min="500" max="6000" step="100" value="${shopState.maxPrice}">
        <label>&nbsp;</label>
        <button class="btn ghost small" id="f-clear" style="width:100%">Clear Filters</button>
      </aside>
      <div>
        <div class="shop-top">
          <input id="f-q" type="search" placeholder="Search hoodies, jackets, tees…" value="${esc(shopState.q)}">
          <select id="f-sort">
            <option value="featured">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div class="grid" id="shop-grid"></div>
      </div>
    </div></section>`;
  document.getElementById('f-sort').value = shopState.sort;
  const render = () => {
    let list = products.filter(p =>
      (shopState.cat==='All' || p.category===shopState.cat) &&
      (!shopState.size || (p.sizes||SIZES).includes(shopState.size)) &&
      p.price <= shopState.maxPrice &&
      (p.name+' '+p.category).toLowerCase().includes(shopState.q.toLowerCase()));
    if(shopState.sort==='low') list.sort((a,b)=>a.price-b.price);
    if(shopState.sort==='high') list.sort((a,b)=>b.price-a.price);
    if(shopState.sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name));
    document.getElementById('shop-count').textContent = list.length + ' products' + (shopState.cat!=='All' ? ' in ' + shopState.cat : '');
    document.getElementById('shop-grid').innerHTML = list.length ? list.map(productCard).join('')
      : '<div class="empty">No products match. Try clearing the filters.</div>';
    observeReveals();
  };
  document.getElementById('f-cats').onclick = e => { const b=e.target.closest('[data-cat]'); if(!b) return;
    shopState.cat=b.dataset.cat; document.querySelectorAll('#f-cats .chip').forEach(c=>c.classList.toggle('on',c===b)); render(); };
  document.getElementById('f-sizes').onclick = e => { const b=e.target.closest('[data-size]'); if(!b) return;
    shopState.size=b.dataset.size; document.querySelectorAll('#f-sizes .chip').forEach(c=>c.classList.toggle('on',c===b)); render(); };
  document.getElementById('f-price').oninput = e => { shopState.maxPrice=+e.target.value;
    document.getElementById('f-price-label').textContent=inr(shopState.maxPrice); render(); };
  document.getElementById('f-q').oninput = e => { shopState.q=e.target.value; render(); };
  document.getElementById('f-sort').onchange = e => { shopState.sort=e.target.value; render(); };
  document.getElementById('f-clear').onclick = () => { Object.assign(shopState,{cat:'All',size:'',maxPrice:6000,sort:'featured',q:''}); viewShop(new URLSearchParams()); };
  render();
}

/* ---------- PRODUCT ---------- */
function addToCart(id, size, qty){
  const found = cart.find(i=>i.id===id && i.size===size);
  if(found) found.qty += qty; else cart.push({id,size,qty});
  save(LS.cart, cart); refreshChrome();
}
function viewProduct(id){
  const p = byId(id);
  if(!p){ app.innerHTML = '<section class="wrap"><div class="empty">Product not found. <a href="#/shop" style="color:var(--gold2)">Shop dekho →</a></div></section>'; return; }
  let size = (p.sizes||SIZES)[0] || 'M', qty = 1;
  const off = p.mrp>p.price ? Math.round((1-p.price/p.mrp)*100) : 0;
  const related = products.filter(x=>x.category===p.category && x.id!==p.id).slice(0,4);
  app.innerHTML = `<section class="wrap">
    <p class="muted" style="margin-bottom:18px"><a href="#/">Home</a> / <a href="#/shop?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a> / ${esc(p.name)}</p>
    <div class="product-layout">
      <div class="product-img"><img src="${p.image}" alt="${esc(p.name)}"></div>
      <div>
        <div class="eyebrow">${esc(p.category)}</div>
        <h2>${esc(p.name)}</h2>
        <div class="price" style="font-size:28px">${inr(p.price)}${p.mrp>p.price?`<s>${inr(p.mrp)}</s><span class="off">${off}% off</span>`:''}</div>
        <p class="muted" style="margin:12px 0">${esc(p.desc||'')}</p>
        <p class="${p.stock>0?'':'muted'}" style="font-weight:700;color:${p.stock>0?'var(--green)':'var(--red)'}">${p.stock>0 ? (p.stock<=5 ? 'Only '+p.stock+' left — hurry!' : 'In stock') : 'Sold out'}</p>
        <label>Select Size</label>
        <div class="size-row" id="p-sizes">${(p.sizes||SIZES).map(s=>`<button class="size-btn ${s===size?'on':''}" data-size="${s}">${s}</button>`).join('')}</div>
        <label>Quantity</label>
        <div class="qty-row"><div class="qty-ctrl">
          <button id="q-minus" aria-label="Decrease">−</button><span id="q-val">1</span><button id="q-plus" aria-label="Increase">+</button>
        </div></div>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <button class="btn ghost" id="p-add" ${p.stock<=0?'disabled':''}>Add to Cart</button>
          <button class="btn" id="p-buy" ${p.stock<=0?'disabled':''}>Buy Now</button>
        </div>
        <div class="perks">
          <div class="perk"><b>UPI QR Payment</b>Scan, pay and upload the screenshot.</div>
          <div class="perk"><b>Store Pickup</b>Mira Road East store se bhi le sakte ho.</div>
          <div class="perk"><b>Size Exchange</b>Store par size exchange available (tag ke saath).</div>
        </div>
      </div>
    </div>
    ${related.length?`<h2 style="margin:56px 0 20px">You May Also Like</h2><div class="grid">${related.map(productCard).join('')}</div>`:''}
  </section>`;
  document.getElementById('p-sizes').onclick = e => { const b=e.target.closest('[data-size]'); if(!b) return;
    size=b.dataset.size; document.querySelectorAll('#p-sizes .size-btn').forEach(x=>x.classList.toggle('on',x===b)); };
  document.getElementById('q-minus').onclick = ()=>{ qty=Math.max(1,qty-1); document.getElementById('q-val').textContent=qty; };
  document.getElementById('q-plus').onclick = ()=>{ qty=Math.min(p.stock||99,qty+1); document.getElementById('q-val').textContent=qty; };
  document.getElementById('p-add').onclick = ()=>{ addToCart(p.id,size,qty); toast('Added to cart ✓'); };
  document.getElementById('p-buy').onclick = ()=>{ addToCart(p.id,size,qty); location.hash='#/checkout'; };
  observeReveals();
}

/* ---------- CART ---------- */
function summaryHTML(){
  const total = cartTotal();
  const delivery = total===0 ? 0 : (total>=1999 ? 0 : 99);
  return `<div class="summary-row"><span>Subtotal</span><span>${inr(total)}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${delivery===0?'FREE':inr(delivery)}</span></div>
    <div class="summary-row total"><span>Total</span><span>${inr(total+delivery)}</span></div>
    ${total>0 && total<1999 ? `<p class="muted">Add ${inr(1999-total)} more for FREE delivery.</p>`:''}`;
}
function viewCart(){
  const items = cart.map((i,idx)=>{ const p=byId(i.id); if(!p) return '';
    return `<div class="cart-item">
      <img src="${p.image}" alt="${esc(p.name)}">
      <div class="grow"><b>${esc(p.name)}</b>
        <div class="muted">Size ${esc(i.size)} · ${esc(p.category)}</div>
        <div class="price">${inr(p.price*i.qty)} <span class="muted">(${inr(p.price)} × ${i.qty})</span></div>
        <button class="link-btn" data-remove="${idx}">Remove</button></div>
      <div class="qty-ctrl"><button data-dec="${idx}">−</button><span>${i.qty}</span><button data-inc="${idx}">+</button></div>
    </div>`; }).join('');
  app.innerHTML = `<section class="wrap">
    <div class="eyebrow">Your Bag</div><h2>Cart</h2>
    <p class="section-sub">${cartCount()} item(s)</p>
    ${cart.length ? `<div class="two-col">
      <div class="panel">${items}</div>
      <div class="panel"><h3 style="font-family:Georgia,serif;margin-bottom:10px">Order Summary</h3>
        ${summaryHTML()}
        <a class="btn" href="#/checkout" style="display:block;text-align:center;margin-top:18px">Proceed to Checkout</a>
        <a class="btn ghost" href="#/shop" style="display:block;text-align:center;margin-top:10px">Continue Shopping</a>
      </div></div>`
    : `<div class="empty"><p style="font-size:19px;margin-bottom:16px">Your cart is empty.</p><a class="btn" href="#/shop">Shop Now</a></div>`}
  </section>`;
  app.onclick = e => {
    const inc=e.target.closest('[data-inc]'), dec=e.target.closest('[data-dec]'), rem=e.target.closest('[data-remove]');
    if(inc){ cart[+inc.dataset.inc].qty++; }
    else if(dec){ const i=+dec.dataset.dec; cart[i].qty--; if(cart[i].qty<=0) cart.splice(i,1); }
    else if(rem){ cart.splice(+rem.dataset.remove,1); }
    else return;
    save(LS.cart,cart); refreshChrome(); viewCart();
  };
}

/* ---------- CHECKOUT ---------- */
function qrPlaceholder(){
  if(settings.upiQr) return `<img src="${settings.upiQr}" alt="DESERV Fashion UPI QR code">`;
  let cells='';
  let seed=42; const rnd=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; };
  for(let y=0;y<21;y++) for(let x=0;x<21;x++){
    const corner=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);
    if(corner || rnd()>.52) cells+=`<rect x='${x*10}' y='${y*10}' width='10' height='10'/>`;
  }
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='210' height='210' viewBox='0 0 210 210'><rect width='210' height='210' fill='#fff'/><g fill='#111'>${cells}</g></svg>`;
  return `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" alt="UPI QR placeholder — replace in Admin settings">`;
}
function viewCheckout(){
  if(!cart.length){ app.innerHTML='<section class="wrap"><div class="empty">Your cart is empty. <a href="#/shop" style="color:var(--gold2)">Start shopping →</a></div></section>'; return; }
  const total = cartTotal(); const delivery = total>=1999?0:99; const grand = total+delivery;
  app.innerHTML = `<section class="wrap">
    <div class="eyebrow">Almost Done</div><h2>Checkout</h2>
    <p class="section-sub">Fill in your details, pay via UPI QR and upload the screenshot. We will confirm payment and process your order.</p>
    <div class="two-col">
      <form class="panel" id="checkout-form">
        <h3 style="font-family:Georgia,serif">Delivery Details</h3>
        <label>Full Name *</label><input name="name" required placeholder="Your name">
        <label>Phone (WhatsApp) *</label><input name="phone" required inputmode="tel" pattern="[0-9+ ]{10,15}" placeholder="10-digit mobile number">
        <label>Full Address *</label><textarea name="address" required rows="3" placeholder="House no, street, area, city, PIN code"></textarea>
        <label>Note (optional)</label><input name="note" placeholder="Landmark, delivery time, etc.">
        <h3 style="font-family:Georgia,serif;margin-top:28px">UPI Payment</h3>
        <div class="qr-box">${qrPlaceholder()}
          <b>DESERV Fashion</b><br>
          <span>UPI ID: ${esc(settings.upiId)}</span><br>
          <span>Amount: <b>${inr(grand)}</b></span>
          ${settings.upiQr?'':'<br><small style="color:#b00">Placeholder QR — upload the real QR from Admin &gt; Settings</small>'}
        </div>
        <label>Payment Screenshot *</label>
        <input type="file" id="pay-shot" accept="image/*" required>
        <div id="shot-preview" style="margin-top:12px"></div>
        <button class="btn" type="submit" style="width:100%;margin-top:22px">Send Order on WhatsApp · ${inr(grand)}</button>
        <p class="muted" style="margin-top:12px">Tap the button and your order details will open in WhatsApp. Send that message to confirm your order.</p>
      </form>
      <div class="panel"><h3 style="font-family:Georgia,serif;margin-bottom:10px">Your Order</h3>
        ${cart.map(i=>{const p=byId(i.id); return p?`<div class="summary-row"><span>${esc(p.name)}<br><small>Size ${esc(i.size)} × ${i.qty}</small></span><span>${inr(p.price*i.qty)}</span></div>`:'';}).join('')}
        ${summaryHTML()}
      </div>
    </div></section>`;
  let shotData = '', shotName = '';
  document.getElementById('pay-shot').onchange = e => {
    const f = e.target.files[0]; if(!f) return; shotName = f.name;
    const r = new FileReader();
    r.onload = () => {
      shotData = r.result.length < 900000 ? r.result : '';
      document.getElementById('shot-preview').innerHTML =
        `<img src="${r.result}" alt="Payment screenshot preview" style="max-width:220px;border-radius:12px;border:1px solid var(--line)">
         <p class="muted">${esc(shotName)}${shotData?'':' (badi file — sirf naam save hoga, screenshot WhatsApp par bhej dena)'}</p>`;
    };
    r.readAsDataURL(f);
  };
  document.getElementById('checkout-form').onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const order = {
      id:'DS'+Date.now().toString().slice(-8),
      date:new Date().toISOString(),
      name:fd.get('name'), phone:fd.get('phone'), address:fd.get('address'), note:fd.get('note')||'',
      items:cart.map(i=>{const p=byId(i.id); return {name:p?p.name:i.id, size:i.size, qty:i.qty, price:p?p.price:0};}),
      total:grand, status:'Payment Pending', payment:'Pending',
      screenshotName:shotName, screenshot:shotData
    };
    orders.unshift(order); save(LS.orders, orders);
    const waText = ['New Order — DESERV Fashion','Order ID: '+order.id,'Name: '+order.name,'Phone: '+order.phone,'Address: '+order.address, order.note?'Note: '+order.note:'', '', ...order.items.map(i=>i.name+' | Size '+i.size+' x '+i.qty+' = '+inr(i.price*i.qty)), '', 'Total: '+inr(order.total), 'Payment screenshot attached in this chat.'].filter(Boolean).join('\n');
    window.open('https://wa.me/'+String(settings.whatsapp).replace(/\D/g,'')+'?text='+encodeURIComponent(waText),'_blank');
    cart = []; save(LS.cart, cart); refreshChrome();
    app.innerHTML = `<section class="wrap"><div class="panel" style="max-width:640px;margin:40px auto;text-align:center">
      <div style="font-size:52px">🎉</div>
      <h2>Order Placed!</h2>
      <p style="margin:12px 0">Order ID: <b style="color:var(--gold2)">${order.id}</b><br>
      Amount: <b>${inr(order.total)}</b> · Status: <span class="status pending">Payment Pending</span></p>
      <p class="muted">WhatsApp khul gaya hai. Wahan message bhej do aur payment screenshot attach kar do. Hum verify karke confirm karenge.</p>
      <a class="btn" href="#/shop" style="margin-top:22px">Continue Shopping</a>
    </div></section>`;
    window.scrollTo(0,0);
  };
}

/* ---------- ADMIN ---------- */
let adminTab = 'products', editingId = null;
const isAdmin = () => sessionStorage.getItem('deserv_admin')==='1';
function viewAdmin(){
  if(!isAdmin()){
    app.innerHTML = `<section class="wrap"><div class="panel login-box">
      <div class="eyebrow">DESERV Fashion</div><h2>Admin Login</h2>
      <form id="login-form"><label>Password</label>
      <input type="password" id="login-pass" placeholder="Admin password" autocomplete="current-password">
      <button class="btn" style="width:100%;margin-top:18px">Login</button>
      <p class="muted" style="margin-top:12px">Demo password: <b>admin123</b> (README dekho, live karne se pehle badlo)</p></form>
    </div></section>`;
    document.getElementById('login-form').onsubmit = e => { e.preventDefault();
      if(document.getElementById('login-pass').value === ADMIN_PASSWORD){ sessionStorage.setItem('deserv_admin','1'); viewAdmin(); }
      else toast('Galat password'); };
    return;
  }
  const pending = orders.filter(o=>o.payment==='Pending').length;
  const revenue = orders.filter(o=>o.payment==='Confirmed').reduce((a,o)=>a+o.total,0);
  app.innerHTML = `<section class="wrap">
    <div class="eyebrow">DESERV Fashion</div><h2>Admin Panel</h2>
    <div class="stat-row" style="margin-top:22px">
      <div class="stat"><b>${products.length}</b><span>Products</span></div>
      <div class="stat"><b>${orders.length}</b><span>Total Orders</span></div>
      <div class="stat"><b>${pending}</b><span>Payments Pending</span></div>
      <div class="stat"><b>${inr(revenue)}</b><span>Confirmed Revenue</span></div>
    </div>
    <div class="admin-tabs">
      ${[['products','Products'],['orders','Orders'],['settings','Settings']].map(([k,l])=>
        `<button class="chip ${adminTab===k?'on':''}" data-tab="${k}">${l}${k==='orders'&&pending?' ('+pending+')':''}</button>`).join('')}
      <button class="chip" id="admin-logout">Logout</button>
    </div>
    <div id="admin-body"></div>
  </section>`;
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ adminTab=b.dataset.tab; editingId=null; viewAdmin(); });
  document.getElementById('admin-logout').onclick=()=>{ sessionStorage.removeItem('deserv_admin'); location.hash='#/'; };
  if(adminTab==='products') adminProducts();
  else if(adminTab==='orders') adminOrders();
  else adminSettings();
}
function adminProducts(){
  const body = document.getElementById('admin-body');
  const ed = editingId ? byId(editingId) : null;
  body.innerHTML = `
  <div class="two-col">
    <form class="panel" id="prod-form">
      <h3 style="font-family:Georgia,serif">${ed?'Edit Product':'Add New Product'}</h3>
      <label>Product Name *</label><input name="name" required value="${esc(ed?ed.name:'')}" placeholder="e.g. Black Oversized Hoodie">
      <div class="form-grid">
        <div><label>Category</label><select name="category">${CATEGORIES.map(c=>`<option ${ed&&ed.category===c?'selected':''}>${c}</option>`).join('')}</select></div>
        <div><label>Tag</label><select name="tag">
          <option value="" ${ed&&!ed.tag?'selected':''}>None</option>
          <option value="new" ${ed&&ed.tag==='new'?'selected':''}>New Drop</option>
          <option value="best" ${ed&&ed.tag==='best'?'selected':''}>Bestseller</option></select></div>
        <div><label>Price (₹) *</label><input name="price" type="number" min="1" required value="${ed?ed.price:''}"></div>
        <div><label>MRP (₹)</label><input name="mrp" type="number" min="0" value="${ed?ed.mrp:''}"></div>
        <div><label>Stock *</label><input name="stock" type="number" min="0" required value="${ed?ed.stock:20}"></div>
        <div><label>Sizes (comma separated)</label><input name="sizes" value="${esc(ed?(ed.sizes||SIZES).join(', '):SIZES.join(', '))}"></div>
      </div>
      <label>Photo — upload</label><input type="file" id="prod-photo" accept="image/*">
      <label>…or Photo URL</label><input name="imageUrl" placeholder="https://… (upload kiya toh ye khaali chhodo)">
      ${ed?`<img src="${ed.image}" alt="" style="width:110px;border-radius:12px;margin-top:12px">`:''}
      <label>Description</label><textarea name="desc" rows="2">${esc(ed?ed.desc||'':'')}</textarea>
      <div style="display:flex;gap:10px;margin-top:18px">
        <button class="btn" type="submit">${ed?'Save Changes':'Add Product'}</button>
        ${ed?'<button class="btn ghost" type="button" id="prod-cancel">Cancel</button>':''}
      </div>
    </form>
    <div class="panel"><h3 style="font-family:Georgia,serif;margin-bottom:8px">All Products (${products.length})</h3>
      <div class="table-scroll"><table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th></th></tr></thead><tbody>
      ${products.map(p=>`<tr>
        <td><b>${esc(p.name)}</b><br><span class="muted">${esc(p.category)}</span></td>
        <td>${inr(p.price)}</td><td>${p.stock}</td>
        <td style="white-space:nowrap"><button class="btn ghost small" data-edit="${p.id}">Edit</button>
        <button class="btn danger small" data-del="${p.id}">Delete</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>`;
  let photoData = '';
  document.getElementById('prod-photo').onchange = e => {
    const f=e.target.files[0]; if(!f) return;
    const r=new FileReader(); r.onload=()=>{ photoData=r.result; toast('Photo ready ✓'); }; r.readAsDataURL(f);
  };
  const cancel=document.getElementById('prod-cancel');
  if(cancel) cancel.onclick=()=>{ editingId=null; viewAdmin(); };
  body.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{ editingId=b.dataset.edit; viewAdmin(); window.scrollTo(0,0); });
  body.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
    const p=byId(b.dataset.del);
    if(confirm('Delete "'+(p?p.name:'')+'"?')){ products=products.filter(x=>x.id!==b.dataset.del); save(LS.products,products); toast('Product deleted'); viewAdmin(); }
  });
  document.getElementById('prod-form').onsubmit = e => {
    e.preventDefault(); const fd=new FormData(e.target);
    const data = {
      name:fd.get('name').trim(), category:fd.get('category'), tag:fd.get('tag'),
      price:+fd.get('price'), mrp:+fd.get('mrp')||+fd.get('price'), stock:+fd.get('stock'),
      sizes:fd.get('sizes').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean),
      desc:fd.get('desc').trim()
    };
    if(photoData) data.image = photoData;
    else if(fd.get('imageUrl').trim()) data.image = fd.get('imageUrl').trim();
    if(ed){ Object.assign(ed, data); if(!data.image) ed.image = ed.image; toast('Product updated ✓'); }
    else { data.id='p'+Date.now(); if(!data.image) data.image=svgImage(data.name,data.category,Math.floor(Math.random()*360));
      products.unshift(data); toast('Product added ✓'); }
    save(LS.products, products); editingId=null; viewAdmin();
  };
}
function adminOrders(){
  const body = document.getElementById('admin-body');
  if(!orders.length){ body.innerHTML='<div class="empty">Abhi koi order nahi aaya. Pehla order aate hi yahan dikhega.</div>'; return; }
  const statuses=['Payment Pending','Confirmed','Shipped','Delivered','Cancelled'];
  body.innerHTML = `<div class="panel table-scroll"><table>
    <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Screenshot</th></tr></thead>
    <tbody>${orders.map((o,idx)=>`<tr>
      <td><b>${esc(o.id)}</b><br><span class="muted">${new Date(o.date).toLocaleString('en-IN')}</span></td>
      <td><b>${esc(o.name)}</b><br>${esc(o.phone)}<br><span class="muted">${esc(o.address)}${o.note?'<br>Note: '+esc(o.note):''}</span></td>
      <td>${o.items.map(i=>`${esc(i.name)} (${esc(i.size)} × ${i.qty})`).join('<br>')}</td>
      <td><b>${inr(o.total)}</b></td>
      <td><span class="status ${o.payment==='Confirmed'?'paid':'pending'}">${esc(o.payment)}</span><br>
        ${o.payment!=='Confirmed'?`<button class="btn small" data-confirm="${idx}" style="margin-top:8px">Confirm Payment</button>`:''}</td>
      <td><select data-status="${idx}" style="width:auto">${statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
      <td>${o.screenshot?`<a href="${o.screenshot}" target="_blank" rel="noopener"><img src="${o.screenshot}" alt="Payment screenshot" style="width:74px;border-radius:9px"></a>`
        : esc(o.screenshotName||'—')}</td>
    </tr>`).join('')}</tbody></table></div>`;
  body.querySelectorAll('[data-confirm]').forEach(b=>b.onclick=()=>{
    const o=orders[+b.dataset.confirm]; o.payment='Confirmed';
    if(o.status==='Payment Pending') o.status='Confirmed';
    save(LS.orders,orders); toast('Payment confirmed ✓ '+o.id); viewAdmin();
  });
  body.querySelectorAll('[data-status]').forEach(sel=>sel.onchange=()=>{
    orders[+sel.dataset.status].status=sel.value; save(LS.orders,orders); toast('Order status updated');
  });
}
function adminSettings(){
  const body = document.getElementById('admin-body');
  body.innerHTML = `<form class="panel" id="settings-form" style="max-width:760px">
    <h3 style="font-family:Georgia,serif">Store Settings</h3>
    <label>Top Offer Banner</label><input name="offer" value="${esc(settings.offer)}">
    <label>Hero Headline (HTML allowed, &lt;em&gt; = gold italic)</label><input name="heroTitle" value="${esc(settings.heroTitle)}">
    <label>Hero Subtext</label><textarea name="heroSub" rows="3">${esc(settings.heroSub)}</textarea>
    <div class="form-grid">
      <div><label>WhatsApp Number (91 + 10 digit)</label><input name="whatsapp" value="${esc(settings.whatsapp)}" placeholder="9198XXXXXXXX"></div>
      <div><label>UPI ID</label><input name="upiId" value="${esc(settings.upiId)}" placeholder="yourname@upi"></div>
    </div>
    <label>Real UPI QR Image — upload</label><input type="file" id="qr-upload" accept="image/*">
    ${settings.upiQr?`<img src="${settings.upiQr}" alt="Current UPI QR" style="width:150px;background:#fff;padding:8px;border-radius:12px;margin-top:10px">`:'<p class="muted">A placeholder QR is currently shown at checkout.</p>'}
    <label>Store Address</label><input name="storeAddress" value="${esc(settings.storeAddress)}">
    <label>Store Timing</label><input name="storeTiming" value="${esc(settings.storeTiming)}">
    <button class="btn" style="margin-top:20px">Save Settings</button>
  </form>`;
  let qrData='';
  document.getElementById('qr-upload').onchange=e=>{ const f=e.target.files[0]; if(!f) return;
    const r=new FileReader(); r.onload=()=>{ qrData=r.result; toast('QR ready — Save dabao'); }; r.readAsDataURL(f); };
  document.getElementById('settings-form').onsubmit=e=>{ e.preventDefault(); const fd=new FormData(e.target);
    ['offer','heroTitle','heroSub','whatsapp','upiId','storeAddress','storeTiming'].forEach(k=>settings[k]=fd.get(k).trim());
    if(qrData) settings.upiQr=qrData;
    save(LS.settings,settings); refreshChrome(); toast('Settings saved ✓'); viewAdmin();
  };
}

/* ---------- ROUTER ---------- */
function route(){
  app.onclick = null;
  const hash = location.hash || '#/';
  const [path, query] = hash.slice(1).split('?');
  const params = new URLSearchParams(query||'');
  document.getElementById('main-nav').classList.remove('open');
  if(path==='/' || path==='') viewHome();
  else if(path==='/shop') viewShop(params);
  else if(path.startsWith('/product/')) viewProduct(decodeURIComponent(path.slice(9)));
  else if(path==='/cart') viewCart();
  else if(path==='/checkout') viewCheckout();
  else if(path==='/admin') viewAdmin();
  else viewHome();
  refreshChrome();
  if(!hash.includes('#visit')) window.scrollTo(0,0);
}
document.getElementById('burger').onclick=()=>document.getElementById('main-nav').classList.toggle('open');
document.getElementById('year').textContent=new Date().getFullYear();
window.addEventListener('hashchange', route);
route();
