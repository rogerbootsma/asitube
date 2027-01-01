# How the white fox's two model files are made

Only needed to change her shape, coat length or eye line. The site build uses the finished files in `../model`.

1. Clone https://github.com/petergpt/london-fox (MIT) and apply `match-weights.patch`. On Intel and AMD processors the skin differs by less than 1 mm from the author's, so muscle weights are matched by place instead of by order.
2. `CXX="clang++ -mfma -mavx2" python3 fox.py model 39`, and `python3 tools/tracks.py extract 39 --out motion.bin`.
3. Set the folder in `data.py`, then run `python3 pack.py`. It needs numpy, scipy and `npm i meshoptimizer`.
4. Changed the skeleton or a posture? Run `node posemat.mjs` and then `pack.py` once more. It writes the bones of five postures, and `pack.py` lays the fur on the skin in all of them, so that no bare skin shows when she turns her head.

In `pack.py`: `GIRTH` is the build, `LEN` the hair length per body part, `sculpt` the ears, muzzle and eyes, `closing` the mouth, `PAINT` the lavender shade on the face. Her eyes come from `eyes.py`: `edges` is the shape of the opening, `SLANT` and `HALF` its slant and width, `line` the dark line, `grow` the fur around it. The same numbers stand in `iris()` in `../shaders.ts` and in the lid axis in `../rig.ts`. The nine tails are not in these files. They are grown in the browser, see `../tails.ts` and `growPlume` in `../fox.ts`.
