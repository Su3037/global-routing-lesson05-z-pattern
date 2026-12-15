"""Checker for the Global Routing Lesson 05 Python practice (Z-shape pattern routing).

  python3 check.py                                    # checks z_starter.py
  python3 check.py --module reference/z_reference.py  # checks the reference

Exit code 0 only when every case passes. Expected values in fixtures/cases.json were computed by the lesson's
JavaScript model (site/js/domain.js) and the small ones were checked by hand (tools/py_cases.mjs).
Paths are checked against the contract (adjacent unit steps, right ends) before they are compared.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load(path: Path):
    spec = importlib.util.spec_from_file_location("student_z", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def as_list(v):
    """Tuples -> lists, recursively, so results compare with the JSON expectations."""
    if isinstance(v, (list, tuple)):
        return [as_list(x) for x in v]
    if isinstance(v, dict):
        return {str(k): as_list(x) for k, x in v.items()}
    return v


def path_problem(path, a, b):
    """None if the path obeys the contract, else a short description of the first problem."""
    if not isinstance(path, (list, tuple)) or not path:
        return "the path must be a non-empty list of (x, y) cells"
    cells = []
    for c in path:
        if not isinstance(c, (list, tuple)) or len(c) != 2 or not all(isinstance(t, int) for t in c):
            return f"{c!r} is not an (x, y) pair of integers"
        cells.append((c[0], c[1]))
    if cells[0] != tuple(a):
        return f"the path starts at {cells[0]}, not at a = {tuple(a)}"
    if cells[-1] != tuple(b):
        return f"the path ends at {cells[-1]}, not at b = {tuple(b)}"
    for p, q in zip(cells, cells[1:]):
        d = abs(p[0] - q[0]) + abs(p[1] - q[1])
        if d != 1:
            kind = "repeats a cell" if d == 0 else "is a diagonal step" if d == 2 and p[0] != q[0] and p[1] != q[1] else "jumps"
            return f"{p} -> {q} {kind}"
    return None


def bg_map(bg):
    return {tuple(sorted((tuple(e[0]), tuple(e[1])))): u for e, u in bg}


def run_case(mod, case, data):
    fn, exp = case["fn"], case.get("expect")
    args = case.get("args", {})
    try:
        if case.get("raises"):
            try:
                if fn == "z_route":
                    mod.z_route(tuple(args["a"]), tuple(args["b"]), args["orientation"], args.get("policy", "floor"))
                elif fn == "midpoint":
                    mod.midpoint(args["u"], args["v"], args["policy"])
                elif fn == "path_to_edges":
                    mod.path_to_edges([tuple(c) for c in args["path"]])
            except NotImplementedError:
                raise
            except ValueError:
                return True, "ValueError raised as expected"
            except Exception as e:  # noqa: BLE001
                return False, f"expected ValueError, got {type(e).__name__}: {e}"
            return False, "expected ValueError, nothing was raised"
        if fn == "midpoint":
            got = mod.midpoint(args["u"], args["v"], args["policy"])
        elif fn == "z_route":
            a, b = tuple(args["a"]), tuple(args["b"])
            got = mod.z_route(a, b, args["orientation"], args.get("policy", "floor"))
            bad = path_problem(got, a, b)
            if bad:
                return False, bad
            got = as_list(got)
        elif fn == "path_to_edges":
            got = as_list(mod.path_to_edges([tuple(c) for c in args["path"]]))
        elif fn == "route_metrics":
            got = dict(mod.route_metrics([tuple(c) for c in args["path"]], bg_map(args["background"]), args["capacity"], tuple(args["grid"])))
        elif fn == "compare_patterns":
            got = {k: dict(v) for k, v in mod.compare_patterns(tuple(args["a"]), tuple(args["b"]), bg_map(args["background"]), args["capacity"], tuple(args["grid"])).items()}
        else:
            return False, f"unknown function {fn}"
        return got == exp, ("ok" if got == exp else f"got {got!r}, expected {exp!r}")
    except NotImplementedError:
        return False, "not implemented yet"
    except Exception as e:  # noqa: BLE001
        return False, f"{type(e).__name__}: {e}"


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--module", default=str(HERE / "z_starter.py"))
    args = ap.parse_args(argv)
    mod = load(Path(args.module))
    data = json.loads((HERE / "fixtures/cases.json").read_text(encoding="utf-8"))
    ok_all = True
    for case in data["cases"]:
        ok, info = run_case(mod, case, data)
        ok_all &= ok
        tag = "PASS" if ok else ("TODO" if info == "not implemented yet" else "FAIL")
        print(f"{tag}  {case['name']}" + ("" if ok else f"  ({info})"))
    print("All tests passed." if ok_all else "Some tests did not pass.")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
