/* Shakti admin panel (demo). Reads and writes the same localStorage data as the storefront, so an order placed on the shop
   shows here at once. Login is a demo gate only (credentials in assets/data.js settings); a real back end replaces it before launch. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = GK.money, when = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), whenL = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const im = (i, c) => `<img class="th" src="../${GK.img(i, true)}" alt="">`;
  let view = 'dashboard', OF = { q: '', st: '', gift: false }, PQ = '';
  const toast = m => { const t = $('#tt'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2200); };

  function login() {
    const s = GK.settings();
    $('#root').innerHTML = `<div class="login"><form id="lf"><h1>Shakti</h1><p>Admin panel (demo)</p><div class="demo">Demo login: <b>${esc(s.adminUser)}</b> / <b>${esc(s.adminPass)}</b></div><div class="fld"><label for="u">Email</label><input id="u" value="${esc(s.adminUser)}" autocomplete="username"></div><div class="fld"><label for="p">Password</label><input id="p" type="password" value="" autocomplete="current-password"></div><div id="le" style="color:var(--bad);font-size:13px;min-height:20px"></div><button class="btn" style="width:100%">Sign in</button></form></div>`;
    $('#lf').onsubmit = e => { e.preventDefault(); if ($('#u').value.trim() === s.adminUser && $('#p').value === s.adminPass) { sessionStorage.setItem('sg_admin', '1'); shell(); } else $('#le').textContent = 'Email or password is incorrect.'; };
  }
  function shell() {
    const os = GK.orders(), nw = os.filter(o => o.status === 'New').length;
    const nav = [['dashboard', 'Dashboard'], ['orders', 'Orders', nw], ['gifts', 'Gift orders'], ['products', 'Products'], ['coupons', 'Coupons'], ['settings', 'Settings']];
    $('#root').innerHTML = `<div class="app"><aside class="side"><div class="lg">Shakti</div><small>Admin</small><nav>${nav.map(n => `<a href="#${n[0]}" data-v="${n[0]}" class="${view === n[0] ? 'on' : ''}">${n[1]}${n[2] ? `<b>${n[2]}</b>` : ''}</a>`).join('')}</nav><div class="bt"><a href="../index.html" target="_blank">View shop</a><button id="lo">Sign out</button></div></aside><main class="main" id="mn"></main></div><div class="modal" id="md"><div class="box" id="mb"></div></div><div class="toast" id="tt"></div>`;
    $('#lo').onclick = () => { sessionStorage.removeItem('sg_admin'); login(); };
    $('#md').onclick = e => { if (e.target.id === 'md' || e.target.classList.contains('x')) $('#md').classList.remove('on'); };
    go(location.hash.replace('#', '') || 'dashboard');
  }
  function go(v) { view = v; $$('.side nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v)); ({ dashboard, orders: () => orders(false), gifts: () => orders(true), products, coupons, settings }[v] || dashboard)(); window.scrollTo(0, 0); }
  window.addEventListener('hashchange', () => { if (sessionStorage.getItem('sg_admin')) go(location.hash.replace('#', '') || 'dashboard'); });

  /* ---------- dashboard ---------- */
  function dashboard() {
    const os = GK.orders().filter(o => o.status !== 'Cancelled'), now = Date.now(), D = 864e5;
    const in30 = os.filter(o => now - o.ts < 30 * D), rev = in30.reduce((a, o) => a + o.total, 0), gifts = in30.filter(o => o.gift);
    const days = [...Array(14)].map((_, i) => { const d0 = new Date(now - (13 - i) * D); d0.setHours(0, 0, 0, 0); const t0 = d0.getTime(); return { l: d0.getDate(), v: os.filter(o => o.ts >= t0 && o.ts < t0 + D).reduce((a, o) => a + o.total, 0) }; });
    const mx = Math.max(...days.map(d => d.v), 1), ps = GK.products(), low = ps.filter(p => p.stock != null && p.stock <= 3).sort((a, b) => a.stock - b.stock);
    const recent = GK.orders().slice(0, 7);
    $('#mn').innerHTML = `<h1>Dashboard</h1><p class="sub">Last 30 days. Orders placed on the demo shop appear here.</p>
      <div class="kpis"><div class="kpi"><small>Revenue</small><b>${money(rev)}</b><span>${in30.length} orders</span></div><div class="kpi"><small>Average order</small><b>${money(in30.length ? rev / in30.length : 0)}</b><span>per order</span></div><div class="kpi"><small>Gift orders</small><b>${gifts.length}</b><span>${in30.length ? Math.round(gifts.length / in30.length * 100) : 0}% of orders</span></div><div class="kpi"><small>To pack</small><b>${GK.orders().filter(o => o.status === 'New' || o.status === 'Confirmed').length}</b><span>new and confirmed</span></div><div class="kpi"><small>Low stock</small><b>${low.length}</b><span>3 or fewer left</span></div></div>
      <div class="card"><h3>Revenue, last 14 days</h3><div class="bars">${days.map(d => `<div style="height:${Math.max(2, d.v / mx * 100)}%" title="${money(d.v)}"><span>${d.l}</span></div>`).join('')}</div></div>
      <div class="two"><div class="card"><h3>Recent orders</h3><table><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>${recent.map(o => `<tr class="cl" data-o="${o.id}"><td>${esc(o.id)} ${o.gift ? '<span class="pill gf">Gift</span>' : ''}</td><td>${esc(o.customer.name)}</td><td>${money(o.total)}</td><td><span class="pill ${o.status}">${o.status}</span></td></tr>`).join('')}</table></div>
      <div class="card"><h3>Low stock</h3>${low.length ? `<table>${low.map(p => `<tr><td>${im(p.imgs[0])}</td><td>${esc(p.name)}</td><td class="right"><b style="color:${p.stock === 0 ? 'var(--bad)' : 'var(--warn)'}">${p.stock === 0 ? 'Sold out' : p.stock + ' left'}</b></td></tr>`).join('')}</table>` : '<p class="muted">All pieces are well stocked.</p>'}</div></div>`;
    $$('[data-o]').forEach(r => r.onclick = () => openOrder(r.dataset.o));
  }

  /* ---------- orders ---------- */
  function orders(giftOnly) {
    if (giftOnly) OF.gift = true; else if (view === 'orders') OF.gift = false;
    const draw = () => {
      let os = GK.orders().filter(o => (!OF.gift || o.gift) && (!OF.st || o.status === OF.st) && (!OF.q || (o.id + o.customer.name + o.customer.email + o.ship.name + o.ship.city).toLowerCase().includes(OF.q.toLowerCase())));
      $('#ot').innerHTML = `<table><tr><th>Order</th><th>Date</th><th>Customer (billing)</th>${OF.gift ? '<th>Recipient</th><th>Wrap</th><th>Message</th><th>Price</th>' : '<th>Items</th>'}<th class="right">Total</th><th>Status</th></tr>${os.map(o => `<tr class="cl" data-o="${o.id}"><td><b>${esc(o.id)}</b> ${o.gift && !OF.gift ? '<span class="pill gf">Gift</span>' : ''}</td><td>${when(o.ts)}</td><td>${esc(o.customer.name)}<br><span class="muted">${esc(o.customer.phone)}</span></td>
        ${OF.gift ? `<td>${esc(o.ship.name)}<br><span class="muted">${esc(o.ship.city)}</span></td><td>${esc(o.gift.wrap.name)}</td><td style="max-width:240px"><em>${esc((o.gift.message || '').slice(0, 70))}</em></td><td>${o.gift.hidePrice ? 'Hide price' : 'Show'}</td>` : `<td>${o.items.map(i => esc(i.name)).join(', ').slice(0, 60)}</td>`}<td class="right">${money(o.total)}</td><td><span class="pill ${o.status}">${o.status}</span></td></tr>`).join('') || '<tr><td colspan="9" class="muted">No orders match.</td></tr>'}</table>`;
      $$('[data-o]').forEach(r => r.onclick = () => openOrder(r.dataset.o));
    };
    $('#mn').innerHTML = `<h1>${OF.gift ? 'Gift orders' : 'Orders'}</h1><p class="sub">${OF.gift ? 'Gift messages, wrap and price-hiding requests to pack.' : 'Every order from the demo shop.'}</p><div class="tb"><input id="oq" placeholder="Search order, name, city" value="${esc(OF.q)}"><select id="os"><option value="">All statuses</option>${GK.STATUSES.map(s => `<option ${OF.st === s ? 'selected' : ''}>${s}</option>`).join('')}</select><span class="sp"></span><button class="btn ghost sm" id="ox">Export CSV</button></div><div id="ot"></div>`;
    $('#oq').oninput = e => { OF.q = e.target.value; draw(); }; $('#os').onchange = e => { OF.st = e.target.value; draw(); };
    $('#ox').onclick = () => { const rows = [['Order', 'Date', 'Customer', 'Phone', 'Recipient', 'City', 'Gift', 'Total', 'Status']].concat(GK.orders().map(o => [o.id, new Date(o.ts).toISOString().slice(0, 10), o.customer.name, o.customer.phone, o.ship.name, o.ship.city, o.gift ? 'Yes' : 'No', o.total, o.status])); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })); a.download = 'shakti-orders.csv'; a.click(); };
    draw();
  }
  function openOrder(id) {
    const o = GK.orders().find(x => x.id === id); if (!o) return; const g = o.gift;
    $('#mb').innerHTML = `<button class="x" aria-label="Close">×</button><h2>${esc(o.id)} <span class="pill ${o.status}">${o.status}</span> ${g ? '<span class="pill gf">Gift</span>' : ''}</h2><p class="muted" style="margin-bottom:14px">${whenL(o.ts)}${o.demo ? ' · sample order' : ''}</p>
      <div class="grid2"><div class="card"><h3>${g ? 'Billing customer (the sender)' : 'Customer'}</h3><dl class="kv"><dt>Name</dt><dd>${esc(o.customer.name)}</dd><dt>Mobile</dt><dd>${esc(o.customer.phone)}</dd><dt>Email</dt><dd>${esc(o.customer.email)}</dd>${o.billing ? `<dt>Billing</dt><dd>${esc(o.billing.line1)}, ${esc(o.billing.city)} ${esc(o.billing.pin)}</dd>` : ''}<dt>Payment</dt><dd>${esc(o.payment.method)} (${esc(o.payment.status)})</dd></dl></div>
      <div class="card"><h3>${g ? 'Ship to the recipient' : 'Ship to'}</h3><dl class="kv"><dt>Name</dt><dd>${esc(o.ship.name)}</dd>${o.ship.phone ? `<dt>Mobile</dt><dd>${esc(o.ship.phone)}</dd>` : ''}<dt>Address</dt><dd>${esc(o.ship.line1)}${o.ship.line2 ? ', ' + esc(o.ship.line2) : ''}<br>${esc(o.ship.city)}, ${esc(o.ship.state)} ${esc(o.ship.pin)}</dd><dt>Method</dt><dd>${esc(o.shipMethod)}</dd></dl></div></div>
      ${g ? `<div class="gift"><h4>Gift details</h4><dl class="kv"><dt>From (card)</dt><dd>${esc(g.sender)}</dd><dt>Gift wrap</dt><dd>${esc(g.wrap.name)}${g.wrap.fee ? ' (' + money(g.wrap.fee) + ')' : ''}</dd>${g.recipient.email ? `<dt>Recipient email</dt><dd>${esc(g.recipient.email)}</dd>` : ''}${g.date ? `<dt>Preferred date</dt><dd>${esc(g.date)}</dd>` : ''}<dt>Packing slip</dt><dd><b>${g.hidePrice ? 'Customer asked to HIDE prices' : 'Prices may be shown'}</b></dd></dl><div class="msg">${g.message ? '“' + esc(g.message) + '”' : '<span class="muted">No message</span>'}</div></div>` : ''}
      <table><tr><th></th><th>Item</th><th>Size</th><th>Qty</th><th class="right">${g && g.hidePrice ? 'Price (internal)' : 'Price'}</th></tr>${o.items.map(i => `<tr><td>${im(i.img)}</td><td>${esc(i.name)}</td><td>${esc(i.size || '')}</td><td>${i.qty}</td><td class="right">${money(i.price * i.qty)}</td></tr>`).join('')}</table>
      <div class="card" style="margin-top:14px"><dl class="kv"><dt>Subtotal</dt><dd>${money(o.sub)}</dd>${o.disc ? `<dt>Discount</dt><dd>−${money(o.disc)} (${esc(o.coupon)})</dd>` : ''}<dt>Delivery</dt><dd>${o.shipFee ? money(o.shipFee) : 'Free'}</dd>${o.wrapFee ? `<dt>Gift wrap</dt><dd>${money(o.wrapFee)}</dd>` : ''}<dt><b>Total</b></dt><dd><b>${money(o.total)}</b></dd></dl></div>
      <div class="row" style="margin-top:14px"><div class="fld" style="margin:0"><label>Status</label><select id="st">${GK.STATUSES.map(s => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div><button class="btn" id="sv" style="margin-top:18px">Save status</button><button class="btn ghost" id="pr" style="margin-top:18px">Print packing slip</button></div>`;
    $('#md').classList.add('on');
    $('#sv').onclick = () => { const os = GK.orders(), x = os.find(z => z.id === id); x.status = $('#st').value; GK.saveOrders(os); toast('Order ' + id + ' set to ' + x.status); $('#md').classList.remove('on'); shell(); };
    $('#pr').onclick = () => window.print();
  }

  /* ---------- products ---------- */
  function products() {
    const draw = () => {
      const ps = GK.products().filter(p => !PQ || (p.name + p.sku + p.cat).toLowerCase().includes(PQ.toLowerCase()));
      $('#pt').innerHTML = `<table><tr><th></th><th>Product</th><th>Category</th><th class="right">Price</th><th>Stock</th><th>Status</th></tr>${ps.map(p => `<tr class="cl" data-p="${p.id}"><td>${im(p.imgs[0])}</td><td><b>${esc(p.name)}</b><br><span class="muted">${esc(p.sku)}${p.demo ? ' · sample' : ''}</span></td><td>${esc((GK.CATS.find(c => c.k === p.cat) || {}).n || p.cat)}</td><td class="right">${money(p.price)}</td><td>${p.stock == null ? '—' : p.stock === 0 ? '<b style="color:var(--bad)">Sold out</b>' : p.stock <= 3 ? `<b style="color:var(--warn)">${p.stock} left</b>` : p.stock}</td><td>${p.published === false ? '<span class="pill">Hidden</span>' : '<span class="pill Delivered">Live</span>'}</td></tr>`).join('')}</table>`;
      $$('[data-p]').forEach(r => r.onclick = () => editProduct(+r.dataset.p));
    };
    $('#mn').innerHTML = `<h1>Products</h1><p class="sub">The catalogue shown on the shop. Replace the sample pieces with real stock here, or import a JSON file.</p><div class="tb"><input id="pq" placeholder="Search products" value="${esc(PQ)}"><span class="sp"></span><button class="btn ghost sm" id="pe">Export JSON</button><label class="btn ghost sm" style="cursor:pointer">Import JSON<input type="file" id="pi" accept="application/json" hidden></label><button class="btn sm" id="pa">Add product</button></div><div id="pt"></div>`;
    $('#pq').oninput = e => { PQ = e.target.value; draw(); };
    $('#pa').onclick = () => editProduct(0);
    $('#pe').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(GK.products(), null, 2)], { type: 'application/json' })); a.download = 'shakti-inventory.json'; a.click(); };
    $('#pi').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { let arr = JSON.parse(t); if (!Array.isArray(arr)) throw 0; const cur = GK.products(); let id = Math.max(0, ...cur.map(p => p.id)), n = 0; arr.forEach(x => { if (!x.name || !(x.price > 0) || !x.cat) return; const slug = (x.slug || x.name).toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); const ex = cur.find(p => p.slug === slug); const rec = Object.assign({ desc: '', sub: '', imgs: [0], gender: 'women', style: 'Everyday', finish: 'Plain gold', colour: 'Yellow gold', tags: [], material: null, purity: null, weight: null, dimensions: null, sizes: null, variants: null, stock: null, compareAtPrice: null, video: null, featured: false, bestseller: false, newArrival: false, giftable: false, published: true, createdAt: Date.now() }, ex || {}, x, { slug }); if (ex) Object.assign(ex, rec); else { rec.id = ++id; rec.sku = x.sku || 'SG-' + String(rec.id).padStart(3, '0'); cur.push(rec); } n++; }); GK.saveProducts(cur); toast(n + ' products imported'); products(); } catch (er) { toast('That file is not valid inventory JSON'); } }); };
    draw();
  }
  function editProduct(id) {
    const ps = GK.products(), p = id ? ps.find(x => x.id === id) : { name: '', desc: '', cat: 'earrings', sub: '', price: 999, imgs: [], stock: 10, gender: 'women', style: 'Everyday', finish: 'Plain gold', colour: 'Yellow gold', sizes: null, giftable: true, featured: false, bestseller: false, newArrival: true, published: true, material: null, purity: null, weight: null, tags: [] };
    const C = (k, l) => `<label class="row" style="gap:6px"><input type="checkbox" id="e_${k}" ${p[k] ? 'checked' : ''}> ${l}</label>`;
    $('#mb').innerHTML = `<button class="x" aria-label="Close">×</button><h2>${id ? 'Edit product' : 'Add product'}</h2><div class="grid2">
      <div class="fld w"><label>Name</label><input id="e_name" value="${esc(p.name)}"></div><div class="fld w"><label>Description</label><textarea id="e_desc" rows="3">${esc(p.desc)}</textarea></div>
      <div class="fld"><label>Category</label><select id="e_cat">${GK.CATS.map(c => `<option value="${c.k}" ${p.cat === c.k ? 'selected' : ''}>${c.n}</option>`).join('')}</select></div><div class="fld"><label>Type (e.g. Hoop)</label><input id="e_sub" value="${esc(p.sub)}"></div>
      <div class="fld"><label>Price (₹)</label><input id="e_price" type="number" min="1" value="${p.price}"></div><div class="fld"><label>Stock</label><input id="e_stock" type="number" min="0" value="${p.stock == null ? '' : p.stock}"></div>
      <div class="fld"><label>Gender</label><select id="e_gender">${['women', 'men', 'unisex'].map(g => `<option ${p.gender === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div><div class="fld"><label>Sizes (comma separated, optional)</label><input id="e_sizes" value="${esc((p.sizes || []).join(', '))}"></div>
      <div class="fld"><label>Purity (only if verified)</label><input id="e_purity" value="${esc(p.purity || '')}" placeholder="leave empty until confirmed"></div><div class="fld"><label>Weight (only if known)</label><input id="e_weight" value="${esc(p.weight || '')}" placeholder="e.g. 4.2 g"></div>
      <div class="fld w"><label>Photos</label><div class="row" id="e_imgs">${(p.imgs || []).map((i, k) => `<span style="position:relative"><img class="th" style="width:60px;height:75px" src="../${GK.img(i, true)}" alt=""><button data-ri="${k}" style="position:absolute;top:-6px;right:-6px;background:#fff;border:1px solid var(--line);width:20px;height:20px;border-radius:10px;font-size:12px">×</button></span>`).join('')}<label class="btn ghost sm" style="cursor:pointer">Upload photo<input type="file" id="e_up" accept="image/*" hidden></label></div><span class="muted" style="font-size:12px">Uploads are resized and kept in this browser (demo). A real image store replaces this at launch.</span></div>
      <div class="w row">${C('giftable', 'Giftable')}${C('featured', 'Featured')}${C('bestseller', 'Bestseller')}${C('newArrival', 'New arrival')}${C('published', 'Published')}</div></div>
      <div class="row" style="margin-top:18px"><button class="btn" id="e_save">Save product</button>${id ? '<button class="btn bad" id="e_del">Delete</button>' : ''}</div>`;
    $('#md').classList.add('on');
    let imgs = (p.imgs || []).slice();
    $('#e_imgs').onclick = e => { const b = e.target.closest('[data-ri]'); if (b) { imgs.splice(+b.dataset.ri, 1); b.parentElement.remove(); } };
    $('#e_up').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); imgs.push(c.toDataURL('image/jpeg', .78)); toast('Photo added. Save to keep it.'); }; im.src = r.result; }; r.readAsDataURL(f); };
    $('#e_save').onclick = () => {
      const name = $('#e_name').value.trim(), price = +$('#e_price').value; if (!name || !(price > 0)) return toast('Name and a price are required');
      const sizes = $('#e_sizes').value.split(',').map(s => s.trim()).filter(Boolean), st = $('#e_stock').value;
      const rec = Object.assign({}, p, { name, desc: $('#e_desc').value.trim(), cat: $('#e_cat').value, sub: $('#e_sub').value.trim() || 'Piece', price, stock: st === '' ? null : +st, gender: $('#e_gender').value, sizes: sizes.length ? sizes : null, purity: $('#e_purity').value.trim() || null, weight: $('#e_weight').value.trim() || null, imgs: imgs.length ? imgs : [0], giftable: $('#e_giftable').checked, featured: $('#e_featured').checked, bestseller: $('#e_bestseller').checked, newArrival: $('#e_newArrival').checked, published: $('#e_published').checked, demo: p.demo && id ? p.demo : false });
      rec.slug = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); rec.tags = [rec.cat, rec.sub.toLowerCase(), rec.style.toLowerCase(), rec.gender];
      if (id) ps[ps.findIndex(x => x.id === id)] = rec; else { rec.id = Math.max(0, ...ps.map(x => x.id)) + 1; rec.sku = 'SG-' + String(rec.id).padStart(3, '0'); rec.createdAt = Date.now(); ps.push(rec); }
      GK.saveProducts(ps); $('#md').classList.remove('on'); toast('Product saved'); products();
    };
    const d = $('#e_del'); if (d) d.onclick = () => { if (confirm('Delete this product from the shop?')) { GK.saveProducts(ps.filter(x => x.id !== id)); $('#md').classList.remove('on'); toast('Product deleted'); products(); } };
  }

  /* ---------- coupons / settings ---------- */
  function coupons() {
    const cs = GK.coupons();
    $('#mn').innerHTML = `<h1>Coupons</h1><p class="sub">Codes customers can apply at checkout.</p><table><tr><th>Code</th><th>Type</th><th>Value</th><th>Minimum</th><th>Active</th><th></th></tr>${cs.map((c, i) => `<tr><td><b>${esc(c.code)}</b><br><span class="muted">${esc(c.note || '')}</span></td><td>${c.type === 'percent' ? 'Percent' : 'Flat'}</td><td>${c.type === 'percent' ? c.value + '%' : money(c.value)}</td><td>${money(c.min)}</td><td><input type="checkbox" data-t="${i}" ${c.active ? 'checked' : ''}></td><td><button class="btn bad sm" data-d="${i}">Delete</button></td></tr>`).join('')}</table>
      <div class="card" style="margin-top:18px"><h3>New coupon</h3><div class="grid2"><div class="fld"><label>Code</label><input id="c_code"></div><div class="fld"><label>Type</label><select id="c_type"><option value="percent">Percent off</option><option value="flat">Flat amount off</option></select></div><div class="fld"><label>Value</label><input id="c_val" type="number" min="1"></div><div class="fld"><label>Minimum order (₹)</label><input id="c_min" type="number" min="0" value="0"></div></div><button class="btn" id="c_add">Add coupon</button></div>`;
    $$('[data-t]').forEach(c => c.onchange = () => { cs[+c.dataset.t].active = c.checked; GK.saveCoupons(cs); toast('Coupon updated'); });
    $$('[data-d]').forEach(b => b.onclick = () => { cs.splice(+b.dataset.d, 1); GK.saveCoupons(cs); coupons(); });
    $('#c_add').onclick = () => { const code = $('#c_code').value.trim().toUpperCase(), v = +$('#c_val').value; if (!code || !(v > 0) || cs.some(c => c.code === code)) return toast('Enter a new code and a value'); cs.push({ code, type: $('#c_type').value, value: v, min: +$('#c_min').value || 0, active: true, note: 'Added in admin' }); GK.saveCoupons(cs); toast('Coupon added'); coupons(); };
  }
  function settings() {
    const s = GK.settings();
    $('#mn').innerHTML = `<h1>Settings</h1><p class="sub">Shop details, delivery and gift options. Changes apply to the shop immediately.</p>
      <div class="card"><h3>Shop</h3><div class="grid2"><div class="fld"><label>Shop name</label><input id="s_name" value="${esc(s.name)}"></div><div class="fld"><label>Tagline</label><input id="s_tag" value="${esc(s.tagline)}"></div><div class="fld"><label>Email</label><input id="s_email" value="${esc(s.email || '')}"></div><div class="fld"><label>Phone / WhatsApp</label><input id="s_phone" value="${esc(s.phone || '')}"></div><div class="fld"><label>GST number</label><input id="s_gst" value="${esc(s.gst || '')}"></div><div class="fld"><label>Instagram handle</label><input id="s_ig" value="${esc(s.instagram)}"></div><div class="fld w"><label>Address</label><input id="s_addr" value="${esc(s.address || '')}"></div><div class="fld w"><label>Announcement bar (one message per line)</label><textarea id="s_ann" rows="3">${esc(s.announcements.join('\n'))}</textarea></div></div></div>
      <div class="card"><h3>Delivery</h3><div class="grid2"><div class="fld"><label>Standard delivery (₹)</label><input id="d_std" type="number" min="0" value="${s.ship.standard}"></div><div class="fld"><label>Express delivery (₹)</label><input id="d_exp" type="number" min="0" value="${s.ship.express}"></div><div class="fld"><label>Free standard delivery above (₹)</label><input id="d_free" type="number" min="0" value="${s.ship.freeAbove}"></div></div></div>
      <div class="card"><h3>Gifting</h3><div class="grid2">${s.giftWrap.map((w, i) => `<div class="fld"><label>Wrap option ${i + 1}: name</label><input data-w="n${i}" value="${esc(w.name)}"></div><div class="fld"><label>Fee (₹)</label><input data-w="f${i}" type="number" min="0" value="${w.fee}"></div>`).join('')}<div class="fld"><label>Gift message limit (characters)</label><input id="g_max" type="number" min="40" max="500" value="${s.giftMsgMax}"></div></div></div>
      <div class="row"><button class="btn" id="s_save">Save settings</button><button class="btn bad" id="s_reset">Reset demo data</button></div>`;
    $('#s_save').onclick = () => { const n = JSON.parse(JSON.stringify(s)); n.name = $('#s_name').value.trim() || 'Shakti Gems & Jewels'; n.tagline = $('#s_tag').value.trim(); n.email = $('#s_email').value.trim() || null; n.phone = $('#s_phone').value.trim() || null; n.gst = $('#s_gst').value.trim() || null; n.instagram = $('#s_ig').value.trim().replace(/^@/, ''); n.address = $('#s_addr').value.trim() || null; n.announcements = $('#s_ann').value.split('\n').map(x => x.trim()).filter(Boolean); n.ship = { standard: +$('#d_std').value || 0, express: +$('#d_exp').value || 0, freeAbove: +$('#d_free').value || 0, note: s.ship.note }; n.giftWrap.forEach((w, i) => { w.name = $(`[data-w=n${i}]`).value.trim() || w.name; w.fee = +$(`[data-w=f${i}]`).value || 0; }); n.giftMsgMax = +$('#g_max').value || 200; GK.saveSettings(n); toast('Settings saved'); };
    $('#s_reset').onclick = () => { if (confirm('Reset all demo data (products, orders, coupons, settings) on this device?')) GK.reset(); };
  }
  if (sessionStorage.getItem('sg_admin')) shell(); else login();
})();
