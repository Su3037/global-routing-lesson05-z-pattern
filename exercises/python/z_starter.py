"""Global Routing Lesson 05 · Z-shape pattern routing · Python practice.

A GCell is a pair of integers (x, y): x to the right, y upwards, both from 0.
A path is a list of GCells from a to b, both ends included; consecutive cells differ by exactly 1 in exactly
one coordinate (no diagonal steps, no jumps, no repeated cells).
An edge is the pair of its two GCells in sorted order, e.g. ((1, 0), (2, 0)); it has no direction.

Fill in every TODO. Run the tests with  python3 check.py  (or the "Test my code" button in the page).
"""


def midpoint(u, v, policy="floor"):
    """Middle coordinate between u and v.

    policy 'floor': (u + v) // 2   (this lesson, like the source Python)
    policy 'round': JavaScript Math.round((u + v) / 2), i.e. an exact .5 rounds UP (the source browser code)
    Any other policy: raise ValueError.
    """
    # TODO
    raise NotImplementedError


def z_route(a, b, orientation="HVH", policy="floor"):
    """The Z path from a to b, as a list of (x, y) tuples.

    'HVH': a -> (mx, ay) -> (mx, by) -> b  with mx = midpoint(ax, bx, policy)
    'VHV': a -> (ax, my) -> (bx, my) -> b  with my = midpoint(ay, by, policy)
    - a == b: return [a]
    - same row or same column: the straight path from a to b
    - skip zero-length pieces; put each corner in the path only once
    - steps may go left or down (use the sign of the difference)
    - any other orientation (for example the legacy name 'HZ'): raise ValueError
    """
    # TODO
    raise NotImplementedError


def path_to_edges(path):
    """List of edges in path order, each as tuple(sorted((p, q))). Raise ValueError if a step is not a unit step."""
    # TODO
    raise NotImplementedError


def route_metrics(path, background, capacity, grid):
    """Measure one route against a FROZEN background.

    background: dict {edge: usage} (edges as in path_to_edges); capacity: one number for every grid edge;
    grid: (nx, ny). Add 1 to the usage of every edge of the path, then over EVERY grid edge compute
    overflow = max(0, usage - capacity).
    Return {"length": edges in the path, "bends": direction changes counted along the path,
            "total": sum of overflow, "max": largest overflow, "count": number of edges with overflow > 0}.
    """
    # TODO
    raise NotImplementedError


def compare_patterns(a, b, background, capacity, grid, policy="floor"):
    """route_metrics for the four candidates, each on the SAME background (never add one before another):
    {"LHV": L horizontal-first, "HVH": z_route HVH, "VHV": z_route VHV, "LVH": L vertical-first}.
    L horizontal-first goes a -> (bx, ay) -> b; L vertical-first goes a -> (ax, by) -> b.
    """
    # TODO
    raise NotImplementedError


if __name__ == "__main__":
    # A quick look once z_route works: the lesson's worked example.
    print(z_route((0, 0), (3, 1)))  # expected [(0, 0), (1, 0), (1, 1), (2, 1), (3, 1)]
