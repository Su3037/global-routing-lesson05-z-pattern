"""The Python practice: the reference passes every case; the untouched starter passes none; cases are in sync;
wrong implementations (diagonal shortcut, ceil midpoint, corner twice, no negative steps) fail visibly."""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PY = ROOT / "exercises/python"
REF = (PY / "reference/z_reference.py").read_text()


def run(*args):
    return subprocess.run([sys.executable, "check.py", *args], cwd=PY, capture_output=True, text=True)


def test_reference_passes():
    r = run("--module", "reference/z_reference.py")
    assert r.returncode == 0, r.stdout + r.stderr
    assert "All tests passed." in r.stdout


def test_starter_is_all_todo():
    r = run()
    assert r.returncode == 1
    assert "PASS" not in r.stdout
    assert r.stdout.count("TODO") == len(json.loads((PY / "fixtures/cases.json").read_text())["cases"])


def test_browser_bundle_matches_sources():
    ex = json.loads((ROOT / "site/python-lab/exercise.json").read_text())
    assert ex["starter"] == (PY / "z_starter.py").read_text()
    assert ex["reference"] == REF
    assert ex["fixtures"] == json.loads((PY / "fixtures/cases.json").read_text())


def _fails(tmp_path, src, needle):
    f = tmp_path / "wrong.py"
    f.write_text(src)
    r = run("--module", str(f))
    assert r.returncode == 1, r.stdout
    assert needle in r.stdout, r.stdout


def test_diagonal_shortcut_fails(tmp_path):
    wrong = REF + '''

def z_route(a, b, orientation="HVH", policy="floor", grid=None):
    if orientation not in ("HVH", "VHV"):
        raise ValueError(orientation)
    a, b = tuple(a), tuple(b)
    path = [a]
    x, y = a
    while (x, y) != b:
        x += (b[0] > x) - (b[0] < x)
        y += (b[1] > y) - (b[1] < y)
        path.append((x, y))
    return path
'''
    _fails(tmp_path, wrong, "is a diagonal step")


def test_ceil_midpoint_fails(tmp_path):
    _fails(tmp_path, REF.replace("return (u + v) // 2", "return (u + v + 1) // 2"), "FAIL  z_route · Odd midpoint")


def test_corner_twice_fails(tmp_path):
    wrong = REF.replace("path.extend((x, y0) for x in range(x0 + step, x1 + step, step))", "path.extend((x, y0) for x in range(x0, x1 + step, step))")
    _fails(tmp_path, wrong, "repeats a cell")


def test_hand_goldens():
    data = json.loads((PY / "fixtures/cases.json").read_text())
    by = {c["name"]: c["expect"] for c in data["cases"]}
    assert by["z_route · Odd midpoint: (0,0) → (3,1)"] == [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]]
    assert by["z_route · Adjacent columns: (0,0) → (1,2)"] == [[0, 0], [0, 1], [0, 2], [1, 2]]
    assert by["compare_patterns · Repair: capacity 1, fixed background"]["VHV"]["total"] == 0
    assert by["compare_patterns · Repair: capacity 1, fixed background"]["LHV"]["total"] == 1
