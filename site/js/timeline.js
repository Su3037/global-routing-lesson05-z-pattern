// Deterministic random-access timeline: stateAt(t) depends only on t, the fixtures, the script and the clock.
// No wall clock, no randomness, no accumulated history. Every path, edge and overflow is recomputed by domain.js.
import {route, partialAt, metrics, comparePatterns, clone, sceneInput, edgeDiff} from './domain.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = v => { const p = clamp(v); return p * p * (3 - 2 * p); };

/** Index of the cue whose picture window contains t (windows are contiguous and half-open). */
export function cueIndexAt(t, clock) {
  const segs = clock.segments;
  for (let i = 0; i < segs.length; i++) if (t < segs[i].sceneEnd) return i;
  return segs.length - 1;
}

export function validateClock(clock, script, {allowProvisional = false} = {}) {
  if (!clock || !Array.isArray(clock.segments) || !clock.segments.length) throw new TypeError('clock.segments required');
  if (clock.provisional && !allowProvisional) throw new Error('final film cannot use a provisional clock');
  let prev = 0;
  clock.segments.forEach((s, i) => {
    if (s.id !== script.cues[i]?.id) throw new Error(`clock/script order mismatch at ${i}: ${s.id}`);
    if (!(s.start >= 0 && s.start <= s.end && s.end <= s.sceneEnd && s.sceneEnd <= clock.duration)) throw new Error(`bad times in ${s.id}`);
    if (Math.abs(s.start - prev) > 1e-9) throw new Error(`gap before ${s.id}`);
    if (s.lines.length !== script.cues[i].lines.length) throw new Error(`line count mismatch in ${s.id}`);
    for (const L of s.lines) if (!(L.start >= s.start - 1e-9 && L.end <= s.end + 1e-9 && L.start < L.end)) throw new Error(`bad line in ${s.id}`);
    prev = s.sceneEnd;
  });
  if (Math.abs(prev - clock.duration) > 1e-9) throw new Error('clock does not end at duration');
  return true;
}


const N = (v, d = 3) => +v.toFixed(d);
// A board request: which scene, which overrides, how far the construction has gone, what to compare with.
const B = (scene, o = {}) => ({scene, ...o});
const steps = c => c; // readability
/** Unit-step index reached at fraction p of a line, for a scene's route (0 = validate only). */
function stepAt(FX, scene, over, p) {
  const r = route(sceneInput(FX[scene], over));
  const n = r.trace.length - 1;
  return Math.min(n, Math.floor(clamp(p) * (n + 1)));
}

/** Build the cue-specific picture. `c` holds timing helpers for this cue. */
const CUES = {
  // ---------- concise ----------
  title() { return {board: B('odd', {dim: true}), panel: {kind: 'title'}}; },
  problem(FX, c) { return {board: B('play', {path: false, usage: c.li >= 1 ? 'all' : 'none', ab: c.li >= 2}), panel: {kind: 'terms', reveal: c.li + 1}}; },
  lshape(FX, c) { return {board: B('odd', {pattern: 'LHV', compare: c.li >= 1 ? ['HVH'] : [], mid: false}), panel: {kind: 'lshape', step: c.li}}; },
  orient(FX, c) {
    const pat = c.li === 0 ? (c.raw(0) < 0.5 ? 'HVH' : 'VHV') : 'HVH';
    return {board: B('even', {pattern: pat}), panel: {kind: 'orient', pat, step: c.li}};
  },
  mid(FX, c) { return {board: B('odd', {path: c.li >= 1 ? 'corners' : false, mid: true}), panel: {kind: 'mid', step: c.li}}; },
  build(FX, c) {
    // line li walks piece li; within the line the unit steps appear one by one
    const r = route(sceneInput(FX.odd));
    const ends = [];
    r.trace.forEach((s, i) => { if (s.op === 'step') ends.push({i, seg: s.seg}); });
    const segSteps = [0, 1, 2].map(sg => ends.filter(e => e.seg === sg).map(e => e.i));
    const done = segSteps.slice(0, c.li).flat();
    const mine = segSteps[c.li] ?? [];
    const k = Math.floor(c.lp(c.li, 0.1, 0.8) * mine.length);
    const upto = mine.length ? (k > 0 ? mine[k - 1] : (done.length ? done[done.length - 1] : 1)) : r.trace.length - 1;
    return {board: B('odd', {step: upto, mid: true}), panel: {kind: 'code', step: upto, scene: 'odd'}, intermediate: true};
  },
  table(FX, c) { return {board: B('odd', {mid: true, corners: true}), panel: {kind: 'exec', scene: 'odd', bends: c.li >= 1}}; },
  vsl(FX, c) {
    if (c.li <= 1) return {board: B('odd', {compare: ['LHV'], hiDiff: c.li >= 1 ? 'LHV' : null}), panel: {kind: 'vs', with: ['LHV'], step: c.li}};
    return {board: B('odd', {compare: ['LHV', 'round']}), panel: {kind: 'vs', with: ['LHV', 'round'], step: 2}};
  },
  proof(FX, c) { return {board: B('even', {corners: true}), panel: {kind: 'notes', set: 'proof', reveal: c.li + 1}}; },
  complexity(FX, c) { return {board: B('play', {usage: 'route'}), panel: {kind: 'complexity', reveal: c.li + 1}}; },
  degenerate(FX, c) {
    const sc = c.li <= 1 ? 'adj' : c.raw(2) < 0.5 ? 'row' : 'same';
    return {board: B(sc, {mid: sc === 'adj', corners: true, omitted: true}), panel: {kind: 'degenerate', scene: sc, step: c.li}};
  },
  overflow(FX, c) { return {board: B('helps', {path: c.li >= 1 ? true : false, compare: c.li >= 1 ? ['LHV'] : [], usage: 'all'}), panel: {kind: 'overflow', scene: 'helps', step: c.li}}; },
  hurts(FX, c) { return {board: B('hurts', {compare: ['LHV'], usage: 'all'}), panel: {kind: 'overflow', scene: 'hurts', step: 3 + c.li}}; },
  source(FX, c) { return {board: B('source', {physical: c.li <= 1, path: c.li >= 2, compare: c.li >= 2 ? ['LHV'] : [], usage: c.li >= 2 ? 'all' : 'none', mid: c.li >= 2}), panel: {kind: 'source', step: c.li}}; },
  takeaway(FX, c) { return {board: B('play', {compare: ['LHV']}), panel: {kind: 'notes', set: 'summary', reveal: c.li + 1}}; },
  // ---------- advanced ----------
  names(FX, c) { const pat = c.li === 2 ? 'LHV' : c.li === 1 ? 'VHV' : 'HVH'; return {board: B('odd', {pattern: pat, compare: c.li === 2 ? ['HVH'] : []}), panel: {kind: 'names', step: c.li}}; },
  rounding(FX, c) { return {board: B('odd', {compare: c.li >= 1 ? ['round'] : [], mid: true}), panel: {kind: 'rounding', step: c.li}}; },
  zero(FX, c) { return {board: B('adj', {path: c.li >= 1, mid: c.li >= 1, omitted: c.li >= 1, corners: c.li >= 2}), panel: {kind: 'zero', step: c.li}}; },
  twoRows(FX, c) { return {board: B('source', {pattern: c.li >= 1 ? 'VHV' : 'HVH', compare: c.li >= 1 ? ['LHV'] : [], mid: true, usage: 'none'}), panel: {kind: 'twoRows', step: c.li}}; },
  reverse(FX, c) { const sc = c.li === 0 ? (c.raw(0) < 0.5 ? 'odd' : 'reverse') : 'odd'; return {board: B(sc, {mid: true, compare: c.li >= 1 ? ['mirror'] : []}), panel: {kind: 'reverse', step: c.li}}; },
  custom(FX, c) { const mid = c.li === 0 ? 2 : 1 + Math.round(c.lp(1, 0, 0.8) * 3); return {board: B('odd', {policy: 'custom', midValue: mid, mid: true, compare: ['HVH']}), panel: {kind: 'custom', mid}, intermediate: c.li === 1 && c.raw(1) > 0 && c.raw(1) < 0.8}; },
  frozen(FX, c) { return {board: B('helps', {compare: ['LHV'], usage: 'all', deposit: c.li === 1 ? 'LHV' : null}), panel: {kind: 'frozen', step: c.li}}; },
  wall(FX, c) { const pats = ['HVH', 'VHV', 'LHV', 'LVH']; const pat = c.li === 1 ? pats[Math.min(3, Math.floor(c.raw(1) * 4))] : 'HVH'; return {board: B('wall', {pattern: pat, path: c.li >= 1, usage: 'none'}), panel: {kind: 'wall', step: c.li, pat}}; },
  limits(FX, c) { return {board: B('play'), panel: {kind: 'notes', set: 'limits', reveal: c.li + 1}}; },
  // ---------- popular-science film (cut to music) ----------
  city_story(FX, c) { return {board: B('city', {path: false, usage: 'none', ab: false, dimBg: c.li === 0}), panel: {kind: 'story', set: 'city', reveal: c.li + 1}}; },
  grid_story(FX, c) { return {board: B('city', {path: false, usage: 'all', ab: false}), panel: {kind: 'story', set: 'grid', reveal: 1}}; },
  l_story(FX, c) { return {board: B('city', {pattern: 'LHV', path: c.li >= 0 ? (c.li === 0 ? c.lp(0, 0.2, 0.9) : 1) : 0, usage: 'all'}), panel: {kind: 'story', set: 'l', reveal: c.li + 1}, intermediate: c.li === 0 && c.raw(0) < 0.9}; },
  title_story(FX, c) {
    const hits = c.hits.filter(h => h >= c.seg.start - 0.05 && h <= (c.sections.lock ?? c.seg.start + 2) + 0.05);
    const shown = hits.filter(h => h <= c.T).length;
    return {board: B('odd', {dim: true}), panel: {kind: 'title', shown: c.T >= (c.sections.lock ?? c.seg.start) + 0.8 ? 99 : shown}};
  },
  z_story(FX, c) { return {board: B('odd', {mid: c.li >= 1, corners: true}), panel: {kind: 'story', set: 'z', reveal: c.li + 1}}; },
  mid_story(FX, c) { return {board: B('odd', {path: 'corners', mid: true}), panel: {kind: 'mid', step: 1, story: true}}; },
  build_story(FX, c) {
    const r = route(sceneInput(FX.odd));
    const segEnd = sg => r.trace.reduce((m, s, i) => (s.op === 'step' && s.seg <= sg ? i : m), 1);
    const prev = c.li === 0 ? 1 : segEnd(c.li - 1), end = segEnd(c.li);
    const upto = Math.round(prev + (end - prev) * c.lp(c.li, 0.05, 0.7));
    return {board: B('odd', {step: upto, mid: true}), panel: {kind: 'story', set: 'build', reveal: c.li + 1}, intermediate: upto < r.trace.length - 2};
  },
  len_story(FX, c) { return {board: B('odd', {compare: ['LHV']}), panel: {kind: 'vs', with: ['LHV'], step: 0, story: true}}; },
  compare_story(FX, c) { const pat = c.li === 0 ? 'LHV' : c.li === 1 ? ['LHV', 'HVH', 'VHV'][Math.min(2, Math.floor(c.raw(1) * 3))] : 'VHV'; return {board: B('city', {pattern: pat, usage: 'all'}), panel: {kind: 'cmp', scene: 'city', hi: pat, reveal: c.li}}; },
  hurts_story(FX, c) { const sc = c.li === 0 ? 'helps' : 'hurts'; return {board: B(sc, {compare: ['LHV'], usage: 'all'}), panel: {kind: 'story', set: 'hurts', reveal: c.li + 1}}; },
  adj_story(FX, c) { return {board: B('adj', {mid: true, omitted: true, corners: true}), panel: {kind: 'zero', step: 1, story: true}}; },
  wall_story(FX, c) { const pats = ['HVH', 'VHV', 'LHV', 'LVH']; const pat = c.li === 1 ? pats[Math.min(3, Math.floor(c.raw(1) * 4))] : 'HVH'; return {board: B('wall', {pattern: pat, path: c.li >= 1, usage: 'none'}), panel: {kind: 'story', set: 'wall', reveal: c.li + 1}}; },
  round_story(FX, c) { return {board: B('odd', {compare: ['round'], mid: true}), panel: {kind: 'story', set: 'round', reveal: c.li + 1}}; },
  chip_story(FX, c) { return {board: B('city', {pattern: 'VHV', usage: 'all', compare: c.li >= 1 ? ['LHV'] : []}), panel: {kind: 'story', set: 'chip', reveal: c.li + 1}}; },
  end_story(FX, c) { return {board: B('odd', {dim: true}), panel: {kind: 'end', credit: c.li >= 1}}; },
  // Lab walkthrough: recorded screenshots of the real page (scripts/record-walk.mjs), a cursor that travels between
  // the recorded pointer positions, and a click ring. Still a pure function of t and the recorded data.
  walk(FX, c) {
    const shots = c.walk?.shots?.[c.cue.id] ?? [];
    const u = clamp((c.T - c.seg.start) / Math.max(0.001, c.seg.sceneEnd - c.seg.start));
    let k = 0;
    shots.forEach((s, i) => { if (s.at <= u) k = i; });
    const cur = shots[k] ?? null, prev = shots[k - 1] ?? cur;
    const since = cur ? (c.T - (c.seg.start + cur.at * (c.seg.sceneEnd - c.seg.start))) : 0;
    const move = ease(since / 0.45);
    const cursor = cur && prev ? [prev.cursor[0] + (cur.cursor[0] - prev.cursor[0]) * move, prev.cursor[1] + (cur.cursor[1] - prev.cursor[1]) * move].map(v => +v.toFixed(2)) : null;
    const full = [0, 0, c.walk?.viewport?.w ?? 1440, c.walk?.viewport?.h ?? 810];
    const f0 = prev?.focus ?? full, f1 = cur?.focus ?? full;
    const focus = f0.map((v, i) => +(v + (f1[i] - v) * move).toFixed(2));
    const shown = cur && since < 0.45 && prev !== cur ? prev : cur;
    const click = cur?.click && since >= 0.45 && since < 0.95 ? +((since - 0.45) / 0.5).toFixed(3) : null;
    return {board: null, panel: {kind: 'walk', step: c.cue.id, n: shots.length}, walk: shown ? {img: shown.img, cursor, click, focus, viewport: c.walk.viewport} : null};
  },
};

/**
 * stateAt(t, fixtures, script, clock): the complete semantic state at time t.
 */
export function stateAt(time, fixtures, script, clock, {walk = null} = {}) {
  if (!Number.isFinite(time)) throw new TypeError('A finite time is required.');
  const t = clamp(time, 0, clock.duration);
  const i = cueIndexAt(t, clock);
  const seg = clock.segments[i], cue = script.cues[i];
  if (!cue || cue.id !== seg.id) throw new Error(`Missing script cue for ${seg.id}`);
  const L = seg.lines;
  let li = 0;
  for (let k = 0; k < L.length; k++) if (L[k].start <= t) li = k;
  const raw = k => (k < li ? 1 : k > li ? 0 : clamp((t - L[k].start) / (L[k].end - L[k].start)));
  const lp = (k, a = 0, b = 1) => ease((raw(k) - a) / (b - a));
  const scene = cue.scene ?? cue.id;
  const build = CUES[scene];
  if (!build) throw new Error(`No picture for scene ${scene} (cue ${cue.id})`);
  const since = (a, d = 1) => ease((t - a) / d);
  const pic = build(fixtures, {li, raw, lp, T: t, seg, since, hits: clock.track?.hits ?? [], sections: clock.track?.sections ?? {}, cue, walk});
  const line = cue.lines[li];
  const captionOn = t >= L[li].start && t < L[li].end && Boolean(line.zh || line.en);
  const board = pic.board ? resolveBoard(fixtures, pic.board) : null;
  return {
    time: t, duration: clock.duration, cueIndex: i, cueId: cue.id, chapter: cue.chapter, layout: cue.layout,
    lineIndex: li, lineProgress: raw(li), cueProgress: clamp((t - seg.start) / (seg.sceneEnd - seg.start)),
    caption: captionOn ? {zh: cue.lines[li].zh, en: cue.lines[li].en, id: `${cue.id}-${li + 1}`} : null,
    intermediate: Boolean(pic.intermediate),
    board, panel: pic.panel, report: board?.info ?? null, walk: pic.walk ?? null,
  };
}

const CMP_LABEL = {LHV: 'L-HV', LVH: 'L-VH', HVH: 'HVH', VHV: 'VHV', round: 'round', reverse: 'b → a'};
/**
 * resolveBoard(fixtures, request) -> {view (for Board), info (computed numbers for the panel), handoff data}.
 * Everything is recomputed here from the scene input; nothing is stored in the films.
 */
export function resolveBoard(FX, req) {
  const base = FX[req.scene];
  if (!base) throw new Error(`unknown scene ${req.scene}`);
  const scene = clone(base);
  if (req.a) scene.a = req.a;
  if (req.b) scene.b = req.b;
  if (req.deposit) {
    const d = route(sceneInput(base, {pattern: req.deposit}));
    scene.background = [...scene.background, ...d.edges.map(k => ({edge: k.split('|').map(c => c.split(',').map(Number)), usage: 1}))];
  }
  const over = {};
  if (req.pattern) over.pattern = req.pattern;
  if (req.policy) over.policy = req.policy;
  if (req.policy === 'custom') over.mid = req.midValue;
  const input = sceneInput(scene, over);
  const result = route(input);
  const n = result.trace.length - 1;
  let k = n;
  if (typeof req.step === 'number') k = Math.max(0, Math.min(n, req.step));
  else if (typeof req.path === 'number') k = Math.round(clamp(req.path) * n);
  const part = partialAt(result, k);
  const showPath = req.path !== false && req.path !== 'corners';
  const path = showPath ? part.path : null;
  const m = result.ok ? metrics(result.edges, scene.background, scene.capacity, scene.grid) : null;
  const compare = (req.compare ?? []).map(p => {
    const inp = p === 'round' ? {...input, policy: 'round'} : p === 'reverse' ? {...input, a: input.b, b: input.a} : {...input, pattern: p, policy: input.policy === 'custom' ? 'floor' : input.policy};
    const r = route(inp);
    const mm = r.ok ? metrics(r.edges, scene.background, scene.capacity, scene.grid) : null;
    return {name: p, label: CMP_LABEL[p] ?? p, path: r.path, edges: r.edges, length: r.length, bends: r.bends, total: mm?.total ?? null, added: mm?.added ?? null};
  });
  const diff = req.hiDiff ? edgeDiff(result.edges, compare.find(c => c.name === req.hiDiff)?.edges) : null;
  const orientAxis = input.pattern === 'VHV' ? 'y' : 'x';
  const view = {
    scene: req.ab === false ? {...scene, a: null, b: null} : scene,
    path, compare: compare.map((c, i) => ({path: c.path, label: c.label, color: i === 0 ? '#86a9e0' : '#c9a0dc'})),
    showMid: req.mid && result.mid !== null ? {axis: orientAxis, value: result.mid} : null,
    waypoints: req.path === 'corners' || req.corners ? (part.complete ? result.waypoints : (result.waypoints ?? []).filter(w => part.path.some(c => c[0] === w[0] && c[1] === w[1]))) : [],
    omitted: req.omitted && part.complete ? result.omitted : [],
    showUsage: req.usage ?? 'all', physical: Boolean(req.physical), dimBackground: Boolean(req.dimBg),
    partial: part.complete ? null : {k: part.path.length - 1, n: result.length},
    hiEdge: diff?.onlyFirst?.[0] ?? (part.complete ? null : part.step?.edge ?? null),
    curCell: part.complete ? null : part.path[part.path.length - 1],
  };
  const info = {scene: req.scene, input, ok: result.ok, path: result.path, edges: result.edges, length: result.length, bends: result.bends, mid: result.mid,
    waypoints: result.waypoints, omitted: result.omitted, trace: result.trace, k: part.k, n, partialPath: part.path, partial: !part.complete, step: part.step,
    metrics: m && {total: m.total, max: m.max, count: m.count, added: m.added, before: m.before, routeHot: m.routeHot}, compare, diff,
    blockedHits: result.ok ? result.path.filter(c => (scene.blocked ?? []).some(b => b[0] === c[0] && b[1] === c[1])) : []};
  return {...view, info, request: clone(req)};
}

/** What "Try this frame" hands to the lab: the actual scene, endpoints, pattern, policy and construction step on screen. */
export function labHandoff(state) {
  const b = state.board;
  if (!b || !b.info?.ok || state.layout === 'title' || ['city'].includes(b.info.scene) && !b.path) return null;
  return {
    scene: b.info.scene, input: clone(b.info.input), background: clone(b.scene.background), capacity: b.scene.capacity,
    step: b.info.partial ? b.info.k : null, compare: b.request.compare?.[0] ?? null,
    cueId: state.cueId, time: state.time, intermediate: state.intermediate,
  };
}

/** Frame index <-> time mapping used by both the renderer and the web player. */
export const frameTime = (frame, fps) => frame / fps;
export const frameAt = (seconds, fps) => Math.floor(seconds * fps + 1e-6);


