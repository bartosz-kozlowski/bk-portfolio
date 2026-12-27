'use strict';

const { T, EXP, EDU, LANGS, HOBBY, SKILLS, FEATURED, MORE } = DATA,
  ALL = [...FEATURED, ...MORE];
const $ = (s, c = document) => c.querySelector(s),
  $$ = (s, c = document) => [...c.querySelectorAll(s)];
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};
let lang = store.get('bk-lang') === 'en' ? 'en' : 'pl';
const L = (v) => (v == null ? '' : typeof v === 'string' ? v : v[lang] || v.pl);
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const P = (id) => ALL.find((p) => p.id === id);
const url = (s) => encodeURI(s),
  isV = (s) => /\.mp4$/i.test(s);
const thumb = (p) => {
  const m = p.media.find((m) => !isV(m.src));
  return url(m ? m.src : p.media[0].poster);
};
const full = (p) => esc(L(p.title)),
  name = (p) => esc(L(p.title).split(' - ')[0]);
const pic = (p) => `<img src="${thumb(p)}" alt="" loading="lazy">`;
const tags = (p) => esc(p.tags.join(', '));
const links = (p) =>
  p.links
    .map(
      (l) =>
        `<a class="src" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label ? L(l.label) : t('source'))}</a>`,
    )
    .join('');
const gallery = (p) =>
  p.media
    .map((m) =>
      isV(m.src)
        ? `<video src="${url(m.src)}" poster="${m.poster ? url(m.poster) : ''}" controls playsinline preload="none"></video>`
        : `<a href="${url(m.src)}" target="_blank" rel="noopener"><img src="${url(m.src)}" alt="${name(p)}: ${esc(m.label)}" loading="lazy"></a>`,
    )
    .join('');
const t = (k) => T[lang][k] ?? T[lang].nav[k] ?? '';

const dlg = document.createElement('dialog');
dlg.className = 'pd';
dlg.setAttribute('aria-labelledby', 'pdt');
document.body.append(dlg);
function show(id) {
  const p = P(id);
  dlg.innerHTML = `<div class="pd-bar"><b>${name(p)}</b><button data-close>${t('close')}</button></div><div class="pd-in"><h2 id="pdt">${full(p)}</h2>${p.meta ? `<p class="pd-meta">${esc(L(p.meta))}</p>` : ''}<p>${esc(L(p.full))}</p><p class="pd-meta">${tags(p)}</p>${links(p)}<div class="pd-gal">${gallery(p)}</div></div>`;
  dlg.dataset.id = id;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  document.documentElement.style.overflow = 'hidden';
}
dlg.addEventListener('close', () => {
  if (dlg.open) return;
  document.documentElement.style.overflow = '';
  dlg.innerHTML = '';
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-p]');
  if (b) return show(b.dataset.p);
  if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
});
const form = () =>
  `<label>${t('phEmail')}<input type="email" name="email" required autocomplete="email"></label><label>${t('phMsg').replace('...', '')}<textarea name="message" rows="5" required></textarea></label><button>${t('send')}</button>`;
const expRows = (a) =>
  a
    .map(
      (e) =>
        `<article><div class="when">${esc(L(e.when))}</div><div><h3>${esc(L(e.role))}</h3>${L(e.where) ? `<p>${esc(L(e.where))}</p>` : ''}${e.items.length ? `<ul>${e.items.map((i) => `<li><strong>${esc(i[lang][0])}:</strong> ${esc(i[lang][1])}</li>`).join('')}</ul>` : ''}</div></article>`,
    )
    .join('');
const expPart = (k) =>
  k === 'hob' ? `<p class="hob">${esc(L(HOBBY))}</p>` : expRows({ exp: EXP, edu: EDU, lang: LANGS }[k]);
function paint() {
  $$('[data-exp]').forEach((e) => (e.innerHTML = expPart(e.dataset.exp)));
  document.documentElement.lang = lang;
  $$('[data-t]').forEach((e) => (e.textContent = t(e.dataset.t)));
  $$('[data-url]').forEach((e) => (e.href = t(e.dataset.url)));
  $$('form[data-form]').forEach((f) => {
    f.action = 'https://formspree.io/f/xvgqagbd';
    f.method = 'POST';
    f.innerHTML = form();
  });
  $$('.lang').forEach((b) => {
    b.textContent = lang === 'pl' ? 'EN' : 'PL';
    b.setAttribute('aria-label', lang === 'pl' ? 'English version' : 'Wersja polska');
  });
  render();
}
$$('.lang').forEach(
  (b) =>
    (b.onclick = () => {
      lang = lang === 'pl' ? 'en' : 'pl';
      store.set('bk-lang', lang);
      paint();
    }),
);
$$('.year').forEach((e) => (e.textContent = new Date().getFullYear()));
const cv = $('#bg'),
  g = cv.getContext('2d'),
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let i = (Math.random() * BACKGROUNDS.length) | 0,
  a,
  W,
  H,
  age = 0,
  busy = 0;
const size = () => {
  const d = Math.min(1.5, devicePixelRatio || 1);
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = W * d;
  cv.height = H * d;
  g.setTransform(d, 0, 0, d, 0, 0);
};
const paintBg = () => {
  g.clearRect(0, 0, W, H);
  g.save();
  a.draw(g);
  g.restore();
};
const start = () => {
  a = BACKGROUNDS[i].make(W, H);
  age = 0;
  for (let n = 0; n < (calm ? 600 : 70); n++) a.step();
  paintBg();
};
const setBg = (n) => {
  i = (n + BACKGROUNDS.length) % BACKGROUNDS.length;
  clearTimeout(busy);
  cv.classList.add('sw');
  busy = setTimeout(
    () => {
      busy = 0;
      start();
      cv.classList.remove('sw');
    },
    calm ? 0 : 600,
  );
};
let last = 0;
const loop = (now) => {
  requestAnimationFrame(loop);
  if (calm || document.hidden || now - last < 15) return;
  last = now;
  const live = a.step();
  paintBg();
  if (!busy && (!live || ++age > 1800)) setBg(i + 1);
};
let rs;
addEventListener('resize', () => {
  if (cv.clientWidth === W && Math.abs(cv.clientHeight - H) < 120) return;
  clearTimeout(rs);
  rs = setTimeout(() => {
    size();
    start();
  }, 200);
});
const render = () => {
  $('#ro').innerHTML =
    lang === 'pl'
      ? '<mark>Software Engineer &amp; Data Analyst</mark>, automatyzuję procesy z <mark class="b3">AI</mark>. Na&nbsp;2.&nbsp;semestrze magisterki na <mark class="b2">Politechnice Poznańskiej</mark>.'
      : '<mark>Software Engineer &amp; Data Analyst</mark>, automating processes with <mark class="b3">AI</mark>. In&nbsp;my&nbsp;2nd&nbsp;MSc semester at <mark class="b2">Poznań University of Technology</mark>.';
  $('#fe').innerHTML = FEATURED.map(
    (p) =>
      `<article><div><h3>${full(p)}</h3><p class="ot">${tags(p)}</p><p>${esc(L(p.short))}</p><button data-p="${p.id}">${t('readMore')}</button></div>${pic(p)}</article>`,
  ).join('');
  $('#mo').innerHTML = MORE.map(
    (p) => `<button data-p="${p.id}">${pic(p)}<b>${name(p)}</b><span>${tags(p)}</span></button>`,
  ).join('');
  $('#sk').innerHTML = SKILLS.map(
    (s) => `<dt>${esc(L(s.name))}</dt><dd>${s.items.map((x) => esc(L(x.name))).join(', ')}</dd>`,
  ).join('');
};
paint();
size();
start();
requestAnimationFrame(loop);
