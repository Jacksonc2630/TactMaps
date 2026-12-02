# TactMaps

Which details of a room drawing survive on a small tactile display? This first experiment converts black-and-white images into virtual pins. The example is a room with a doorway. If the opening disappears, the grid has lost something important.

## Try the simulator

From the repository root, run the following with Python 3. No packages or hardware are required.

```sh
python tactmaps.py examples/doorway.pbm
```

```text
########
#......#
#......#
###..###
```

Each # represents a raised pin. The two dots in the bottom wall are the doorway. Try `--cols 4 --rows 2` to see what coarser resolution costs. Use `--json` to get the same rows as zeros and ones.

Supply an ASCII PBM file (P1), where 1 is black. The simulator divides the whole image into cells and raises a pin if at least half its area is black. Change that threshold with `--coverage 25`. Uneven image dimensions are partitioned without dropping edge pixels. The grid cannot exceed the input resolution.

## Check the conversion

Run `python -m unittest -v` for the fixtures and command-line tests. Run `python soak_test.py --seconds 1200` to compare random images with an independent per-pixel tally for twenty minutes. Use `--seed` to repeat a sequence.

This is a software simulation. It does not drive physical pins or establish what a person can recognize by touch. The next experiment is to compare thin lines and narrow openings at several resolutions before choosing hardware.

## Run the browser demo

From the repository root, run `python -m http.server 8000` and open [the demo](http://localhost:8000/browser/). Run `node --test` from the same folder to check the browser logic.
