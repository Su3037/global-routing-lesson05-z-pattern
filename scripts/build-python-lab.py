"""Bundle the Python practice for the in-browser interpreter (site/python-lab/exercise.json)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXERCISE = ROOT / 'exercises/python'
RUNNER = '''import json, types
from pathlib import Path
import grader

VIZ = [('odd', (0, 0), (3, 1), 'HVH'), ('adj', (0, 0), (1, 2), 'HVH'), ('reverse', (3, 1), (0, 0), 'HVH'), ('transfer', (5, 4), (1, 0), 'VHV')]

def _viz(mod):
    out = {}
    for sid, a, b, o in VIZ:
        try:
            p = mod.z_route(a, b, o, 'floor')
            out[sid] = {'path': [list(c) if isinstance(c, (list, tuple)) else c for c in p]}
        except NotImplementedError:
            out[sid] = {'error': 'not implemented yet'}
        except Exception as e:
            out[sid] = {'error': f'{type(e).__name__}: {e}'}
    return out

def execute(source, mode):
    mod = types.ModuleType('__main__' if mode == 'run' else 'student_solution')
    mod.__file__ = 'z_starter.py'
    try:
        exec(compile(source, 'z_starter.py', 'exec'), mod.__dict__)
    except SystemExit as e:
        if mode != 'run' or e.code not in (None, 0):
            raise
    if mode == 'run':
        return json.dumps({'kind': 'run'})
    data = json.loads(Path('fixtures/cases.json').read_text())
    rows = []
    for case in data['cases']:
        passed, info = grader.run_case(mod, case, data)
        status = 'pass' if passed else 'incomplete' if info == 'not implemented yet' else 'fail'
        rows.append({'name': case['name'], 'status': status, 'detail': info})
    return json.dumps({'kind': 'tests', 'rows': rows, 'viz': _viz(mod)})
'''
SAMPLE = '''# The lesson's worked example by hand: (0,0) -> (3,1), HVH, floor midpoint.
a, b = (0, 0), (3, 1)
mx = (a[0] + b[0]) // 2
corners = [a, (mx, a[1]), (mx, b[1]), b]
print("mx =", mx, "corners:", corners)
path = [a]
for (x0, y0), (x1, y1) in zip(corners, corners[1:]):
    while (x0, y0) != (x1, y1):
        x0 += (x1 > x0) - (x1 < x0)
        y0 += (y1 > y0) - (y1 < y0)
        path.append((x0, y0))
print("path:", path)
print("length", len(path) - 1, "= Manhattan", abs(b[0] - a[0]) + abs(b[1] - a[1]))
'''
data = {'id': 'zr05', 'filename': 'z_starter.py',
        'starter': (EXERCISE / 'z_starter.py').read_text(),
        'reference': (EXERCISE / 'reference/z_reference.py').read_text(),
        'grader': (EXERCISE / 'check.py').read_text(),
        'fixtures': json.loads((EXERCISE / 'fixtures/cases.json').read_text()),
        'runner': RUNNER, 'sample': SAMPLE}
destination = ROOT / 'site/python-lab/exercise.json'
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print(f'Browser Python exercise: {len(data["fixtures"]["cases"])} cases')
