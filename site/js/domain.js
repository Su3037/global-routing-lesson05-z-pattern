// Global Routing Lesson 05 domain model: two-pin Z-shape (and L-shape) pattern routes on a GCell grid,
// canonical unit edges, bend counts, edge usage / overflow against a frozen background, a step trace for the
// film / lab / Try-it panel, and two clearly labelled compatibility views of the source course's helpers.
// Pure functions only (no DOM): shared by the page, the lab, the film timeline, the slides and the tests.
//
// Contract (docs/model-spec.md):
//   input  {grid: {nx, ny}, a: [x, y], b: [x, y], pattern: 'HVH' | 'VHV' | 'LHV' | 'LVH', policy: 'floor' | 'round' | 'custom', mid?}
//          GCell coordinates are integers with 0 <= x < nx, 0 <= y < ny (x = column, y = row, y grows upwards).
//   output {ok, errors[], path: [[x, y], ...] (adjacent cells, both ends included), edges: ['x,y|x,y', ...] (canonical, in
//          path order), waypoints, segments (non-zero), omitted (zero-length), length, bends, mid, aligned, trace[]}
// The primary midpoint rule is FLOOR ((ax + bx) // 2), as in the source course's Python track. 'round' reproduces the
// source browser helper (Math.round). 'custom' lets the learner choose the middle column/row: an extension, not the
// lesson's Z constructor; a custom middle outside [min, max] backtracks and makes the route longer than Manhattan.

export const PATTERNS = ['HVH', 'VHV', 'LHV', 'LVH'];
export const POLICIES = ['floor', 'round', 'custom'];
export const clone = v => JSON.parse(JSON.stringify(v));
export const fmt = (v, d = 3) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (Number.isInteger(v)) return String(v);
  return String(+v.toFixed(d));
};
const isInt = v => typeof v === 'number' && Number.isInteger(v);
export const cellKey = c => `${c[0]},${c[1]}`;
export const parseCell = k => k.split(',').map(Number);
/** Canonical undirected unit edge: the two cell keys in lexicographic (x, then y) order, joined by '|'. */
export function edgeKey(p, q) {
  const lt = p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]);
  return lt ? `${cellKey(p)}|${cellKey(q)}` : `${cellKey(q)}|${cellKey(p)}`;
}
export const edgeCells = k => k.split('|').map(parseCell);
export const fmtCell = c => `(${c[0]}, ${c[1]})`;
export const fmtEdge = k => edgeCells(k).map(fmtCell).join('–');

/** Middle column (HVH) or row (VHV). floor = Python track (primary); round = source browser helper (Math.round). */
export function midpoint(u, v, policy = 'floor') {
  if (policy === 'round') return Math.round((u + v) / 2);
  return Math.floor((u + v) / 2);
}

/** Validate an input; never throws. Errors are codes the UI translates. */
export function validateInput(inp) {
  const errors = [];
  const err = (code, detail = {}) => errors.push({code, ...detail});
  if (!inp || typeof inp !== 'object') return {ok: false, errors: [{code: 'not-an-input'}]};
  const {grid, a, b, pattern = 'HVH', policy = 'floor', mid} = inp;
  if (!grid || !isInt(grid.nx) || !isInt(grid.ny) || grid.nx < 1 || grid.ny < 1) err('grid');
  for (const [name, c] of [['a', a], ['b', b]]) {
    if (!Array.isArray(c) || c.length !== 2 || !isInt(c[0]) || !isInt(c[1])) { err('not-a-cell', {which: name}); continue; }
    if (grid && isInt(grid.nx) && isInt(grid.ny) && (c[0] < 0 || c[1] < 0 || c[0] >= grid.nx || c[1] >= grid.ny)) err('out-of-bounds', {which: name, cell: c});
  }
  if (!PATTERNS.includes(pattern)) err('pattern', {pattern});
  if (!POLICIES.includes(policy)) err('policy', {policy});
  if (policy === 'custom' && (pattern === 'HVH' || pattern === 'VHV')) {
    const lim = pattern === 'HVH' ? grid?.nx : grid?.ny;
    if (!isInt(mid) || mid < 0 || (isInt(lim) && mid >= lim)) err('mid', {mid});
  }
  return {ok: errors.length === 0, errors};
}

/**
 * Compact waypoints for a pattern, BEFORE removing zero-length pieces.
 * Returns {waypoints: [a, w1, w2, b] (or [a, w, b] for L), dirs: ['H'|'V', ...], mid, aligned}.
 */
export function rawWaypoints(inp) {
  const {a, b, pattern = 'HVH', policy = 'floor'} = inp;
  const [ax, ay] = a, [bx, by] = b;
  const aligned = ax === bx || ay === by;
  if (pattern === 'LHV') return {waypoints: [a, [bx, ay], b], dirs: ['H', 'V'], mid: null, aligned};
  if (pattern === 'LVH') return {waypoints: [a, [ax, by], b], dirs: ['V', 'H'], mid: null, aligned};
  if (pattern === 'HVH') {
    const mx = policy === 'custom' ? inp.mid : midpoint(ax, bx, policy);
    return {waypoints: [a, [mx, ay], [mx, by], b], dirs: ['H', 'V', 'H'], mid: mx, aligned};
  }
  const my = policy === 'custom' ? inp.mid : midpoint(ay, by, policy);
  return {waypoints: [a, [ax, my], [bx, my], b], dirs: ['V', 'H', 'V'], mid: my, aligned};
}

/**
 * route(input, {trace}) -> the full result used everywhere (lab, film, panel, grading).
 * Aligned endpoints (same row or column): the direct straight path, whatever the pattern (source fallback).
 */
export function route(inp, {trace = true} = {}) {
  const v = validateInput(inp);
  const base = {ok: v.ok, errors: v.errors, input: inp ? clone(inp) : null};
  if (!v.ok) return {...base, path: null, edges: null, waypoints: null, segments: null, omitted: null, length: null, bends: null, mid: null, aligned: null, trace: []};
  const {a, b} = inp;
  const steps = [];
  const T = (op, line, extra = {}) => { if (trace) steps.push({op, line, ...extra}); };
  T('validate', 1);
  if (a[0] === b[0] && a[1] === b[1]) {
    T('same', 2, {path: [a]});
    const out = {...base, path: [clone(a)], edges: [], waypoints: [clone(a)], segments: [], omitted: [], length: 0, bends: 0, mid: null, aligned: true, fallback: 'same'};
    T('done', 10, {path: [a]});
    return {...out, trace: steps};
  }
  const raw = rawWaypoints(inp);
  let segs;
  let fallback = null;
  if (raw.aligned) {
    // direct straight path (the source falls back to its L helper, which is a single straight run here)
    segs = [{dir: a[1] === b[1] ? 'H' : 'V', from: a, to: b}];
    fallback = 'aligned';
    T('aligned', 3, {waypoints: [a, b]});
  } else {
    if (raw.mid !== null) T('mid', 5, {mid: raw.mid, axis: inp.pattern === 'HVH' ? 'x' : 'y'});
    segs = raw.dirs.map((dir, i) => ({dir, from: raw.waypoints[i], to: raw.waypoints[i + 1]}));
  }
  const path = [clone(a)];
  const segments = [], omitted = [];
  segs.forEach((s, si) => {
    const dx = Math.sign(s.to[0] - s.from[0]), dy = Math.sign(s.to[1] - s.from[1]);
    const len = Math.abs(s.to[0] - s.from[0]) + Math.abs(s.to[1] - s.from[1]);
    const line = fallback ? 3 : 6 + si;
    if (len === 0) { omitted.push({index: si, dir: s.dir, at: clone(s.from)}); T('zero', 9, {seg: si, at: s.from, path: clone(path)}); return; }
    segments.push({index: si, dir: s.dir, from: clone(s.from), to: clone(s.to), len});
    let c = clone(s.from);
    for (let k = 0; k < len; k++) {
      const n = [c[0] + dx, c[1] + dy];
      path.push(n);
      T('step', line, {seg: si, edge: edgeKey(c, n), from: c, to: n, path: clone(path)});
      c = n;
    }
  });
  const edges = pathToEdges(path);
  const bends = bendCount(path);
  const waypoints = compactWaypoints(path);
  T('done', 10, {path: clone(path), bends, length: edges.length, omitted: omitted.length});
  return {...base, path, edges, waypoints, segments, omitted, length: edges.length, bends, mid: raw.aligned ? null : raw.mid, aligned: raw.aligned, fallback, trace: steps};
}

/** Convenience: the lesson's strict Z constructor (orientation HVH or VHV, floor midpoint unless stated). */
export const zRoute = (grid, a, b, orientation = 'HVH', policy = 'floor', mid) => route({grid, a, b, pattern: orientation, policy, mid});
export const lRoute = (grid, a, b, prefer = 'HV') => route({grid, a, b, pattern: prefer === 'VH' ? 'LVH' : 'LHV'});

export function pathToEdges(path) {
  const out = [];
  for (let k = 0; k + 1 < path.length; k++) out.push(edgeKey(path[k], path[k + 1]));
  return out;
}
/** Number of direction changes between consecutive unit steps (a measured value, not 'pattern says two'). */
export function bendCount(path) {
  let bends = 0, prev = null;
  for (let k = 0; k + 1 < path.length; k++) {
    const d = path[k][0] !== path[k + 1][0] ? 'H' : 'V';
    if (prev && d !== prev) bends++;
    prev = d;
  }
  return bends;
}
/** Corner cells only: endpoints plus every cell where the direction changes. */
export function compactWaypoints(path) {
  if (path.length <= 2) return clone(path);
  const out = [clone(path[0])];
  for (let k = 1; k + 1 < path.length; k++) {
    const d0 = path[k - 1][0] !== path[k][0] ? 'H' : 'V', d1 = path[k][0] !== path[k + 1][0] ? 'H' : 'V';
    if (d0 !== d1) out.push(clone(path[k]));
  }
  out.push(clone(path[path.length - 1]));
  return out;
}

/**
 * Check any returned path (a learner's or a helper's) against the contract. Used to grade Python and challenges.
 * Never trusts a reported length / bend count / success flag.
 */
export function checkPath(path, {grid, a, b}) {
  const problems = [];
  if (!Array.isArray(path) || !path.length) return {ok: false, problems: [{code: 'empty'}]};
  const cells = [];
  for (const [i, c] of path.entries()) {
    if (!Array.isArray(c) || c.length !== 2 || !isInt(c[0]) || !isInt(c[1])) { problems.push({code: 'not-a-cell', at: i}); return {ok: false, problems}; }
    if (c[0] < 0 || c[1] < 0 || c[0] >= grid.nx || c[1] >= grid.ny) problems.push({code: 'out-of-bounds', at: i, cell: c});
    cells.push(c);
  }
  if (cellKey(cells[0]) !== cellKey(a)) problems.push({code: 'start', cell: cells[0]});
  if (cellKey(cells[cells.length - 1]) !== cellKey(b)) problems.push({code: 'end', cell: cells[cells.length - 1]});
  for (let k = 0; k + 1 < cells.length; k++) {
    const d = Math.abs(cells[k][0] - cells[k + 1][0]) + Math.abs(cells[k][1] - cells[k + 1][1]);
    if (d !== 1) problems.push({code: d === 0 ? 'repeat' : d === 2 && cells[k][0] !== cells[k + 1][0] && cells[k][1] !== cells[k + 1][1] ? 'diagonal' : 'jump', at: k, from: cells[k], to: cells[k + 1]});
  }
  const ok = problems.length === 0;
  return {ok, problems, edges: ok ? pathToEdges(cells) : null, length: ok ? cells.length - 1 : null, bends: ok ? bendCount(cells) : null};
}

// ---------- edges of the grid, usage, overflow ----------

export function gridEdges(grid) {
  const out = [];
  for (let x = 0; x < grid.nx; x++) for (let y = 0; y < grid.ny; y++) {
    if (x + 1 < grid.nx) out.push(edgeKey([x, y], [x + 1, y]));
    if (y + 1 < grid.ny) out.push(edgeKey([x, y], [x, y + 1]));
  }
  return out;
}
export const isGridEdge = (grid, k) => {
  const [[x0, y0], [x1, y1]] = edgeCells(k);
  return [x0, y0, x1, y1].every(isInt) && Math.abs(x0 - x1) + Math.abs(y0 - y1) === 1 && Math.min(x0, x1) >= 0 && Math.min(y0, y1) >= 0 && Math.max(x0, x1) < grid.nx && Math.max(y0, y1) < grid.ny;
};

/** Background usage from a list [{edge: [[x,y],[x,y]], usage}] (or a ready map) -> Map(edgeKey -> usage). */
export function usageMap(background = []) {
  if (background instanceof Map) return new Map(background);
  if (!Array.isArray(background)) return new Map(Object.entries(background));
  const m = new Map();
  for (const u of background) { const k = Array.isArray(u.edge) ? edgeKey(u.edge[0], u.edge[1]) : u.edge; m.set(k, (m.get(k) ?? 0) + u.usage); }
  return m;
}
export const capOf = (capacity, k) => (typeof capacity === 'number' ? capacity : capacity?.[k] ?? capacity?.default ?? 0);

/**
 * metrics(edges of ONE new route, frozen background, capacity, grid) -> usage after adding the route and overflow.
 * overflow(e) = max(0, usage(e) - capacity(e)). The route delta is O(L) with the hash map; the totals scan every grid
 * edge once (O(|E_grid|)), reported separately in docs/algorithm.md.
 */
export function metrics(routeEdges, background, capacity, grid) {
  const bg = usageMap(background);
  const after = new Map(bg);
  for (const k of routeEdges ?? []) after.set(k, (after.get(k) ?? 0) + 1);
  const per = {};
  let total = 0, max = 0, count = 0, before = 0;
  for (const k of gridEdges(grid)) {
    const ov = Math.max(0, (after.get(k) ?? 0) - capOf(capacity, k));
    const ov0 = Math.max(0, (bg.get(k) ?? 0) - capOf(capacity, k));
    before += ov0;
    if (ov > 0) { per[k] = ov; count++; }
    total += ov; if (ov > max) max = ov;
  }
  const routeHot = (routeEdges ?? []).filter(k => (after.get(k) ?? 0) > capOf(capacity, k));
  return {total, max, count, before, added: total - before, perEdge: per, routeHot, usage: Object.fromEntries(after)};
}

/** Evaluate several candidate patterns against the SAME frozen background (never deposit one before the other). */
export function comparePatterns({grid, a, b, background = [], capacity = 1, policy = 'floor', patterns = ['LHV', 'HVH', 'VHV', 'LVH']}) {
  return patterns.map(p => {
    const r = route({grid, a, b, pattern: p, policy});
    if (!r.ok) return {pattern: p, ok: false, errors: r.errors};
    const m = metrics(r.edges, background, capacity, grid);
    return {pattern: p, ok: true, path: r.path, edges: r.edges, length: r.length, bends: r.bends, total: m.total, max: m.max, count: m.count, added: m.added, routeHot: m.routeHot};
  });
}

/** Edges in one result but not the other (set difference both ways), for "which edge differs from L". */
export function edgeDiff(e1, e2) {
  const A = new Set(e1 ?? []), B = new Set(e2 ?? []);
  return {onlyFirst: [...A].filter(k => !B.has(k)), onlySecond: [...B].filter(k => !A.has(k)), shared: [...A].filter(k => B.has(k))};
}

/** A partial route: the trace up to step k (inclusive). Kept partial; never silently completed. */
export function partialAt(result, k) {
  if (!result?.ok) return null;
  const tr = result.trace;
  const n = Math.max(-1, Math.min(tr.length - 1, k));
  const steps = tr.slice(0, n + 1);
  const last = [...steps].reverse().find(s => s.path) ?? null;
  const path = last ? last.path : [result.path[0]];
  return {k: n, of: tr.length - 1, step: steps[steps.length - 1] ?? null, path: clone(path), edges: pathToEdges(path), complete: n >= tr.length - 1};
}

// ---------- physical placement -> GCell (introduced separately from GCell indices) ----------

/** Floor division then clamp to the grid, exactly as the source helper cell_gcell. */
export function cellToGcell(x, y, g) {
  const i = Math.floor(x / g.cellW), j = Math.floor(y / g.cellH);
  return [Math.max(0, Math.min(g.nx - 1, i)), Math.max(0, Math.min(g.ny - 1, j))];
}

// ---------- upstream compatibility views (reported separately, never used for grading) ----------
// Written independently from the audited behaviour (docs/source-audit.md); they are not the original code.

/** Source Python z_route(a, b, prefer): floor midpoint; 'HZ' -> horizontal-first, anything else -> vertical-first. */
export function legacyPython(a, b, prefer = 'HZ') {
  const grid = {nx: Math.max(a[0], b[0], 0) + 1, ny: Math.max(a[1], b[1], 0) + 1};
  if (a[0] === b[0] || a[1] === b[1]) {
    // source: l_route(a, b, 'HV' if prefer starts with H else 'VH'); on aligned pins this is the straight run
    if (a[0] === b[0] && a[1] === b[1]) return [clone(a)];
    return route({grid, a, b, pattern: prefer.toUpperCase().startsWith('H') ? 'LHV' : 'LVH'}).path;
  }
  return route({grid, a, b, pattern: prefer.toUpperCase() === 'HZ' ? 'HVH' : 'VHV', policy: 'floor'}).path;
}
/** Source browser zRoute(a, b): Math.round midpoint, horizontal-first only. */
export function legacyBrowser(a, b) {
  const grid = {nx: Math.max(a[0], b[0], 0) + 1, ny: Math.max(a[1], b[1], 0) + 1};
  if (a[0] === b[0] && a[1] === b[1]) return [clone(a)];
  return route({grid, a, b, pattern: a[0] === b[0] || a[1] === b[1] ? 'LHV' : 'HVH', policy: 'round'}).path;
}

// ---------- fixtures ----------

/** Prepare the fixture file: attach parsed background maps; scenes keep their declared inputs. */
export function prepareFixtures(raw) {
  const out = {};
  for (const [id, s] of Object.entries(raw.scenes)) out[id] = {...clone(s), id};
  out._source = clone(raw.source ?? null);
  return out;
}
/** The input object of a scene (with optional overrides), ready for route(). */
export const sceneInput = (s, over = {}) => ({grid: s.grid, a: s.a, b: s.b, pattern: s.pattern ?? 'HVH', policy: s.policy ?? 'floor', ...(s.mid !== undefined ? {mid: s.mid} : {}), ...over});
