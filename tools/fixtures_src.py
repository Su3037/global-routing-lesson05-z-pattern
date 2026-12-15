"""Write fixtures/z-fixtures.json: every routing scene the lesson uses (films, lab, panel, slides, challenges, Python).

Each scene is an INPUT (grid, endpoints, pattern, midpoint policy, frozen background usage, capacity, optional
blocked GCells). Paths are never stored here: the page, films and tests recompute them with site/js/domain.js,
and the hand-checked asserts below recompute them with the independent Python reference.
Source context: the teacher's tiny_gr.json (12 x 8 chip, 4 x 2 GCells of 3 x 4, edge capacity 2), copied at
commit 003bcd4 (CC BY 4.0); pins mapped to GCells by floor division and clamping (cell_gcell).
Run: python3 tools/fixtures_src.py
"""
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("zref", ROOT / "exercises/python/reference/z_reference.py")
Z = importlib.util.module_from_spec(spec)
spec.loader.exec_module(Z)


def T(zh, en):
    return {"zh": zh, "en": en}


def S(title, grid, a, b, pattern="HVH", policy="floor", cap=2, bg=(), blocked=(), **more):
    return {"title": title, "grid": {"nx": grid[0], "ny": grid[1]}, "a": list(a), "b": list(b), "pattern": pattern,
            "policy": policy, "capacity": cap, "background": [{"edge": [list(e[0]), list(e[1])], "usage": u} for e, u in bg],
            "blocked": [list(c) for c in blocked], **more}


# ---------- source context: tiny_gr.json ----------
TINY = {"chip": {"W": 12, "H": 8}, "gcell": {"nx": 4, "ny": 2, "cellW": 3, "cellH": 4}, "edge_capacity": 2,
        "nets": [["A", "B"], ["C", "D"], ["A", "C"], ["B", "D"], ["A", "B", "C", "D"], ["E", "F"]],
        "placement": {"A": {"x": 1, "y": 1}, "B": {"x": 8, "y": 1}, "C": {"x": 1, "y": 5}, "D": {"x": 8, "y": 5}, "E": {"x": 5, "y": 3}, "F": {"x": 6, "y": 3}}}


def cell_gcell(x, y, g):
    i, j = int(x // g["cellW"]), int(y // g["cellH"])
    return max(0, min(g["nx"] - 1, i)), max(0, min(g["ny"] - 1, j))


TERM = {k: cell_gcell(p["x"], p["y"], TINY["gcell"]) for k, p in TINY["placement"].items()}
assert TERM == {"A": (0, 0), "B": (2, 0), "C": (0, 1), "D": (2, 1), "E": (1, 0), "F": (2, 0)}, TERM
# every two-pin net of the source example is ALIGNED (same row or column): Z and L give the same straight path there.
for net in TINY["nets"]:
    if len(net) == 2:
        a, b = TERM[net[0]], TERM[net[1]]
        assert a[0] == b[0] or a[1] == b[1], net
# Background for the A-D comparison: the other nets, each routed by the source wrapper's rule
# (two-pin: L-HV, here straight runs; four-pin A,B,C,D: star of L-HV routes from the bbox-centre GCell (1, 0)).
bg = {}
for net in TINY["nets"]:
    pins = [TERM[c] for c in net]
    if len(pins) == 2:
        edges = Z.path_to_edges(Z.l_route(pins[0], pins[1], "HV"))
    else:
        cx = (min(p[0] for p in pins) + max(p[0] for p in pins)) // 2
        cy = (min(p[1] for p in pins) + max(p[1] for p in pins)) // 2
        edges = [e for p in pins for e in Z.path_to_edges(Z.l_route((cx, cy), p, "HV"))]
    for e in edges:
        bg[e] = bg.get(e, 0) + 1
SRC_BG = sorted(bg.items())

SCENES = {
    # the lesson's worked example: odd midpoint (floor 1, round 2)
    "odd": S(T("奇数中点：(0,0) → (3,1)", "Odd midpoint: (0,0) → (3,1)"), (6, 4), (0, 0), (3, 1)),
    "oddRound": S(T("同一对端点，round 中点", "Same pins, round midpoint"), (6, 4), (0, 0), (3, 1), policy="round"),
    "oddL": S(T("同一对端点，L（先横后竖）", "Same pins, L (horizontal first)"), (6, 4), (0, 0), (3, 1), pattern="LHV"),
    "even": S(T("偶数跨度：(0,0) → (4,4)", "Even span: (0,0) → (4,4)"), (6, 6), (0, 0), (4, 4)),
    "evenV": S(T("同一对端点，VHV", "Same pins, VHV"), (6, 6), (0, 0), (4, 4), pattern="VHV"),
    "adj": S(T("相邻两列：(0,0) → (1,2)", "Adjacent columns: (0,0) → (1,2)"), (4, 4), (0, 0), (1, 2)),
    "row": S(T("同一行：(1,2) → (4,2)", "Same row: (1,2) → (4,2)"), (6, 4), (1, 2), (4, 2)),
    "same": S(T("同一个 GCell", "The same GCell"), (4, 4), (1, 1), (1, 1)),
    "reverse": S(T("反过来：(3,1) → (0,0)", "Reversed: (3,1) → (0,0)"), (6, 4), (3, 1), (0, 0)),
    "helps": S(T("Z 有帮助：(1,0)–(2,0) 已占用", "Z helps: (1,0)–(2,0) already used"), (4, 3), (0, 0), (3, 2), cap=1, bg=[(((1, 0), (2, 0)), 1)]),
    "hurts": S(T("Z 更糟：(1,0)–(1,1) 已占用", "Z hurts: (1,0)–(1,1) already used"), (4, 3), (0, 0), (3, 2), cap=1, bg=[(((1, 0), (1, 1)), 1)]),
    "wall": S(T("墙：只有顶端留了缺口", "A wall with one gap at the top"), (7, 5), (0, 1), (6, 3), cap=2,
              blocked=[(3, 0), (3, 1), (3, 2), (3, 3)]),
    "repair": S(T("修复：容量 1，背景固定", "Repair: capacity 1, fixed background"), (6, 4), (0, 0), (5, 3), pattern="LHV", cap=1, bg=[(((1, 0), (2, 0)), 1)]),
    "diag": S(T("诊断：(1,0) → (4,3)", "Diagnose: (1,0) → (4,3)"), (6, 5), (1, 0), (4, 3)),
    "transfer": S(T("迁移：(5,4) → (1,0)，先竖后横", "Transfer: (5,4) → (1,0), vertical first"), (7, 6), (5, 4), (1, 0), pattern="VHV"),
    "city": S(T("一块有拥塞的芯片", "A chip with congestion"), (10, 6), (1, 1), (8, 4), cap=2,
              bg=[(((5, 1), (6, 1)), 2), (((6, 1), (7, 1)), 2), (((7, 1), (8, 1)), 2), (((4, 2), (4, 3)), 2), (((2, 3), (2, 4)), 1), (((6, 4), (7, 4)), 1), (((3, 2), (4, 2)), 1)]),
    "play": S(T("实验台：8 × 6，容量 2", "Lab: 8 × 6, capacity 2"), (8, 6), (1, 1), (6, 4), cap=2,
              bg=[(((2, 1), (3, 1)), 2), (((3, 1), (4, 1)), 1), (((3, 2), (3, 3)), 2), (((4, 3), (4, 4)), 1), (((4, 4), (5, 4)), 2), (((1, 2), (1, 3)), 1)]),
    "source": S(T("源课程 tiny_gr：A → D", "Source tiny_gr: A → D"), (4, 2), TERM["A"], TERM["D"], cap=2,
                bg=[(e, u) for e, u in SRC_BG], physical={"chip": TINY["chip"], "gcell": TINY["gcell"], "placement": TINY["placement"], "pins": {"a": "A", "b": "D"}}),
}

# ---------- hand-checked expectations (independent of the JS model) ----------
H = lambda s: Z.z_route(s["a"], s["b"], s["pattern"], s["policy"]) if s["pattern"] in ("HVH", "VHV") else Z.l_route(s["a"], s["b"], s["pattern"][1:])
assert H(SCENES["odd"]) == [(0, 0), (1, 0), (1, 1), (2, 1), (3, 1)]
assert H(SCENES["oddRound"]) == [(0, 0), (1, 0), (2, 0), (2, 1), (3, 1)]
assert H(SCENES["oddL"]) == [(0, 0), (1, 0), (2, 0), (3, 0), (3, 1)]
assert H(SCENES["adj"]) == [(0, 0), (0, 1), (0, 2), (1, 2)]
assert H(SCENES["same"]) == [(1, 1)]
assert len(H(SCENES["even"])) - 1 == 8 and len(H(SCENES["evenV"])) - 1 == 8
assert H(SCENES["transfer"]) == [(5, 4), (5, 3), (5, 2), (4, 2), (3, 2), (2, 2), (1, 2), (1, 1), (1, 0)]
for k, want in (("helps", (1, 0)), ("hurts", (0, 1))):
    s = SCENES[k]
    bgm = {Z.edge_key(*[tuple(c) for c in u["edge"]]): u["usage"] for u in s["background"]}
    c = Z.compare_patterns(s["a"], s["b"], bgm, s["capacity"], (s["grid"]["nx"], s["grid"]["ny"]))
    assert (c["LHV"]["total"], c["HVH"]["total"]) == want, (k, c)
# repair: L-HV and HVH overflow, VHV and L-VH are clean (two valid answers)
s = SCENES["repair"]
bgm = {Z.edge_key(*[tuple(c) for c in u["edge"]]): u["usage"] for u in s["background"]}
c = Z.compare_patterns(s["a"], s["b"], bgm, 1, (6, 4))
assert [c[p]["total"] for p in ("LHV", "HVH", "VHV", "LVH")] == [1, 1, 0, 0], c
# wall: every fixed pattern touches a blocked GCell
s = SCENES["wall"]
blocked = {tuple(x) for x in s["blocked"]}
for p in ("LHV", "HVH", "VHV", "LVH"):
    path = Z.z_route(s["a"], s["b"], p, "floor") if p in ("HVH", "VHV") else Z.l_route(s["a"], s["b"], p[1:])
    assert any(tuple(q) in blocked for q in path), p
# diagnose: floor and round disagree (2 vs 3)
assert Z.midpoint(1, 4, "floor") == 2 and Z.midpoint(1, 4, "round") == 3
# source A-D (0,0) -> (2,1): floor and round both give column 1
assert Z.midpoint(0, 2) == 1 and Z.midpoint(0, 2, "round") == 1

out = {"about": "Global Routing Lesson 05 scenes (inputs only). Generated by tools/fixtures_src.py.",
       "source": {"repo": "yongfu-li/eda-learning", "commit": "003bcd49e3794e6cfd2680181cdbd347d673ad07", "file": "courses/learn_global_routing/common/tiny_gr.json",
                  "license": "CC BY 4.0", "terminals": {k: list(v) for k, v in TERM.items()}, "nets": TINY["nets"], "background_rule": "two-pin nets: L-HV (all aligned, so straight); 4-pin net: star of L-HV routes from the bounding-box centre GCell (1, 0), as in the source wrapper; labelled as context, not Z output"},
       "scenes": SCENES}
dest = ROOT / "fixtures" / "z-fixtures.json"
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"wrote {dest.relative_to(ROOT)}: {len(SCENES)} scenes; source background {SRC_BG}")
