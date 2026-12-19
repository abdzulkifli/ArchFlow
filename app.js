// ArchFlow — lesson player, modeled on the animated-lesson player
'use strict';

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const store = {
  get progress() {
    try { return JSON.parse(localStorage.getItem('archflow.progress')) || {}; }
    catch { return {}; }
  },
  set progress(v) { localStorage.setItem('archflow.progress', JSON.stringify(v)); },
  get theme() { return localStorage.getItem('archflow.theme') || 'light'; },
  set theme(v) { localStorage.setItem('archflow.theme', v); },
};

const allLessons = () => COURSE.modules.flatMap(m => m.lessons.map(l => ({ ...l, module: m })));
const findLesson = id => allLessons().find(l => l.id === id);

function parseHash() {
  const m = location.hash.match(/^#\/([a-z0-9-]+)\/(\d+)/i);
  if (m && findLesson(m[1])) return { lessonId: m[1], step: Math.max(1, +m[2]) };
  return { lessonId: null, step: 1 };
}
function go(lessonId, step) { location.hash = `#/${lessonId}/${step}`; }

function openDrawer() {
  document.body.classList.add('drawer-open');
  $('#menuBtn').setAttribute('aria-expanded', 'true');
}

function closeDrawer() {
  document.body.classList.remove('drawer-open');
  $('#menuBtn').setAttribute('aria-expanded', 'false');
}

// ---------- confetti ----------
const confettiCanvas = $('#confetti');
const cctx = confettiCanvas.getContext('2d');
let particles = [], animId;
function resizeConfetti() { confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight; }
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function burstConfetti() {
  const count = 120, cx = innerWidth / 2, cy = innerHeight / 2;
  const colors = ['#cfe3b2', '#1d1b18', '#e7ddf5', '#fcdcbd', '#d0683a'];
  particles = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 6 + Math.random() * 14;
    return { x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4, life: 1, decay: 0.012 + Math.random() * 0.012, color: colors[Math.floor(Math.random() * colors.length)], size: 6 + Math.random() * 8, rot: Math.random() * 360, vrot: (Math.random() - 0.5) * 20 };
  });
  cancelAnimationFrame(animId); drawConfetti();
}
function drawConfetti() {
  if (particles.every(p => p.life <= 0)) { cancelAnimationFrame(animId); cctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height); return; }
  cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.45; p.life -= p.decay; p.rot += p.vrot;
    if (p.life <= 0) continue;
    cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.rot * Math.PI / 180);
    cctx.globalAlpha = Math.max(0, p.life); cctx.fillStyle = p.color;
    cctx.fillRect(-p.size/2, -p.size/2, p.size, p.size); cctx.restore();
  }
  animId = requestAnimationFrame(drawConfetti);
}

// ---------- sidebar ----------
function renderCatalog() {
  const progress = store.progress;
  $('#lessonCount').textContent = `${allLessons().length} lessons`;
  $('#catalog').innerHTML = COURSE.modules.map((mod, moduleIndex) => {
    const doneCount = mod.lessons.filter(l => progress[l.id] >= l.steps.length).length;
    const current = parseHash().lessonId;
    const items = mod.lessons.map(l => {
      const reached = progress[l.id] || 0;
      const cur = l.id === current;
      const state = reached >= l.steps.length ? 'is-done' : cur ? 'is-current' : '';
      return `<li class="lesson ${state}" data-lesson="${l.id}">
        <a href="#/${l.id}/1">
          <span class="lesson__markbox">${reached >= l.steps.length ? '✓' : cur ? '▸' : '○'}</span>
          <span class="lesson__title" title="${l.title}">${l.title}</span>
        </a>
      </li>`;
    }).join('');
    return `<section class="mod ${moduleIndex === 0 ? 'is-open' : ''}">
      <button class="mod__head" data-mod="${mod.id}" aria-expanded="${moduleIndex === 0}">
        <span class="mod__chev">›</span>
        <span class="folder folder--${mod.color || 'sand'}" aria-hidden="true">▰</span>
        <span class="mod__title">${mod.num}. ${mod.title}</span>
        <span class="mod__count">${doneCount}/${mod.lessons.length}</span>
      </button>
      <div class="mod__body" data-lessons="${mod.id}" ${moduleIndex === 0 ? '' : 'hidden'}>
        <div class="mod__clip"><ul class="mod__lessons">${items}</ul></div>
      </div>
    </section>`;
  }).join('');

  $$('.mod__head').forEach(btn => btn.addEventListener('click', () => {
    const body = $(`[data-lessons="${btn.dataset.mod}"]`);
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    btn.classList.toggle('collapsed', open);
    body.hidden = open;
    btn.closest('.mod').classList.toggle('is-open', !open);
  }));

  $$('#catalog .lesson a').forEach(link => link.addEventListener('click', closeDrawer));

  const total = allLessons().length;
  const done = allLessons().filter(l => (progress[l.id] || 0) >= l.steps.length).length;
  $('#globalProgress').textContent = `${done} / ${total}`;
}

// ---------- stage ----------
const NODE_SHAPES = {
  dev:      { shape: 'card', fill: '#f7e7bd' },
  dns:      { shape: 'box',  fill: '#f5dc9d' },
  web:      { shape: 'box',  fill: '#c2e0f2' },
  api:      { shape: 'box',  fill: '#b8d2f4' },
  app:      { shape: 'box',  fill: '#bfe0b0' },
  edge:     { shape: 'box',  fill: '#f4cf9e' },
  gateway:  { shape: 'box',  fill: '#d9c5f2' },
  eventlog: { shape: 'box',  fill: '#f2c797' },
  source:   { shape: 'box',  fill: '#f5dc9d' },
  batch:    { shape: 'box',  fill: '#d8cdf2' },
  stream:   { shape: 'box',  fill: '#bfe0b0' },
  curated:  { shape: 'box',  fill: '#d8cdf2' },
  model:    { shape: 'box',  fill: '#b8d2f4' },
  tool:     { shape: 'box',  fill: '#f3c38e' },
  guard:    { shape: 'box',  fill: '#bfe0b0' },
  response: { shape: 'box',  fill: '#b8d2f4' },
  zone:     { shape: 'box',  fill: '#c9e4c0' },
  obs:      { shape: 'box',  fill: '#d8cdf2' },
  consumer: { shape: 'box',  fill: '#bfe0b0' },
  db:       { shape: 'cyl',  fill: '#d8cdf2' },
  raw:      { shape: 'cyl',  fill: '#d8cdf2' },
  warehouse:{ shape: 'cyl',  fill: '#d8cdf2' },
  vector:   { shape: 'cyl',  fill: '#d6ecd2' },
  cache:    { shape: 'cyl',  fill: '#d6ecd2' },
  lb:       { shape: 'box',  fill: '#f4cf9e' },
  queue:    { shape: 'box',  fill: '#f2c797' },
};
const NODE_ICONS = {
  dns: '✦', web: '▤', api: '⇄', app: '▦', edge: '◈', gateway: '✧', eventlog: '≡',
  source: '◌', batch: '▣', stream: '≋', curated: '▤', model: '✦', tool: '⚙',
  guard: '✓', response: '↗', zone: '▥', obs: '◔', consumer: '◎', lb: '⇄',
  queue: '✉',
};
const FLOW_COLORS = { request: '#d9694e', response: '#4f9d7a', handshake: '#8a6bc0', write: '#4f9d7a' };
const NODE_LINE = '#17324a';
let trafficPaused = false;

// shade a hex color by +/-255
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map(v => Math.max(0, Math.min(255, v + amt)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

function nodeCenter(scene, id) {
  const n = scene.nodes.find(n => n.id === id);
  return n ? { x: n.x, y: n.y } : { x: 500, y: 260 };
}

// walk from a node's center to the edge of its footprint, so arrows land
// on the shape instead of hiding beneath it
const FOOTPRINT = { card: [66, 54], cyl: [68, 56], box: [58, 46] };
function footprint(scene, id) {
  const n = scene.nodes.find(n => n.id === id);
  const style = NODE_SHAPES[n?.kind] || NODE_SHAPES.web;
  return FOOTPRINT[style.shape] || FOOTPRINT.box;
}
function edgePoint(from, to, rx, ry) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const t = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2 || 1);
  return { x: from.x + dx * t, y: from.y + dy * t };
}

// gentle isometric curve between two nodes, with its visual midpoint
function linkGeometry(scene, link) {
  const ca = nodeCenter(scene, link.from), cb = nodeCenter(scene, link.to);
  const [rax, ray] = footprint(scene, link.from);
  const [rbx, rby] = footprint(scene, link.to);
  const a = edgePoint(ca, cb, rax, ray);
  const b = edgePoint(cb, ca, rbx, rby);
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(40, len * 0.16);
  const cx = (a.x + b.x) / 2 - (dy / len) * bend;
  const cy = (a.y + b.y) / 2 + (dx / len) * bend;
  return {
    d: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`,
    mid: { x: (a.x + 2 * cx + b.x) / 4, y: (a.y + 2 * cy + b.y) / 4 },
  };
}
function pathD(scene, link) { return linkGeometry(scene, link).d; }

function labelText(lines, cy = 4) {
  const start = cy - (lines.length - 1) * 11;
  return lines.map((t, i) =>
    `<text x="0" y="${start + i * 22}" text-anchor="middle" class="node-label">${t}</text>`).join('');
}

function tileLabel(lines) {
  const start = lines.length === 1 ? 20 : 10;
  return lines.map((t, i) =>
    `<text x="0" y="${start + i * 15}" text-anchor="middle" class="node-label tile-label">${t}</text>`).join('');
}

function nodeSvg(n) {
  const style = NODE_SHAPES[n.kind] || NODE_SHAPES.web;
  const kindLabel = (NODE_KINDS[n.kind] && NODE_KINDS[n.kind].label) || n.id;
  const lines = (n.label ? String(n.label) : String(kindLabel)).split('\n');
  const base = style.fill;

  if (style.shape === 'cyl') {
    const rx = 60, half = 38;
    return `<g class="node" data-node="${n.id}" transform="translate(${n.x},${n.y})">
      <ellipse cx="6" cy="${half + 12}" rx="${rx}" ry="15" class="node-shadow"/>
      <path d="M ${-rx} ${-half} V ${half} A ${rx} 16 0 0 0 ${rx} ${half} V ${-half} Z"
            fill="${base}" stroke="${NODE_LINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M ${-rx + 13} ${-half + 13} V ${half - 7}" stroke="#ffffff" stroke-opacity=".5"
            stroke-width="10" stroke-linecap="round" fill="none"/>
      <ellipse cx="0" cy="${-half}" rx="${rx}" ry="16" fill="${shade(base, 20)}"
               stroke="${NODE_LINE}" stroke-width="2.2"/>
      ${lines.map((t, i) => `<text x="0" y="${(lines.length === 1 ? 8 : 1 + i * 14)}" text-anchor="middle" class="node-label cyl-label">${t}</text>`).join('')}</g>`;
  }

  if (style.shape === 'card') {
    // a compact browser window with a soft back plate
    return `<g class="node" data-node="${n.id}" transform="translate(${n.x},${n.y})">
      <ellipse cx="6" cy="52" rx="62" ry="12" class="node-shadow"/>
      <rect x="-50" y="-38" width="106" height="86" rx="15" fill="${shade(base, -24)}"
            stroke="${NODE_LINE}" stroke-width="2.2"/>
      <rect x="-56" y="-44" width="106" height="86" rx="15" fill="${base}"
            stroke="${NODE_LINE}" stroke-width="2.2"/>
      <path d="M -56 -22 H 50" stroke="${NODE_LINE}" stroke-width="2"/>
      <circle cx="-45" cy="-33" r="3.6" fill="#d0683a" stroke="${NODE_LINE}" stroke-width="1.3"/>
      <circle cx="-32" cy="-33" r="3.6" fill="#f3d58e" stroke="${NODE_LINE}" stroke-width="1.3"/>
      <circle cx="-19" cy="-33" r="3.6" fill="#8fc4a2" stroke="${NODE_LINE}" stroke-width="1.3"/>
      ${lines.map((t, i) => `<text x="-3" y="${19 + i * 15}" text-anchor="middle" class="node-label card-label">${t}</text>`).join('')}</g>`;
  }

  // rounded hexagonal tile with a soft shadow, icon and label
  const w = 50, h = 41, cut = 25;
  const pts = `${-cut},${-h} ${cut},${-h} ${w},0 ${cut},${h} ${-cut},${h} ${-w},0`;
  const icon = NODE_ICONS[n.kind] || '•';
  return `<g class="node" data-node="${n.id}" transform="translate(${n.x},${n.y})">
    <polygon points="${pts}" transform="translate(4 9)" fill="rgba(16,42,67,.28)" filter="url(#af-node-blur)"/>
    <polygon points="${pts}" fill="${base}" stroke="${NODE_LINE}" stroke-width="6" stroke-linejoin="round"/>
    <polyline points="${-cut + 4},${-h + 8} ${-5},${-h + 2} ${5},${-h + 2}" fill="none"
              stroke="#ffffff" stroke-opacity=".58" stroke-width="3" stroke-linecap="round"/>
    <circle cx="0" cy="-22" r="13" fill="#ffffff" fill-opacity=".4"/>
    <text x="0" y="-17" text-anchor="middle" class="node-icon">${icon}</text>
    ${tileLabel(lines)}</g>`;
}

const STAGE_DEFS = `<defs>
  <marker id="af-arrow" viewBox="0 0 10 10" refX="8.4" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
    <path d="M1,1.2 L9,5 L1,8.8 Z" fill="#8fa5b8"/>
  </marker>
  <marker id="af-arrow-on" viewBox="0 0 10 10" refX="8.4" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
    <path d="M1,1.2 L9,5 L1,8.8 Z" fill="#102a43"/>
  </marker>
  <pattern id="af-grid" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
    <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="#9dbcd2" stroke-opacity=".6" stroke-width="1"/>
  </pattern>
  <radialGradient id="af-fade" cx="50%" cy="48%" r="62%">
    <stop offset="0" stop-color="#fff"/>
    <stop offset=".7" stop-color="#fff" stop-opacity=".9"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <mask id="af-grid-mask"><rect x="0" y="0" width="1000" height="520" fill="url(#af-fade)"/></mask>
  <filter id="af-node-blur" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="4"/>
  </filter>
  <filter id="af-glow" x="-80%" y="-80%" width="260%" height="260%">
    <feGaussianBlur stdDeviation="4" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>`;

function stageSvg(scene, step) {
  const links = scene.links.map(l => {
    const active = step.path === l.id;
    const { d, mid } = linkGeometry(scene, l);
    const arrow = active ? 'af-arrow-on' : 'af-arrow';
    let plate = '';
    if (active && (step.pathLabel || l.label)) {
      const label = step.pathLabel || l.label;
      const w = label.length * 7.1 + 18;
      plate = `<g class="link-label" transform="translate(${mid.x},${mid.y})">
        <rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="7"/>
        <text x="0" y="4" text-anchor="middle">${label}</text></g>`;
    }
    return `<path class="link ${active ? 'active' : ''}" d="${d}" marker-end="url(#${arrow})"/>${plate}`;
  }).join('');

  const nodes = scene.nodes.map(n => {
    const cls = step.focus === n.id ? 'focus' : (step.done || []).includes(n.id) ? 'done' : '';
    return nodeSvg(n).replace('class="node"', `class="node ${cls}"`);
  }).join('');

  let flow = '';
  if (step.path) {
    const link = scene.links.find(l => l.id === step.path);
    if (link) {
      const color = FLOW_COLORS[step.flow] || FLOW_COLORS.request;
      flow = `<g class="packet" filter="url(#af-glow)">
        <circle r="10" fill="${color}" opacity=".3"/>
        <circle r="5.5" fill="${color}" stroke="${NODE_LINE}" stroke-width="1.5"/>
        <animateMotion dur="1.6s" repeatCount="indefinite" path="${pathD(scene, link)}"/></g>`;
    }
  }

  return `<svg class="stage-svg" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet"
    role="img" aria-label="lesson diagram">${STAGE_DEFS}
    <rect class="stage-grid" width="1000" height="520" fill="url(#af-grid)" mask="url(#af-grid-mask)"/>
    ${links}${nodes}${flow}</svg>`;
}

function replayTraffic() {
  trafficPaused = false;
  const svg = document.querySelector('.stage-svg');
  if (!svg) return;
  svg.unpauseAnimations?.();
  svg.querySelectorAll('animateMotion').forEach(animation => {
    animation.beginElement?.();
  });
  const pause = $('#pause');
  if (pause) pause.innerHTML = '<span>⏸</span><b>Pause</b>';
}

function toggleTraffic() {
  const svg = document.querySelector('.stage-svg');
  if (!svg) return;
  trafficPaused = !trafficPaused;
  if (trafficPaused) svg.pauseAnimations?.();
  else svg.unpauseAnimations?.();
  const pause = $('#pause');
  if (pause) pause.innerHTML = trafficPaused ? '<span>▶</span><b>Play</b>' : '<span>⏸</span><b>Pause</b>';
}

const TIME_KEYS = ['dns', 'connect', 'request', 'download', 'total'];

function metricLevel(k, v) {
  if (v === null || v === undefined) return 'none';
  if (k === 'p99' && typeof v === 'number' && v >= 1000) return 'bad';
  if (k === 'util' && typeof v === 'number') return v >= 70 ? 'warn' : v < 40 ? 'good' : 'none';
  if (k === 'lag' && typeof v === 'number' && v >= 5) return 'warn';
  return 'none';
}

function metricsHtml(lesson, step) {
  const keys = lesson.metrics || [];
  if (!keys.length) return '';
  return `<div class="stage__hud">${keys.map(k => {
    const v = step.metrics && step.metrics[k];
    const label = METRIC_LABELS[k] || k;
    const show = v === null || v === undefined;
    let text;
    if (show) text = '—';
    else if (METRIC_FORMAT[k] && typeof v === 'number') text = METRIC_FORMAT[k](v);
    else if (typeof v === 'number' && TIME_KEYS.includes(k)) text = `${v} ms`;
    else text = String(v);
    return `<div class="chip" data-k="${k}" data-level="${metricLevel(k, v)}"><span class="chip__label">${label}</span><span class="chip__value">${text}</span></div>`;
  }).join('')}</div>`;
}

// ---------- rail (right panel) ----------
function railHtml(lesson, step, idx) {
  const changes = (step.changes || []).map(c => {
    const sym = c.startsWith('~') ? '~' : '+';
    const text = c.replace(/^[~+]\s*/, '');
    const cls = c.startsWith('~') ? 'chg' : 'add';
    return `<div class="change ${cls}"><span class="change-sym">${sym}</span> ${text}</div>`;
  }).join('');

  const callout = step.callout ? `<div class="callout callout--${step.callout.kind}">
    <div class="callout__icon"><svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path><path d="M20 2v4"></path><path d="M22 4h-4"></path><circle cx="4" cy="20" r="2"></circle></svg></div>
    <div><div class="callout__title">${({tip:'Tip',warn:'Watch out',next:'Next',insight:'Key idea'})[step.callout.kind] || 'Key idea'}</div><p>${step.callout.text}</p></div>
  </div>` : '';

  const body = step.body.map(b => `<p>${b}</p>`).join('');

  const summary = step.summary ? (() => {
    const lines = step.summary.lines.map(([label, value]) =>
      `<div class="summary-line"><span>${label}</span>${value !== null ? `<span class="summary-value">${value}</span>` : ''}</div>`).join('');
    return `<div class="summary-panel"><div class="summary-head">${step.summary.title}</div>${lines}</div>`;
  })() : '';

  const goalList = step.goals || lesson.goals || [];
  const goalDone = Math.floor(((idx + 1) / lesson.steps.length) * goalList.length);
  const goals = goalList.length ? `<section class="card goals is-fresh" id="goals">
    <div class="eyebrow">You'll learn</div>
    <ul>${goalList.map((g, i) => {
      const hit = i < goalDone;
      return `<li class="${hit ? 'is-hit' : ''}"><span class="check ${hit ? 'is-on' : ''}"><svg class="i" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></span>${g}</li>`;
    }).join('')}</ul>
  </section>` : '';

  const chapterMeta = {
    problem: { color: 'red', label: 'Problem' },
    technique: { color: 'sand', label: 'Technique' },
    tradeoff: { color: 'blue', label: 'Trade-off' },
    recap: { color: 'blue', label: 'Recap' },
  };
  const chapter = chapterMeta[step.chapter] || chapterMeta.technique;
  const nextLabel = idx === lesson.steps.length - 1 ? 'Finish lesson' : `Next: ${lesson.steps[idx + 1].short}`;
  return `<section class="card guide" id="guide">
    <div class="guide__meta">
      <span class="eyebrow">Step ${idx + 1} / ${lesson.steps.length}</span>
      <span class="chapter chapter--${chapter.color}">${chapter.label}</span>
    </div>
    <div class="guide__content is-in" style="--slide: 0px;">
      <h2 class="guide__title">${step.title}</h2>
      <div class="guide__body">${body}</div>
      ${changes ? `<div class="changes">${changes}</div>` : ''}
      ${callout || ''}
      ${summary || ''}
    </div>
    <div class="guide__nav">
      <button class="btn-ghost" id="prevStep" ${idx === 0 ? 'disabled' : ''}><svg class="i" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path></svg>Back</button>
      <button class="btn-pop btn-next" id="nextStep"><span class="btn-next__label">${nextLabel}</span><svg class="i" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg></button>
    </div>
    <div class="guide__hint"><svg class="i" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 8h.01"></path><path d="M12 12h.01"></path><path d="M14 8h.01"></path><path d="M16 12h.01"></path><path d="M18 8h.01"></path><path d="M6 8h.01"></path><path d="M7 16h10"></path><path d="M8 12h.01"></path><rect width="20" height="16" x="2" y="4" rx="2"></rect></svg><span><kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</span></div>
  </section>${goals}`;
}

// ---------- lesson view ----------
function renderLesson(lessonId, stepNum) {
  const lesson = findLesson(lessonId);
  if (!lesson) return goHome();
  const idx = Math.min(Math.max(1, stepNum), lesson.steps.length) - 1;
  const step = lesson.steps[idx];

  const progress = store.progress;
  progress[lesson.id] = Math.max(progress[lesson.id] || 0, idx + 1);
  store.progress = progress;

  $('#homeView').hidden = true;
  $('#lessonView').hidden = false;

  const chapterLabel = step.chapter === 'problem' ? 'PROBLEM' : 'TECHNIQUE';
  const timeline = lesson.steps.map((s, i) => `
    <button class="step-dot ${i === idx ? 'current' : i < idx ? 'past' : ''}" data-step="${i + 1}">
      <span class="dot">${i + 1}</span><span class="dot-label">${s.short}</span>
    </button>`).join('');

  // guide (center): stage + timeline + nav
  $('#lessonView').innerHTML = `
    <div class="lesson-head">
      <div class="crumb">${lesson.module.num}. ${lesson.module.title} <span>/</span> Lesson ${idx + 1} of ${lesson.steps.length}</div>
      <div class="lesson-head__row">
        <div style="min-width:0">
          <h1 class="title">${lesson.title}</h1>
        </div>
        <div class="tags">
          <span class="tag tag--sand"><svg class="i" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>${lesson.minutes} min</span>
          <span class="tag tag--mint"><svg class="i" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h.01"></path><path d="M7 20v-4"></path><path d="M12 20v-8"></path><path d="M17 20V8"></path><path d="M22 4v16"></path></svg>${lesson.level}</span>
          <span class="tag tag--violet"><svg class="i" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5h10"></path><path d="M11 12h10"></path><path d="M11 19h10"></path><path d="M4 4h1v5"></path><path d="M4 9h2"></path><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"></path></svg>${lesson.steps.length} steps</span>
        </div>
      </div>
      <p class="subtitle">${lesson.summary}</p>
    </div>
    <div class="stage">
      ${metricsHtml(lesson, step)}
      <div class="stage__tools">
        <button class="tool" id="replay" title="Replay this step (R)"><span>↻</span><b>Replay</b></button>
        <button class="tool" id="pause" title="Pause traffic (Space)"><span>⏸</span><b>Pause</b></button>
        <button class="tool tool--expand" id="expand" title="Full screen" aria-label="Show the diagram full screen">⛶</button>
      </div>
      <div class="stage__canvas">${stageSvg(lesson.scene, step)}</div>
      <div class="stage__legend">
        <span><span class="dot" style="background:#f3c38e"></span>request</span>
        <span><span class="dot" style="background:#bfe0b0"></span>response</span>
        <span><span class="dot" style="background:#d8cdf2"></span>handshake</span>
      </div>
    </div>
    <div class="timeline" style="--n:${lesson.steps.length}">
      <div class="timeline__head"><span>IN THIS LESSON</span><span>Step ${idx + 1} of ${lesson.steps.length}</span></div>
      <div class="timeline__track"><div class="timeline__rail"></div>${timeline}</div>
    </div>
    `;

  // rail (right panel): changes, callout, body, summary
  $('#rail').innerHTML = railHtml(lesson, step, idx);

  $('#prevStep').onclick = () => go(lesson.id, idx);
  $('#nextStep').onclick = () => {
    if (idx === lesson.steps.length - 1) { finishLesson(lesson); }
    else go(lesson.id, idx + 2);
  };
  $('#replay').onclick = () => replayTraffic();
  $('#pause').onclick = () => toggleTraffic();
  $('#expand').onclick = () => document.querySelector('.stage').classList.toggle('is-full');
  $$('.step-dot').forEach(b => b.onclick = () => go(lesson.id, +b.dataset.step));
  renderCatalog();
}

function finishLesson(lesson) {
  const progress = store.progress;
  progress[lesson.id] = lesson.steps.length;
  store.progress = progress;
  burstConfetti();
  const cel = document.createElement('div');
  cel.className = 'celebration';
  cel.innerHTML = `<h2>Lesson complete ✓</h2><p>${lesson.title} — another piece of your system design toolkit.</p><button class="nav-btn primary" id="celClose">Keep going →</button>`;
  document.body.appendChild(cel);
  requestAnimationFrame(() => cel.classList.add('show'));
  $('#celClose').onclick = () => {
    cel.classList.remove('show'); setTimeout(() => cel.remove(), 300);
    const next = nextLesson(lesson); next ? go(next.id, 1) : goHome();
  };
  renderCatalog();
}

function nextLesson(lesson) {
  const flat = allLessons();
  return flat[flat.findIndex(l => l.id === lesson.id) + 1] || null;
}

// ---------- home ----------
function renderHome() {
  $('#lessonView').hidden = true;
  $('#homeView').hidden = false;
  $('#rail').innerHTML = '';
  const total = allLessons().length;
  const done = allLessons().filter(l => (store.progress[l.id] || 0) >= l.steps.length).length;
  $('#homeView').innerHTML = `
    <h1 class="home-title">Arch<span>Flow</span></h1>
    <p class="home-sub">System design, explained one step at a time — ${total} animated lessons across ${COURSE.modules.length} modules.</p>
    <div class="home-grid">${COURSE.modules.map(mod => `
      <div class="home-card" data-open="${mod.id}">
        <h3>${mod.num}. ${mod.title}</h3>
        <p>${mod.lessons.map(l => l.title).join(' · ')}</p>
        <span class="home-count">${mod.lessons.length} lessons</span>
      </div>`).join('')}</div>
    <p class="home-progress">Progress: ${done} / ${total} lessons completed</p>`;
  $$('.home-card').forEach(c => c.onclick = () => go(COURSE.modules.find(m => m.id === c.dataset.open).lessons[0].id, 1));
  renderCatalog();
}

function goHome() { location.hash = '#/'; }

// ---------- search ----------
function openSearch() { $('#searchModal').hidden = false; $('#searchInput').value = ''; $('#searchInput').focus(); renderSearch(''); }
function closeSearch() { $('#searchModal').hidden = true; }
function renderSearch(q) {
  q = q.trim().toLowerCase();
  const hits = allLessons().filter(l =>
    !q || l.title.toLowerCase().includes(q) || l.summary.toLowerCase().includes(q) ||
    l.steps.some(s => s.title.toLowerCase().includes(q) || s.body.join(' ').toLowerCase().includes(q)));
  $('#searchResults').innerHTML = hits.map(l =>
    `<li data-id="${l.id}"><strong>${l.title}</strong><span>${l.module.title} · ${l.summary}</span></li>`).join('') ||
    '<li class="empty">No lessons match.</li>';
  $$('#searchResults li[data-id]').forEach(li => li.onclick = () => { closeSearch(); go(li.dataset.id, 1); });
}

// ---------- theme ----------
function applyTheme() { document.documentElement.dataset.theme = store.theme; }
function toggleTheme() { store.theme = store.theme === 'dark' ? 'light' : 'dark'; applyTheme(); }

// ---------- boot ----------
function route() {
  const { lessonId, step } = parseHash();
  lessonId ? renderLesson(lessonId, step) : renderHome();
}
window.addEventListener('hashchange', route);

$('#menuBtn').onclick = openDrawer;
$('#closeSidebar').onclick = closeDrawer;
$('#drawerBackdrop').onclick = closeDrawer;
$('#searchBtn').onclick = openSearch;
$('#themeBtn').onclick = toggleTheme;
$('#overviewBtn').onclick = goHome;
$('#searchInput').oninput = e => renderSearch(e.target.value);
$('#searchModal').onclick = e => { if (e.target.id === 'searchModal') closeSearch(); };
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') closeSearch();
  if (e.key === 'Escape') closeDrawer();
  const { lessonId, step } = parseHash();
  if (!lessonId || $('#searchModal').hidden === false) return;
  const lesson = findLesson(lessonId);
  if (e.key === 'ArrowRight') go(lesson.id, Math.min(step + 1, lesson.steps.length));
  if (e.key === 'ArrowLeft') go(lesson.id, Math.max(step - 1, 1));
  if (e.key.toLowerCase() === 'r') replayTraffic();
  if (e.key === ' ') { e.preventDefault(); toggleTraffic(); }
});

applyTheme();
route();
