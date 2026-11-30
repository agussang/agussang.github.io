// Ilustrasi generatif untuk pekerjaan tanpa antarmuka (security, jaringan, DevOps, riset).
// Deterministik per slug, memakai warna token lewat kelas .art di site.css.

/** @param {string} s @returns {() => number} PRNG berbenih dari teks */
function seeded(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const W = 640, H = 400;
const f = (n) => n.toFixed(1);
const SHIELD = (x, y, k = 1) => `<path class="accent" stroke-width="2" d="M${x} ${y - 28 * k}l${22 * k} ${9 * k}v${17 * k}c0 ${13 * k}-${9 * k} ${23 * k}-${22 * k} ${26 * k}-${13 * k}-${3 * k}-${22 * k}-${13 * k}-${22 * k}-${26 * k}v-${17 * k}l${22 * k}-${9 * k}z"/>`;
const CHECK = (x, y) => `<path class="accent" stroke-width="2" d="M${x - 8} ${y}l6 6 11-12"/>`;

function grid() {
  let d = '';
  for (let x = 40; x < W; x += 40) d += `M${x} 0V${H}`;
  for (let y = 40; y < H; y += 40) d += `M0 ${y}H${W}`;
  return `<path d="${d}" stroke-width=".5" opacity=".45"/>`;
}

/** Aliran: klien → lapisan pelindung → layanan. */
function flow(r) {
  const n = 4 + Math.floor(r() * 3);
  const left = Array.from({ length: n }, (_, i) => 60 + (i * 280) / (n - 1));
  const m = 2 + Math.floor(r() * 3);
  const right = Array.from({ length: m }, (_, i) => 200 + (i - (m - 1) / 2) * 76);
  const blocked = new Set([Math.floor(r() * n), Math.floor(r() * n)]);
  let out = `<rect class="soft" x="290" y="40" width="60" height="320" rx="30"/>`;
  left.forEach((y, i) => {
    const bad = blocked.has(i);
    out += `<circle cx="70" cy="${f(y)}" r="7"/><path d="M77 ${f(y)}C170 ${f(y)} 200 200 ${bad ? 270 : 290} 200" ${bad ? 'stroke-dasharray="4 6"' : 'class="accent"'}/>`;
  });
  if (blocked.size) out += `<path d="M258 190l12 12m0-12l-12 12" stroke-width="2"/>`;
  right.forEach((y) => { out += `<path class="accent" d="M350 200C440 200 470 ${f(y)} 556 ${f(y)}"/><rect x="556" y="${f(y - 14)}" width="44" height="28" rx="8"/>`; });
  return out + SHIELD(320, 200);
}

/** Garis waktu insiden: deteksi → containment → pemulihan. */
function timeline(r) {
  const steps = 4 + Math.floor(r() * 2);
  const done = 2 + Math.floor(r() * (steps - 2));
  let out = `<path d="M60 200H580" stroke-dasharray="2 8"/><path class="accent" d="M60 200H${60 + (done * 520) / (steps - 1)}" stroke-width="2"/>`;
  for (let i = 0; i < steps; i++) {
    const x = 60 + (i * 520) / (steps - 1); const up = i % 2 === 0;
    const y = up ? 110 + r() * 20 : 270 + r() * 20;
    out += `<path d="M${f(x)} 200V${f(y + (up ? 26 : -26))}"/><rect class="soft" x="${f(x - 46)}" y="${f(y - 26)}" width="92" height="52" rx="14"/>`
      + `<rect class="soft" x="${f(x - 30)}" y="${f(y - 10)}" width="${f(30 + r() * 30)}" height="6" rx="3"/><rect class="soft" x="${f(x - 30)}" y="${f(y + 4)}" width="${f(20 + r() * 24)}" height="6" rx="3"/>`
      + (i <= done ? `<circle class="accent-fill" cx="${f(x)}" cy="200" r="7"/>` : `<circle cx="${f(x)}" cy="200" r="7" fill="var(--bg-2)"/>`);
  }
  return out;
}

/** Matriks kasus uji: baris skenario dengan status. */
function matrix(r) {
  let out = '';
  const rows = 5; const fail = Math.floor(r() * rows);
  for (let i = 0; i < rows; i++) {
    const y = 70 + i * 56; const w = 180 + r() * 160;
    out += `<rect class="soft" x="70" y="${y}" width="500" height="40" rx="12"/><rect class="soft" x="92" y="${y + 17}" width="${f(w)}" height="6" rx="3"/>`
      + `<rect x="478" y="${y + 9}" width="72" height="22" rx="11" ${i === fail && r() > 0.5 ? 'stroke-dasharray="3 5"' : 'class="accent"'}/>`
      + (i === fail ? '' : CHECK(514, y + 20));
  }
  return out;
}

/** Topologi: simpul dan tautan. */
function network(r) {
  const cols = 4; const nodes = [];
  for (let i = 0; i < 9; i++) nodes.push({ x: 90 + (i % cols) * 150 + r() * 50, y: 80 + Math.floor(i / cols) * 110 + r() * 40 });
  const hub = { x: 320, y: 200 };
  let out = `<circle class="soft" cx="320" cy="200" r="46"/>`;
  nodes.forEach((n, i) => {
    out += `<path ${r() > 0.3 ? 'class="accent"' : 'stroke-dasharray="3 6"'} d="M${f(n.x)} ${f(n.y)}Q${f((n.x + hub.x) / 2)} ${f(n.y)} ${hub.x} ${hub.y}" opacity=".8"/>`;
    if (i % 3 === 0 && nodes[i + 1]) out += `<path d="M${f(n.x)} ${f(n.y)}L${f(nodes[i + 1].x)} ${f(nodes[i + 1].y)}"/>`;
  });
  nodes.forEach((n) => { out += `<circle cx="${f(n.x)}" cy="${f(n.y)}" r="7" fill="var(--bg-2)"/>`; });
  return out + `<circle class="accent-fill" cx="320" cy="200" r="10"/>`;
}

/** Pipeline: tahap berurutan dan replika. */
function pipeline(r) {
  let out = '';
  const stages = 4; const done = 1 + Math.floor(r() * 3);
  for (let i = 0; i < stages; i++) {
    const x = 60 + i * 140;
    out += `<rect class="soft" x="${x}" y="120" width="100" height="56" rx="16"/><rect x="${x}" y="120" width="100" height="56" rx="16" ${i < done ? 'class="accent"' : ''}/>`;
    out += i < done ? CHECK(x + 50, 148) : `<path d="M${x + 30} 148h40" stroke-dasharray="3 6"/>`;
    if (i < stages - 1) out += `<path d="M${x + 100} 148h40m-8-6l8 6-8 6"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 60; const up = r() > 0.25;
    out += `<rect x="${x}" y="250" width="42" height="42" rx="10" ${up ? '' : 'stroke-dasharray="3 5"'}/>${up ? `<circle class="accent-fill" cx="${x + 21}" cy="271" r="4"/>` : ''}`;
  }
  return out + `<path d="M60 215h540" stroke-dasharray="2 8"/>`;
}

/** Terminal: baris perintah dan keluaran. */
function terminal(r) {
  let out = `<rect class="soft" x="70" y="60" width="500" height="280" rx="18"/><circle cx="96" cy="84" r="5"/><circle cx="114" cy="84" r="5"/><circle cx="132" cy="84" r="5"/><path d="M70 106h500"/>`;
  for (let i = 0; i < 7; i++) {
    const y = 132 + i * 28; const cmd = i % 3 === 0;
    out += cmd ? `<path class="accent" d="M94 ${y - 5}l7 5-7 5" stroke-width="2"/><rect class="soft" x="112" y="${y - 3}" width="${f(120 + r() * 200)}" height="6" rx="3"/>`
      : `<rect class="soft" x="112" y="${y - 3}" width="${f(160 + r() * 240)}" height="6" rx="3"/>${r() > 0.5 ? CHECK(540, y) : ''}`;
  }
  return out;
}

/** Dasbor: kartu angka dan grafik batang. */
function dashboard(r) {
  let out = '';
  for (let i = 0; i < 3; i++) out += `<rect class="soft" x="${70 + i * 172}" y="60" width="156" height="72" rx="16"/><rect class="soft" x="${88 + i * 172}" y="80" width="${f(40 + r() * 50)}" height="8" rx="4"/><rect class="accent-fill" x="${88 + i * 172}" y="100" width="${f(60 + r() * 60)}" height="10" rx="5" opacity=".8"/>`;
  out += `<rect class="soft" x="70" y="150" width="500" height="190" rx="16"/>`;
  for (let i = 0; i < 14; i++) {
    const h = 30 + r() * 120; const x = 96 + i * 33;
    out += `<rect ${i % 4 === 2 ? 'class="accent-fill" opacity=".85"' : 'class="soft"'} x="${x}" y="${f(320 - h)}" width="18" height="${f(h)}" rx="5"/>`;
  }
  return out;
}

/** Jejak analisis: sinyal dan titik temuan. */
function trace(r) {
  let d = 'M40 250'; let y = 250; const marks = [];
  for (let x = 60; x <= 600; x += 20) {
    y = Math.max(90, Math.min(310, y + (r() - 0.5) * 90));
    d += `L${x} ${f(y)}`;
    if (r() > 0.86) marks.push([x, y]);
  }
  let out = `<path d="${d}"/><path class="accent" d="${d}" stroke-dasharray="1 14" stroke-width="3"/>`;
  marks.slice(0, 4).forEach(([x, yy]) => { out += `<circle class="soft" cx="${x}" cy="${f(yy)}" r="22"/><circle class="accent" cx="${x}" cy="${f(yy)}" r="9"/><path class="accent" d="M${x + 7} ${f(yy + 7)}l14 14" stroke-width="2"/>`; });
  for (let i = 0; i < 6; i++) out += `<rect class="soft" x="${40 + i * 96}" y="${f(340 - r() * 20)}" width="72" height="8" rx="4"/>`;
  return out;
}

/** Kerangka antarmuka: bilah sisi, kartu, dan tabel. */
function wireframe(r) {
  const side = r() > 0.4;
  let out = `<rect class="soft" x="60" y="50" width="520" height="300" rx="18"/><path d="M60 86h520"/><circle cx="84" cy="68" r="5"/><circle cx="102" cy="68" r="5"/><rect class="soft" x="400" y="62" width="160" height="12" rx="6"/>`;
  const x0 = side ? 190 : 84;
  if (side) { out += `<path d="M170 86v264"/>`; for (let i = 0; i < 6; i++) out += `<rect ${i === 1 ? 'class="accent-fill" opacity=".8"' : 'class="soft"'} x="80" y="${108 + i * 30}" width="${f(50 + r() * 26)}" height="8" rx="4"/>`; }
  const n = side ? 3 : 4; const w = (556 - x0 - (n - 1) * 12) / n;
  for (let i = 0; i < n; i++) out += `<rect x="${f(x0 + i * (w + 12))}" y="106" width="${f(w)}" height="62" rx="12"/><rect class="soft" x="${f(x0 + i * (w + 12) + 12)}" y="122" width="${f(w * 0.4)}" height="7" rx="3.500"/><rect class="accent-fill" opacity=".8" x="${f(x0 + i * (w + 12) + 12)}" y="140" width="${f(w * (0.3 + r() * 0.4))}" height="10" rx="5"/>`;
  for (let i = 0; i < 5; i++) out += `<rect class="soft" x="${x0}" y="${190 + i * 30}" width="${f(556 - x0)}" height="${i ? 7 : 12}" rx="${i ? 3.5 : 6}" ${i ? `opacity="${f(0.9 - i * 0.12)}"` : ''}/>`;
  return out;
}

/** Jaringan saraf: lapisan simpul yang saling terhubung. */
function neural(r) {
  const layers = [3, 5, 4, 2]; let out = ''; const pts = [];
  layers.forEach((n, li) => { pts.push(Array.from({ length: n }, (_, i) => ({ x: 110 + li * 140, y: 200 + (i - (n - 1) / 2) * 62 }))); });
  for (let li = 0; li < pts.length - 1; li++) for (const a of pts[li]) for (const b of pts[li + 1]) out += `<path ${r() > 0.72 ? 'class="accent"' : ''} d="M${a.x} ${f(a.y)}L${b.x} ${f(b.y)}" opacity=".7"/>`;
  pts.flat().forEach((p) => { out += `<circle cx="${p.x}" cy="${f(p.y)}" r="9" fill="var(--bg-2)"/>`; });
  pts[pts.length - 1].forEach((p) => { out += `<circle class="accent-fill" cx="${p.x}" cy="${f(p.y)}" r="5"/>`; });
  return out;
}

const DEFAULTS = { security: flow, network, devops: pipeline, research: trace, ai: neural, aplikasi: wireframe, web: wireframe };
const BY_KEYWORD = [
  [/insiden|forensik/, timeline],
  [/uji|validasi|penetrasi|vapt/, matrix],
  [/sertifikat|vpn|wireguard|cve|gpu/, terminal],
  [/observabilitas|laporan|endpoint|monitoring/, dashboard],
  [/cluster|load-balancer/, network],
];

/** @param {{slug: string, category: string, title: string}} p @returns {string} SVG inline */
export function art(p) {
  const key = p.slug || p.title || 'x';
  const r = seeded(key);
  const hit = ['security', 'network', 'devops', 'research'].includes(p.category) && BY_KEYWORD.find(([re]) => re.test(key));
  const draw = (hit && hit[1]) || DEFAULTS[p.category] || trace;
  return `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Ilustrasi ${p.category}: ${String(p.title).replace(/"/g, '')}">${grid()}${draw(r)}</svg>`;
}
