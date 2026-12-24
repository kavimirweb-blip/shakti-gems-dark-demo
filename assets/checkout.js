/* Shakti checkout, gifting, order pages, account and information pages.
   PAYMENT IS SIMULATED: no card details are collected or stored, and nothing is charged. Connect Razorpay (or another gateway)
   in placeOrder() below once the shop has merchant details. Accounts are demo accounts stored on this device only. */
(function () {
  const { $, $$, esc, I, money, toast } = APP;
  const S = () => GK.settings();
  const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  const RE = { email: /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/, phone: /^[6-9]\d{9}$/, pin: /^\d{6}$/ };
  const mine = () => { try { return JSON.parse(localStorage.getItem('sg1_mine') || '[]'); } catch (e) { return []; } };
  const when = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- checkout ---------- */
  let CO;
  const blankAddr = () => ({ name: '', phone: '', line1: '', line2: '', city: '', state: '', pin: '', country: 'India' });
  function initCO() {
    const d = GK.draft(), u = GK.user();
    CO = Object.assign({ contact: { name: u ? u.name : '', email: u ? u.email : '', phone: u ? u.phone || '' : '' }, ship: blankAddr(), gift: false, g: { email: '', message: '', sender: '', wrap: 'standard', hide: false, date: '' }, billSame: true, bill: blankAddr(), delivery: 'standard', pay: 'upi', coupon: '' }, d);
    CO.step = 0; CO.errors = {};
    if (!CO.g.sender) CO.g.sender = (CO.contact.name || '').split(' ')[0];
  }
  const saveDraft = () => { const { contact, ship, gift, g, billSame, bill, coupon } = CO; GK.saveDraft({ contact, ship, gift, g, billSame, bill, coupon }); };
  const fld = (id, label, val, o) => { o = o || {}; const er = CO.errors[id]; return `<div class="f ${o.w ? 'w' : ''} ${er ? 'bad' : ''}"><label for="${id}">${label}${o.req === false ? ' <span style="font-weight:400;letter-spacing:0;text-transform:none;color:var(--mute)">(optional)</span>' : ''}</label>${o.select ? `<select id="${id}" autocomplete="${o.ac || 'off'}"><option value="">Select</option>${o.select.map(x => `<option ${x === val ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>` : o.area ? `<textarea id="${id}" rows="5" maxlength="${o.max}" placeholder="${esc(o.ph || '')}">${esc(val)}</textarea>` : `<input id="${id}" type="${o.type || 'text'}" value="${esc(val)}" autocomplete="${o.ac || 'off'}" ${o.inputmode ? `inputmode="${o.inputmode}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} placeholder="${esc(o.ph || '')}" ${o.min ? `min="${o.min}"` : ''}>`}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}<span class="er">${er ? esc(er) : ''}</span></div>`; };
  const addrFields = (pfx, a, who) => `${fld(pfx + 'name', who + ' name', a.name, { ac: 'name' })}${fld(pfx + 'phone', 'Mobile number', a.phone, { ac: 'tel', inputmode: 'numeric', max: 10, ph: '10-digit mobile', hint: pfx === 's_' && CO.gift ? 'Used by the courier only.' : '' })}${fld(pfx + 'line1', 'House / building', a.line1, { w: 1, ac: 'address-line1' })}${fld(pfx + 'line2', 'Street / locality', a.line2, { w: 1, ac: 'address-line2', req: false })}${fld(pfx + 'city', 'City', a.city, { ac: 'address-level2' })}${fld(pfx + 'state', 'State', a.state, { select: STATES, ac: 'address-level1' })}${fld(pfx + 'pin', 'PIN code', a.pin, { ac: 'postal-code', inputmode: 'numeric', max: 6 })}${fld(pfx + 'country', 'Country', a.country, { select: ['India'] })}`;
  const wrapOf = () => (S().giftWrap.find(w => w.id === CO.g.wrap) || S().giftWrap[0]);
  const optsOf = () => ({ coupon: CO.coupon, shipMethod: CO.delivery, wrapFee: CO.gift ? wrapOf().fee : 0 });

  function sumCol() {
    const ls = GK.lines(), t = GK.totals(optsOf());
    return `<aside class="ordsum"><h4>Your order</h4>${ls.map(l => `<div class="li"><div class="im"><img src="${GK.img(l.p.imgs[0], true)}" alt=""></div><div><div class="nm">${esc(l.p.name)}</div><div class="meta">${l.size ? 'Size ' + esc(l.size) + ' · ' : ''}Qty ${l.qty}</div><div style="font:600 13px var(--sans)">${CO.gift && CO.g.hide ? '' : money(l.p.price * l.qty)}</div></div></div>`).join('')}
      <div class="cp"><input id="cpn" placeholder="Coupon code" value="${esc(CO.coupon)}" aria-label="Coupon code"><button id="cpb">Apply</button></div><div id="cpm" style="font-size:12.5px;min-height:18px;margin:-8px 0 10px;color:var(--mute)">${CO.coupon ? (t.coupon ? 'Coupon applied.' : 'This coupon does not apply to this order.') : ''}</div>
      <div class="tot"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.disc ? `<div class="tot"><span>Discount (${esc(t.coupon)})</span><span>−${money(t.disc)}</span></div>` : ''}
      <div class="tot"><span>Delivery</span><span>${t.shipFee ? money(t.shipFee) : 'Free'}</span></div>${CO.gift ? `<div class="tot"><span>Gift wrap</span><span>${t.wrapFee ? money(t.wrapFee) : 'Included'}</span></div>` : ''}
      <div class="tot g"><span>Total</span><span>${money(t.total)}</span></div><p style="font-size:12px;color:var(--mute)">Delivery rates and taxes shown are demo values until confirmed by the shop.</p></aside>`;
  }
  const STEPS = ['Contact', 'Shipping', 'Gift', 'Delivery', 'Payment'];
  function stepHead(i, title, sum) { const done = CO.step > i; return `<div class="stp"><div class="sh"><h3><small>0${i + 1}</small>${title}</h3>${done ? `<button data-edit="${i}">Edit</button>` : ''}</div>${done ? `<div class="sum">${sum}</div>` : ''}`; }

  function stepBody(i) {
    const c = CO.contact, s = CO.ship, g = CO.g, ss = S();
    if (i === 0) return `<div class="fg">${fld('c_name', 'Your full name', c.name, { ac: 'name' })}${fld('c_phone', 'Mobile number', c.phone, { ac: 'tel', inputmode: 'numeric', max: 10, ph: '10-digit mobile' })}${fld('c_email', 'Email', c.email, { w: 1, type: 'email', ac: 'email' })}</div><p style="font-size:13px;color:var(--mute);margin:14px 0">This is the billing customer. We send your order updates here.</p><button class="btn" data-next>Continue to shipping</button>`;
    if (i === 1) return `<label class="chk" style="margin-bottom:20px"><input type="checkbox" id="giftA" ${CO.gift ? 'checked' : ''}><span><b>This order is a gift</b><br><small style="color:var(--mute)">We will deliver it to the recipient and keep your payment details private.</small></span></label>
      <div class="fg">${addrFields('s_', s, CO.gift ? "Recipient's" : 'Full')}</div>
      ${CO.gift ? `<div style="margin-top:22px"><h4 class="serif" style="font:500 22px var(--serif);margin-bottom:12px">Billing address (yours)</h4><div class="fg">${addrFields('b_', CO.bill, 'Billing')}</div></div>` :
        `<label class="chk" style="margin:20px 0 0"><input type="checkbox" id="billSame" ${CO.billSame ? 'checked' : ''}><span>Billing address is the same as the delivery address</span></label>${CO.billSame ? '' : `<div class="fg" style="margin-top:18px">${addrFields('b_', CO.bill, 'Billing')}</div>`}`}
      <button class="btn" style="margin-top:22px" data-next>Continue</button>`;
    if (i === 2) return `<label class="giftsw"><div class="gi">${I.gift}</div><div><b>Send this order as a gift</b><small>Add a message, choose gift wrap and keep the price private.</small></div><input type="checkbox" id="giftB" ${CO.gift ? 'checked' : ''}></label>
      ${CO.gift ? `<div class="gpanel"><div><div class="fg">${fld('g_sender', 'From (your name on the card)', g.sender || (c.name || '').split(' ')[0], { max: 40 })}${fld('g_email', "Recipient's email", g.email, { type: 'email', req: false, hint: 'We can send a gift notification (optional).' })}${fld('g_msg', 'Gift message', g.message, { area: 1, max: ss.giftMsgMax, ph: 'Write something meaningful...' })}<div class="hint" style="font-size:12px;color:var(--mute);margin-top:-6px"><span id="gct">${g.message.length}</span> / ${ss.giftMsgMax}</div>
          <div class="f"><label>Gift wrap</label>${ss.giftWrap.map(w => `<label class="opt-card ${g.wrap === w.id ? 'on' : ''}"><input type="radio" name="gw" value="${w.id}" ${g.wrap === w.id ? 'checked' : ''}><span><b>${esc(w.name)}</b><small>${esc(w.note)}</small></span><span class="pp">${w.fee ? money(w.fee) : 'Included'}</span></label>`).join('')}</div>
          ${fld('g_date', 'Preferred delivery date', g.date, { type: 'date', req: false, hint: 'A request only. The shop will confirm what it can do.' })}
          <label class="chk"><input type="checkbox" id="g_hide" ${g.hide ? 'checked' : ''}><span>Hide prices on the packing slip<br><small style="color:var(--mute)">A request. The shop confirms whether it can do this for your order.</small></span></label></div></div>
        <div class="gcard"><div class="cd"><div class="lg">Shakti Gems &amp; Jewels</div><div class="to" id="gto">For ${esc(CO.ship.name || 'you')}</div><div class="ms" id="gms">${esc(g.message || 'Write something meaningful...')}</div><div class="fr" id="gfr">With love, ${esc(g.sender || (c.name || '').split(' ')[0] || 'you')}</div></div><small>This is how your card will look. Your payment details are never shared with the recipient.</small></div></div>` : '<p style="color:var(--mute);margin-top:6px">Not sending a gift? Continue as normal.</p>'}
      <button class="btn" style="margin-top:24px" data-next>Continue to delivery</button>`;
    if (i === 3) { const t1 = GK.totals(Object.assign(optsOf(), { shipMethod: 'standard' })), t2 = GK.totals(Object.assign(optsOf(), { shipMethod: 'express' }));
      return `<label class="opt-card ${CO.delivery === 'standard' ? 'on' : ''}"><input type="radio" name="dl" value="standard" ${CO.delivery === 'standard' ? 'checked' : ''}><span><b>Standard delivery</b><small>Delivery time to be confirmed by the shop (demo)</small></span><span class="pp">${t1.shipFee ? money(t1.shipFee) : 'Free'}</span></label>
      <label class="opt-card ${CO.delivery === 'express' ? 'on' : ''}"><input type="radio" name="dl" value="express" ${CO.delivery === 'express' ? 'checked' : ''}><span><b>Express delivery</b><small>Faster delivery (demo)</small></span><span class="pp">${money(t2.shipFee)}</span></label><button class="btn" style="margin-top:14px" data-next>Continue to payment</button>`; }
    if (i === 4) { const t = GK.totals(optsOf()), p = ss.payments;
      return `<div class="demo"><b>Demo payment.</b> No money is taken and no card details are collected. A payment gateway (Razorpay) will be connected before launch.</div><div>${[['upi', 'UPI', 'Pay with any UPI app'], ['card', 'Debit or credit card', 'Handled by the gateway; not collected here'], ['netbanking', 'Net banking', 'Choose your bank at the gateway']].filter(m => p[m[0]]).map(m => `<label class="opt-card ${CO.pay === m[0] ? 'on' : ''}"><input type="radio" name="pm" value="${m[0]}" ${CO.pay === m[0] ? 'checked' : ''}><span><b>${m[1]}</b><small>${m[2]}</small></span></label>`).join('')}</div>
      <button class="btn block" id="payb" style="margin-top:12px">Pay ${money(t.total)} (demo)</button><p style="font-size:12px;color:var(--mute);margin-top:12px;text-align:center">By placing this order you agree to our <a class="lnk" href="#/pages/terms">terms</a> and <a class="lnk" href="#/pages/privacy">privacy policy</a>.</p>`; }
  }
  function drawCO(focus) {
    const root = $('#coleft'); if (!root) return;
    const c = CO.contact, s = CO.ship, ss = S();
    const sums = [`${esc(c.name)} · ${esc(c.phone)}<br>${esc(c.email)}`, `${esc(s.name)}, ${esc(s.line1)}, ${esc(s.city)} ${esc(s.pin)}`, CO.gift ? 'Sending as a gift with ' + esc(wrapOf().name) : 'Not a gift', CO.delivery === 'express' ? 'Express delivery' : 'Standard delivery'];
    root.innerHTML = `<div class="stepper">${STEPS.map((x, i) => `<b class="${CO.step === i ? 'on' : CO.step > i ? 'ok' : ''}">${i + 1}. ${x}</b>`).join('')}</div>` +
      STEPS.map((x, i) => `${stepHead(i, i === 1 && CO.gift ? "Recipient's address" : x === 'Gift' ? 'Gift preferences' : x === 'Contact' ? 'Contact details' : x === 'Shipping' ? 'Shipping address' : x === 'Delivery' ? 'Delivery options' : 'Payment', sums[i])}${CO.step === i ? `<div class="bd">${stepBody(i)}</div>` : ''}</div>`).join('');
    $('#cosum').innerHTML = sumCol();
    if (focus) { const e = $('.f.bad input,.f.bad select,.f.bad textarea'); if (e) e.focus({ preventScroll: false }); }
  }
  const val = id => { const e = $('#' + id); return e ? e.value.trim() : ''; };
  function readStep() {
    const i = CO.step;
    if (i === 0) CO.contact = { name: val('c_name'), phone: val('c_phone'), email: val('c_email') };
    if (i === 1) { CO.gift = $('#giftA').checked; CO.ship = { name: val('s_name'), phone: val('s_phone'), line1: val('s_line1'), line2: val('s_line2'), city: val('s_city'), state: val('s_state'), pin: val('s_pin'), country: val('s_country') || 'India' }; const bs = $('#billSame'); CO.billSame = bs ? bs.checked : false; if ($('#b_name')) CO.bill = { name: val('b_name'), phone: val('b_phone'), line1: val('b_line1'), line2: val('b_line2'), city: val('b_city'), state: val('b_state'), pin: val('b_pin'), country: val('b_country') || 'India' }; }
    if (i === 2 && CO.gift) { CO.g.sender = val('g_sender'); CO.g.email = val('g_email'); CO.g.message = val('g_msg'); CO.g.date = val('g_date'); CO.g.hide = $('#g_hide').checked; const w = $('input[name=gw]:checked'); if (w) CO.g.wrap = w.value; }
    saveDraft();
  }
  function validate() {
    const i = CO.step, e = {}, c = CO.contact, s = CO.ship, g = CO.g;
    const addr = (a, p, nm) => { if (a.name.length < 2) e[p + 'name'] = 'Please enter the ' + nm + ' name.'; if (!RE.phone.test(a.phone)) e[p + 'phone'] = 'Enter a valid 10-digit Indian mobile number.'; if (a.line1.length < 3) e[p + 'line1'] = 'Please enter the house or building.'; if (a.city.length < 2) e[p + 'city'] = 'Please enter the city.'; if (!a.state) e[p + 'state'] = 'Please choose a state.'; if (!RE.pin.test(a.pin)) e[p + 'pin'] = 'Enter a valid 6-digit PIN code.'; };
    if (i === 0) { if (c.name.length < 2) e.c_name = 'Please enter your name.'; if (!RE.phone.test(c.phone)) e.c_phone = 'Enter a valid 10-digit Indian mobile number.'; if (!RE.email.test(c.email)) e.c_email = 'Enter a valid email address.'; }
    if (i === 1) { addr(s, 's_', CO.gift ? "recipient's" : 'full'); if (CO.gift || !CO.billSame) addr(CO.bill, 'b_', 'billing'); }
    if (i === 2 && CO.gift) { if (g.sender.length < 1) e.g_sender = 'Please add your name for the card.'; if (g.email && !RE.email.test(g.email)) e.g_email = 'Enter a valid email or leave this empty.'; if (g.message.length > S().giftMsgMax) e.g_msg = 'Message is too long.'; if (g.date && new Date(g.date) < new Date(new Date().toDateString())) e.g_date = 'Please choose a date in the future.'; }
    CO.errors = e; return !Object.keys(e).length;
  }
  function placeOrder() {
    const btn = $('#payb'); btn.disabled = true; btn.textContent = 'Processing demo payment…';
    setTimeout(() => {
      const ls = GK.lines(), t = GK.totals(optsOf()), id = GK.nextOrderId(), g = CO.g;
      const ps = GK.products(); ls.forEach(l => { const p = ps.find(x => x.id === l.p.id); if (p && p.stock != null) p.stock = Math.max(0, p.stock - l.qty); }); GK.saveProducts(ps);
      const o = { id, ts: Date.now(), status: 'New', customer: CO.contact, ship: CO.ship, billing: CO.gift || !CO.billSame ? CO.bill : null, items: ls.map(l => ({ pid: l.p.id, name: l.p.name, size: l.size, qty: l.qty, price: l.p.price, img: l.p.imgs[0] })), sub: t.sub, disc: t.disc, coupon: t.coupon, shipMethod: CO.delivery === 'express' ? 'Express' : 'Standard', shipFee: t.shipFee, wrapFee: t.wrapFee, total: t.total, payment: { method: { upi: 'UPI', card: 'Card', netbanking: 'Netbanking' }[CO.pay], status: 'Demo payment' }, gift: CO.gift ? { recipient: { name: CO.ship.name, phone: CO.ship.phone, email: g.email }, message: g.message, sender: g.sender, wrap: { id: wrapOf().id, name: wrapOf().name, fee: wrapOf().fee }, hidePrice: g.hide, date: g.date } : null };
      GK.saveOrders([o, ...GK.orders()]); localStorage.setItem('sg1_mine', JSON.stringify([id, ...mine()]));
      GK.saveCart([]); const d = GK.draft(); d.gift = false; d.g = { email: '', message: '', sender: '', wrap: 'standard', hide: false, date: '' }; d.coupon = ''; GK.saveDraft(d);
      APP.count(); location.hash = '#/order/' + id;
    }, 1300);
  }
  APP.routes.push([/^\/checkout$/, () => {
    APP.setHome(false);
    if (!GK.lines().length) { APP.mount(`<div class="empty" style="padding-top:140px"><div class="h3">Your bag is empty</div><p>Add a piece before checking out.</p><a class="btn" style="margin-top:22px" href="#/collections/all">Shop all jewellery</a></div>`, 'Checkout'); return; }
    initCO();
    APP.mount(`<nav class="crumbs"><a href="#/">Home</a> / Checkout</nav><div class="co"><div id="coleft"></div><div id="cosum"></div></div>`, 'Checkout');
    if (GK.draft().gift) { CO.gift = true; }
    drawCO(); APP.onCartChange = () => { if (!GK.lines().length) route(); else { $('#cosum').innerHTML = sumCol(); } };
    const left = $('#coleft');
    left.addEventListener('click', e => {
      if (e.target.closest('[data-next]')) { readStep(); if (!validate()) { drawCO(true); return; } CO.step++; CO.errors = {}; drawCO(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const ed = e.target.closest('[data-edit]'); if (ed) { CO.step = +ed.dataset.edit; drawCO(); return; }
      if (e.target.id === 'payb') { placeOrder(); }
    });
    left.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'giftA') { readStep(); CO.gift = t.checked; drawCO(); }
      if (t.id === 'giftB') { CO.gift = t.checked; saveDraft(); drawCO(); }
      if (t.id === 'billSame') { readStep(); CO.billSame = t.checked; drawCO(); }
      if (t.name === 'gw') { readStep(); CO.g.wrap = t.value; saveDraft(); drawCO(); }
      if (t.name === 'dl') { CO.delivery = t.value; drawCO(); }
      if (t.name === 'pm') { CO.pay = t.value; $$('.opt-card').forEach(l => l.classList.toggle('on', l.querySelector('input').checked)); }
    });
    left.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'g_msg') { $('#gct').textContent = t.value.length; $('#gms').textContent = t.value || 'Write something meaningful...'; }
      if (t.id === 'g_sender') $('#gfr').textContent = 'With love, ' + (t.value || 'you');
      if (t.closest('.f')) t.closest('.f').classList.remove('bad');
    });
    $('#cosum').addEventListener('click', e => { if (e.target.id === 'cpb') { CO.coupon = $('#cpn').value.trim().toUpperCase(); saveDraft(); $('#cosum').innerHTML = sumCol(); } });
    $('#cosum').addEventListener('keydown', e => { if (e.target.id === 'cpn' && e.key === 'Enter') { e.preventDefault(); $('#cpb').click(); } });
  }]);
  const route = () => APP.route();

  /* ---------- order confirmation / tracking ---------- */
  const orderBox = o => `<div class="box"><h5>${o.gift ? 'Delivering to the recipient' : 'Delivering to'}</h5><p>${esc(o.ship.name)}<br>${esc(o.ship.line1)}${o.ship.line2 ? ', ' + esc(o.ship.line2) : ''}<br>${esc(o.ship.city)}, ${esc(o.ship.state)} ${esc(o.ship.pin)}</p></div>
    ${o.gift ? `<div class="box"><h5>Gift details</h5><p><b>From:</b> ${esc(o.gift.sender)}<br><b>Wrap:</b> ${esc(o.gift.wrap.name)}<br>${o.gift.message ? `<b>Message:</b> <em>${esc(o.gift.message)}</em><br>` : ''}${o.gift.hidePrice ? 'Price hiding requested.' : ''}${o.gift.date ? '<br>Preferred date: ' + esc(o.gift.date) : ''}</p></div>` : ''}
    <div class="box"><h5>Items</h5>${o.items.map(i => `<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0"><span>${esc(i.name)}${i.size ? ' (' + esc(i.size) + ')' : ''} × ${i.qty}</span><span>${o.gift && o.gift.hidePrice ? '' : money(i.price * i.qty)}</span></div>`).join('')}<hr style="border:0;border-top:1px solid var(--line);margin:12px 0"><div style="display:flex;justify-content:space-between"><b>Total</b><b>${money(o.total)}</b></div></div>`;
  APP.routes.push([/^\/order\/(SG-\d+)$/, m => {
    APP.setHome(false); const o = GK.orders().find(x => x.id === m[1]);
    if (!o) return APP.mount(`<div class="empty" style="padding-top:140px"><div class="h3">Order not found</div><a class="btn" style="margin-top:22px" href="#/">Return home</a></div>`, 'Order');
    APP.mount(`<div class="done"><span class="eyebrow">Order ${esc(o.id)}</span><h1 class="h1">Thank you, <em>${esc(o.customer.name.split(' ')[0])}.</em></h1><p class="lead" style="margin-inline:auto">${o.gift ? 'Your gift is on its way to be wrapped.' : 'Your order is confirmed and being prepared.'} A confirmation would be sent to ${esc(o.customer.email)} once email is connected.</p>
      <div class="demo" style="margin-top:22px;text-align:left"><b>Demo order.</b> No payment was taken. This order is visible in the admin panel of this demo.</div>${orderBox(o)}<p style="margin-top:34px;display:flex;gap:22px;justify-content:center;flex-wrap:wrap"><a class="btn" href="#/collections/all">Continue shopping</a><a class="btn ghost" href="#/track">Track order</a></p></div>`, 'Order confirmed');
  }]);
  APP.routes.push([/^\/track$/, (m, q) => {
    APP.setHome(false);
    APP.mount(`<div class="auth"><span class="eyebrow">Track order</span><h1>Where is my order?</h1><form id="tf" novalidate><div class="f"><label for="t_id">Order number</label><input id="t_id" placeholder="SG-1042" value="${esc(q.id || '')}"></div><div class="f"><label for="t_c">Mobile or email used at checkout</label><input id="t_c"></div><button class="btn block">Track</button></form><div id="tr" style="margin-top:28px"></div></div>`, 'Track order');
    $('#tf').onsubmit = e => { e.preventDefault(); const id = val('t_id').toUpperCase(), c = val('t_c').toLowerCase(), o = GK.orders().find(x => x.id === id); const ok = o && (o.customer.email.toLowerCase() === c || o.customer.phone === c);
      $('#tr').innerHTML = ok ? `<div class="ord"><div class="hd"><span>${esc(o.id)}</span><span class="pill">${esc(o.status)}</span></div><div>Placed ${when(o.ts)} · ${money(o.total)}</div><div style="color:var(--mute);font-size:13px">${o.items.map(i => esc(i.name)).join(', ')}</div></div>` : `<div class="tbc">We could not find that order. Check the order number and the mobile number or email you used.</div>`; };
  }]);

  /* ---------- account (demo) ---------- */
  const hash = async s => { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sg1|' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return btoa(s); } };
  function authView(tab) {
    const forms = {
      in: `<h1>Sign in</h1><form id="af" novalidate><div class="f"><label for="a_e">Email</label><input id="a_e" type="email" autocomplete="email"></div><div class="f"><label for="a_p">Password</label><input id="a_p" type="password" autocomplete="current-password"></div><div class="er" id="aer" style="color:#b04a4a;font-size:13px;margin-bottom:10px"></div><button class="btn block">Sign in</button></form><p style="margin-top:18px;font-size:14px"><a class="lnk" href="#/account?tab=forgot">Forgot password</a> &nbsp; <a class="lnk" href="#/account?tab=up">Create account</a></p>`,
      up: `<h1>Create account</h1><form id="af" novalidate><div class="f"><label for="a_n">Full name</label><input id="a_n" autocomplete="name"></div><div class="f"><label for="a_e">Email</label><input id="a_e" type="email" autocomplete="email"></div><div class="f"><label for="a_m">Mobile number</label><input id="a_m" inputmode="numeric" maxlength="10" autocomplete="tel"></div><div class="f"><label for="a_p">Password (6+ characters)</label><input id="a_p" type="password" autocomplete="new-password"></div><div class="er" id="aer" style="color:#b04a4a;font-size:13px;margin-bottom:10px"></div><button class="btn block">Create account</button></form><p style="margin-top:18px;font-size:14px"><a class="lnk" href="#/account">I already have an account</a></p>`,
      forgot: `<h1>Reset password</h1><form id="af" novalidate><div class="f"><label for="a_e">Email</label><input id="a_e" type="email"></div><div class="er" id="aer" style="color:#b04a4a;font-size:13px;margin-bottom:10px"></div><button class="btn block">Send reset link</button></form><p style="margin-top:18px;font-size:14px"><a class="lnk" href="#/account">Back to sign in</a></p>`
    };
    APP.mount(`<div class="auth"><div class="demo">Demo accounts are stored on this device only. A real sign-in service is connected before launch.</div>${forms[tab]}</div>`, 'Account');
    $('#af').onsubmit = async e => {
      e.preventDefault(); const er = $('#aer'); er.textContent = ''; const em = val('a_e').toLowerCase(), pw = val('a_p');
      if (!RE.email.test(em)) { er.textContent = 'Enter a valid email address.'; return; }
      if (tab === 'forgot') { er.style.color = 'var(--mute)'; er.textContent = 'If that email has an account, a reset link would be sent (demo: no email is sent).'; return; }
      const acc = GK.accounts();
      if (tab === 'up') { const n = val('a_n'), ph = val('a_m'); if (n.length < 2) { er.textContent = 'Please enter your name.'; return; } if (!RE.phone.test(ph)) { er.textContent = 'Enter a valid 10-digit mobile number.'; return; } if (pw.length < 6) { er.textContent = 'Password needs at least 6 characters.'; return; } if (acc.some(a => a.email === em)) { er.textContent = 'An account with this email already exists.'; return; } acc.push({ email: em, name: n, phone: ph, h: await hash(pw) }); GK.saveAccounts(acc); GK.saveUser({ email: em, name: n, phone: ph }); toast('Welcome, ' + n.split(' ')[0]); location.hash = '#/account'; route(); }
      else { const a = acc.find(x => x.email === em); if (!a || a.h !== await hash(pw)) { er.textContent = 'Email or password is incorrect.'; return; } GK.saveUser({ email: a.email, name: a.name, phone: a.phone }); toast('Signed in'); location.hash = '#/account'; route(); }
    };
  }
  const myOrders = u => { const ids = mine(); return GK.orders().filter(o => ids.includes(o.id) || (u && o.customer.email.toLowerCase() === u.email)); };
  APP.routes.push([/^\/account(?:\/([a-z]+))?$/, (m, q) => {
    APP.setHome(false); const u = GK.user(); if (!u) return authView(q.tab || 'in');
    const sec = m[1] || 'profile', nav = `<nav aria-label="Account">${[['profile', 'Profile'], ['orders', 'My orders'], ['addresses', 'Saved addresses'], ['wishlist', 'Wishlist']].map(x => `<a class="${sec === x[0] ? 'on' : ''}" href="#/account${x[0] === 'profile' ? '' : x[0] === 'wishlist' ? '' : '/' + x[0]}" ${x[0] === 'wishlist' ? 'data-wishlink' : ''}>${x[1]}</a>`).join('')}<a href="#" id="so">Sign out</a></nav>`;
    let body = '';
    if (sec === 'profile') body = `<span class="eyebrow">Profile</span><h1 class="h2" style="margin:12px 0 24px">Hello, <em>${esc(u.name.split(' ')[0])}.</em></h1><form id="pf" class="fg" style="max-width:560px" novalidate>${fld0('p_n', 'Full name', u.name)}${fld0('p_m', 'Mobile number', u.phone || '')}${fld0('p_e', 'Email', u.email, 1)}<div class="w"><button class="btn">Save changes</button></div></form>`;
    if (sec === 'orders') { const os = myOrders(u); body = `<span class="eyebrow">My orders</span><h1 class="h2" style="margin:12px 0 24px">Your <em>orders</em></h1>${os.length ? `<div class="otab">${os.map(o => `<div class="ord"><div class="hd"><a class="lnk" href="#/order/${o.id}">${esc(o.id)}</a><span class="pill">${esc(o.status)}</span></div><div>${when(o.ts)} · ${money(o.total)}${o.gift ? ' · Gift' : ''}</div><div style="color:var(--mute);font-size:13px">${o.items.map(i => esc(i.name)).join(', ')}</div></div>`).join('')}</div>` : `<div class="empty"><div class="h3">No orders yet</div><a class="btn" style="margin-top:20px" href="#/collections/all">Start shopping</a></div>`}`; }
    if (sec === 'addresses') { const ad = GK.addresses(); body = `<span class="eyebrow">Saved addresses</span><h1 class="h2" style="margin:12px 0 24px">Where we <em>deliver</em></h1><div class="otab">${ad.map((a, i) => `<div class="ord"><b>${esc(a.name)}</b><div>${esc(a.line1)}, ${esc(a.city)}, ${esc(a.state)} ${esc(a.pin)}</div><button class="rm" style="text-align:left;font:600 10px var(--sans);letter-spacing:.14em;text-transform:uppercase;text-decoration:underline" data-del="${i}">Remove</button></div>`).join('') || '<p style="color:var(--mute)">No saved addresses yet.</p>'}</div><h3 class="serif" style="font:500 24px var(--serif);margin:30px 0 14px">Add an address</h3><form id="adf" class="fg" style="max-width:560px" novalidate>${fld0('d_name', 'Name', '')}${fld0('d_phone', 'Mobile', '')}<div class="f w"><label for="d_line1">House / building and street</label><input id="d_line1"></div>${fld0('d_city', 'City', '')}<div class="f"><label for="d_state">State</label><select id="d_state"><option value="">Select</option>${STATES.map(s => `<option>${s}</option>`).join('')}</select></div>${fld0('d_pin', 'PIN code', '')}<div class="w er" id="der" style="color:#b04a4a;font-size:13px"></div><div class="w"><button class="btn">Save address</button></div></form>`; }
    APP.mount(`<div class="acct">${nav}<div>${body}</div></div>`, 'My account');
    const so = $('#so'); if (so) so.onclick = e => { e.preventDefault(); GK.saveUser(null); toast('Signed out'); location.hash = '#/'; };
    const wl = $('[data-wishlink]'); if (wl) wl.href = '#/wishlist';
    const pf = $('#pf'); if (pf) pf.onsubmit = e => { e.preventDefault(); const n = val('p_n'), ph = val('p_m'); if (n.length < 2 || (ph && !RE.phone.test(ph))) return toast('Please check your name and mobile number'); const nu = Object.assign({}, u, { name: n, phone: ph }); GK.saveUser(nu); const acc = GK.accounts(), a = acc.find(x => x.email === u.email); if (a) { a.name = n; a.phone = ph; GK.saveAccounts(acc); } toast('Profile saved'); route(); };
    const adf = $('#adf'); if (adf) adf.onsubmit = e => { e.preventDefault(); const a = { name: val('d_name'), phone: val('d_phone'), line1: val('d_line1'), city: val('d_city'), state: val('d_state'), pin: val('d_pin'), country: 'India' }; if (a.name.length < 2 || !RE.phone.test(a.phone) || a.line1.length < 3 || a.city.length < 2 || !a.state || !RE.pin.test(a.pin)) { $('#der').textContent = 'Please complete every field with valid details.'; return; } const ad = GK.addresses(); ad.push(a); GK.saveAddresses(ad); toast('Address saved'); route(); };
    $$('[data-del]').forEach(b => b.onclick = () => { const ad = GK.addresses(); ad.splice(+b.dataset.del, 1); GK.saveAddresses(ad); route(); });
  }]);
  function fld0(id, label, v, ro) { return `<div class="f"><label for="${id}">${label}</label><input id="${id}" value="${esc(v)}" ${ro ? 'readonly' : ''}></div>`; }

  /* ---------- information pages ---------- */
  const TBC = '<div class="tbc"><b>To be completed by the shop.</b> This page is a structure with placeholder wording. The shop adds its legal name, GST details, address and final policy text before launch. Nothing here is legal advice.</div>';
  const PAGES = {
    story: ['Our story', `<p>Shakti Gems &amp; Jewels has been a trusted name since 1937. We are Govt. approved jewellers in South Delhi, known for designer diamond jewellery.</p><p>Natural, certified and custom-crafted: everyday studs and balis, bangles and bracelets, and full bridal sets.</p><div class="tbc">The family's own story and store photographs are added here before launch.</div>`],
    craft: ['Our craft', `<p>Designer diamond jewellery in yellow, rose and white gold, with coloured stones, polki and temple work. Pieces can also be made to order.</p><div class="tbc">Gold purity, weight, diamond grade and certificate details are listed per product once the shop confirms them.</div>`],
    contact: ['Contact us', `<p>We would love to help with sizing, gifting and orders.</p><ul><li>Email: <i>to be added</i></li><li>Phone / WhatsApp: <i>to be added</i></li><li>Store: GK-2, South Delhi (full address to be added)</li><li>Instagram: @shaktigemsnjewelss</li></ul>${TBC}`],
    shipping: ['Shipping information', `<p>Orders are delivered in a Shakti box. The demo rates are ${money(S().ship.standard)} for standard delivery (free above ${money(S().ship.freeAbove)}) and ${money(S().ship.express)} for express.</p><h2>Gift orders</h2><p>Gift orders can be delivered straight to the recipient with a message card. Price-free packing slips are a request that the shop confirms per order.</p>${TBC}`],
    returns: ['Returns and exchanges', `<p>The return and exchange window, conditions and process will be set out here by the shop.</p>${TBC}`],
    refunds: ['Refund policy', `<p>Refund timelines and methods will be set out here by the shop.</p>${TBC}`],
    cancellation: ['Cancellation policy', `<p>Cancellation terms will be set out here by the shop.</p>${TBC}`],
    privacy: ['Privacy policy', `<p>This page explains what personal information we collect (name, contact and delivery details, order history), why, and how you can ask us to correct or delete it.</p>${TBC}`],
    terms: ['Terms and conditions', `<p>The terms of use and sale for this website will be set out here, including price and tax disclosures and applicable consumer protection information.</p>${TBC}`],
    grievance: ['Grievance officer', `<p>Name and contact details of the grievance officer, as required for Indian e-commerce, will be shown here.</p>${TBC}`],
    sizing: ['Size guide', `<h2>Rings (India)</h2><p>Measure the inside diameter of a ring that fits well and match it to the size shown on each product. If you are between sizes, choose the larger one.</p><h2>Chains and necklaces</h2><p>16 in sits at the base of the neck, 18 in on the collarbone, 20 in just below, 24 in on the chest.</p><h2>Bracelets and bangles</h2><p>Measure your wrist and add about 1.5 cm for a comfortable fit.</p><div class="tbc">Exact size charts to be confirmed by the shop.</div>`],
    faq: ['Frequently asked questions', `<div class="faq"><details><summary>Is the payment real?</summary><p>No. This is a demo storefront with simulated payment. A gateway is connected before launch.</p></details><details><summary>How do gifts work?</summary><p>Switch on "This order is a gift" at checkout, add a message, choose gift wrap and enter the recipient's address. Your payment details are never shared with the recipient.</p></details><details><summary>Can I hide the price?</summary><p>You can request a packing slip without prices. The shop confirms whether it can do this for your order.</p></details><details><summary>What is the gold purity and diamond grade?</summary><p>They are shown on a product page once the shop has confirmed them for that piece.</p></details><details><summary>How do I track my order?</summary><p><a class="lnk" href="#/track">Use the order tracker</a> with your order number.</p></details></div>`]
  };
  APP.routes.push([/^\/pages\/([a-z]+)$/, m => {
    APP.setHome(false); const pg = PAGES[m[1]]; if (!pg) return APP.mount('<div class="empty" style="padding-top:140px"><div class="h3">Page not found</div></div>', 'Not found');
    APP.mount(`<nav class="crumbs"><a href="#/">Home</a> / ${esc(pg[0])}</nav><div class="doc"><span class="eyebrow">Shakti Gems &amp; Jewels</span><h1>${esc(pg[0])}</h1>${pg[1]}</div>`, pg[0]);
  }]);
})();
