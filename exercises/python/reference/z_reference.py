"""Reference solution for the Z-pattern routing practice (Global Routing Lesson 05).

Written independently of the lesson's JavaScript model (site/js/domain.js): the JS walks a trace of unit steps,
this file builds the corner list first and expands it with range(). The test suite compares the two on hand
fixtures and on several hundred seeded random inputs, so a bug in one port does not hide behind the other.

A GCell is a tuple (x, y) of integers. A path is a list of GCells, both endpoints included, consecutive cells
differing by exactly one in exactly one coordinate. An edge is a pair of GCells in sorted order.
"""


def midpoint(u, v, policy="floor"):
    """Middle column/row. 'floor' = (u + v) // 2 (this lesson); 'round' = JavaScript Math.round((u + v) / 2)."""
    if policy == "floor":
        return (u + v) // 2
    if policy == "round":
        s = u + v
        return s // 2 + (s % 2)  # Math.round of an exact half rounds up (u, v are non-negative integers)
    raise ValueError(f"unknown midpoint policy {policy!r}")


def _expand(corners):
    path = [corners[0]]
    for (x0, y0), (x1, y1) in zip(corners, corners[1:]):
        if x0 != x1 and y0 != y1:
            raise ValueError("corners must differ in one coordinate")
        if x0 != x1:
            step = 1 if x1 > x0 else -1
            path.extend((x, y0) for x in range(x0 + step, x1 + step, step))
        elif y0 != y1:
            step = 1 if y1 > y0 else -1
            path.extend((x0, y) for y in range(y0 + step, y1 + step, step))
        # equal corners: a zero-length piece, nothing to add
    return path


def z_route(a, b, orientation="HVH", policy="floor", grid=None):
    """Return the Z path from a to b. orientation: 'HVH' (horizontal, vertical, horizontal) or 'VHV'."""
    if orientation not in ("HVH", "VHV"):
        raise ValueError(f"orientation must be 'HVH' or 'VHV', got {orientation!r}")
    a, b = tuple(a), tuple(b)
    if grid is not None:
        nx, ny = grid
        for c in (a, b):
            if not (0 <= c[0] < nx and 0 <= c[1] < ny):
                raise ValueError(f"{c} is outside the {nx} x {ny} grid")
    if a == b:
        return [a]
    (ax, ay), (bx, by) = a, b
    if ax == bx or ay == by:
        return _expand([a, b])
    if orientation == "HVH":
        m = midpoint(ax, bx, policy)
        return _expand([a, (m, ay), (m, by), b])
    m = midpoint(ay, by, policy)
    return _expand([a, (ax, m), (bx, m), b])


def l_route(a, b, prefer="HV"):
    a, b = tuple(a), tuple(b)
    if a == b:
        return [a]
    if prefer == "HV":
        return _expand([a, (b[0], a[1]), b])
    if prefer == "VH":
        return _expand([a, (a[0], b[1]), b])
    raise ValueError(f"prefer must be 'HV' or 'VH', got {prefer!r}")


def edge_key(p, q):
    return tuple(sorted((tuple(p), tuple(q))))


def path_to_edges(path):
    """Canonical undirected unit edges in path order. Raise ValueError for a non-adjacent step."""
    out = []
    for p, q in zip(path, path[1:]):
        if abs(p[0] - q[0]) + abs(p[1] - q[1]) != 1:
            raise ValueError(f"{tuple(p)} -> {tuple(q)} is not a unit step")
        out.append(edge_key(p, q))
    return out


def route_metrics(path, background, capacity, grid):
    """Usage after adding the path to a frozen background, and overflow over every grid edge.

    background: dict {edge: usage}. capacity: one number for every edge. grid: (nx, ny).
    Returns {"length", "bends", "total", "max", "count"}.
    """
    edges = path_to_edges(path)
    usage = dict(background)
    for e in edges:
        usage[e] = usage.get(e, 0) + 1
    nx, ny = grid
    total = mx = count = 0
    for x in range(nx):
        for y in range(ny):
            for q in ((x + 1, y), (x, y + 1)):
                if q[0] < nx and q[1] < ny:
                    ov = max(0, usage.get(edge_key((x, y), q), 0) - capacity)
                    total += ov
                    mx = max(mx, ov)
                    count += ov > 0
    bends = 0
    dirs = ["H" if p[0] != q[0] else "V" for p, q in zip(path, path[1:])]
    for d0, d1 in zip(dirs, dirs[1:]):
        bends += d0 != d1
    return {"length": len(edges), "bends": bends, "total": total, "max": mx, "count": count}


def compare_patterns(a, b, background, capacity, grid, policy="floor"):
    """Each pattern measured against the SAME frozen background: {"LHV": metrics, "HVH": ..., "VHV": ..., "LVH": ...}."""
    paths = {"LHV": l_route(a, b, "HV"), "HVH": z_route(a, b, "HVH", policy), "VHV": z_route(a, b, "VHV", policy), "LVH": l_route(a, b, "VH")}
    return {k: route_metrics(p, background, capacity, grid) for k, p in paths.items()}
