/* New Year celebration + family hub */
'use strict';
(() => {
  const { S, el, say, buzz } = window.AYL;
  const add = (tag, id, html) => { const n = document.createElement(tag); n.id = id; n.innerHTML = html; document.body.append(n); return n; };
  const fab = add('button', 'nyb', '🎆'); fab.setAttribute('aria-label', 'New Year and family hub');
  const hub = add('dialog', 'hub', `<h2 id="cd"></h2>
    <h3>Tell the family</h3><div class="row" data-g="say"></div>
    <h3>New Year wishes</h3><div class="row" data-g="wish"></div>
    <h3>Fun</h3><div class="row"><button class="btn" data-a="fw">🎆 Fireworks</button><button class="btn" data-a="pick">🎲 Pick someone</button><button class="btn" data-a="recap">📖 Our 2026</button></div>
    <p id="out" style="text-align:center;margin:12px 0" dir="auto"></p><div class="row"><button class="btn" data-a="close">Close</button></div>`);
  hub.className = 'sheet';
  const msgs = { say: ['🏠 I’m home safe', '🚗 I’m on my way', '🍽️ Food is ready', '📞 Call me when you can', '🛒 Need anything from the shop?', '❤️ Thinking of you'],
    wish: ['🎉 كل عام وأنتم بخير', '✨ Happy New Year, family!', '🤲 اللهم اجعلها سنة خير وبركة', '🌟 My wish for 2027: more time together'] };
  for (const [g, list] of Object.entries(msgs)) for (const t of list) { const b = el('button', { class: 'btn' }); b.textContent = t; b.dataset.say = t; hub.querySelector(`[data-g="${g}"]`).append(b); }
  const q = s => hub.querySelector(s), NY = new Date(2027, 0, 1).getTime();
  const tick = () => { const s = Math.max(0, Math.ceil((NY - Date.now()) / 1000));
    q('#cd').textContent = s ? `2027 in ${Math.floor(s / 86400) ? Math.floor(s / 86400) + 'd ' : ''}${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s` : '🎉 Happy 2027!'; };

  function fireworks() {
    if (document.querySelector('#fw')) return;
    if (hub.open) hub.close();
    const d = add('dialog', 'fw', '<canvas></canvas><h1>كل عام وأنتم بخير<br>Happy New Year 🎉</h1><p>Tap to close</p>');
    d.showModal(); buzz([80, 60, 160]);
    const cv = d.querySelector('canvas'), x = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    let p = [], n = 0, id = 0;
    const frame = () => {
      x.clearRect(0, 0, cv.width, cv.height);
      if (n++ % 30 === 0) { const cx = Math.random() * cv.width, cy = Math.random() * cv.height * .6, h = Math.random() * 360;
        for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, v = 1 + Math.random() * 3; p.push({ x: cx, y: cy, u: Math.cos(a) * v, v: Math.sin(a) * v, l: 70, h }); } }
      p = p.filter(k => k.l-- > 0);
      for (const k of p) { k.x += k.u; k.y += k.v; k.v += .03; x.fillStyle = `hsla(${k.h},95%,65%,${k.l / 70})`; x.fillRect(k.x, k.y, 3, 3); }
      id = requestAnimationFrame(frame);
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) frame();
    const end = () => { cancelAnimationFrame(id); d.remove(); };
    d.onclick = end; d.oncancel = end;
  }
  const family = () => [...new Set([...Object.keys(S.profiles), ...S.posts.map(p => p.name)])].filter(Boolean);
  function recap() {
    const year = S.posts.filter(p => new Date(p.created_at).getFullYear() === 2026);
    if (!year.length) return 'No 2026 moments loaded yet.';
    const by = {}; year.forEach(p => (by[p.name] = (by[p.name] || 0) + 1));
    const [name, count] = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    return `${year.length} moments shared in 2026. ${name} shared the most (${count}).`;
  }
  const extra = [['📍 Share where I am','loc'],['🆘 I need help','sos'],['🥠 My 2027 fortune','luck'],['💌 Letter to next year','cap']];
  for (const [t, a] of extra) { const b = el('button', { class: 'btn' }); b.textContent = t; b.dataset.a = a; hub.querySelector('[data-g="say"]').append(b); }
  const out = t => (q('#out').textContent = t);
  const LUCK = ['A trip together is coming.', 'You will laugh until you cry at dinner.', 'Someone will cook your favourite.', 'A small kindness of yours will be remembered.', 'Good news arrives in spring.', 'This is your year to learn something new.'];
  function more(a, b) {
    if (a === 'luck') out('🥠 ' + LUCK[Math.random() * LUCK.length | 0]);
    if (a === 'loc') { if (!navigator.geolocation) return out('Location is not available here.'); out('Finding you…');
      navigator.geolocation.getCurrentPosition(p => { if (!hub.open) return; hub.close(); say(`📍 I’m here: https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`); }, () => out('Allow location access, then try again.'), { timeout: 10000 }); }
    if (a === 'sos') { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = '🆘 I need help'; if (!navigator.onLine) return out('No internet. Phone someone now.'); hub.close(); say('🆘 I need help. Please call me now.'); }
      else { b.dataset.sure = 1; b.textContent = 'Tap again to send 🆘'; setTimeout(() => { delete b.dataset.sure; b.textContent = '🆘 I need help'; }, 4000); } }
    if (a === 'cap') { try { const old = localStorage.getItem('ayl_capsule');
      if (old) return out(Date.now() < new Date(2028, 0, 1) ? '💌 Your letter is sealed on this phone until 2028.' : '💌 ' + old);
      if (!q('textarea')) { const t = el('textarea', { class: 'field', rows: 3, dir: 'auto', placeholder: 'Dear 2028…' }); q('#out').before(t); return out('Write it, then tap the button again to seal it.'); }
      const v = q('textarea').value.trim(); if (!v) return out('Write something first.'); localStorage.setItem('ayl_capsule', v); q('textarea').remove(); out('💌 Sealed until 2028.'); } catch { out('This phone would not save it.'); } }
  }
  /* home hero: countdown + family bubbles */
  const feed = document.querySelector('#feed'), hero = el('section', { id: 'hero' });
  hero.innerHTML = '<small>عيلتنا</small><h2></h2><div id="ppl"></div><button class="btn">✨ Open family hub</button>';
  feed.parentElement.prepend(hero);
  const count = () => { const s = Math.ceil((NY - Date.now()) / 1000); hero.querySelector('h2').textContent = s > 0 ? [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':') : 'Hello, 2027'; };
  count(); setInterval(count, 1000);
  let shown = '';
  const people = () => { const f = family(); if (shown === f.join('|')) return; shown = f.join('|');
    hero.querySelector('#ppl').replaceChildren(...f.map(n => { const b = el('button', { 'aria-label': n }); b.append(window.AYL.avEl(n)); b.onclick = () => openUser(n); return b; })); };
  new MutationObserver(people).observe(feed, { childList: true }); people();
  hero.querySelector('.btn').onclick = () => fab.click();
  /* light follows your finger */
  addEventListener('pointerdown', e => { const t = e.target.closest?.('button,.card,#hero'); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });
  new MutationObserver(() => q('#out').textContent && q('#out').scrollIntoView({ block: 'center' })).observe(q('#out'), { childList: true });
  /* keep the blurs; rest the background while scrolling or in a pop-up */
  document.head.append(el('style', {}));
  document.head.lastElementChild.textContent = 'body::before{filter:blur(30px);animation:aur 16s ease-in-out infinite alternate}body.calm::before{animation-play-state:paused}body:has(dialog[open])::before{animation-play-state:paused}@media (prefers-reduced-motion:reduce){body::before{animation:none}}';
  let rest; addEventListener('scroll', () => { document.body.classList.add('calm'); clearTimeout(rest); rest = setTimeout(() => document.body.classList.remove('calm'), 250); }, { capture: true, passive: true });
  let timer;
  fab.onclick = () => { tick(); timer = setInterval(tick, 1000); q('#out').textContent = ''; hub.showModal(); };
  hub.addEventListener('close', () => clearInterval(timer));
  hub.addEventListener('click', e => {
    if (e.target === hub) return hub.close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.say) { if (!navigator.onLine) return (q('#out').textContent = 'No internet. Try again when connected.'); hub.close(); return say(b.dataset.say); }
    const a = b.dataset.a;
    if (a === 'close') hub.close();
    more(a, b);
    if (a === 'fw') fireworks();
    if (a === 'recap') q('#out').textContent = recap();
    if (a === 'pick') { const f = family(); q('#out').textContent = f.length ? `🎲 It’s ${f[Math.random() * f.length | 0]}!` : 'No family members loaded yet.'; }
  });
  const celebrate = () => { if (document.body.dataset.state !== 'app') return void setTimeout(celebrate, 2000); if (S.name && !document.querySelector('#call[open]')) { fireworks(); try { localStorage.setItem('ayl_ny2027', '1'); } catch {} } };
  const wait = NY - Date.now();
  if (wait > 0 && wait < 2e9) setTimeout(celebrate, wait);
  else if (wait <= 0 && wait > -7 * 864e5) { let seen; try { seen = localStorage.getItem('ayl_ny2027'); } catch {} if (!seen) setTimeout(celebrate, 1500); }
})();
