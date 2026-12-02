"""Simulate a rectangular tactile display using a plain PBM (P1) image."""
import argparse
import json
import sys
from pathlib import Path


def read_pbm(source):
    tokens = (word for line in source for word in line.partition("#")[0].split())
    if next(tokens, None) != "P1":
        raise ValueError("expected a plain PBM image starting with P1")
    try:
        width, height = int(next(tokens)), int(next(tokens))
    except (StopIteration, ValueError) as exc:
        raise ValueError("expected integer image dimensions") from exc
    if min(width, height) < 1 or width * height > 1_000_000:
        raise ValueError("image must contain 1 to 1,000,000 pixels")
    rows = []
    for _ in range(height):
        row = bytearray()
        for _ in range(width):
            value = next(tokens, None)
            if value not in ("0", "1"):
                raise ValueError("expected one 0 or 1 per pixel")
            row.append(int(value))
        rows.append(row)
    if next(tokens, None) is not None:
        raise ValueError("unexpected pixels after image")
    return rows


def layout(pixels, cols, rows, coverage=50):
    """Partition the whole input without cropping. A tie raises the pin."""
    height, width = len(pixels), len(pixels[0])
    if not (1 <= cols <= width and 1 <= rows <= height):
        raise ValueError("choose a grid between 1x1 and the image dimensions")
    if not 1 <= coverage <= 100:
        raise ValueError("coverage must be a percentage between 1 and 100")
    result = []
    for y in range(rows):
        top, bottom = y * height // rows, (y + 1) * height // rows
        line = []
        for x in range(cols):
            left, right = x * width // cols, (x + 1) * width // cols
            count = sum(sum(row[left:right]) for row in pixels[top:bottom])
            area = (bottom - top) * (right - left)
            line.append(int(count * 100 >= coverage * area))
        result.append(line)
    return result


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    parser.add_argument("--cols", type=int, default=8)
    parser.add_argument("--rows", type=int, default=4)
    parser.add_argument("--coverage", type=int, default=50, help="minimum black coverage per pin (1-100 percent)")
    parser.add_argument("--json", action="store_true", help="print the pin matrix as JSON")
    args = parser.parse_args(argv)
    try:
        with args.image.open(encoding="ascii") as source:
            grid = layout(read_pbm(source), args.cols, args.rows, args.coverage)
    except (ValueError, OSError) as exc:
        parser.exit(2, f"tactmaps: {exc}\n")
    if args.json:
        print(json.dumps(grid))
    else:
        for row in grid:
            print("".join("#" if pin else "." for pin in row))


if __name__ == "__main__":
    main()
