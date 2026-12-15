// Shared SVG board for GCell grids. The film renderer, the live lab, the Try-it panel, the lesson figures, the slides
// and the Python result view all call Board(). It only DRAWS a view; every path, edge, usage and overflow value it
// prints comes from domain.js (route / metrics / partialAt).
import {route, metrics, usageMap, capOf, edgeCells, edgeKey, gridEdges, cellKey} from './domain.js';

// House palette (dark technical films): ivory text, gold focus, teal main accent, rose for overflow / error.
export const THEME = {bg: '#081a22', tile: '#0c2129', tileLine: '#1d3640', grid: '#12303a', axis: '#3d5d64', tick: '#6f8a8c', ink: '#eeeadd', muted: '#8fa3a3',
  gold: '#ddbd78', teal: '#76cbb5', rose: '#d99a9a', sage: '#9fc79a', blue: '#86a9e0', wire: '#6f9ea0', block: '#3a2a2e'};
// Route colours by role. The learner's / primary route is teal; a comparison route is blue and dashed.
export const ROUTE_COLOR = {main: THEME.teal, compare: THEME.blue, student: '#e0b0ff', ref: THEME.gold};

export const escapeText = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const E = escapeText;
const n1 = v => Math.round(v * 10) / 10;
const isWide = ch => /[⺀-鿿豈-﫿＀-￯]/.test(ch);
export const textWidth = (str, fs, mono = true) => { let w = 0; for (const ch of String(str)) w += isWide(ch) ? fs : fs * (mono ? 0.6 : 0.55); return w; };

const L = {
  zh: {partial: (k, n) => `部分路径：第 ${k} / ${n} 步`, invalid: '输入无效：先修正', mid: {x: 'mx', y: 'my'}, blocked: '障碍', hit: '碰到障碍', a: 'a', b: 'b', cap: '容量', over: '溢出', zero: '零长度段（省略）'},
  en: {partial: (k, n) => `partial path: step ${k} of ${n}`, invalid: 'invalid input: fix it first', mid: {x: 'mx', y: 'my'}, blocked: 'blocked', hit: 'hits a blocked GCell', a: 'a', b: 'b', cap: 'capacity', over: 'overflow', zero: 'zero-length piece (omitted)'},
};

/**
 * Board(view, opts) -> SVG string.
 * view: {scene: {grid, background, capacity, blocked, physical}, path: [[x,y]...] (main route, may be partial),
 *        compare: [{path, color, label, dash}], showUsage: 'none'|'route'|'all', showMid: {axis:'x'|'y', value}, waypoints: [[x,y]],
 *        hiEdge: key, curCell: [x,y], omitted: [{at}], header: string, partial: {k, n}, invalid: bool, pickable, coords: bool,
 *        physical: bool, hotLabels: bool, ghostA, dimBackground}
 */
export function Board(view, {width = 840, height = 600, lang = 'zh', compact = false, id = 'board', pickable = false, font = null} = {}) {
  const t = L[lang] ?? L.zh;
  const sc = view.scene;
  const {nx, ny} = sc.grid;
  const fs = font ?? (compact ? 13 : 20);
  const padL = compact ? 34 : 64, padR = compact ? 18 : 40, padT = view.header ? (compact ? 34 : 70) : (compact ? 18 : 40), padB = compact ? 30 : 56;
  const s = Math.min((width - padL - padR) / nx, (height - padT - padB) / ny);
  const ox = padL + (width - padL - padR - s * nx) / 2, oy = padT + (height - padT - padB - s * ny) / 2;
  // GCell (x, y) occupies [ox + x s, ox + (x+1) s] horizontally; row 0 at the bottom.
  const C = c => ({x: ox + (c[0] + 0.5) * s, y: oy + (ny - 1 - c[1] + 0.5) * s});
  const parts = [`<rect x="0" y="0" width="${width}" height="${height}" fill="${THEME.bg}"/>`];
  const blocked = new Set((sc.blocked ?? []).map(cellKey));
  // tiles
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) {
    const p = C([x, y]);
    const isB = blocked.has(cellKey([x, y]));
    const pk = pickable ? ` class="cell" data-cell="${x},${y}" tabindex="-1"` : '';
    parts.push(`<rect${pk} x="${n1(p.x - s / 2 + 1)}" y="${n1(p.y - s / 2 + 1)}" width="${n1(s - 2)}" height="${n1(s - 2)}" rx="${compact ? 2 : 4}" fill="${isB ? THEME.block : THEME.tile}" stroke="${isB ? THEME.rose : THEME.tileLine}" stroke-width="${isB ? 1.5 : 1}"${isB ? ' stroke-dasharray="5 4"' : ''}/>`);
    if (isB && !compact) parts.push(`<path d="M${n1(p.x - s * 0.3)} ${n1(p.y - s * 0.3)} L${n1(p.x + s * 0.3)} ${n1(p.y + s * 0.3)} M${n1(p.x + s * 0.3)} ${n1(p.y - s * 0.3)} L${n1(p.x - s * 0.3)} ${n1(p.y + s * 0.3)}" stroke="${THEME.rose}" stroke-width="1.5" opacity=".6"/>`);
  }
  // axis labels: column x below, row y at the left
  if (view.coords !== false) {
    const af = compact ? 11 : Math.round(fs * 0.8);
    for (let x = 0; x < nx; x++) parts.push(`<text x="${n1(C([x, 0]).x)}" y="${n1(oy + ny * s + af + (compact ? 5 : 10))}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.tick}" text-anchor="middle">${x}</text>`);
    for (let y = 0; y < ny; y++) parts.push(`<text x="${n1(ox - (compact ? 8 : 14))}" y="${n1(C([0, y]).y + af * 0.36)}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.tick}" text-anchor="end">${y}</text>`);
    if (!compact) parts.push(`<text x="${n1(ox + nx * s)}" y="${n1(oy + ny * s + af * 2 + 16)}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.axis}" text-anchor="end">x →</text><text x="${n1(ox - 14)}" y="${n1(oy - 10)}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.axis}" text-anchor="end">y ↑</text>`);
  }
  // physical placement overlay (chip units, pins at their real positions inside the GCells)
  if (view.physical && sc.physical) {
    const P = sc.physical, g = P.gcell;
    const toS = (px, py) => ({x: ox + (px / g.cellW) * s, y: oy + (ny - py / g.cellH) * s});
    const pf = compact ? 11 : Math.round(fs * 0.8);
    for (const [ni, [name, q]] of Object.entries(P.placement).entries()) {
      const p = toS(q.x, q.y);
      const below = ni % 2 === 1;
      const on = name === P.pins?.a || name === P.pins?.b;
      parts.push(`<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${compact ? 3.5 : 6}" fill="${on ? THEME.gold : THEME.muted}" opacity="${on ? 1 : 0.7}"/>`);
      parts.push(`<text x="${n1(p.x + (compact ? 6 : 10))}" y="${n1(p.y + (below ? pf + (compact ? 4 : 8) : -(compact ? 4 : 8)))}" font-family="JetBrains Mono" font-size="${pf}" fill="${on ? THEME.gold : THEME.muted}">${E(name)} (${q.x}, ${q.y})</text>`);
    }
  }
  // mid column / row
  if (view.showMid && Number.isInteger(view.showMid.value)) {
    const v = view.showMid.value;
    if (view.showMid.axis === 'x' && v >= 0 && v < nx) {
      const p = C([v, 0]);
      parts.push(`<rect x="${n1(p.x - s / 2)}" y="${n1(oy)}" width="${n1(s)}" height="${n1(ny * s)}" fill="${THEME.gold}" opacity=".08"/><line x1="${n1(p.x)}" y1="${n1(oy - 4)}" x2="${n1(p.x)}" y2="${n1(oy + ny * s + 4)}" stroke="${THEME.gold}" stroke-width="1.5" stroke-dasharray="6 6" opacity=".8"/>`);
      parts.push(`<text x="${n1(p.x)}" y="${n1(oy - (compact ? 4 : 10))}" font-family="JetBrains Mono" font-size="${compact ? 12 : fs}" fill="${THEME.gold}" text-anchor="middle">mx = ${v}</text>`);
    }
    if (view.showMid.axis === 'y' && v >= 0 && v < ny) {
      const p = C([0, v]);
      parts.push(`<rect x="${n1(ox)}" y="${n1(p.y - s / 2)}" width="${n1(nx * s)}" height="${n1(s)}" fill="${THEME.gold}" opacity=".08"/><line x1="${n1(ox - 4)}" y1="${n1(p.y)}" x2="${n1(ox + nx * s + 4)}" y2="${n1(p.y)}" stroke="${THEME.gold}" stroke-width="1.5" stroke-dasharray="6 6" opacity=".8"/>`);
      parts.push(`<text x="${n1(ox + nx * s + 6)}" y="${n1(p.y - 6)}" font-family="JetBrains Mono" font-size="${compact ? 12 : fs}" fill="${THEME.gold}" text-anchor="end">my = ${v}</text>`);
    }
  }
  // grid edges: background usage as thin bars; overflow (after adding the main route) in rose
  const showU = view.showUsage ?? 'all';
  const bg = usageMap(sc.background ?? []);
  const mainEdges = view.path && view.path.length > 1 ? new Set(view.path.slice(1).map((c, i) => edgeKey(view.path[i], c))) : new Set();
  const capacity = sc.capacity ?? 1;
  const edgeW = compact ? 3 : 6;
  const usageLabels = [];
  for (const k of gridEdges(sc.grid)) {
    const [p0, p1] = edgeCells(k).map(C);
    const u0 = bg.get(k) ?? 0, cap = capOf(capacity, k), u1 = u0 + (mainEdges.has(k) ? 1 : 0);
    const frac = cap > 0 ? Math.min(1, u0 / cap) : u0 > 0 ? 1 : 0;
    const col = u1 > cap ? THEME.rose : u0 >= cap && u0 > 0 ? '#b9946a' : u0 > 0 ? '#4f7c79' : THEME.grid;
    const op = view.dimBackground ? 0.45 : 1;
    parts.push(`<line x1="${n1(p0.x)}" y1="${n1(p0.y)}" x2="${n1(p1.x)}" y2="${n1(p1.y)}" stroke="${THEME.grid}" stroke-width="${edgeW}" stroke-linecap="round"/>`);
    if (u0 > 0) parts.push(`<line x1="${n1(p0.x)}" y1="${n1(p0.y)}" x2="${n1(p1.x)}" y2="${n1(p1.y)}" stroke="${col}" stroke-width="${n1(edgeW * (0.9 + 1.3 * frac))}" stroke-linecap="round" opacity="${op}"/>`);
    else if (u1 > cap) parts.push(`<line x1="${n1(p0.x)}" y1="${n1(p0.y)}" x2="${n1(p1.x)}" y2="${n1(p1.y)}" stroke="${THEME.rose}" stroke-width="${edgeW * 2}" stroke-linecap="round"/>`);
    if (showU === 'all' && (u0 > 0 || mainEdges.has(k)) || showU === 'route' && mainEdges.has(k) || view.labelEdges?.includes(k)) usageLabels.push({k, p0, p1, txt: `${u1}/${cap}`, hot: u1 > cap});
  }
  if (pickable) for (const k of gridEdges(sc.grid)) { const [p0, p1] = edgeCells(k).map(C); parts.push(`<line class="edge-hit${view.selEdge === k ? ' sel' : ''}" data-edge="${k}" x1="${n1(p0.x)}" y1="${n1(p0.y)}" x2="${n1(p1.x)}" y2="${n1(p1.y)}" stroke="${view.selEdge === k ? THEME.ink : 'transparent'}" stroke-width="${view.selEdge === k ? 3 : 16}" stroke-dasharray="${view.selEdge === k ? '4 4' : ''}"><title>${k.replace('|', ' – ')}</title></line>`); }
  // comparison routes (dashed), drawn under the main route, slightly offset so shared edges stay visible
  const poly = (path, off) => path.map(c => { const p = C(c); return `${n1(p.x + off)},${n1(p.y + off)}`; }).join(' ');
  const rw = compact ? 4 : 9;
  const cmpLabels = [];
  for (const [i, cmp] of (view.compare ?? []).entries()) {
    if (!cmp?.path?.length) continue;
    const off = (i + 1) * (compact ? 4 : 8);
    parts.push(`<polyline points="${poly(cmp.path, off)}" fill="none" stroke="${cmp.color ?? ROUTE_COLOR.compare}" stroke-width="${n1(rw * 0.6)}" stroke-dasharray="${cmp.dash ?? (compact ? '5 4' : '12 9')}" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>`);
    if (cmp.label && !compact) {
      // spread labels of several comparison routes along their paths, then push down any that would collide
      const nCmp = (view.compare ?? []).length, fsL = Math.round(fs * 0.85);
      const e = C(cmp.path[Math.min(cmp.path.length - 1, Math.floor(cmp.path.length * (i + 1) / (nCmp + 1)))]);
      let lx = e.x + off + 12, ly = e.y + off + 28;
      const w = cmp.label.length * fsL * 0.62;
      while (cmpLabels.some(b => lx < b.x + b.w && b.x < lx + w && Math.abs(ly - b.y) < fsL * 1.15)) ly += fsL * 1.2;
      cmpLabels.push({x: lx, y: ly, w});
      parts.push(`<text x="${n1(lx)}" y="${n1(ly)}" font-family="Noto Sans SC" font-size="${fsL}" fill="${cmp.color ?? ROUTE_COLOR.compare}" stroke="${THEME.bg}" stroke-width="5" paint-order="stroke">${E(cmp.label)}</text>`);
    }
  }
  // main route
  if (view.path?.length) {
    const col = view.routeColor ?? ROUTE_COLOR.main;
    if (view.path.length > 1) parts.push(`<polyline points="${poly(view.path, 0)}" fill="none" stroke="${col}" stroke-width="${rw}" stroke-linejoin="round" stroke-linecap="round"/>`);
    for (const c of view.path) { const p = C(c); parts.push(`<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${compact ? 3 : 6}" fill="${col}"/>`); }
    // blocked hits
    for (const c of view.path) if (blocked.has(cellKey(c))) { const p = C(c); parts.push(`<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${n1(s * 0.32)}" fill="none" stroke="${THEME.rose}" stroke-width="${compact ? 2 : 4}"/>`); }
  }
  if (view.hiEdge) {
    const [p0, p1] = edgeCells(view.hiEdge).map(C);
    parts.push(`<line x1="${n1(p0.x)}" y1="${n1(p0.y)}" x2="${n1(p1.x)}" y2="${n1(p1.y)}" stroke="${THEME.gold}" stroke-width="${rw * 1.5}" stroke-linecap="round" opacity=".9"/>`);
  }
  // waypoints (corners) and zero-length pieces
  for (const w of view.waypoints ?? []) { const p = C(w); parts.push(`<rect x="${n1(p.x - (compact ? 6 : 12))}" y="${n1(p.y - (compact ? 6 : 12))}" width="${compact ? 12 : 24}" height="${compact ? 12 : 24}" fill="none" stroke="${THEME.gold}" stroke-width="${compact ? 1.5 : 2.5}" transform="rotate(45 ${n1(p.x)} ${n1(p.y)})"/>`); }
  for (const o of view.omitted ?? []) { const p = C(o.at); parts.push(`<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${compact ? 9 : 20}" fill="none" stroke="${THEME.rose}" stroke-width="2" stroke-dasharray="4 4"/>`); if (!compact) parts.push(`<text x="${n1(p.x + 24)}" y="${n1(p.y + 34)}" font-family="Noto Sans SC" font-size="${Math.round(fs * 0.85)}" fill="${THEME.rose}" stroke="${THEME.bg}" stroke-width="5" paint-order="stroke">${E(t.zero)}</text>`); }
  if (view.curCell) { const p = C(view.curCell); parts.push(`<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${compact ? 7 : 15}" fill="none" stroke="${THEME.gold}" stroke-width="${compact ? 2 : 3}"/>`); }
  // usage labels after routes so they stay readable
  const uf = compact ? 10 : Math.round(fs * 0.78);
  if (s >= (compact ? 34 : 60)) for (const u of usageLabels) {
    const mx = (u.p0.x + u.p1.x) / 2, my = (u.p0.y + u.p1.y) / 2, horiz = Math.abs(u.p0.y - u.p1.y) < 1;
    const x = horiz ? mx : mx + (compact ? 4 : 8), y = horiz ? my - (compact ? 5 : 11) : my + uf * 0.36;
    parts.push(`<text x="${n1(x)}" y="${n1(y)}" font-family="JetBrains Mono" font-size="${uf}" fill="${u.hot ? THEME.rose : THEME.muted}" text-anchor="${horiz ? 'middle' : 'start'}" stroke="${THEME.bg}" stroke-width="4" paint-order="stroke">${E(u.txt)}</text>`);
  }
  // endpoints a, b
  // when a and b are the same GCell, one wider pin reads "a=b" (it drags as b)
  const samePin = Array.isArray(sc.a) && Array.isArray(sc.b) && sc.a[0] === sc.b[0] && sc.a[1] === sc.b[1];
  for (const [name, c] of [['a', sc.a], ['b', sc.b]]) {
    if (!Array.isArray(c) || c[0] < 0 || c[1] < 0 || c[0] >= nx || c[1] >= ny) continue;
    if (samePin && name === 'a') continue;
    const p = C(c), r = compact ? 8 : 17, rx = samePin ? Math.round(r * 1.9) : r, txt = samePin ? 'a=b' : name;
    parts.push(`<g${pickable ? ` class="pin" data-pin="${name}" tabindex="0" role="button" aria-label="${samePin ? 'a = b' : name} (${c[0]}, ${c[1]})"` : ''}><rect x="${n1(p.x - rx)}" y="${n1(p.y - r)}" width="${2 * rx}" height="${2 * r}" rx="3" fill="${THEME.gold}" stroke="${THEME.bg}" stroke-width="2"/>
      <text x="${n1(p.x)}" y="${n1(p.y + (compact ? 4 : 7))}" font-family="Newsreader, Noto Serif SC" font-size="${compact ? 12 : 22}" fill="#081a22" text-anchor="middle" font-weight="600">${txt}</text></g>`);
    if (view.ghostA && name === 'a') { const q = C(view.ghostA); parts.push(`<rect x="${n1(q.x - r)}" y="${n1(q.y - r)}" width="${2 * r}" height="${2 * r}" rx="3" fill="none" stroke="${THEME.muted}" stroke-dasharray="3 3"/>`); }
  }
  // header
  const head = [];
  if (view.header) head.push(view.header);
  if (view.invalid) head.push(t.invalid);
  else if (view.partial && view.partial.k < view.partial.n) head.push(t.partial(view.partial.k, view.partial.n));
  if (head.length) parts.push(`<text x="${compact ? 10 : 22}" y="${compact ? 22 : 44}" font-family="Noto Sans SC" font-size="${compact ? 13.5 : 23}" fill="${view.invalid ? THEME.rose : view.partial && view.partial.k < view.partial.n ? THEME.gold : THEME.muted}">${E(head.join(' · '))}</text>`);
  return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(sc.title?.[lang] ?? sc.id ?? 'GCell grid')}">${parts.join('')}</svg>`;
}

/** World <-> screen for picking (the lab inverts clicks with the SAME formula used to draw). */
export function cellAt(view, {width, height, compact = false}, px, py) {
  const {nx, ny} = view.scene.grid;
  const fs = compact ? 13 : 20;
  const padL = compact ? 34 : 64, padR = compact ? 18 : 40, padT = view.header ? (compact ? 34 : 70) : (compact ? 18 : 40), padB = compact ? 30 : 56;
  const s = Math.min((width - padL - padR) / nx, (height - padT - padB) / ny);
  const ox = padL + (width - padL - padR - s * nx) / 2, oy = padT + (height - padT - padB - s * ny) / 2;
  void fs;
  const x = Math.floor((px - ox) / s), y = ny - 1 - Math.floor((py - oy) / s);
  return x >= 0 && y >= 0 && x < nx && y < ny ? [x, y] : null;
}

/** A board for a scene with its own route computed (lesson figures, slides). */
export function sceneBoard(scene, opts = {}, extra = {}) {
  const r = route({grid: scene.grid, a: scene.a, b: scene.b, pattern: scene.pattern ?? 'HVH', policy: scene.policy ?? 'floor', ...(scene.mid !== undefined ? {mid: scene.mid} : {})});
  return Board({scene, path: r.path, waypoints: extra.waypoints === false ? [] : r.waypoints, omitted: r.omitted, showMid: r.mid !== null && extra.mid !== false ? {axis: scene.pattern === 'VHV' ? 'y' : 'x', value: r.mid} : null, ...extra}, opts);
}

/** Strings used next to boards (legend). */
export function legendHtml(lang = 'zh') {
  const zh = lang === 'zh';
  const sw = (c, s, dash = false) => `<span class="lg"><i style="--c:${c}${dash ? ';border-top-style:dashed' : ''}"></i>${E(s)}</span>`;
  return `<div class="legend">${sw(ROUTE_COLOR.main, zh ? '当前路径' : 'current route')}${sw(ROUTE_COLOR.compare, zh ? '对比路径（虚线）' : 'comparison (dashed)', true)}${sw('#4f7c79', zh ? '已有占用 u/容量' : 'existing usage u/capacity')}${sw(THEME.rose, zh ? '溢出（u > 容量）' : 'overflow (u > capacity)')}<span class="lg">◇ ${zh ? '拐点' : 'corner'}</span><span class="lg">■ a, b</span></div>`;
}

export {metrics};
