// The one pseudocode listing used by the lesson text, the lab, the films and the slides. Line numbers match the
// `line` field of every trace step produced by domain.route().
export const PSEUDO = {
  zh: [
    'validate(grid, a, b, orientation, rule)   // 越界、非整数、模式拼错：报错',
    'if a == b: return [a]                     // 一个 GCell，0 条边',
    'if ax == bx or ay == by: 走直线 a → b      // 同行或同列',
    'if orientation == HVH:                    // VHV：把 x 和 y 对调',
    '    mx ← ⌊(ax + bx) / 2⌋                   // 中点列（本课：向下取整）',
    '    横走 a → (mx, ay)，每步记一条单位边',
    '    竖走 (mx, ay) → (mx, by)',
    '    横走 (mx, by) → b',
    '跳过长度为 0 的段（角点只记一次）',
    'edges ← 相邻格对；bends ← 方向改变次数；return',
  ],
  en: [
    'validate(grid, a, b, orientation, rule)   // bad bounds / cells / mode: error',
    'if a == b: return [a]                     // one GCell, 0 edges',
    'if ax == bx or ay == by: walk straight a → b   // same row or column',
    'if orientation == HVH:                    // VHV: swap the roles of x and y',
    '    mx ← ⌊(ax + bx) / 2⌋                   // middle column (this lesson: floor)',
    '    walk across a → (mx, ay), one unit edge per step',
    '    walk up/down (mx, ay) → (mx, by)',
    '    walk across (mx, by) → b',
    'skip zero-length pieces (corner cells appear once)',
    'edges ← adjacent pairs; bends ← direction changes; return',
  ],
};
/** Plain-language notes for each line (lesson section 03 and slides). */
export const PSEUDO_NOTES = {
  zh: [
    '<b>第 1 行</b>：网格尺寸是正整数，端点是网格内的整数 GCell，模式只能是 HVH / VHV（L 为 LHV / LVH），中点规则写明。任何一项不对都报错，不返回“空路径”。',
    '<b>第 2 行</b>：两端重合时返回只含一个 GCell 的路径：长度 0、弯数 0。这是合法结果，与“输入无效”不同。',
    '<b>第 3 行</b>：同行或同列时，任何模式都退化成一条直线（源课程在这里改用 L 帮手，效果相同）。',
    '<b>第 4–5 行</b>：mx 是竖段所在的列。因为 ⌊(ax+bx)/2⌋ 一定落在 ax 与 bx 之间，x 只朝一个方向走。',
    '<b>第 6–8 行</b>：三段依次展开成单位步；每走进一个新 GCell，就记下一条格边。符号由 b 相对 a 的方向决定，四个象限都适用。',
    '<b>第 9 行</b>：当 mx 等于 ax 或 bx 时，第一段或第三段长度为 0，直接跳过；拐点格只出现一次，不会重复。',
    '<b>第 10 行</b>：边是相邻两格的无序对（规范化为较小的格在前）；弯数从展开后的路径里数方向变化，不从模式名推断。',
  ],
  en: [
    '<b>Line 1</b>: grid sizes are positive integers, endpoints are integer GCells inside the grid, the mode is HVH / VHV (L: LHV / LVH), and the midpoint rule is stated. Anything else is an error, never an "empty path".',
    '<b>Line 2</b>: when the ends coincide the path is a single GCell: length 0, 0 bends. That is a valid result, unlike an invalid input.',
    '<b>Line 3</b>: on a shared row or column every pattern degenerates into one straight run (the source switches to its L helper here, with the same effect).',
    '<b>Lines 4–5</b>: mx is the column of the vertical piece. ⌊(ax+bx)/2⌋ always lies between ax and bx, so x moves in one direction only.',
    '<b>Lines 6–8</b>: the three pieces are expanded into unit steps; every new GCell entered records one edge. The sign comes from where b lies relative to a, so all four quadrants work.',
    '<b>Line 9</b>: when mx equals ax or bx, piece one or three has length 0 and is skipped; a corner cell appears once, never twice.',
    '<b>Line 10</b>: an edge is the unordered pair of neighbouring cells (normalised, smaller cell first); bends are counted as direction changes in the expanded path, never inferred from the mode name.',
  ],
};
