// w1 wireframe behaviour: annotations, cart drawer, concierge steps, menu filter.
const WA_NUMBER = '60000000000'; // placeholder, replace with Pin's number
const cart = { items: [] }; // {name, price, qty}

function rm(n) { return 'RM ' + n; }

function renderCart() {
  const count = cart.items.reduce((a, i) => a + i.qty, 0);
  const subtotal = cart.items.reduce((a, i) => a + i.qty * i.price, 0);
  document.querySelectorAll('[data-count]').forEach(el => el.textContent = count);
  const lines = document.querySelector('[data-lines]');
  if (!lines) return;
  lines.innerHTML = cart.items.length ? cart.items.map((i, k) => `
    <div class="line-item" data-line="${k}">
      <div class="wf-img"><span>[IMG]</span></div>
      <div><p class="p-name">${i.name}</p><p class="small muted">${rm(i.price)} each</p>
        <div class="qty"><button data-dec="${k}" aria-label="Decrease">−</button><span data-qty>${i.qty}</span><button data-inc="${k}" aria-label="Increase">+</button></div></div>
      <div style="text-align:right"><p class="p-price" data-line-total>${rm(i.price * i.qty)}</p><button class="remove" data-remove="${k}">Remove</button></div>
    </div>`).join('')
    : `<div class="empty" data-empty><h3>Your order is empty</h3><p class="small muted">Add something from the menu to get started.</p><a class="btn" href="home.html#menu" data-close-cart>Browse the menu</a></div>`;
  document.querySelector('[data-subtotal]').textContent = rm(subtotal);
  const wa = document.querySelector('[data-wa]');
  const ref = 'WEB-' + Date.now().toString(36).toUpperCase().slice(-5);
  const msg = `Hi Pin! Order ${ref}:\n` + cart.items.map(i => `- ${i.qty} x ${i.name} (${rm(i.price * i.qty)})`).join('\n') + `\nSubtotal: ${rm(subtotal)}`;
  wa.href = cart.items.length ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}` : '#';
  wa.classList.toggle('is-disabled', !cart.items.length);
  wa.setAttribute('aria-disabled', String(!cart.items.length));
}

function openCart() {
  setNav(false);
  document.body.classList.add('cart-open');
  document.getElementById('cart').setAttribute('aria-hidden', 'false');
  document.querySelector('.drawer [data-close-cart]').focus();
}
function closeCart() {
  document.body.classList.remove('cart-open');
  document.getElementById('cart').setAttribute('aria-hidden', 'true');
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-open-cart],[data-close-cart],[data-inc],[data-dec],[data-remove]');
  if (!t) return;
  if (t.matches('[data-add]')) {
    e.preventDefault();
    const name = t.dataset.add, price = +t.dataset.price;
    const found = cart.items.find(i => i.name === name);
    found ? found.qty++ : cart.items.push({ name, price, qty: 1 });
    renderCart(); openCart();
  } else if (t.matches('[data-open-cart]')) { e.preventDefault(); openCart(); }
  else if (t.matches('[data-close-cart]')) { if (!t.getAttribute('href') || t.getAttribute('href') === '#') e.preventDefault(); closeCart(); }
  else if (t.matches('[data-inc]')) { cart.items[+t.dataset.inc].qty++; renderCart(); }
  else if (t.matches('[data-dec]')) { const i = cart.items[+t.dataset.dec]; i.qty--; if (!i.qty) cart.items.splice(+t.dataset.dec, 1); renderCart(); }
  else if (t.matches('[data-remove]')) { cart.items.splice(+t.dataset.remove, 1); renderCart(); }
});
function setNav(open) {
  document.body.classList.toggle('nav-open', open);
  const t = document.querySelector('[data-nav-toggle]');
  if (t) { t.setAttribute('aria-expanded', String(open)); t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); t.textContent = open ? '✕' : '☰'; }
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-nav-toggle]')) { setNav(!document.body.classList.contains('nav-open')); return; }
  if (e.target.closest('.mobile-nav a') || !e.target.closest('.site-header')) setNav(false);
});
window.addEventListener('resize', () => { if (innerWidth > 860) setNav(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); setNav(false); } });

document.addEventListener('DOMContentLoaded', () => {
  let n = 0;
  document.querySelectorAll('[data-note]').forEach(el => { n++; const s = document.createElement('span'); s.className = 'note'; s.textContent = n + '. ' + el.dataset.note; el.append(s); });
  const b = document.createElement('button'); b.className = 'annot-btn'; b.textContent = 'Toggle annotations';
  b.onclick = () => document.body.classList.toggle('annot'); document.body.append(b);
  document.querySelectorAll('[data-next]').forEach(e => e.onclick = () => {
    e.closest('.step').classList.remove('on'); document.getElementById(e.dataset.next).classList.add('on');
    document.querySelectorAll('.steps-ind i').forEach((i, k) => i.classList.toggle('on', k <= +e.dataset.next.slice(1) - 1));
  });
  // menu filters: craving chip + serves select combine
  const applyFilter = () => {
    const f = (document.querySelector('.chip[data-f].on') || {}).dataset?.f || 'all';
    const sv = document.querySelector('[data-serves]')?.value || 'all';
    document.querySelectorAll('#menu .p-card[data-c]').forEach(p => {
      const show = (f === 'all' || p.dataset.c.split(' ').includes(f)) && (sv === 'all' || p.dataset.s === sv);
      p.style.display = show ? '' : 'none';
    });
  };
  document.querySelectorAll('.chip[data-f]').forEach(c => c.onclick = () => {
    document.querySelectorAll('.chip[data-f]').forEach(x => x.classList.remove('on')); c.classList.add('on'); applyFilter();
  });
  document.querySelector('[data-serves]')?.addEventListener('change', applyFilter);
  // product size picker drives price + add button
  document.querySelectorAll('.seg button[data-size]').forEach(b => b.onclick = () => {
    b.parentElement.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
    const add = document.querySelector('.pdp [data-add]'); const base = 'Hojicha Crunch Roulade';
    add.dataset.add = `${base} (${b.dataset.size})`; add.dataset.price = b.dataset.price;
    document.querySelector('.pdp .p-price').textContent = 'RM ' + b.dataset.price;
    updateProductWa();
  });
  const updateProductWa = () => {
    const a = document.querySelector('[data-wa-product]'); if (!a) return;
    const add = document.querySelector('.pdp [data-add]');
    a.href = `https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent(`Hi Pin! I'd like to order 1 x ${add.dataset.add} (RM ${add.dataset.price}).`);
  };
  if (document.querySelector('.pdp [data-add]')) { const on = document.querySelector('.seg button.on'); if (on) on.click(); updateProductWa(); }
  // enquiry form -> WhatsApp
  document.querySelector('[data-enquiry-send]')?.addEventListener('click', e => {
    e.preventDefault();
    const f = document.querySelector('[data-enquiry]'); const v = n => f.elements[n]?.value || '-';
    const msg = `Hi Pin! Off-menu enquiry:\nOccasion: ${v('occasion')}\nDate: ${v('date')}\nGuests: ${v('guests')}\nBudget: ${v('budget')}\nIdea: ${v('idea')}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent(msg), '_blank', 'noopener');
  });
  renderCart();
});
