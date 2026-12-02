import io
import json
from pathlib import Path
import subprocess
import sys
import unittest

from tactmaps import layout, read_pbm


ROOT = Path(__file__).resolve().parent


class GridTests(unittest.TestCase):
    def test_doorway(self):
        with (ROOT / "examples/doorway.pbm").open() as source:
            pins = layout(read_pbm(source), 8, 4)
        self.assertEqual(pins, [[1]*8, [1]+[0]*6+[1], [1]+[0]*6+[1], [1,1,1,0,0,1,1,1]])

    def test_ties_and_uneven_edges(self):
        self.assertEqual(layout([[1,0,0,0,1]], 2, 1, 50), [[1,0]])
        self.assertEqual(layout([[1,0,0,0,1]], 2, 1, 33), [[1,1]])

    def test_threshold_extremes(self):
        for pct in (1,50,100):
            self.assertEqual(layout([[0]*3]*5, 2, 3, pct), [[0,0]]*3)
            self.assertEqual(layout([[1]*3]*5, 2, 3, pct), [[1,1]]*3)

    def test_rotate_even_grid(self):
        image = [[1,1,0,0],[0,1,0,0],[0,0,1,1],[0,0,1,0]]
        rotate = lambda a: [list(row) for row in zip(*a[::-1])]
        self.assertEqual(layout(rotate(image),2,2), rotate(layout(image,2,2)))

    def test_comments(self):
        self.assertEqual(read_pbm(io.StringIO("P1 # demo\n2 1\n1 # left\n0\n")), [bytearray([1,0])])

    def test_bad_image(self):
        for body in ("", "P4", "P1 x 1", "P1 0 2", "P1 2 1 1", "P1 1 1 2",
                     "P1 1 1 0 1", "P1 2000 2000"):
            with self.subTest(body=body), self.assertRaises(ValueError):
                read_pbm(io.StringIO(body))

    def test_bad_grid(self):
        for c,r,p in ((0,1,50),(1,0,50),(2,1,50),(1,2,50),(1,1,0),(1,1,101)):
            with self.subTest(args=(c,r,p)), self.assertRaises(ValueError):
                layout([[0]],c,r,p)

    def test_json_cli(self):
        result = subprocess.run([sys.executable,str(ROOT/"tactmaps.py"),
                                 str(ROOT/"examples/doorway.pbm"),"--json"],
                                capture_output=True,text=True,check=True)
        self.assertEqual(json.loads(result.stdout)[-1], [1,1,1,0,0,1,1,1])


if __name__ == "__main__":
    unittest.main()
