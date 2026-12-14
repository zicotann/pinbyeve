// w2 wireframe behaviour: bottom-tab set, bottom-sheet cart, quick view, concierge quiz, filters.
const WA_NUMBER = '60000000000'; // placeholder, replace with Pin's number
const cart = { items: [] };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rm = n => 'RM ' + n;
const wa = text => 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text || 'Hi Pin!');

/* ---------- shared chrome (cart sheet + modals) ---------- */
function injectChrome() {
  if (!document.getElementById('cart')) {
    document.body.insertAdjacentHTML('beforeend', `
<div class="sheet-bg" data-close-cart></div>
<aside class="sheet" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-title" aria-hidden="true">
  <div class="sheet-head"><div><p class="small muted">No payment, no account (v1)</p><h2 id="cart-title">Your order (<span data-count>0</span>)</h2></div><button class="btn sm ghost" data-close-cart aria-label="Close order">✕</button></div>
  <div class="sheet-body" data-lines></div>
  <div class="sheet-foot">
    <div class="form-grid"><div class="field"><label for="cart-date">Date</label><input class="input" id="cart-date" type="date" name="date"></div><div class="field"><label for="cart-fulfil">Pickup / delivery</label><select class="input" id="cart-fulfil" name="fulfil"><option>Delivery</option><option>Pickup: Setia Alam</option><option>Pickup: Sunway</option></select></div></div>
    <div class="sum"><span class="muted">Subtotal</span><b data-subtotal>RM 0</b></div>
    <p class="small muted">Delivery fee and payment are confirmed on WhatsApp. Order at least 2 days ahead.</p>
    <a class="btn primary block" data-wa href="#" target="_blank" rel="noopener">Send order on WhatsApp</a>
  </div>
</aside>`);
  }
  if (!document.getElementById('qv')) {
    document.body.insertAdjacentHTML('beforeend', `
<div class="overlay" id="qv-bg" data-close-qv></div>
<div class="modal" id="qv" role="dialog" aria-modal="true" aria-labelledby="qv-title" aria-hidden="true">
  <div class="modal-card"><button class="btn sm ghost modal-x" data-close-qv aria-label="Close quick view">✕</button><div id="qv-content"></div></div>
</div>`);
  }
  if (!document.getElementById('quiz')) {
    document.body.insertAdjacentHTML('beforeend', `
<div class="overlay" id="quiz-bg" data-close-quiz></div>
<div class="modal" id="quiz" role="dialog" aria-modal="true" aria-labelledby="quiz-title" aria-hidden="true">
  <div class="modal-card"><button class="btn sm ghost modal-x" data-close-quiz aria-label="Close Help Me Pick">✕</button>
    <div class="quiz-body">
      <div class="modal-head" style="display:block"><p class="eyebrow">DESSERT CONCIERGE</p><h2 id="quiz-title">Help Me Pick</h2><p class="small muted" style="margin-top:4px">Occasion → group size → vibe. Three taps.</p></div>
      <div class="steps-ind"><i class="on"></i><i></i><i></i></div>
      <div class="step on" data-step="1"><h3>What's the occasion?</h3><div class="opts">
        <button class="opt" data-quiz-key="occasion" data-quiz-val="Just because" data-quiz-next="2">Just because</button>
        <button class="opt" data-quiz-key="occasion" data-quiz-val="Birthday" data-quiz-next="2">Birthday</button>
        <button class="opt" data-quiz-key="occasion" data-quiz-val="Office" data-quiz-next="2">Office</button>
        <button class="opt" data-quiz-key="occasion" data-quiz-val="Gift" data-quiz-next="2">Gift</button>
      </div></div>
      <div class="step" data-step="2"><h3>How many people?</h3><div class="opts">
        <button class="opt" data-quiz-key="group" data-quiz-val="Just me" data-quiz-next="3">Just me</button>
        <button class="opt" data-quiz-key="group" data-quiz-val="2-4" data-quiz-next="3">2–4</button>
        <button class="opt" data-quiz-key="group" data-quiz-val="5-10" data-quiz-next="3">5–10</button>
        <button class="opt" data-quiz-key="group" data-quiz-val="10+" data-quiz-next="3">10+</button>
      </div></div>
      <div class="step" data-step="3"><h3>What's the vibe?</h3><div class="opts">
        <button class="opt" data-quiz-key="vibe" data-quiz-val="Crunchy" data-quiz-next="4">Crunchy</button>
        <button class="opt" data-quiz-key="vibe" data-quiz-val="Creamy" data-quiz-next="4">Creamy</button>
        <button class="opt" data-quiz-key="vibe" data-quiz-val="Tangy" data-quiz-next="4">Tangy</button>
        <button class="opt" data-quiz-key="vibe" data-quiz-val="Surprise me" data-quiz-next="4">Surprise me</button>
      </div></div>
      <div class="step" data-step="4"><div id="quiz-result"></div><div class="btns" style="justify-content:center;margin-top:20px"><button class="btn ghost" data-quiz-reset>Start again</button><a class="btn" href="menu.html">See full menu</a></div></div>
    </div>
  </div>
</div>`);
  }
}

/* ---------- cart ---------- */
function renderCart() {
  const count = cart.items.reduce((a, i) => a + i.qty, 0);
  const subtotal = cart.items.reduce((a, i) => a + i.qty * i.price, 0);
  document.querySelectorAll('[data-count]').forEach(el => el.textContent = count);
  const lines = document.querySelector('[data-lines]');
  if (!lines) return;
  lines.innerHTML = cart.items.length ? cart.items.map((i, k) => `
    <div class="line-item" data-line="${k}">
      <div class="wf-img"><span>[IMG]</span></div>
      <div><p class="p-name">${esc(i.name)}</p><p class="small muted">${rm(i.price)} each</p>
        <div class="qty"><button data-dec="${k}" aria-label="Decrease">−</button><span data-qty>${i.qty}</span><button data-inc="${k}" aria-label="Increase">+</button></div></div>
      <div style="text-align:right"><p class="p-price">${rm(i.price * i.qty)}</p><button class="remove" data-remove="${k}">Remove</button></div>
    </div>`).join('')
    : `<div class="empty" data-empty><h3>Your order is empty</h3><p class="small muted">Add something from the menu to get started.</p><a class="btn" href="menu.html" data-close-cart>Browse the menu</a></div>`;
  const sub = document.querySelector('[data-subtotal]'); if (sub) sub.textContent = rm(subtotal);
  const date = document.querySelector('#cart [name="date"]')?.value || 'not set';
  const fulfil = document.querySelector('#cart [name="fulfil"]')?.value || 'Delivery';
  const link = document.querySelector('[data-wa]');
  const ref = 'WEB-' + Date.now().toString(36).toUpperCase().slice(-5);
  const msg = `Hi Pin! Order ${ref}:\n` + cart.items.map(i => `- ${i.qty} x ${i.name} (${rm(i.price * i.qty)})`).join('\n') + `\nSubtotal: ${rm(subtotal)}\nDate: ${date}\nFulfilment: ${fulfil}`;
  if (link) {
    link.href = cart.items.length ? wa(msg) : '#';
    link.classList.toggle('is-disabled', !cart.items.length);
    link.setAttribute('aria-disabled', String(!cart.items.length));
  }
}
function openCart() {
  closeQV(); closeQuiz();
  document.body.classList.add('cart-open');
  const c = document.getElementById('cart'); if (c) c.setAttribute('aria-hidden', 'false');
  document.querySelector('#cart [data-close-cart]')?.focus();
}
function closeCart() {
  document.body.classList.remove('cart-open');
  document.getElementById('cart')?.setAttribute('aria-hidden', 'true');
}

/* ---------- quick view (L5) ---------- */
let qvCard = null;
function openQV(card) {
  qvCard = card;
  const d = card.dataset;
  const sold = d.qvSold === '1';
  const layers = (d.qvLayers || '').split('•').map(s => s.trim()).filter(Boolean);
  const tags = (d.qvTags || '').split(',').map(s => s.trim()).filter(Boolean);
  const content = document.getElementById('qv-content');
  if (!content) return;
  content.innerHTML = `
    <div class="modal-head"><div><p class="eyebrow">QUICK VIEW</p><h2 id="qv-title">${esc(d.qvName)}</h2><p class="p-price" style="font-size:20px;margin-top:6px">${rm(d.qvPrice)}</p></div></div>
    <div class="qv-grid">
      <div class="wf-img tall"><span>[IMG] ${esc(d.qvImg || 'cross-section photo')}</span></div>
      <div class="qv-info">
        ${d.qvBadge ? `<span class="badge" style="position:static;display:inline-block">${esc(d.qvBadge)}</span>` : ''}
        <p class="muted">${esc(d.qvDesc)}</p>
        <div class="tags">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="layers">${layers.slice(0,3).map((l, i) => `<div><b>${['Base','Cream','Crunch'][i]}</b>${esc(l)}</div>`).join('')}</div>
        <div class="btns">${sold
          ? '<button class="btn" disabled>Sold out</button>'
          : `<button class="btn primary" style="flex:1" data-add="${esc(d.qvName)}" data-price="${esc(d.qvPrice)}">Add to order</button><a class="btn" style="flex:1" href="${wa(`Hi Pin! I'd like to order ${d.qvName} (RM ${d.qvPrice}).`)}" target="_blank" rel="noopener">Order on WhatsApp</a>`}</div>
        <p class="small muted">One-step WhatsApp order. No payment or account on the site. Order 2 days ahead.</p>
        <a class="tiny" href="product.html" data-detail>Open full product page →</a>
      </div>
    </div>`;
  closeCart(); closeQuiz();
  const m = document.getElementById('qv'); m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('qv-open');
  m.querySelector('[data-close-qv]')?.focus();
}
function closeQV() {
  document.body.classList.remove('qv-open');
  document.getElementById('qv')?.setAttribute('aria-hidden', 'true');
}

/* ---------- concierge quiz (L4) ---------- */
const quiz = { occasion: '', group: '', vibe: '' };
function showQuizStep(n) {
  document.querySelectorAll('#quiz .step').forEach(s => s.classList.toggle('on', s.dataset.step === String(n)));
  const answered = n >= 4 ? 3 : n - 1;
  document.querySelectorAll('#quiz .steps-ind i').forEach((i, k) => i.classList.toggle('on', k < Math.max(1, answered)));
}
function quizMatch() {
  const g = quiz.group, o = quiz.occasion, v = quiz.vibe;
  if (o === 'Office' || g === '10+') return { name:'Yuzu Choux Tower', price:85, desc:'Bright yuzu crémeux in craquelin choux. Bite-sized, easy to pass around an office.', img:'choux tower on an office table' };
  if (o === 'Gift') return { name:'Petit Four Gift Box (9)', price:58, desc:'Nine small pieces in a gift-ready box. Good for clients and thank-yous.', img:'gift box open' };
  if (g === 'Just me' || g === '2-4') return { name:'Tasting Box (6)', price:38, desc:'Six small pieces for a low-commitment “just because” order.', img:'tasting box open' };
  if (v === 'Tangy') return { name:'Pistachio Raspberry Tart', price:62, desc:'Sharp raspberry over pistachio cream. For a table that wants contrast.', img:'tart cross-section' };
  return { name:'Hojicha Crunch Roulade', price:68, desc:'Roasted tea sponge, light cream and toasted rice crunch. Slices clean for sharing.', img:'roulade cross-section' };
}
function renderQuizResult() {
  const m = quizMatch();
  const el = document.getElementById('quiz-result');
  if (!el) return;
  el.innerHTML = `<p class="small muted" style="text-align:center;margin-bottom:12px">Your match for ${esc(quiz.occasion)} · ${esc(quiz.group)} people · ${esc(quiz.vibe)}</p>
    <div class="quiz-result"><div class="wf-img"><span>[IMG] ${esc(m.img)}</span></div><div class="grow"><h3>${esc(m.name)}</h3><p class="p-price" style="margin-top:2px">${rm(m.price)}</p><p class="small muted" style="margin-top:6px">${esc(m.desc)}</p></div></div>
    <div class="btns" style="margin-top:16px"><button class="btn primary" style="flex:1" data-add="${esc(m.name)}" data-price="${m.price}">Add to order</button><a class="btn" style="flex:1" href="${wa(`Hi Pin! Help Me Pick suggested ${m.name} (RM ${m.price}) for ${quiz.occasion}, ${quiz.group} people, ${quiz.vibe}.`)}" target="_blank" rel="noopener">Order on WhatsApp</a></div>`;
}
function openQuiz() {
  quiz.occasion = ''; quiz.group = ''; quiz.vibe = '';
  closeCart(); closeQV();
  showQuizStep(1);
  const m = document.getElementById('quiz');
  m?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('quiz-open');
  m?.querySelector('[data-close-quiz]')?.focus();
}
function closeQuiz() {
  document.body.classList.remove('quiz-open');
  document.getElementById('quiz')?.setAttribute('aria-hidden', 'true');
}

/* ---------- global clicks ---------- */
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add && !add.disabled) {
    e.preventDefault();
    const name = add.dataset.add, price = +add.dataset.price;
    if (!name) return;
    const found = cart.items.find(i => i.name === name);
    found ? found.qty++ : cart.items.push({ name, price, qty: 1 });
    renderCart(); closeQV(); openCart();
    return;
  }
  if (e.target.closest('[data-open-cart]')) { e.preventDefault(); openCart(); return; }
  if (e.target.closest('[data-close-cart]')) {
    const cl = e.target.closest('[data-close-cart]');
    if (!cl.getAttribute('href') || cl.getAttribute('href') === '#') e.preventDefault();
    closeCart(); return;
  }
  if (e.target.closest('[data-inc]')) { const i = cart.items[+e.target.closest('[data-inc]').dataset.inc]; i.qty++; renderCart(); return; }
  if (e.target.closest('[data-dec]')) { const k = +e.target.closest('[data-dec]').dataset.dec; cart.items[k].qty--; if (!cart.items[k].qty) cart.items.splice(k, 1); renderCart(); return; }
  if (e.target.closest('[data-remove]')) { cart.items.splice(+e.target.closest('[data-remove]').dataset.remove, 1); renderCart(); return; }
  if (e.target.closest('[data-open-quiz]')) { e.preventDefault(); openQuiz(); return; }
  if (e.target.closest('[data-close-quiz]')) { closeQuiz(); return; }
  if (e.target.closest('[data-close-qv]')) { closeQV(); return; }
  if (e.target.closest('[data-quiz-reset]')) { quiz.occasion = ''; quiz.group = ''; quiz.vibe = ''; document.querySelectorAll('#quiz .step').forEach(s => s.classList.toggle('on', s.dataset.step === '1')); document.querySelectorAll('#quiz .steps-ind i').forEach((i,k) => i.classList.toggle('on', k === 0)); return; }
  const opt = e.target.closest('[data-quiz-next]');
  if (opt) {
    quiz[opt.dataset.quizKey] = opt.dataset.quizVal;
    if (opt.dataset.quizNext === '4') renderQuizResult();
    showQuizStep(+opt.dataset.quizNext);
    return;
  }
  const qv = e.target.closest('.qv-btn');
  if (qv) { const card = qv.closest('[data-qv-name]'); if (card) openQV(card); return; }
  const detail = e.target.closest('[data-detail]');
  if (detail) {
    const card = detail.closest('[data-qv-name]') || qvCard;
    if (card) {
      e.preventDefault();
      const p = new URLSearchParams({
        name: card.dataset.qvName || '', price: card.dataset.qvPrice || '',
        desc: card.dataset.qvDesc || '', layers: card.dataset.qvLayers || '',
        tags: card.dataset.qvTags || '', badge: card.dataset.qvBadge || '', sold: card.dataset.qvSold || ''
      });
      location.href = 'product.html?' + p.toString();
    }
    return;
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeCart(); closeQV(); closeQuiz(); }
});

/* ---------- page setup ---------- */
document.addEventListener('DOMContentLoaded', () => {
  injectChrome();
  renderCart();
  document.querySelectorAll('#cart [name="date"],#cart [name="fulfil"]').forEach(el => el.addEventListener('change', renderCart));

  // annotations
  let n = 0;
  document.querySelectorAll('[data-note]').forEach(el => {
    n++; const s = document.createElement('span'); s.className = 'note'; s.textContent = n + '. ' + el.dataset.note; el.append(s);
  });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'annot-btn'; b.textContent = 'Annotations';
  b.onclick = () => { document.body.classList.toggle('annot'); b.textContent = document.body.classList.contains('annot') ? 'Hide notes' : 'Annotations'; };
  const actions = document.querySelector('.top-actions');
  if (actions) actions.prepend(b); else { b.classList.add('floating'); document.body.append(b); }

  // menu filters: vibe + group size
  const applyFilters = () => {
    const vibe = (document.querySelector('.chip[data-vibe].on') || {}).dataset?.vibe || 'all';
    const serves = document.querySelector('[data-serves]')?.value || 'all';
    const filtered = vibe !== 'all' || serves !== 'all';
    document.querySelectorAll('#menu-groups .p-card[data-vibes]').forEach(p => {
      const ok = (vibe === 'all' || p.dataset.vibes.split(' ').includes(vibe)) && (serves === 'all' || p.dataset.serves === serves);
      p.style.display = ok ? '' : 'none';
    });
    document.querySelectorAll('#menu-groups .occasion-group').forEach(g => {
      const cards = g.querySelectorAll('.p-card[data-vibes]');
      const any = [...cards].some(c => c.style.display !== 'none');
      g.style.display = any ? '' : 'none';
    });
    document.querySelectorAll('#menu-groups .feature-card').forEach(f => f.style.display = filtered ? 'none' : '');
    const anyGroup = [...document.querySelectorAll('#menu-groups .occasion-group')].some(g => g.style.display !== 'none');
    const empty = document.getElementById('menu-empty'); if (empty) empty.hidden = anyGroup;
  };
  document.querySelector('[data-filter-reset]')?.addEventListener('click', () => {
    document.querySelectorAll('.chip[data-vibe]').forEach(x => x.classList.toggle('on', x.dataset.vibe === 'all'));
    const s = document.querySelector('[data-serves]'); if (s) s.value = 'all';
    applyFilters();
  });
  document.querySelectorAll('.chip[data-vibe]').forEach(c => c.onclick = () => {
    document.querySelectorAll('.chip[data-vibe]').forEach(x => x.classList.remove('on'));
    c.classList.add('on'); applyFilters();
  });
  document.querySelector('[data-serves]')?.addEventListener('change', applyFilters);

  // product page sizing + query-string product (quick view deep link)
  const pdp = document.querySelector('.pdp');
  if (pdp) {
    const q = new URLSearchParams(location.search);
    let basePrice = 68;
    if (q.get('name')) {
      const name = q.get('name'), price = +(q.get('price') || 68);
      basePrice = price;
      const h1 = pdp.querySelector('h1'); if (h1) h1.textContent = name;
      document.title = 'w2 · ' + name;
      pdp.querySelector('.p-price').textContent = rm(price);
      const desc = pdp.querySelector('.p-desc'); if (desc && q.get('desc')) desc.textContent = q.get('desc');
      const tags = (q.get('tags') || '').split(',').filter(Boolean);
      const tagBox = pdp.querySelector('.tags');
      if (tagBox && tags.length) tagBox.innerHTML = tags.map(t => `<span class="tag">${esc(t)}</span>`).join('');
      const layers = (q.get('layers') || '').split('•').map(s => s.trim()).filter(Boolean);
      const layerBox = pdp.querySelector('.layers');
      if (layerBox && layers.length) layerBox.innerHTML = layers.slice(0,3).map((l,i) => `<div><b>${['Base','Cream','Crunch'][i]}</b>${esc(l)}</div>`).join('');
      const badge = q.get('badge');
      const bd = pdp.querySelector('.badge');
      if (q.get('sold') === '1') {
        if (bd) { bd.textContent = 'Sold out'; bd.classList.add('dark'); }
        const waLink = pdp.querySelector('[data-wa-product]');
        if (waLink) { waLink.removeAttribute('href'); waLink.classList.add('is-disabled'); waLink.textContent = 'Sold out'; }
        const add = pdp.querySelector('[data-add]'); if (add) { add.disabled = true; add.textContent = 'Sold out'; }
      } else if (badge && bd) { bd.textContent = badge; }
      const crumb = pdp.closest('.wrap')?.querySelector('.crumbs'); if (crumb) crumb.innerHTML = `<a href="menu.html">Menu</a> / ${esc(name)}`;
    }
    const hasSizes = !q.get('name') || /roulade/i.test(q.get('name'));
    if (!hasSizes) {
      const sizeField = pdp.querySelector('.seg')?.closest('.field');
      if (sizeField) sizeField.hidden = true;
      const add = pdp.querySelector('[data-add]');
      if (add && !add.disabled) { add.dataset.add = q.get('name'); add.dataset.price = basePrice; }
    }
    const whole = pdp.querySelector('.seg button[data-size="Whole"]');
    if (whole) { whole.dataset.price = basePrice; whole.textContent = `Whole · serves 8`; }
    const half = pdp.querySelector('.seg button[data-size="Half"]');
    if (half && q.get('name')) { half.dataset.price = Math.round(basePrice * 0.6); }
    const updateProductWa = () => {
      const a = pdp.querySelector('[data-wa-product]'); if (!a) return;
      const add = pdp.querySelector('[data-add]'); if (!add || add.disabled) return;
      a.href = wa(`Hi Pin! I'd like to order 1 x ${add.dataset.add} (RM ${add.dataset.price}).`);
    };
    pdp.querySelectorAll('.seg button[data-size]').forEach(btn => btn.onclick = () => {
      pdp.querySelectorAll('.seg button[data-size]').forEach(x => { x.classList.toggle('on', x === btn); x.setAttribute('aria-checked', String(x === btn)); });
      const add = pdp.querySelector('[data-add]');
      if (add && !add.disabled) { add.dataset.add = `${pdp.querySelector('h1').textContent} (${btn.dataset.size})`; add.dataset.price = btn.dataset.price; }
      pdp.querySelector('.p-price').textContent = rm(btn.dataset.price);
      updateProductWa();
    });
    if (hasSizes) { const on = pdp.querySelector('.seg button.on'); if (on) on.click(); }
    else updateProductWa();
  }

  // off-menu enquiry -> WhatsApp (kept separate from cart)
  document.querySelector('[data-enquiry]')?.addEventListener('submit', e => e.preventDefault());
  document.querySelector('[data-enquiry-send]')?.addEventListener('click', e => {
    e.preventDefault();
    const f = document.querySelector('[data-enquiry]');
    const v = name => f?.elements[name]?.value || '-';
    const file = f?.elements['references']?.files?.[0]?.name || 'none';
    const msg = `Hi Pin! Off-menu enquiry:\nOccasion: ${v('occasion')}\nDate: ${v('date')}\nGuests: ${v('guests')}\nBudget: ${v('budget')}\nReferences: ${file}\nIdea: ${v('idea')}`;
    window.open(wa(msg), '_blank', 'noopener');
  });
});
