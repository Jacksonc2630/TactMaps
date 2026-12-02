"""Check random grid conversions against a separate per-pixel implementation."""
import argparse
import random
import time

from tactmaps import layout


def reference(image, cols, rows, threshold):
    h, w = len(image), len(image[0])
    counts = [[0] * cols for _ in range(rows)]
    areas = [[0] * cols for _ in range(rows)]
    for y, line in enumerate(image):
        j = ((y + 1) * rows - 1) // h
        for x, value in enumerate(line):
            i = ((x + 1) * cols - 1) // w
            counts[j][i] += value
            areas[j][i] += 1
    return [[int(100 * n >= a * threshold) for n, a in zip(ns, aa)]
            for ns, aa in zip(counts, areas)]


def check(seconds, seed):
    rng = random.Random(seed)
    start = time.monotonic()
    cases = 0
    while time.monotonic() - start < seconds:
        w, h = rng.randint(1, 64), rng.randint(1, 48)
        c, r = rng.randint(1, w), rng.randint(1, h)
        pct = rng.randint(1, 100)
        image = [bytearray(rng.choices((0, 1), k=w)) for _ in range(h)]
        if layout(image, c, r, pct) != reference(image, c, r, pct):
            raise AssertionError(f"mismatch at seed {seed}, case {cases}")
        cases += 1
    print(f"{cases} cases passed in {time.monotonic() - start:.1f}s (seed {seed})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seconds", type=int, default=5)
    parser.add_argument("--seed", type=int, default=2630)
    args = parser.parse_args()
    if args.seconds < 1:
        parser.error("seconds must be positive")
    check(args.seconds, args.seed)
