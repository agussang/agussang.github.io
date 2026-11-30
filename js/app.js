// SPA portfolio — router hash, tampilan, dan efek. Tanpa dependensi.
import { art } from './art.js';

const CATS = [
  { id: 'aplikasi', label: 'Aplikasi', blurb: 'Sistem informasi dan aplikasi bisnis dari basis data sampai antarmuka.' },
  { id: 'web', label: 'Web', blurb: 'Portal publik, situs lembaga, dan pengalaman web interaktif.' },
  { id: 'ai', label: 'AI & Vision', blurb: 'OCR dokumen, pengenalan wajah, dan integrasi perangkat cerdas.' },
  { id: 'security', label: 'Security', blurb: 'WAF, respons insiden, forensik, dan uji penetrasi.' },
  { id: 'network', label: 'Networking', blurb: 'Load balancer, VPN, email gateway, dan jaringan lapangan.' },
  { id: 'devops', label: 'DevOps', blurb: 'Kubernetes, pipeline rilis, sertifikat, dan operasional server.' },
  { id: 'research', label: 'Riset', blurb: 'Riset kerentanan, rekayasa balik, dan eksperimen AI.' },
];
const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));

const ICONS = {
  aplikasi: '<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M3 9h18M8 21h8M12 18v3"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  ai: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><circle cx="12" cy="12" r="2"/>',
  security: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
  network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.500l-5.500 5.300M12 11.500l5.500 5.300"/>',
  devops: '<path d="M4 7h10a4 4 0 010 8H8"/><path d="M11 12l-3 3 3 3"/><circle cx="18" cy="18" r="2"/>',
  research: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.700-4.700M9 11h4M11 9v4"/>',
  play: '<path d="M8 5.500v13l11-6.500-11-6.500z"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/>',
  down: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
};
const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const state = { projects: [], profile: {}, filter: 'semua', q: '' };
const view = $('#view');
const sheet = $('#detail');
const scrim = $('#scrim');
let lastFocus = null;
let detailPushed = false;   // true bila detail dibuka lewat navigasi di dalam aplikasi
const BACKDROP = [$('.k-nav'), view, $('.site-footer')];
const setBackdropInert = (on) => BACKDROP.forEach((el) => el && el.toggleAttribute('inert', on));

/* ---------- Data ---------- */
async function load() {
  const [projects, profile] = await Promise.all([
    fetch('data/projects.json').then((r) => { if (!r.ok) throw new Error(`projects.json ${r.status}`); return r.json(); }),
    fetch('data/profile.json').then((r) => { if (!r.ok) throw new Error(`profile.json ${r.status}`); return r.json(); }),
  ]);
  state.projects = projects;
  state.profile = profile;
}

/* ---------- Potongan tampilan ---------- */
function media(p, { eager = false, controls = false } = {}) {
  const m = p.media;
  if (m?.type === 'video') {
    return `<video src="${esc(m.src)}" poster="${esc(m.poster || '')}" muted loop playsinline preload="${eager ? 'metadata' : 'none'}" ${controls ? '' : 'data-autoplay'} aria-label="Video ${esc(p.title)}"></video>${controls ? `<button class="btn btn--quiet video-toggle t-footnote" type="button" data-video-toggle aria-pressed="false">${icon('play')}<span>Putar</span></button>` : ''}`;
  }
  if (m?.type === 'image') {
    const focus = /^[a-z0-9% ]+$/i.test(m.focus || '') ? ` style="object-position:${m.focus}"` : '';
    return `<img src="${esc(m.src)}" alt="Tangkapan layar ${esc(p.title)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${focus}>`;
  }
  return art(p);
}

function card(p, span = '', i = 0) {
  const isVideo = p.media?.type === 'video';
  return `<a class="tile pcard reveal ${span}" href="${hrefFor(p.slug)}" data-slug="${esc(p.slug)}" style="--i:${i % 6}">
    <div class="pcard-media">${media(p)}${isVideo ? `<span class="badge badge--video t-caption">${icon('play')}Video</span>` : ''}</div>
    <div class="pcard-body">
      <p class="pcard-meta t-footnote"><span>${esc(CAT[p.category]?.label || p.category)}</span>${p.year ? `<span aria-hidden="true">·</span><span class="num">${esc(p.year)}</span>` : ''}</p>
      <h3 class="t-title3">${esc(p.title)}</h3>
      <p class="t-subhead">${esc(p.summary)}</p>
    </div>
  </a>`;
}

function hrefFor(slug) {
  const { path, params } = parseHash();
  const keep = new URLSearchParams();
  if (CAT[params.get('f')]) keep.set('f', params.get('f'));
  keep.set('p', slug);
  return `#/${esc(path)}?${keep}`;
}

/* ---------- Tampilan: Beranda ---------- */
function viewHome() {
  const pr = state.profile;
  const ps = state.projects;
  const featured = ps.filter((p) => p.featured);
  const heroP = ps.find((p) => p.slug === pr.hero_project) || featured.find((p) => p.media?.type === 'video') || featured[0];
  const spans = ['w8', '', '', 'w8', 'w6', 'w6', '', '', ''];
  const bento = featured.filter((p) => p !== heroP).slice(0, 9);
  const counts = Object.fromEntries(CATS.map((c) => [c.id, ps.filter((p) => p.category === c.id).length]));
  // Nama teknologi tanpa nomor versi, diurutkan dari yang paling sering dipakai.
  const tally = new Map();
  for (const t of ps.flatMap((p) => p.stack || [])) {
    const name = t.replace(/\s+v?\d[\d.x]*(\s*\+)?$/i, '').trim();
    if (name.length > 1 && name.length < 24) tally.set(name, (tally.get(name) || 0) + 1);
  }
  const stack = [...tally].sort((x, y) => y[1] - x[1]).slice(0, 36).map(([name]) => name);

  return `
  <section class="k-section k-center hero" id="top">
    <div class="hero-photo reveal"><img src="assets/img/agus.png" alt="Foto ${esc(pr.name)}" width="200" height="200"></div>
    <p class="k-eyebrow reveal" style="--i:1">${esc(pr.name)}</p>
    <h1 class="k-hero reveal" style="--i:2">${pr.hero_title_html || esc(pr.headline)}</h1>
    <p class="k-intro reveal" style="--i:3">${esc(pr.tagline)}</p>
    <p class="k-actions reveal" style="--i:4">
      <a class="btn" href="#/karya">Lihat semua karya</a>
      <a class="btn btn--link" href="#/cv">Baca CV</a>
    </p>
    ${heroP ? `<figure class="tile hero-visual">
      ${media(heroP, { eager: true })}
      <figcaption><strong class="t-headline">${esc(heroP.title)}</strong><span class="t-subhead">${esc(heroP.client || '')}</span>
      <a class="btn btn--link t-subhead" href="${hrefFor(heroP.slug)}">Lihat proyek</a></figcaption>
    </figure>` : ''}
  </section>

  <section class="k-section k-section--tight k-center">
    <div class="stats">
      <div class="reveal"><p class="k-stat-sm grad" data-count="${ps.length}">${ps.length}</p><p class="t-title3">Proyek & riset</p></div>
      <div class="reveal" style="--i:1"><p class="k-stat-sm" data-count="${counts.aplikasi + counts.web}">${counts.aplikasi + counts.web}</p><p class="t-title3">Aplikasi & web</p></div>
      <div class="reveal" style="--i:2"><p class="k-stat-sm" data-count="${counts.security + counts.network + counts.devops}">${counts.security + counts.network + counts.devops}</p><p class="t-title3">Security, jaringan, DevOps</p></div>
      <div class="reveal" style="--i:3"><p class="k-stat-sm" data-count="${counts.ai + counts.research}">${counts.ai + counts.research}</p><p class="t-title3">AI & riset</p></div>
    </div>
  </section>

  <section class="k-section" id="sorotan">
    <div class="section-head reveal">
      <p class="k-eyebrow">Sorotan</p>
      <h2 class="k-headline">Dari ruang server sampai layar pengguna.</h2>
    </div>
    <div class="bento">${bento.map((p, i) => card(p, spans[i] || '', i)).join('')}</div>
    <p class="k-actions"><a class="btn btn--quiet" href="#/karya">Semua ${ps.length} karya</a></p>
  </section>

  <section class="k-section" id="bidang">
    <div class="section-head reveal">
      <p class="k-eyebrow">Bidang</p>
      <h2 class="k-headline">Tujuh bidang, <span class="grad">satu portfolio.</span></h2>
    </div>
    <div class="bento">
      ${CATS.map((c, i) => `<a class="tile domain reveal ${i < 2 || i > 4 ? 'w6' : ''}" style="--i:${i % 4}" href="#/karya?f=${c.id}">
        ${icon(c.id, 'ico')}
        <div><p class="k-stat-sm num">${counts[c.id]}</p><h3 class="t-title2">${esc(c.label)}</h3><p class="t-subhead">${esc(c.blurb)}</p></div>
      </a>`).join('')}
    </div>
  </section>

  ${stack.length ? `<section class="k-section k-section--tight">
    <div class="section-head k-center reveal"><p class="k-eyebrow">Teknologi yang dipakai di proyek-proyek ini</p></div>
    <div class="marquee" aria-label="Daftar teknologi"><div class="marquee-track">
      ${stack.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}
      ${stack.map((s) => `<span class="chip" aria-hidden="true">${esc(s)}</span>`).join('')}
    </div></div>
  </section>` : ''}

  <section class="k-section k-center" id="cta">
    <h2 class="k-headline reveal">Mari bekerja sama.</h2>
    <p class="k-intro reveal" style="--i:1">${esc(pr.cta || '')}</p>
    <p class="k-actions reveal" style="--i:2">
      ${pr.links?.linkedin ? `<a class="btn" href="${esc(pr.links.linkedin)}" target="_blank" rel="noopener">Hubungi lewat LinkedIn</a>` : ''}
      <a class="btn btn--link" href="${esc(pr.cv_pdf || '#/cv')}" ${pr.cv_pdf ? 'download' : ''}>Unduh CV (PDF)</a>
    </p>
  </section>`;
}

/* ---------- Tampilan: Karya & Riset ---------- */
function listFor(scope) {
  const q = state.q.trim().toLowerCase();
  return state.projects.filter((p) => {
    if (scope === 'riset' && p.category !== 'research') return false;
    if (scope === 'karya' && state.filter !== 'semua' && p.category !== state.filter) return false;
    if (!q || scope !== 'karya') return true;
    return [p.title, p.client, p.summary, ...(p.stack || [])].join(' ').toLowerCase().includes(q);
  });
}

function viewWork() {
  const ps = state.projects;
  const chips = [{ id: 'semua', label: 'Semua', n: ps.length }, ...CATS.map((c) => ({ id: c.id, label: c.label, n: ps.filter((p) => p.category === c.id).length }))].filter((c) => c.n);
  return `
  <section class="k-section k-section--tight">
    <div class="section-head reveal">
      <p class="k-eyebrow">Karya</p>
      <h1 class="k-headline">Yang saya bangun dan jaga.</h1>
      <p class="k-intro">Aplikasi, web, AI, keamanan, jaringan, DevOps, dan riset. Pilih bidang atau cari berdasarkan nama, klien, atau teknologi.</p>
    </div>
    <div class="toolbar">
      <div class="filters" role="group" aria-label="Saring menurut bidang">
        ${chips.map((c) => `<button class="chip" type="button" data-filter="${c.id}" aria-pressed="${state.filter === c.id}">${esc(c.label)} <span class="num t-footnote">${c.n}</span></button>`).join('')}
      </div>
      <label class="search t-subhead">${icon('search')}<input class="t-subhead" type="search" id="q" placeholder="Cari proyek" value="${esc(state.q)}" aria-label="Cari proyek" autocomplete="off"></label>
    </div>
    <p class="result-count t-footnote" role="status" id="count">${countText('karya')}</p>
    <div class="bento" id="grid">${gridHTML('karya')}</div>
  </section>`;
}

function viewResearch() {
  return `
  <section class="k-section k-section--tight">
    <div class="section-head reveal">
      <p class="k-eyebrow">Riset</p>
      <h1 class="k-headline">Membongkar untuk <span class="grad">memahami.</span></h1>
      <p class="k-intro">Riset kerentanan, rekayasa balik, dan eksperimen yang lahir dari pekerjaan operasional sehari-hari.</p>
    </div>
    <div class="bento" id="grid">${gridHTML('riset')}</div>
  </section>`;
}

function countText(scope) {
  const n = listFor(scope).length;
  return n ? `${n} proyek ditampilkan` : 'Tidak ada proyek yang cocok';
}

function gridHTML(scope) {
  const list = listFor(scope);
  if (!list.length) return `<p class="empty t-body w12">Tidak ada proyek yang cocok. Coba kata kunci lain.</p>`;
  const wide = scope === 'riset';
  return list.map((p, i) => card(p, wide && i === 0 ? 'w8' : '', i)).join('');
}

/* ---------- Tampilan: CV ---------- */
function viewCV() {
  const pr = state.profile;
  const exp = pr.experience || [];
  const edu = pr.education || [];
  const skills = pr.skills || [];
  const certs = pr.certifications || [];
  const contacts = [
    pr.links?.linkedin && ['LinkedIn', pr.links.linkedin],
    pr.links?.github && ['GitHub', pr.links.github],
    pr.email && [pr.email, `mailto:${pr.email}`],
  ].filter(Boolean);
  return `
  <section class="k-section k-section--tight">
    <div class="cv-head reveal">
      <div class="cv-photo"><img src="assets/img/agus.png" alt="Foto ${esc(pr.name)}" width="200" height="200"></div>
      <div>
        <h1 class="k-headline">${esc(pr.name)}</h1>
        <p class="k-intro">${esc(pr.headline)}</p>
        ${pr.location ? `<p class="t-subhead" style="color:var(--label-2);margin-top:var(--s-2)">${esc(pr.location)}</p>` : ''}
        <p class="cv-contacts">
          ${pr.cv_pdf ? `<a class="btn" href="${esc(pr.cv_pdf)}" download>${icon('down')}Unduh PDF</a>` : ''}
          ${contacts.map(([l, h]) => `<a class="btn btn--quiet" href="${esc(h)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}
        </p>
      </div>
    </div>

    <div class="cv-grid">
      <div class="cv-col">
        ${pr.about ? `<article class="tile cv-block reveal"><h2 class="t-title2">Ringkasan</h2><p class="t-body">${esc(pr.about)}</p></article>` : ''}
        <article class="tile cv-block reveal">
          <h2 class="t-title2">Pengalaman</h2>
          <div class="timeline">
            ${exp.map((e, i) => `${i ? '<hr class="hairline">' : ''}<article>
              <p class="t-footnote num">${esc(e.period)}</p>
              <h3 class="t-headline">${esc(e.title)}</h3>
              <p class="t-subhead">${esc(e.company)}${e.location ? ` · ${esc(e.location)}` : ''}</p>
              ${e.points?.length ? `<ul class="t-subhead">${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            </article>`).join('')}
          </div>
        </article>
      </div>
      <div class="cv-col">
        ${skills.length ? `<article class="tile cv-block reveal"><h2 class="t-title2">Keahlian</h2><div class="skillset">
          ${skills.map((g) => `<div><h3 class="t-footnote">${esc(g.group)}</h3><div class="stack">${g.items.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>`).join('')}
        </div></article>` : ''}
        ${edu.length ? `<article class="tile cv-block reveal"><h2 class="t-title2">Pendidikan</h2><div class="timeline">
          ${edu.map((e) => `<article><h3 class="t-headline">${esc(e.school)}</h3><p class="t-subhead">${esc(e.degree || '')}</p>${e.period ? `<p class="t-footnote num">${esc(e.period)}</p>` : ''}</article>`).join('')}
        </div></article>` : ''}
        ${certs.length ? `<article class="tile cv-block reveal"><h2 class="t-title2">Sertifikasi</h2><div class="timeline">
          ${certs.map((c) => `<article><h3 class="t-headline">${esc(c.name)}</h3><p class="t-subhead">${esc([c.issuer, c.year].filter(Boolean).join(' · '))}</p></article>`).join('')}
        </div></article>` : ''}
      </div>
    </div>
  </section>`;
}

/* ---------- Detail proyek ---------- */
function detailHTML(p) {
  return `
  <div class="detail-bar"><button class="btn detail-close" data-close aria-label="Tutup">${icon('close')}</button></div>
  <div class="detail-media">${media(p, { eager: true, controls: p.media?.type === 'video' })}</div>
  <div class="detail-body">
    <div>
      <p class="t-footnote" style="color:var(--label-2)">${esc(CAT[p.category]?.label || '')}${p.year ? ` · ${esc(p.year)}` : ''}</p>
      <h2 class="t-large-title" id="detail-title">${esc(p.title)}</h2>
    </div>
    <p class="t-body">${esc(p.summary)}</p>
    <dl class="detail-kv">
      ${p.client ? `<div><dt class="t-footnote">Klien</dt><dd class="t-headline">${esc(p.client)}</dd></div>` : ''}
      ${p.role ? `<div><dt class="t-footnote">Peran</dt><dd class="t-headline">${esc(p.role)}</dd></div>` : ''}
      ${p.year ? `<div><dt class="t-footnote">Tahun</dt><dd class="t-headline num">${esc(p.year)}</dd></div>` : ''}
    </dl>
    ${p.highlights?.length ? `<ul class="t-callout">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
    ${p.stack?.length ? `<div class="stack">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>` : ''}
    ${p.url ? `<p><a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">Kunjungi situs</a></p>` : ''}
  </div>`;
}

function openDetail(slug) {
  const p = state.projects.find((x) => x.slug === slug);
  if (!p) return closeDetail(true);
  if (sheet.dataset.slug === slug && sheet.classList.contains('is-open')) return;
  lastFocus = document.activeElement;
  sheet.hidden = false;
  sheet.dataset.slug = slug;
  sheet.innerHTML = detailHTML(p);
  sheet.scrollTop = 0;
  requestAnimationFrame(() => {
    sheet.classList.add('is-open'); scrim.classList.add('is-open');
    document.body.classList.add('is-locked');
    setBackdropInert(true);
    $('[data-close]', sheet)?.focus({ preventScroll: true });
    const v = $('video', sheet); if (v && !reduceMotion.matches) v.play().then(() => syncToggle(v)).catch(() => {});
  });
}

// Tombol putar/jeda sendiri: kontrol bawaan <video> menelan Escape dan menjebak fokus.
function syncToggle(v) {
  const b = $('[data-video-toggle]', sheet); if (!b) return;
  const playing = !v.paused;
  b.setAttribute('aria-pressed', String(playing));
  b.innerHTML = `${icon(playing ? 'pause' : 'play')}<span>${playing ? 'Jeda' : 'Putar'}</span>`;
}
sheet.addEventListener('click', (e) => {
  if (!e.target.closest('[data-video-toggle], video')) return;
  const v = $('video', sheet); if (!v) return;
  (v.paused ? v.play() : Promise.resolve(v.pause())).then(() => syncToggle(v)).catch(() => {});
});

function closeDetail(silent = false) {
  if (!sheet.classList.contains('is-open') && sheet.hidden) return;
  sheet.classList.remove('is-open'); scrim.classList.remove('is-open');
  document.body.classList.remove('is-locked');
  setBackdropInert(false);
  $('video', sheet)?.pause();
  delete sheet.dataset.slug;
  setTimeout(() => { if (!sheet.classList.contains('is-open')) { sheet.hidden = true; sheet.innerHTML = ''; } }, 400);
  if (!silent) (lastFocus?.isConnected ? lastFocus : view).focus({ preventScroll: true });
}

/* ---------- Router ---------- */
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path = '', query = ''] = raw.split('?');
  return { path: path.replace(/\/$/, ''), params: new URLSearchParams(query) };
}

const ROUTES = { '': viewHome, karya: viewWork, riset: viewResearch, cv: viewCV };
const TITLES = { '': 'Agus Setiawan — Chief Technology Officer', karya: 'Karya — Agus Setiawan', riset: 'Riset — Agus Setiawan', cv: 'CV — Agus Setiawan' };
let currentPath = null;
let routed = false;
const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });

function route() {
  const { path, params } = parseHash();
  const key = Object.hasOwn(ROUTES, path) ? path : '';
  if (key === 'karya') {
    const want = CAT[params.get('f')] ? params.get('f') : 'semua';
    if (state.filter !== want) { state.filter = want; currentPath = null; }
  }

  const render = () => {
    view.innerHTML = ROUTES[key]();
    document.title = TITLES[key];
    $$('.k-nav nav a').forEach((a) => a.toggleAttribute('aria-current', false));
    const active = $(`.k-nav nav a[data-nav="${key}"]`); if (active) active.setAttribute('aria-current', 'page');
    afterRender();
  };

  if (currentPath !== key) {
    const first = currentPath === null;
    currentPath = key;
    if (!first && document.startViewTransition && !reduceMotion.matches) document.startViewTransition(() => { render(); toTop(); });
    else { render(); if (!first) toTop(); }
    if (!first) view.focus({ preventScroll: true });
  }

  const slug = params.get('p');
  if (slug) { if (!sheet.classList.contains('is-open')) detailPushed = routed; openDetail(slug); }
  else { detailPushed = false; closeDetail(); }
  routed = true;
}

/* ---------- Efek ---------- */
let revealIO, videoIO;
function afterRender() {
  revealIO?.disconnect(); videoIO?.disconnect();
  revealIO = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); countUp(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal', view).forEach((el) => revealIO.observe(el));

  // Video hanya diputar saat terlihat.
  videoIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting && !reduceMotion.matches) v.play().catch(() => {}); else v.pause();
    }
  }, { threshold: 0.35 });
  $$('video[data-autoplay]', view).forEach((v) => videoIO.observe(v));
}

function countUp(root) {
  const el = root.matches?.('[data-count]') ? root : $('[data-count]', root);
  if (!el || reduceMotion.matches) return;
  const target = Number(el.dataset.count); if (!target) return;
  const t0 = performance.now(); const dur = 900;
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / dur); const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(target * eased);
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Sorotan kursor dan kemiringan kartu (pointer halus saja).
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
view.addEventListener('pointermove', (e) => {
  if (!finePointer.matches) return;
  const c = e.target.closest('.pcard'); if (!c) return;
  const r = c.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
  c.style.setProperty('--mx', `${x * 100}%`); c.style.setProperty('--my', `${y * 100}%`);
  if (!reduceMotion.matches) { c.style.setProperty('--ry', `${(x - 0.5) * 5}deg`); c.style.setProperty('--rx', `${(0.5 - y) * 4}deg`); }
});
view.addEventListener('pointerout', (e) => {
  const c = e.target.closest('.pcard'); if (!c || c.contains(e.relatedTarget)) return;
  c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
});

// Saring dan cari.
function refreshGrid() {
  const grid = $('#grid'); if (!grid) return;
  const scope = currentPath === 'riset' ? 'riset' : 'karya';
  const count = $('#count'); if (count) count.textContent = countText(scope);
  const apply = () => { grid.innerHTML = gridHTML(scope); $$('.reveal', grid).forEach((el) => el.classList.add('is-in')); $$('video[data-autoplay]', grid).forEach((v) => videoIO.observe(v)); };
  if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(apply); else apply();
}
view.addEventListener('click', (e) => {
  const b = e.target.closest('[data-filter]'); if (!b) return;
  state.filter = b.dataset.filter;
  $$('[data-filter]', view).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  history.replaceState(null, '', state.filter === 'semua' ? '#/karya' : `#/karya?f=${state.filter}`);
  refreshGrid();
});
view.addEventListener('input', (e) => { if (e.target.id === 'q') { state.q = e.target.value; refreshGrid(); } });

// Tutup detail.
function dismiss() {
  if (detailPushed) { history.back(); return; }   // dibuka dari dalam aplikasi: kembali satu langkah
  const { path, params } = parseHash(); params.delete('p');
  const q = params.toString();
  history.replaceState(null, '', `#/${path}${q ? `?${q}` : ''}`);   // deep link: ganti entri, jangan tambah
  route();
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) dismiss(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !sheet.classList.contains('is-open')) return;
  e.preventDefault(); dismiss();
});

$('.skip').addEventListener('click', (e) => { e.preventDefault(); view.focus(); view.scrollIntoView(); });

/* ---------- Mulai ---------- */
function footer() {
  const pr = state.profile;
  $('#foot-name').textContent = `© ${new Date().getFullYear()} ${pr.name}`;
  const links = [['LinkedIn', pr.links?.linkedin], ['GitHub', pr.links?.github], ['CV (PDF)', pr.cv_pdf]].filter(([, h]) => h);
  $('#foot-links').innerHTML = links.map(([l, h]) => `<a href="${esc(h)}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(l)}</a>`).join('');
}

load().then(() => { footer(); route(); window.addEventListener('hashchange', route); })
  .catch((err) => {
    console.error(err);
    view.innerHTML = `<section class="k-section k-center"><h1 class="k-headline">Data gagal dimuat.</h1><p class="k-intro">Muat ulang halaman. Bila masih gagal, buka <a href="assets/cv/Agus-Setiawan-CV.pdf">CV (PDF)</a>.</p></section>`;
  });
