/* Shakti storefront core: utilities, shell, router, home, collections, product page, search, wishlist.
   Checkout, account and info pages live in checkout.js. Hash routing so it runs on any static host. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = GK.money, S = () => GK.settings();
  const I = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9-9.2C2 8 4 5 7 5c2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3 0 5 3 4 6.3-1.5 4.6-9 9.2-9 9.2z"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    gift: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12"/><path d="M12 9v12M3 13h18M12 9c-3 0-5-1-5-3s3-3 5 0c2-3 5-2 5 0s-2 3-5 3z"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></svg>'
  };
  const imgT = i => GK.img(i, true), imgP = i => GK.img(i, false);
  const slugOf = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const APP = window.APP = { $, $$, esc, I, money, routes: [], pages: {} };

  /* ---------- toast ---------- */
  let tt;
  APP.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };

  /* ---------- wishlist / cart ---------- */
  const wished = id => GK.wish().includes(id);
  APP.toggleWish = id => { let w = GK.wish(); const had = w.includes(id); w = had ? w.filter(x => x !== id) : [...w, id]; GK.saveWish(w); APP.count(); $$(`[data-wl="${id}"]`).forEach(b => { b.classList.toggle('on', !had); b.setAttribute('aria-pressed', !had); }); APP.toast(had ? 'Removed from wishlist' : 'Saved to wishlist'); if (location.hash.startsWith('#/wishlist')) route(); };
  APP.count = () => {
    const n = GK.cart().reduce((a, c) => a + c.qty, 0), w = GK.wish().length;
    $$('[data-cartct]').forEach(e => e.textContent = n || ''); $$('[data-wishct]').forEach(e => e.textContent = w || '');
  };
  APP.addToCart = (pid, size, qty, silent) => {
    const p = GK.productById(pid); qty = qty || 1;
    if (!p || p.stock === 0) { APP.toast('This piece is sold out'); return false; }
    if (p.sizes && !size) { APP.toast('Please choose a size'); return false; }
    const c = GK.cart(), ex = c.find(x => x.pid === pid && (x.size || '') === (size || ''));
    const have = ex ? ex.qty : 0;
    if (p.stock != null && have + qty > p.stock) { APP.toast('Only ' + p.stock + ' left in stock'); return false; }
    if (ex) ex.qty += qty; else c.push({ pid, size: size || null, qty });
    GK.saveCart(c); APP.count();
    if (!silent) { APP.openCart(); }
    return true;
  };
  APP.setQty = (key, d) => {
    const c = GK.cart(), [pid, size] = key.split('|'), it = c.find(x => x.pid == pid && (x.size || '') === size); if (!it) return;
    const p = GK.productById(it.pid); const q = it.qty + d;
    if (q < 1) return APP.removeLine(key); if (p.stock != null && q > p.stock) return APP.toast('Only ' + p.stock + ' left in stock');
    it.qty = q; GK.saveCart(c); APP.count(); APP.drawCart(); if (APP.onCartChange) APP.onCartChange();
  };
  APP.removeLine = key => { const [pid, size] = key.split('|'); GK.saveCart(GK.cart().filter(x => !(x.pid == pid && (x.size || '') === size))); APP.count(); APP.drawCart(); if (APP.onCartChange) APP.onCartChange(); };

  /* ---------- product card ---------- */
  APP.card = p => {
    const out = p.stock === 0, badge = out ? '<span class="bdg so">Sold out</span>' : p.newArrival ? '<span class="bdg">New</span>' : p.bestseller ? '<span class="bdg">Bestseller</span>' : '';
    const qa = out ? `<a class="qa" href="#/product/${p.slug}">View piece</a>` : p.sizes ? `<a class="qa" href="#/product/${p.slug}">Choose size</a>` : `<button class="qa" data-add="${p.id}">Quick add</button>`;
    return `<article class="pc"><a href="#/product/${p.slug}" class="im" aria-label="${esc(p.name)}"><img loading="lazy" src="${imgT(p.imgs[0])}" alt="${esc(p.name)}, ${esc(p.sub.toLowerCase())}">${p.imgs[1] ? `<img loading="lazy" src="${imgT(p.imgs[1])}" alt="" aria-hidden="true">` : ''}</a>${badge}
      <button class="wl ${wished(p.id) ? 'on' : ''}" data-wl="${p.id}" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="${wished(p.id)}">${I.heart}</button>${qa}
      <a href="#/product/${p.slug}" class="tx"><span class="nm">${esc(p.name)}</span><span class="pr">${money(p.price)}</span></a></article>`;
  };
  const pub = () => GK.products().filter(p => p.published !== false);

  /* ---------- shell ---------- */
  function megaCat(cat, label) {
    const c = GK.CATS.find(x => x.k === cat), ps = pub().filter(p => p.cat === cat);
    const subs = [...new Set(ps.map(p => p.sub))];
    const tiles = ps.filter(p => p.featured).concat(ps).slice(0, 3);
    return `<div class="nv"><a href="#/collections/${c.k === 'sets' ? 'jewellery-sets' : c.k}">${label || c.n}</a><div class="mega"><div><h4>${c.n}</h4><ul><li><a href="#/collections/${c.k}">All ${c.n.toLowerCase()}</a></li>${subs.map(s => `<li><a href="#/collections/${c.k}?sub=${encodeURIComponent(s)}">${esc(s)}</a></li>`).join('')}</ul></div>
      ${tiles.map(p => `<a class="mt" href="#/product/${p.slug}"><div class="im"><img loading="lazy" src="${imgT(p.imgs[0])}" alt=""></div><span>${esc(p.name)}</span></a>`).join('')}</div></div>`;
  }
  function megaMen() {
    const ps = pub().filter(p => p.gender === 'men'), tiles = ps.slice(0, 3);
    return `<div class="nv"><a href="#/collections/mens-jewellery">Men</a><div class="mega"><div><h4>Men's</h4><ul><li><a href="#/collections/mens-jewellery">All men's jewellery</a></li><li><a href="#/collections/mens-jewellery?sub=Ring">Rings</a></li><li><a href="#/collections/mens-jewellery?sub=Bracelet">Bracelets</a></li></ul></div>${tiles.map(p => `<a class="mt" href="#/product/${p.slug}"><div class="im"><img loading="lazy" src="${imgT(p.imgs[0])}" alt=""></div><span>${esc(p.name)}</span></a>`).join('')}</div></div>`;
  }
  function megaGifts() {
    const ps = pub().filter(p => p.giftable && p.featured).concat(pub().filter(p => p.giftable)).slice(0, 2);
    return `<div class="nv"><a href="#/collections/gifts">Gifts</a><div class="mega"><div><h4>Gift guide</h4><ul><li><a href="#/collections/gifts">All gifts</a></li><li><a href="#/collections/gifts?max=30000">Under ${money(30000)}</a></li><li><a href="#/collections/gifts?max=50000">Under ${money(50000)}</a></li><li><a href="#/collections/gifts?max=100000">Under ${money(100000)}</a></li></ul></div>
      <div><h4>By recipient</h4><ul><li><a href="#/collections/gifts?gender=women">For her</a></li><li><a href="#/collections/gifts?gender=men">For him</a></li><li><a href="#/collections/gifts?style=Minimal">Quiet and minimal</a></li><li><a href="#/collections/gifts?style=Statement">Bold and bright</a></li></ul></div>
      ${ps.map(p => `<a class="mt" href="#/product/${p.slug}"><div class="im"><img loading="lazy" src="${imgT(p.imgs[0])}" alt=""></div><span>${esc(p.name)}</span></a>`).join('')}</div></div>`;
  }
  function megaCollections() {
    return `<div class="nv"><a href="#/collections/all">Collections</a><div class="mega"><div><h4>Browse</h4><ul>${GK.COLLECTIONS.filter(c => !c.cat && !c.f).map(c => `<li><a href="#/collections/${c.slug}">${esc(c.n)}</a></li>`).join('')}</ul></div>
      <div><h4>By piece</h4><ul>${GK.CATS.slice(4).map(c => `<li><a href="#/collections/${c.k === 'sets' ? 'jewellery-sets' : c.k === 'men' ? 'mens-jewellery' : c.k}">${esc(c.n)}</a></li>`).join('')}</ul></div>
      ${[25, 63].map(i => `<a class="mt" href="#/collections/all"><div class="im"><img loading="lazy" src="${imgT(i)}" alt=""></div><span>The Shakti edit</span></a>`).join('')}</div></div>`;
  }
  const PAGES = [['Contact Us', '#/pages/contact'], ['About Us', '#/pages/story']];
  const chev = '<svg class="nchev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>';
  const kidLinks = kids => kids.map(k => `<li><a href="#/collections/${k[0]}">${esc(k[1])}</a></li>`).join('');
  const label = n => `<span>${esc(n)}</span>`;
  function megaPanel(slug, n, kids) {
    const col = GK.COLLECTIONS.find(c => c.slug === slug), ps = pub().filter(col.f);
    const tiles = [...new Set(ps.filter(p => p.featured).concat(ps))].slice(0, 3);
    return `<div class="nv"><a href="#/collections/${slug}">${label(n)}${chev}</a><div class="mega"><div><h4>${esc(n)}</h4><ul>${kidLinks(kids)}</ul></div>
      ${tiles.map(p => `<a class="mt" href="#/product/${p.slug}"><div class="im"><img loading="lazy" src="${imgT(p.imgs[0])}" alt=""></div><span>${esc(p.name)}</span></a>`).join('')}</div></div>`;
  }
  function topNav() {
    return GK.MENU.map(([slug, n, , , kids]) => kids.length ? megaPanel(slug, n, kids) : `<a href="#/collections/${slug}">${label(n)}</a>`).join('') + PAGES.map(([t, l]) => `<a href="${l}">${label(t)}</a>`).join('');
  }
  function header() {
    return `<header class="hdr" id="hdr"><button class="ic burger" data-open="mnav" aria-label="Open menu">${I.menu}</button>
      <a class="logo" href="#/" aria-label="Shakti Gems &amp; Jewels home"><img class="lg-d" src="img/logo-deep.png" alt="Shakti Gems &amp; Jewels"><img class="lg-g" src="img/logo-gold.png" alt="" aria-hidden="true"></a>
      <nav class="nav" aria-label="Main">${topNav()}</nav>
      <div class="icons"><button class="ic" data-open="search" aria-label="Search">${I.search}</button><a class="ic hide-m" href="#/account" aria-label="Account">${I.user}</a><a class="ic" href="#/wishlist" aria-label="Wishlist">${I.heart}<span class="ct" data-wishct></span></a><button class="ic" data-open="cart" aria-label="Shopping bag">${I.bag}<span class="ct" data-cartct></span></button></div></header>`;
  }
  function footer() {
    const s = S();
    const col = (h, items) => `<div><h5>${h}</h5><ul>${items.map(([t, l]) => `<li><a href="${l}">${t}</a></li>`).join('')}</ul></div>`;
    return `<footer class="ftr"><div class="cols">
      ${col('About us', [['Our story', '#/pages/story'], ['Our craft', '#/pages/craft'], ['Privacy policy', '#/pages/privacy'], ['Terms and conditions', '#/pages/terms'], ['Shipping policy', '#/pages/shipping'], ['Grievance officer', '#/pages/grievance']])}
      <div><h5>Why Shakti?</h5><ul><li><span>Govt. certified</span></li><li><span>Govt. approved valuer</span></li><li><span>Lifetime exchange</span></li><li><span>We customise and make to order</span></li><li><span>Transparent dealing</span></li><li><span>100% buy back</span></li></ul></div>
      ${col('Let us help you', [['FAQs', '#/pages/faq'], ['Contact us', '#/pages/contact'], ['Returns and exchanges', '#/pages/returns'], ['Refund policy', '#/pages/refunds'], ['Cancellation policy', '#/pages/cancellation'], ['Track order', '#/track']])}
      <div class="stay"><img class="flogo" src="img/logo-gold.png" alt="Shakti Gems &amp; Jewels"><h5>Stay connected with us</h5><div class="social"><a href="https://www.instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg></a><a href="https://www.google.com/maps/place/Shakti+Gems+%26+Jewels/data=!4m2!3m1!1s0x390ce240a3c55c41:0xe5f1fe74fd0536e" target="_blank" rel="noopener" aria-label="Google" title="Google"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M19.5 7.2A8.7 8.7 0 1 0 20.7 12H12.4"/></svg></a><a href="https://www.facebook.com/ShaktiGemsJewels/" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 22v-8h2.7l.5-3.3h-3.2V8.6c0-1 .4-1.8 1.9-1.8h1.4V3.9c-.7-.1-1.5-.2-2.3-.2-2.5 0-4.1 1.5-4.1 4.2v2.8H7.600V14h2.8v8Z"/></svg></a><a href="https://wa.me/919818282299" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1l-.8 1c-.2.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4L9.6 8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 5 5 0 0 0 1 2.6 11.3 11.3 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3Z"/></svg></a></div><p>@${esc(s.instagram)}<br>WhatsApp ${esc(s.phone)}</p></div></div>
      <p class="finfo">${esc(s.contactNote)}<br>Phone: ${esc(s.phone)} \u00B7 Email: ${esc(s.email)} \u00B7 GSTIN: ${esc(s.gst)}</p>
      <div class="bot"><span>\u00A9 2026 Shakti Gems & Jewels. Demo storefront with sample prices.</span><span class="pay">${s.payments.upi ? '<span>UPI</span>' : ''}${s.payments.card ? '<span>CARDS</span>' : ''}${s.payments.netbanking ? '<span>NETBANKING</span>' : ''}</span></div></footer>`;
  }
  function mnav() {
    const row = (t, l) => `<li><a href="${l}">${esc(t)}<span>\u2192</span></a></li>`;
    const items = GK.MENU.map(([slug, n, , , kids]) => kids.length ? `<li><details><summary>${esc(n)}${chev}</summary><ul class="kids">${kidLinks(kids)}</ul></details></li>` : row(n, '#/collections/' + slug)).join('') + PAGES.map(([t, l]) => row(t, l)).join('');
    return `<div class="mnav" id="mnav" aria-label="Menu"><div class="top"><a class="logo" href="#/"><img class="lg-d" src="img/logo-deep.png" alt="Shakti Gems &amp; Jewels"><img class="lg-g" src="img/logo-gold.png" alt="" aria-hidden="true"></a><button class="ic" data-close aria-label="Close menu">${I.x}</button></div><ul>${items}</ul><div class="sub"><a href="#/account">Account</a><a href="#/wishlist">Wishlist</a><a href="#/track">Track order</a><a href="#/pages/contact">Contact</a></div></div>`;
  }
  function shell() {
    const s = S();
    $('#root').innerHTML = `<div class="open" id="open"><canvas role="img" aria-label="Shakti Gems and Jewels"></canvas></div>
      <div class="ann" id="ann"><div class="annmsg">${s.announcements.map((a, i) => `<span class="${i ? '' : 'on'}">${esc(a)}</span>`).join('')}</div>${s.gold && (s.gold.r24 || s.gold.r22) ? `<div class="grate"><em>Today's gold rate</em>${s.gold.r24 ? `<b>24K ${money(s.gold.r24)}/g</b>` : ''}${s.gold.r22 ? `<b>22K ${money(s.gold.r22)}/g</b>` : ''}${s.gold.sample ? '<i>sample</i>' : ''}</div>` : ''}</div>${header()}${mnav()}
      <main id="app"></main><div id="foot"></div>
      <div class="scrim" id="scrim"></div>
      <aside class="drawer" id="cart" aria-label="Shopping bag"></aside>
      <div class="search" id="search" role="dialog" aria-label="Search"><div class="sb"><button class="ic" data-close aria-label="Close search">${I.x}</button><input id="q" type="search" placeholder="Search jewellery" autocomplete="off" aria-label="Search jewellery"></div><div class="res" id="qres"></div></div>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>
      <a class="wafloat" href="https://wa.me/919818282299" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1l-.8 1c-.2.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4L9.6 8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 5 5 0 0 0 1 2.6 11.3 11.3 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3Z"/></svg></a>`;
    $('#foot').innerHTML = footer();
    // announcement rotator
    let ai = 0; const sp = $$('#ann span'); if (sp.length > 1) setInterval(() => { sp[ai].classList.remove('on'); ai = (ai + 1) % sp.length; sp[ai].classList.add('on'); }, 4200);
    // open / close wiring
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-open]');
      if (o) { const w = o.dataset.open; if (w === 'cart') APP.openCart(); else if (w === 'search') openSearch(); else $('#' + w).classList.add('on'); return; }
      if (e.target.closest('[data-close]') || e.target.id === 'scrim') { closeAll(); return; }
      const wl = e.target.closest('[data-wl]'); if (wl) { e.preventDefault(); e.stopPropagation(); APP.toggleWish(+wl.dataset.wl); return; }
      const ad = e.target.closest('[data-add]'); if (ad) { e.preventDefault(); if (APP.addToCart(+ad.dataset.add, null, 1)) { } return; }
      const a = e.target.closest('a[href^="#/"]'); if (a) { closeAll(); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
    // sheen follows pointer and scroll
    const root = document.documentElement; let sx = 110;
    const setSx = v => { sx = v; root.style.setProperty('--sx', v + '%'); };
    let ts = null; const t0 = performance.now(); const anim = t => { const k = Math.min(1, (t - t0 - 900) / 2200); if (k >= 0) setSx(110 - 85 * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(anim); }; requestAnimationFrame(anim);
    window.addEventListener('pointermove', e => { if (document.body.classList.contains('home') && scrollY < innerHeight) setSx(110 - 120 * (e.clientX / innerWidth)); }, { passive: true });
    window.addEventListener('scroll', () => { const h = $('#hdr'); if (h) h.classList.toggle('solid', scrollY > 60); if (!matchMedia('(pointer:fine)').matches) setSx(110 - 120 * Math.min(1, scrollY / (innerHeight * 1.2))); stackScroll(); }, { passive: true });
    // opening
    const op = $('#open');
    if (sessionStorage.getItem('sgd_open') || matchMedia('(prefers-reduced-motion:reduce)').matches || !/^#?\/?$/.test(location.hash)) { op.classList.add('gone'); } else { sessionStorage.setItem('sgd_open', 1); window.SGDust(op.querySelector('canvas'), () => !op.classList.contains('gone')); setTimeout(() => op.classList.add('gone'), 5500); op.addEventListener('click', () => op.classList.add('gone')); }
    APP.count();
  }
  function closeAll() { $$('.drawer,.search,.mnav,.filt').forEach(e => e.classList.remove('on')); $('#scrim').classList.remove('on'); document.body.style.overflow = ''; }
  APP.closeAll = closeAll;
  function lock() { $('#scrim').classList.add('on'); document.body.style.overflow = 'hidden'; }

  /* ---------- cart drawer ---------- */
  APP.openCart = () => { APP.drawCart(); $('#cart').classList.add('on'); lock(); };
  APP.drawCart = () => {
    const ls = GK.lines(), t = GK.totals(), s = S(), d = $('#cart');
    const left = Math.max(0, s.ship.freeAbove - t.sub), pct = Math.min(100, t.sub / s.ship.freeAbove * 100);
    d.innerHTML = `<div class="dh"><b>Shopping bag${t.count ? ' (' + t.count + ')' : ''}</b><button class="ic" data-close aria-label="Close bag">${I.x}</button></div>
      <div class="db">${ls.length ? ls.map(l => `<div class="li"><a class="im" href="#/product/${l.p.slug}"><img src="${imgT(l.p.imgs[0])}" alt="${esc(l.p.name)}"></a><div><div class="nm">${esc(l.p.name)}</div><div class="meta">${l.size ? 'Size ' + esc(l.size) + ' \u00B7 ' : ''}${money(l.p.price)}</div><div class="row"><div class="qty"><button data-q="${l.key}|-1" aria-label="Decrease">\u2212</button><span>${l.qty}</span><button data-q="${l.key}|1" aria-label="Increase">+</button></div><button class="rm" data-rm="${l.key}">Remove</button></div></div></div>`).join('')
        : `<div class="empty"><div class="h3">Your bag is empty</div><p>Find something that catches the light.</p><a class="btn" style="margin-top:24px" href="#/collections/all">Shop all jewellery</a></div>`}</div>
      ${ls.length ? `<div class="df"><div class="fsn">${left > 0 ? `Add ${money(left)} more for free standard delivery (demo rate)` : 'Standard delivery is free on this bag (demo rate)'}</div><div class="fs"><i style="width:${pct}%"></i></div>
        <div class="tot g"><span>Subtotal</span><span>${money(t.sub)}</span></div><a class="btn block" href="#/checkout">Checkout</a></div>` : ''}`;
    d.onclick = e => { const q = e.target.closest('[data-q]'); if (q) { const [pid, size, dd] = q.dataset.q.split('|'); APP.setQty(pid + '|' + size, +dd); } const r = e.target.closest('[data-rm]'); if (r) APP.removeLine(r.dataset.rm); };
  };

  /* ---------- search ---------- */
  function openSearch() { $('#search').classList.add('on'); lock(); renderSearch(''); setTimeout(() => $('#q').focus(), 350); }
  function renderSearch(q) {
    const r = $('#qres'); q = q.trim().toLowerCase();
    if (!q) {
      const rec = GK.searches();
      r.innerHTML = `${rec.length ? `<h6>Recent searches</h6><div class="tags">${rec.map(x => `<a class="chip" href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div>` : ''}<h6>Popular</h6><div class="tags">${['earrings', 'rings', 'bracelets'].map(x => `<a class="chip" href="#/search?q=${encodeURIComponent(x)}">${x}</a>`).join('')}</div><h6>Suggested for you</h6><div class="grid">${pub().filter(p => p.bestseller).slice(0, 5).map(APP.card).join('')}</div>`; return;
    }
    const res = APP.find(q), cats = GK.CATS.filter(c => c.n.toLowerCase().includes(q));
    r.innerHTML = (cats.length ? `<h6>Categories</h6><div class="tags">${cats.map(c => `<a class="chip" href="#/collections/${c.k === 'sets' ? 'jewellery-sets' : c.k === 'men' ? 'mens-jewellery' : c.k}">${esc(c.n)}</a>`).join('')}</div>` : '') +
      (res.length ? `<h6>${res.length} piece${res.length > 1 ? 's' : ''}</h6><div class="grid">${res.slice(0, 10).map(APP.card).join('')}</div><p style="margin-top:28px"><a class="lnk" href="#/search?q=${encodeURIComponent(q)}">See all results</a></p>`
        : `<div class="empty"><div class="h3">No pieces for \u201C${esc(q)}\u201D</div><p>Try a simpler word, such as hoop, ring or pendant, or browse everything.</p><a class="btn" style="margin-top:22px" href="#/collections/all">Shop all</a></div>`);
  }
  APP.find = q => { q = q.toLowerCase().trim(); const words = q.split(/\s+/); return pub().filter(p => { const hay = (p.name + ' ' + p.cat + ' ' + p.sub + ' ' + p.tags.join(' ') + ' ' + p.colour + ' ' + p.finish + ' ' + p.style + ' ' + (p.giftable ? 'gift' : '')).toLowerCase(); return words.every(w => { const s = w.replace(/s$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return new RegExp('\\b' + s).test(hay); }); }); };
  document.addEventListener('input', e => { if (e.target.id === 'q') renderSearch(e.target.value); });
  document.addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter') { const v = e.target.value.trim(); if (v) { const rs = [v, ...GK.searches().filter(x => x !== v)].slice(0, 6); GK.saveSearches(rs); location.hash = '#/search?q=' + encodeURIComponent(v); closeAll(); } } });

  /* ---------- router ---------- */
  function parse() { const h = location.hash.replace(/^#/, '') || '/'; const [path, qs] = h.split('?'); const q = {}; (qs || '').split('&').filter(Boolean).forEach(p => { const [k, v] = p.split('='); q[k] = decodeURIComponent(v || ''); }); return { path, q }; }
  APP.setHome = on => { document.body.classList.toggle('home', on); const h = $('#hdr'); if (h) h.classList.toggle('solid', !on || scrollY > 60); };
  APP.mount = (html, title, desc) => {
    const a = $('#app'); a.innerHTML = html; document.title = title ? title + ' | Shakti Gems & Jewels' : 'Shakti Gems & Jewels | Trusted name since 1937';
    let m = $('meta[name=description]'); if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); } m.content = desc || 'Shakti Gems & Jewels, South Delhi: designer diamond and gold jewellery since 1937.';
    let c = $('link[rel=canonical]'); if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c); } c.href = location.href.split('#')[0] + location.hash.split('?')[0];
    const og = (p, v) => { let e = $(`meta[property="${p}"]`); if (!e) { e = document.createElement('meta'); e.setAttribute('property', p); document.head.appendChild(e); } e.content = v; };
    og('og:title', document.title); og('og:description', m.content); og('og:type', 'website'); og('og:image', location.href.split('#')[0].replace(/[^/]*$/, '') + 'media/hero.jpg');
    window.scrollTo(0, 0); observe(); wireVideos(); APP.count();
  };
  function observe() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv:not(.in)').forEach(e => io.observe(e));
  }
  function wireVideos() {
    const saver = navigator.connection && navigator.connection.saveData;
    const vs = $$('video[data-v]'); if (!vs.length) return;
    const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && v.offsetParent !== null) { if (!v.src) v.src = v.dataset.v; v.play().catch(() => { }); } else v.pause(); }), { threshold: .15 });
    vs.forEach(v => { v.muted = true; v.addEventListener('error', () => { v.style.display = 'none'; }); if (saver || matchMedia('(prefers-reduced-motion:reduce)').matches) return; io.observe(v); });
  }
  function stackScroll() {
    const s = $('.stack'); if (!s) return; const r = s.getBoundingClientRect(), p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
    $$('.sv', s).forEach((e, i) => e.style.setProperty('--p', p * [-1, 1.4, -.7][i]));
  }
  function route() {
    const { path, q } = parse(); closeAll();
    for (const [re, fn] of APP.routes) { const m = path.match(re); if (m) { fn(m, q); return; } }
    APP.setHome(false); APP.mount(`<div class="empty" style="padding-top:140px"><div class="h3">This page has moved</div><p>Let us take you back to the collection.</p><a class="btn" style="margin-top:22px" href="#/">Return home</a></div>`, 'Page not found');
  }
  APP.route = route;

  /* ---------- home ---------- */
  const vid = (cls, src, poster, ratio) => `<div class="sv ${cls}"><video data-v="${src}" poster="${poster}" muted loop playsinline preload="none" aria-hidden="true"></video><img class="fb" src="${poster}" alt="" style="position:absolute;inset:0;z-index:-1"></div>`;
  APP.routes.push([/^\/$/, () => {
    APP.setHome(true);
    const ps = pub(), feat = ps.filter(p => p.featured).slice(0, 8), best = ps.filter(p => p.bestseller).slice(0, 8);
    const catTiles = GK.CATS.map(c => `<a class="ct rv" href="#/collections/${c.k === 'sets' ? 'jewellery-sets' : c.k === 'men' ? 'mens-jewellery' : c.k}"><img loading="lazy" src="${imgT(c.img)}" alt="${esc(c.n)}"><div class="cap"><b>${esc(c.n)}</b><span>Shop</span></div></a>`).join('');
    const strips = ['earrings', 'rings', 'bangles', 'bracelets', 'necklaces', 'sets'].map((k, i) => { const c = GK.CATS.find(x => x.k === k), slug = k === 'sets' ? 'jewellery-sets' : k; return `<li class="ks-slice${i ? '' : ' is-open'}"><button class="ks-btn" type="button" aria-expanded="${!i}" aria-controls="ks-${i}"><span class="ks-no">0${i + 1}</span><span class="ks-name">${esc(c.n)}</span></button><img loading="lazy" src="${imgP(c.img)}" alt="${esc(c.n)}"><div class="ks-txt" id="ks-${i}"><p>${esc(c.blurb)}</p><a class="lnk" href="#/collections/${slug}">See ${esc(c.n.toLowerCase())}</a></div></li>`; }).join('');
    const s = S();
    APP.mount(`
    <section class="hero" aria-label="Shakti Gems and Jewels">
      <img class="poster" src="media/hero.jpg" alt="Diamond rings, a diamond choker and a solitaire ring from Shakti Gems and Jewels">
      <video class="vd" data-v="media/hero.mp4" poster="media/hero.jpg" muted loop playsinline preload="none" aria-hidden="true"></video>
      <video class="vm" data-v="media/hero-m.mp4" poster="media/hero-m.jpg" muted loop playsinline preload="none" aria-hidden="true"></video>
      <div class="in"><div class="wm-lock"><h1 class="wm" aria-label="Shakti Gems and Jewels">Shakti</h1><span class="wm-sub" aria-hidden="true">Gems &amp; Jewels</span></div><div class="side"><p>${esc(s.tagline)}</p><div class="cta"><a class="btn" href="#/collections/all">Explore collection</a></div></div></div>
      <div class="scrollcue" aria-hidden="true"></div>
    </section>
    <section class="s wrap ks"><div class="sechead"><div><span class="eyebrow">Shop by jewellery</span><h2 class="h2">Earrings, rings, bangles <em>and more.</em></h2></div><a class="lnk" href="#/collections/all">View all</a></div><ol class="ks-list">${strips}</ol></section>
    <section class="s wrap" style="padding-top:0"><div class="intro"><div style="position:relative"><div class="ph rv"><img loading="lazy" src="${imgP(73)}" alt="Two hands wearing diamond rings"></div><div class="ph b rv"><img loading="lazy" src="${imgP(50)}" alt="A wrist wearing four diamond tennis bracelets"></div></div>
      <div class="tx rv"><span class="eyebrow">South Delhi, since 1937</span><h2 class="h2">Some things never <em>lose their shine.</em></h2><p class="lead">Designer diamond jewellery from a Govt. approved jeweller. Natural, certified and custom-crafted.</p><p style="margin-top:34px"><a class="lnk" href="#/pages/story">Our story</a></p></div></div></section>
    <section class="s wrap bg-bone" style="margin-inline:0;padding-inline:var(--pad)"><div class="sechead"><div><span class="eyebrow">Featured collection</span><h2 class="h2">Pieces to keep <em>forever.</em></h2></div><a class="lnk" href="#/collections/all">Shop all</a></div><div class="grid">${feat.map(APP.card).join('')}</div></section>
    <section class="story"><img loading="lazy" src="${imgP(156)}" alt="A woman wearing sapphire drop earrings and a ring"><div class="in"><span class="eyebrow">The collection</span><h2 class="h1">An expression of <em style="color:#cfc8b8">you.</em></h2><a class="btn light" href="#/collections/all">Explore the collection</a></div></section>
    <section class="s wrap"><div class="promise">${s.benefits.map(b => `<div class="rv"><b>${esc(b.t)}</b><p>${esc(b.d)}</p></div>`).join('')}</div></section>
    <section class="s wrap trust" style="padding-top:0"><h2 class="h2">Why 10,000+ families <em>trust Shakti.</em></h2><ul><li class="rv"><span><img loading="lazy" src="img/trust/care.png" alt=""></span><p>Free lifetime<br>jewellery maintenance</p></li><li class="rv"><span><img loading="lazy" src="img/trust/valuer.png" alt=""></span><p>Govt. approved<br>jewellery valuer</p></li><li class="rv"><span><img loading="lazy" src="img/trust/diamond.png" alt=""></span><p>Free natural<br>diamond testing</p></li><li class="rv"><span><img loading="lazy" src="img/trust/gold.png" alt=""></span><p>Free gold<br>purity testing</p></li><li class="rv"><span><img loading="lazy" src="img/trust/huid.png" alt=""></span><p>100%<br>HUID jewellery</p></li><li class="rv"><span><img loading="lazy" src="img/trust/exchange.png" alt=""></span><p>100% exchange of<br>jewellery for lifetime</p></li><li class="rv"><span><img loading="lazy" src="img/trust/igi.png" alt=""></span><p>IGI/GIA certified<br>natural diamond</p></li><li class="rv"><span><img loading="lazy" src="img/trust/trusted.png" alt=""></span><p>IGI<br>trusted jeweller</p></li><li class="rv"><span><img loading="lazy" src="img/trust/factory.png" alt=""></span><p>Direct factory<br>to consumer</p></li></ul></section>
    <section class="s wrap certs" style="padding-top:0"><div class="sechead"><div><span class="eyebrow">Assurance</span><h2 class="h2">Certified <em>by.</em></h2></div></div><ul>${[['sgl', 'SGL'], ['bis', 'BIS 916 and 750, 100% hallmarked jewellery'], ['gia', 'GIA'], ['cgl', 'CGL, The Certified Gemological Laboratory of Europe'], ['iages', 'IAGES, Indian Association for Gold Excellence and Standards'], ['igi', 'International Gemological Institute']].map(c => `<li class="rv"><img loading="lazy" src="img/cert/${c[0]}.png" alt="${c[1]}"></li>`).join('')}</ul></section>
    <section class="s wrap" style="padding-top:0"><div class="sechead"><div><span class="eyebrow">@${esc(s.instagram)}</span><h2 class="h2">Follow the <em>reflection.</em></h2></div><a class="lnk" href="https://www.instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener">Follow @${esc(s.instagram.toUpperCase())}</a></div><div class="ig">${[13, 48, 63, 10, 73, 57].map((i, k) => `<a class="rv" href="https://www.instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener" aria-label="Shakti Gems and Jewels on Instagram"><img loading="lazy" src="${imgT(i)}" alt=""></a>`).join('')}</div></section>
    <section class="s wrap visit" style="padding-top:0"><div class="sechead"><div><span class="eyebrow">Our store</span><h2 class="h2">Visit <em>us.</em></h2></div></div>
      <div class="vbox"><div class="car"><div class="vph on"><img src="img/store/front.jpg" alt="Shakti Gems &amp; Jewels shop front"></div><div class="vph"><img src="img/store/inside.jpg" alt="Inside the Shakti Gems &amp; Jewels store"></div><div class="dots"><button type="button" data-i="0" aria-label="Show photo 1" class=on></button><button type="button" data-i="1" aria-label="Show photo 2"></button></div></div>
      <div class="vtx"><h3>GK-2, South Delhi</h3><p>Shop No. 10, Ground Floor, JMD Kohinoor Gallery, Masjid Moth, Greater Kailash-II, New Delhi 110048</p><p>Open 11 am to 8 pm. Tuesday closed.</p><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=28.53679,77.2385848" target="_blank" rel="noopener">Get directions</a></div></div></section>
`,
      '', 'Shakti Gems & Jewels, South Delhi: diamond and gold earrings, rings, bangles, bracelets, necklaces and bridal sets.');
    const slices = $$('.ks-slice'), openSlice = li => slices.forEach(x => { x.classList.toggle('is-open', x === li); $('.ks-btn', x).setAttribute('aria-expanded', x === li); });
    slices.forEach(li => { $('.ks-btn', li).onclick = () => openSlice(li); if (matchMedia('(hover:hover) and (pointer:fine)').matches) li.onpointerenter = () => openSlice(li); });
    stackScroll();
  }]);

  /* ---------- collections ---------- */
  const SORTS = [['rec', 'Recommended'], ['new', 'Newest'], ['pa', 'Price: low to high'], ['pd', 'Price: high to low'], ['best', 'Bestselling']];
  function baseList(slug, q) {
    const col = GK.COLLECTIONS.find(c => c.slug === slug); if (!col) return null; let ps = pub();
    if (col.f) ps = ps.filter(col.f); else if (col.cat) ps = ps.filter(p => p.cat === col.cat); else if (col.gender) ps = ps.filter(p => p.gender === col.gender);
    else if (slug === 'new-arrivals') ps = ps.filter(p => p.newArrival); else if (slug === 'bestsellers') ps = ps.filter(p => p.bestseller);
    return { col, ps };
  }
  APP.routes.push([/^\/collections\/([a-z-]+)$/, (m, q) => {
    const b = baseList(m[1], q); if (!b) return route404();
    APP.setHome(false);
    const F = { sub: q.sub ? [q.sub] : [], cat: q.cat ? [q.cat] : [], fin: [], col: [], gen: q.gender ? [q.gender] : [], sty: q.style ? [q.style] : [], min: q.min || '', max: q.max || '', stock: false, flag: [], sort: q.sort || 'rec', n: 12 };
    const { col } = b, all = b.ps;
    const uniq = k => [...new Set(all.map(p => p[k]))].sort();
    const apply = () => {
      let l = all.filter(p => (!F.sub.length || F.sub.includes(p.sub)) && (!F.cat.length || F.cat.includes(p.cat)) && (!F.fin.length || F.fin.includes(p.finish)) && (!F.col.length || F.col.includes(p.colour)) && (!F.gen.length || F.gen.includes(p.gender) || (p.gender === 'unisex' && F.gen.length)) && (!F.sty.length || F.sty.includes(p.style)) &&
        (!F.min || p.price >= +F.min) && (!F.max || p.price <= +F.max) && (!F.stock || p.stock !== 0) && (!F.flag.includes('b') || p.bestseller) && (!F.flag.includes('n') || p.newArrival) && (!F.flag.includes('g') || p.giftable));
      l = l.slice(); const so = F.sort;
      if (so === 'new') l.sort((a, c) => c.createdAt - a.createdAt); else if (so === 'pa') l.sort((a, c) => a.price - c.price); else if (so === 'pd') l.sort((a, c) => c.price - a.price); else if (so === 'best') l.sort((a, c) => (c.bestseller - a.bestseller) || (c.featured - a.featured)); else l.sort((a, c) => (c.featured - a.featured) || (c.bestseller - a.bestseller) || a.id - c.id);
      return l;
    };
    const chk = (key, label, vals) => vals.length < 2 ? '' : `<details ${F[key].length ? 'open' : ''}><summary>${label}</summary><div class="opts">${vals.map(v => `<label><input type="checkbox" data-f="${key}" value="${esc(v)}" ${F[key].includes(v) ? 'checked' : ''}> ${esc(key === 'cat' ? ((GK.CATS.find(c => c.k === v) || {}).n || v) : v === 'men' ? "Men's" : v === 'women' ? "Women's" : v)}</label>`).join('')}</div></details>`;
    const html = () => `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> / ${col.slug === 'all' ? 'Shop all' : '<a href="#/collections/all">Shop</a> / ' + (col.parent ? esc(col.parent) + ' / ' : '') + esc(col.n)}</nav>
      <section class="chead"><div class="tx"><span class="eyebrow">${esc(col.parent || 'Collection')}</span><h1 class="h1">${esc(col.n)}</h1><p class="lead">${esc(col.blurb || '')}</p></div><div class="im"><img src="${imgP(col.img)}" alt=""></div></section>
      <div class="bar"><div class="cnt" id="cnt"></div><div class="rt"><button class="fbtn" data-open="filt">Filters</button><label class="sr" for="sort">Sort</label><select id="sort">${SORTS.map(s => `<option value="${s[0]}" ${F.sort === s[0] ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></div></div>
      <div class="chips" id="chips"></div>
      <div class="shop"><aside class="filt" id="filt" aria-label="Filters"><div class="fh" style="display:none;justify-content:space-between;margin-bottom:18px"><b class="serif" style="font-size:28px;font-weight:500">Filters</b><button class="ic" data-close aria-label="Close filters">${I.x}</button></div><a href="#" class="clear" id="clr">Clear all</a>
        ${!col.cat ? chk('cat', 'Category', [...new Set(all.map(p => p.cat))].map(c => c)) : chk('sub', 'Type', uniq('sub'))}
        <details ${F.min || F.max ? 'open' : ''}><summary>Price</summary><div class="range"><input type="number" id="pmin" min="0" placeholder="Min" value="${esc(F.min)}" aria-label="Minimum price"><input type="number" id="pmax" min="0" placeholder="Max" value="${esc(F.max)}" aria-label="Maximum price"></div></details>
        ${chk('fin', 'Finish', uniq('finish'))}${chk('col', 'Colour', uniq('colour'))}${col.gender ? '' : chk('gen', 'Gender', ['women', 'men'])}${chk('sty', 'Style', uniq('style'))}
        <details><summary>Availability</summary><div class="opts"><label><input type="checkbox" id="fstock"> In stock only</label></div></details>
        ${col.slug === 'all' ? `<details><summary>Collection</summary><div class="opts">${[['b', 'Bestsellers'], ['n', 'New arrivals']].map(f => `<label><input type="checkbox" data-f="flag" value="${f[0]}"> ${f[1]}</label>`).join('')}</div></details>` : ''}
        <button class="btn block" style="margin-top:20px" id="fdone" data-close>Show results</button></aside>
        <div><div id="grid"></div></div></div>`;
    APP.mount(html(), col.n, (col.blurb || col.n) + ' Shakti Gems & Jewels, South Delhi.');
    const draw = () => {
      const l = apply(); $('#cnt').textContent = l.length + (l.length === 1 ? ' piece' : ' pieces');
      const names = { cat: c => (GK.CATS.find(x => x.k === c) || {}).n || c, gen: g => g === 'men' ? "Men's" : "Women's", flag: f => ({ b: 'Bestsellers', n: 'New arrivals' }[f]) };
      const ch = []; ['sub', 'cat', 'fin', 'col', 'gen', 'sty', 'flag'].forEach(k => F[k].forEach(v => ch.push(`<button class="chip" data-rm="${k}|${esc(v)}">${esc((names[k] || (x => x))(v))} \u00D7</button>`)));
      if (F.min || F.max) ch.push(`<button class="chip" data-rm="price|">${F.min ? money(F.min) : '\u20B90'} \u2013 ${F.max ? money(F.max) : 'any'} \u00D7</button>`); if (F.stock) ch.push('<button class="chip" data-rm="stock|">In stock \u00D7</button>');
      $('#chips').innerHTML = ch.join('');
      $('#grid').innerHTML = l.length ? `<div class="grid">${l.slice(0, F.n).map(APP.card).join('')}</div>${l.length > F.n ? `<button class="btn ghost more" id="more">Load more (${l.length - F.n})</button>` : ''}` : `<div class="empty"><div class="h3">Nothing matches those filters</div><p>Try removing one, or browse the whole collection.</p><button class="btn ghost" style="margin-top:20px" id="clr2">Clear filters</button></div>`;
      const mo = $('#more'); if (mo) mo.onclick = () => { F.n += 12; draw(); }; const c2 = $('#clr2'); if (c2) c2.onclick = clear;
    };
    const clear = () => { Object.assign(F, { sub: [], cat: [], fin: [], col: [], gen: [], sty: [], flag: [], min: '', max: '', stock: false, n: 12 }); $$('.filt input').forEach(i => { if (i.type === 'checkbox') i.checked = false; else i.value = ''; }); draw(); };
    $('#filt').addEventListener('change', e => { const t = e.target; if (t.dataset.f) { const a = F[t.dataset.f]; if (t.checked) a.push(t.value); else a.splice(a.indexOf(t.value), 1); } else if (t.id === 'fstock') F.stock = t.checked; F.n = 12; draw(); });
    $('#filt').addEventListener('input', e => { if (e.target.id === 'pmin') { F.min = e.target.value; draw(); } if (e.target.id === 'pmax') { F.max = e.target.value; draw(); } });
    $('#clr').onclick = e => { e.preventDefault(); clear(); };
    $('#sort').onchange = e => { F.sort = e.target.value; draw(); };
    $('#chips').onclick = e => { const b = e.target.closest('[data-rm]'); if (!b) return; const [k, v] = b.dataset.rm.split('|'); if (k === 'price') { F.min = F.max = ''; $('#pmin').value = $('#pmax').value = ''; } else if (k === 'stock') { F.stock = false; $('#fstock').checked = false; } else { F[k] = F[k].filter(x => x !== v); const i = $(`.filt input[data-f="${k}"][value="${v}"]`); if (i) i.checked = false; } draw(); };
    draw();
  }]);
  function route404() { APP.routes.slice(-1); APP.setHome(false); APP.mount(`<div class="empty" style="padding-top:140px"><div class="h3">We could not find that</div><a class="btn" style="margin-top:22px" href="#/collections/all">Shop all jewellery</a></div>`, 'Not found'); }

  /* ---------- search results page / wishlist ---------- */
  APP.routes.push([/^\/search$/, (m, q) => {
    APP.setHome(false); const res = APP.find(q.q || '');
    APP.mount(`<nav class="crumbs"><a href="#/">Home</a> / Search</nav><div class="wrap" style="padding-top:30px;padding-bottom:90px"><span class="eyebrow">Search results</span><h1 class="h1" style="font-size:clamp(36px,5vw,70px);margin:12px 0 34px">\u201C${esc(q.q || '')}\u201D</h1>${res.length ? `<div class="grid">${res.map(APP.card).join('')}</div>` : `<div class="empty"><div class="h3">No pieces found</div><p>Try a simpler word, such as hoop, ring or pendant.</p><a class="btn" style="margin-top:22px" href="#/collections/all">Shop all</a></div>`}</div>`, 'Search');
  }]);
  APP.routes.push([/^\/wishlist$/, () => {
    APP.setHome(false); const ids = GK.wish(), ps = ids.map(id => GK.productById(id)).filter(Boolean);
    APP.mount(`<nav class="crumbs"><a href="#/">Home</a> / Wishlist</nav><div class="wrap" style="padding-top:30px;padding-bottom:90px"><span class="eyebrow">Saved on this device</span><h1 class="h1" style="font-size:clamp(36px,5vw,70px);margin:12px 0 34px">Your wishlist</h1>${ps.length ? `<div class="grid">${ps.map(APP.card).join('')}</div>` : `<div class="empty"><div class="h3">Nothing saved yet</div><p>Tap the heart on any piece to keep it here.</p><a class="btn" style="margin-top:22px" href="#/collections/all">Discover jewellery</a></div>`}</div>`, 'Wishlist');
  }]);

  /* ---------- product page ---------- */
  APP.routes.push([/^\/product\/([a-z0-9-]+)$/, m => {
    const p = GK.product(m[1]); if (!p || p.published === false) return route404(); APP.setHome(false);
    const rv = GK.recent().filter(id => id !== p.id); GK.saveRecent([p.id, ...rv].slice(0, 8));
    const cat = GK.CATS.find(c => c.k === p.cat), colSlug = cat.k === 'sets' ? 'jewellery-sets' : cat.k === 'men' ? 'mens-jewellery' : cat.k;
    const rel = pub().filter(x => x.cat === p.cat && x.id !== p.id).concat(pub().filter(x => x.cat !== p.cat && x.style === p.style)).slice(0, 4);
    const recent = rv.map(id => GK.productById(id)).filter(Boolean).slice(0, 4);
    const out = p.stock === 0, low = p.stock != null && p.stock > 0 && p.stock <= 3;
    const rows = [['Piece', p.sub], ['Material', p.material], ['Purity', p.purity], ['Finish', p.finish], ['Colour', p.colour], ['Weight', p.weight], ['Dimensions', p.dimensions]].filter(r => r[1]);
    APP.mount(`<nav class="crumbs"><a href="#/">Home</a> / <a href="#/collections/${colSlug}">${esc(cat.n)}</a> / ${esc(p.name)}</nav>
      <div class="pdp"><div class="gal"><div class="th">${p.imgs.map((i, k) => `<button class="${k ? '' : 'on'}" data-th="${k}" aria-label="View image ${k + 1}"><img src="${imgT(i)}" alt=""></button>`).join('')}</div><div class="mn" id="mn"><img id="mimg" src="${imgP(p.imgs[0])}" alt="${esc(p.name)} from Shakti Gems and Jewels"></div></div>
      <div class="info"><span class="sub">${esc(p.sub)} \u00B7 ${esc(cat.n)}</span><h1>${esc(p.name)}</h1><div class="pr">${money(p.price)}</div><div class="tax">Inclusive of taxes (to be confirmed by the shop)</div><p class="desc">${esc(p.desc)}</p>
        ${p.sizes ? `<div class="opt"><div class="lab"><span>${p.cat === 'rings' ? 'Ring size (India)' : p.cat === 'bracelets' ? 'Wrist size' : p.cat === 'bangles' ? 'Bangle size' : 'Length'}</span><a href="#/pages/sizing">Size guide</a></div><div class="sz" id="sz">${p.sizes.map(s => `<button data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
        <div class="stock ${out ? 'out' : low ? 'low' : ''}">${out ? 'Sold out' : low ? 'Only ' + p.stock + ' left' : 'In stock'}</div>
        <div class="buy"><div class="qty"><button id="qm" aria-label="Decrease">\u2212</button><span id="qv">1</span><button id="qp" aria-label="Increase">+</button></div><button class="btn" id="addb" ${out ? 'disabled' : ''}>${out ? 'Sold out' : 'Add to bag'}</button></div>
        <div class="buy2"><button class="btn ghost" id="buyb" ${out ? 'disabled' : ''}>Buy now</button><button class="wlb ${wished(p.id) ? 'on' : ''}" data-wl="${p.id}" aria-label="Save to wishlist" aria-pressed="${wished(p.id)}">${I.heart}</button></div>
        <div class="acc"><details open><summary>Product details</summary><div class="bd"><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}<dt>Code</dt><dd>${esc(p.sku)}</dd></dl></div></details>
        <details><summary>Shipping</summary><div class="bd">Delivered in a Shakti box. Delivery times and charges are set by the shop; the demo rates are ${money(S().ship.standard)} standard (free above ${money(S().ship.freeAbove)}) and ${money(S().ship.express)} express. <a class="lnk" href="#/pages/shipping">Shipping policy</a></div></details>
        <details><summary>Returns</summary><div class="bd">The return and exchange window will be confirmed by the shop before launch. <a class="lnk" href="#/pages/returns">Returns policy</a></div></details>
        <details><summary>Care</summary><div class="bd">Store apart in the pouch provided, away from moisture and perfume. Wipe gently with a soft dry cloth after wearing. Take off before swimming, bathing or exercise.</div></details>
        <details><summary>Questions</summary><div class="bd"><b>Can I change the size?</b> Exchange terms will be confirmed by the shop.<br><b>Where do I ask more?</b> <a class="lnk" href="#/pages/contact">Contact us</a></div></details></div></div></div>
      <section class="s wrap" style="padding-top:20px"><div class="sechead"><h2 class="h2">You may <em>also like</em></h2></div><div class="grid">${rel.map(APP.card).join('')}</div></section>
      ${recent.length ? `<section class="s wrap bg-bone" style="margin-inline:0;padding-inline:var(--pad);padding-block:70px"><div class="sechead"><h2 class="h2">Recently <em>viewed</em></h2></div><div class="grid">${recent.map(APP.card).join('')}</div></section>` : ''}
      <div class="sticky"><b>${money(p.price)}</b><button class="btn" id="addb2" ${out ? 'disabled' : ''}>${out ? 'Sold out' : 'Add to bag'}</button></div>
      <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, sku: p.sku, image: p.imgs.map(i => location.href.split('#')[0].replace(/[^/]*$/, '') + imgP(i)), offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: out ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } }).replace(/</g, '\\u003c')}</script>`,
      p.name, p.desc);
    let size = null, qty = 1;
    const need = () => { if (p.sizes && !size) { APP.toast('Please choose a size'); const z = $('#sz'); z.scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; } return true; };
    $$('[data-th]').forEach(b => b.onclick = () => { $$('[data-th]').forEach(x => x.classList.remove('on')); b.classList.add('on'); $('#mimg').src = imgP(p.imgs[+b.dataset.th]); });
    const mn = $('#mn'); mn.onclick = () => mn.classList.toggle('z'); mn.onmousemove = e => { if (mn.classList.contains('z')) { const r = mn.getBoundingClientRect(); $('#mimg').style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; } }; mn.onmouseleave = () => mn.classList.remove('z');
    const sz = $('#sz'); if (sz) sz.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; size = b.dataset.s; $$('#sz button').forEach(x => x.classList.toggle('on', x === b)); };
    $('#qm').onclick = () => { qty = Math.max(1, qty - 1); $('#qv').textContent = qty; }; $('#qp').onclick = () => { if (p.stock != null && qty >= p.stock) return APP.toast('Only ' + p.stock + ' in stock'); qty++; $('#qv').textContent = qty; };
    const add = () => need() && APP.addToCart(p.id, size, qty);
    $('#addb').onclick = add; $('#addb2').onclick = add;
    $('#buyb').onclick = () => { if (need() && APP.addToCart(p.id, size, qty, true)) location.hash = '#/checkout'; };
  }]);

  /* ---------- boot ---------- */
  window.addEventListener('hashchange', route);
  (function megaClose() {
    const shut = () => { const n = document.querySelector('.nav'); if (n) n.classList.add('shut'); const a = document.activeElement; if (a && a.closest && a.closest('.nav')) a.blur(); };
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.nav a')) shut(); });
    window.addEventListener('hashchange', shut);
    document.addEventListener('mouseover', e => { const n = document.querySelector('.nav'); if (n && n.classList.contains('shut') && !(e.target.closest && e.target.closest('.nav'))) n.classList.remove('shut'); });
    document.addEventListener('mouseout', e => { const n = document.querySelector('.nav'); if (n && !e.relatedTarget) n.classList.remove('shut'); });
  })();
  window.addEventListener('DOMContentLoaded', () => { shell(); route(); });
})();

// store photo carousel
function carShow(car, i) {
  const n = car.querySelectorAll('.vph').length; i = (i + n) % n;
  car.querySelectorAll('.vph').forEach((e, j) => e.classList.toggle('on', j === i));
  car.querySelectorAll('.dots button').forEach((e, j) => e.classList.toggle('on', j === i));
}
document.addEventListener('click', e => { const d = e.target.closest('.car .dots button'); if (d) carShow(d.closest('.car'), +d.dataset.i); });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => document.querySelectorAll('.car').forEach(c => {
  if (!c.matches(':hover')) carShow(c, [...c.querySelectorAll('.vph')].findIndex(e => e.classList.contains('on')) + 1);
}), 3500);
