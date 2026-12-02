/* Petals Creative Studio – main.js (vanilla JS, progressive enhancement) */
const PETALS_CONFIG = {
  // >>> ENTER THE APPROVED COMPANY EMAIL (or the masked FormSubmit hash alias) BELOW <<<
  formSubmitTarget: 'REPLACE_WITH_APPROVED_COMPANY_EMAIL',
  // Live site URL, e.g. 'https://www.example.com'. Leave '' to use the current origin.
  siteUrl: ''
};
window.__petals = true;
const root = document.documentElement;
root.classList.remove('no-js'); root.classList.add('js');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => !reduceMQ.matches;
const pointerFine = matchMedia('(hover: hover) and (pointer: fine)');
const onScreen = (el, cb) => { if (!('IntersectionObserver' in window)) return cb(true); new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: '80px' }).observe(el); };

/* ---------- Loader (first visit per session; markup/class set in <head>) ---------- */
function endLoading() {
  if (!root.classList.contains('loading')) return;
  root.classList.remove('loading');
  try { sessionStorage.setItem('petalsSeen', '1'); } catch (e) {}
}
if (root.classList.contains('loading')) {
  const t0 = performance.now();
  const done = () => setTimeout(endLoading, Math.max(0, 800 - (performance.now() - t0)));
  document.readyState === 'complete' ? done() : addEventListener('load', done);
  setTimeout(endLoading, 2600);
}

/* ---------- Mobile menu ---------- */
const navToggle = $('#nav-toggle');
if (navToggle) {
  $$('.nav a').forEach(a => a.addEventListener('click', () => (navToggle.checked = false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') navToggle.checked = false; });
  matchMedia('(min-width: 860px)').addEventListener('change', e => { if (e.matches) navToggle.checked = false; });
}

/* ---------- Desktop nav sliding indicator ---------- */
(function () {
  const nav = $('.nav'), ind = $('.nav-ind'); if (!nav || !ind) return;
  const links = $$('a:not(.btn)', nav), cur = links.find(a => a.hasAttribute('aria-current'));
  const to = a => {
    if (!a) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  links.forEach(a => { a.addEventListener('mouseenter', () => to(a)); a.addEventListener('focus', () => to(a)); });
  nav.addEventListener('mouseleave', () => to(cur));
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) to(cur); });
  addEventListener('resize', () => to(cur));
  to(cur); requestAnimationFrame(() => ind.classList.add('ready'));
  document.fonts && document.fonts.ready.then(() => to(cur));
})();

/* ---------- Scroll reveal (staggered) + image wipes + eyebrow lines ---------- */
(function () {
  const targets = $$('.reveal, .wipe');
  $$('.eyebrow').forEach(e => targets.push(e));
  $$('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 90 + 'ms');
  });
  if (!motion() || !('IntersectionObserver' in window)) { targets.forEach(t => t.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(t => io.observe(t));
})();

/* ---------- Rotating headline words ---------- */
$$('[data-rotator]').forEach(box => {
  const words = $$('.rot-word', box); if (words.length < 2 || !motion()) return;
  let i = 0, visible = true; onScreen(box, v => (visible = v));
  setInterval(() => {
    if (document.hidden || !visible) return;
    const cur = words[i]; i = (i + 1) % words.length; const nxt = words[i];
    cur.classList.remove('is-on'); cur.classList.add('is-out');
    nxt.classList.remove('is-out'); nxt.classList.add('is-on');
    setTimeout(() => cur.classList.remove('is-out'), 900);
  }, 2800);
});

/* ---------- Typewriter ---------- */
$$('[data-typewriter]').forEach(el => {
  let phrases; try { phrases = JSON.parse(el.dataset.typewriter); } catch (e) { return; }
  if (!motion() || phrases.length < 2) return;
  let p = 0, c = phrases[0].length, dir = -1, visible = true; onScreen(el, v => (visible = v));
  const tick = () => {
    if (document.hidden || !visible) return setTimeout(tick, 600);
    const full = phrases[p];
    if (dir === 1) { c++; el.textContent = full.slice(0, c); if (c >= full.length) { dir = -1; return setTimeout(tick, 2400); } return setTimeout(tick, 42); }
    c--; el.textContent = full.slice(0, Math.max(c, 0));
    if (c <= 0) { dir = 1; p = (p + 1) % phrases.length; c = 0; return setTimeout(tick, 380); }
    setTimeout(tick, 20);
  };
  setTimeout(tick, 2600);
});

/* ---------- Counters ---------- */
$$('.count').forEach(el => {
  const to = +el.dataset.to; if (!motion() || !('IntersectionObserver' in window) || isNaN(to)) return;
  el.textContent = '0';
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    const t0 = performance.now(), dur = 1400;
    const step = t => { const k = Math.min((t - t0) / dur, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: .6 });
  io.observe(el);
});

/* ---------- Scroll effects: progress bar, header state, parallax (one rAF-throttled handler) ---------- */
(function () {
  const bar = $('.progress span'), header = $('.site-header');
  const px = $$('[data-parallax]').map(el => ({ el, k: parseFloat(el.dataset.parallax) || 0, host: el.parentElement, vis: false }));
  px.forEach(o => onScreen(o.host, v => (o.vis = v)));
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    if (header) header.classList.toggle('scrolled', scrollY > 24);
    if (!motion()) return;
    const vh = innerHeight;
    px.forEach(o => { if (!o.vis) return; const r = o.host.getBoundingClientRect(); const c = r.top + r.height / 2 - vh / 2; o.el.style.transform = `translate3d(0,${(-c * o.k).toFixed(1)}px,0)`; });
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); update();
  [['.hero'], ['.marquee']].forEach(([s]) => { const el = $(s); if (el) onScreen(el, v => el.classList.toggle('off-screen', !v)); });
})();

/* ---------- Card spotlight + tilt (mouse only) ---------- */
if (pointerFine.matches && motion()) {
  $$('[data-tilt]').forEach(el => {
    let raf;
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        el.style.transform = `perspective(900px) rotateX(${((.5 - y) * 5).toFixed(2)}deg) rotateY(${((x - .5) * 6).toFixed(2)}deg)`;
        el.classList.add('is-hover');
      });
    });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; el.classList.remove('is-hover'); });
  });
}

/* ---------- Services sub-nav: scroll-spy + sliding indicator ---------- */
(function () {
  const ul = $('.subnav ul'); const links = $$('.subnav a'); if (!ul || !links.length) return;
  ul.style.position = 'relative';
  const ind = document.createElement('span'); ind.className = 'sub-ind'; ind.setAttribute('aria-hidden', 'true'); ul.appendChild(ind);
  const set = a => {
    links.forEach(l => l.classList.toggle('active', l === a));
    ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`;
    ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: motion() ? 'smooth' : 'auto' });
  };
  setTimeout(() => { set(links[0]); requestAnimationFrame(() => ind.classList.add('ready')); }, 0);
  if (!('IntersectionObserver' in window)) return;
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const a = map.get(e.target.id); a && set(a); } }), { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
})();

/* ---------- Studio-space lightbox gallery ---------- */
(function () {
  const items = $$('[data-lightbox]'); if (!items.length) return;
  const data = items.map(b => { const art = b.closest('article'); return { src: $('img', b).currentSrc || $('img', b).src, title: $('h3', art).textContent, text: $('p', art).textContent }; });
  const lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Studio spaces gallery');
  lb.innerHTML = '<button class="lb-btn lb-close" type="button" aria-label="Close gallery">&times;</button><button class="lb-btn lb-prev" type="button" aria-label="Previous space">&#8249;</button><figure class="lb-fig"><img alt=""><figcaption><strong></strong><span></span><small class="lb-count"></small></figcaption></figure><button class="lb-btn lb-next" type="button" aria-label="Next space">&#8250;</button>';
  document.body.appendChild(lb);
  const img = $('img', lb), t = $('strong', lb), d = $('figcaption span', lb), n = $('.lb-count', lb), btns = $$('button', lb);
  let i = 0, opener = null;
  const show = k => {
    i = (k + data.length) % data.length; const it = data[i];
    img.style.opacity = 0; img.onload = () => (img.style.opacity = 1); img.src = it.src; img.alt = it.title;
    t.textContent = it.title; d.textContent = it.text; n.textContent = `${String(i + 1).padStart(2, '0')} / ${String(data.length).padStart(2, '0')}`;
    setTimeout(() => (img.style.opacity = 1), 400);
  };
  const open = k => { opener = document.activeElement; show(k); lb.classList.add('open'); root.classList.add('lb-lock'); $('.lb-close', lb).focus(); };
  const close = () => { lb.classList.remove('open'); root.classList.remove('lb-lock'); opener && opener.focus(); };
  items.forEach((b, k) => b.addEventListener('click', () => open(k)));
  $('.lb-close', lb).onclick = close; $('.lb-prev', lb).onclick = () => show(i - 1); $('.lb-next', lb).onclick = () => show(i + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1);
    else if (e.key === 'Tab') { const f = btns, first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
  let x0 = 0;
  lb.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); }, { passive: true });
})();

/* ---------- FAQ accordion ---------- */
$$('.faq-q').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') === 'true';
  b.setAttribute('aria-expanded', String(!open)); b.closest('.faq-item').classList.toggle('open', !open);
}));

/* ---------- Page transitions (internal links only; never touches forms) ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || !motion() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  let u; try { u = new URL(a.href, location.href); } catch (err) { return; }
  if (u.origin !== location.origin || u.pathname === location.pathname || !/(\.html?|\/)$/.test(u.pathname)) return;
  e.preventDefault(); document.body.classList.add('leaving'); setTimeout(() => (location.href = a.href), 230);
});
addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('leaving'); document.querySelectorAll('.is-loading').forEach(b => { b.classList.remove('is-loading'); b.textContent = b.dataset.label || b.textContent; }); } });

/* ---------- Contact: tabs, FormSubmit wiring, validation (unchanged behaviour) ---------- */
const tabs = $$('.tab');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => { x.setAttribute('aria-selected', x === t); document.getElementById(x.getAttribute('aria-controls')).hidden = x !== t; });
}));
if (location.hash === '#booking') { const tb = document.getElementById('tab-booking'); tb && tb.click(); }

const today = new Date().toISOString().split('T')[0];
$$('input[type="date"]').forEach(i => (i.min = today));

const target = PETALS_CONFIG.formSubmitTarget;
const unconfigured = /^REPLACE_/.test(target);
const base = PETALS_CONFIG.siteUrl.replace(/\/$/, '') || (location.protocol.startsWith('http') ? location.origin : '');

$$('form[data-formsubmit]').forEach(form => {
  form.action = 'https://formsubmit.co/' + target;
  const next = form.querySelector('input[name="_next"]');
  if (next && base) next.value = base + location.pathname.replace(/[^/]*$/, '') + 'thank-you.html';
  const status = form.querySelector('.form-status'), btn = form.querySelector('button[type="submit"]');
  let sending = false;
  const say = msg => { status.textContent = msg; status.classList.add('show'); status.focus(); };

  const check = field => {
    const el = field.querySelector('input,select,textarea'); if (!el) return true;
    let ok = el.checkValidity();
    if (el.name === 'phone' && el.value && !/^[+()\d\s-]{7,20}$/.test(el.value)) ok = false;
    field.classList.toggle('invalid', !ok); el.setAttribute('aria-invalid', !ok);
    return ok;
  };
  form.addEventListener('focusout', e => { const f = e.target.closest('.field'); if (f) check(f); });
  form.addEventListener('submit', e => {
    if (sending) { e.preventDefault(); return; }
    const bad = $$('.field', form).filter(f => !check(f));
    if (bad.length) { e.preventDefault(); bad[0].querySelector('input,select,textarea').focus(); say('Please correct the highlighted fields and try again.'); return; }
    if (form.querySelector('.hp input').value) { e.preventDefault(); return; }
    if (unconfigured) { e.preventDefault(); say('Setup required: the approved company email has not been entered yet. Open js/main.js and set PETALS_CONFIG.formSubmitTarget (see README).'); return; }
    if (!base) { e.preventDefault(); say('Please run the site through a local server (e.g. VS Code Live Server) or host it online so the thank-you redirect works.'); return; }
    sending = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…'; btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
  });
  addEventListener('pageshow', e => { if (e.persisted) sending = false; });
});
