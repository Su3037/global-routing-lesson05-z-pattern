# Global Routing Lesson 05 · Z-shape pattern routing · Python practice

Fill in the TODOs in `z_starter.py` (`midpoint`, `z_route`, `path_to_edges`, `route_metrics`, `compare_patterns`), then run:

    python3 check.py
    python3 check.py --module reference/z_reference.py   # the reference solution

Needs Python 3.9 or newer and no third-party packages. Inputs and expected values are in `fixtures/cases.json`;
they come from the lesson's fixtures, were computed by the lesson's JavaScript model (an implementation separate
from `reference/z_reference.py`) and the small cases were checked by hand. Every returned path is first checked
against the contract (unit steps, correct ends), so a diagonal shortcut or a jump fails with a clear message.

The same exercise runs in the lesson page (section 08) with Pyodide; the paths your `z_route` returns are drawn there.
Code MIT.
