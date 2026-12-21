import sys, os
sys.path.insert(0, os.path.expanduser('~/workspace/lia-adventure/tools'))
import numpy as np
from PIL import Image
from scipy import ndimage

A = os.path.expanduser('~/workspace/ts-spaces/lia-adventure-elarien-chronicles/assets')

# --- tijolo da chaminé animada (canvas 75x141): cluster de pedra ---
for i in range(4):
    rgba = np.asarray(Image.open(os.path.join(A, f'anim-chimney-{i}.png')))
    rgb = rgba[:, :, :3].astype(int)
    alpha = rgba[:, :, 3] > 10
    mx = rgb.max(axis=2); mn = rgb.min(axis=2)
    stone = alpha & (mx - mn < 30) & (mn > 80) & (mx < 220)
    lab, n = ndimage.label(stone, structure=np.ones((3, 3), bool))
    best = None
    for j in range(1, n + 1):
        m = lab == j
        if best is None or m.sum() > best[0]:
            ys, xs = np.nonzero(m)
            best = (int(m.sum()), xs.min(), xs.max() + 1, ys.min(), ys.max() + 1)
    print(f'anim-chimney-{i}: pedra area={best[0]} x {best[1]}..{best[2]} y {best[3]}..{best[4]} (canvas {rgba.shape[1]}x{rgba.shape[0]})')

# --- montagem dos Campos: chão + props (com os ajustes planejados) ---
W, H = 1920, 1080
M = Image.new('RGB', (W, H), (60, 110, 60))
ground = Image.open(os.path.join(A, 'map2-ground.jpg')).resize((W, H))
M.paste(ground, (0, 0))

PROPS = [
    ('m2-bridge', 866, 96, 208, 202, 298, 1), ('anim-falls-0', 1141, 26, 150, 150, 176, 1),
    ('m2-stones', 892, 306, 120, 66, 372, 1), ('m2-daisies', 500, 420, 66, 60, 480, 1),
    ('m2-flowers-yellow', 1150, 700, 60, 54, 754, 1),
    ('anim-river-0', 430, 96, 300, 120, 216, 1), ('anim-river-1', 1230, 30, 300, 120, 150, 1),
    ('m2-barn', 128, 290, 250, 248, 538, 0), ('m2-hay', 400, 428, 118, 94, 522, 0),
    ('m2-garden', 430, 648, 208, 148, 796, 0), ('m2-pumpkins', 668, 662, 142, 142, 804, 0),
    ('m2-fence', 430, 612, 170, 44, 656, 0), ('m2-fence2', 610, 612, 140, 44, 656, 0),
    ('m2-arch', 500, 560, 124, 108, 668, 0), ('m2-fence-corner', 240, 640, 80, 94, 734, 0),
    ('m2-house-blue', 980, 428, 238, 238, 666, 0), ('m2-house-brown', 1496, 404, 252, 174, 578, 0),
    ('m2-forge', 1558, 664, 238, 176, 840, 0), ('m2-sign', 1810, 742, 72, 78, 820, 0),
    ('m2-house-orange', 180, 742, 238, 176, 918, 0), ('m2-stall', 1180, 282, 232, 156, 438, 0),
    ('m2-stall-blue', 1448, 272, 140, 150, 422, 0), ('m2-barrel', 1420, 452, 44, 52, 504, 0),
    ('m2-fence-pen', 1288, 710, 222, 226, 932, 0), ('m2-fence-gate', 1400, 690, 120, 58, 748, 0),
    ('m2-sheep', 1340, 772, 88, 64, 836, 0), ('m2-sheep2', 1448, 796, 84, 62, 858, 0),
    ('m2-bench', 902, 600, 114, 72, 672, 0), ('m2-planter', 990, 690, 88, 76, 766, 0),
    ('m2-planter', 1330, 470, 88, 76, 546, 0), ('m2-lamp', 762, 240, 30, 99, 339, 0),
    ('m2-lamp', 1084, 462, 30, 99, 561, 0), ('m2-lamp', 1490, 548, 30, 99, 647, 0),
    ('anim-treeg-0', 330, 310, 150, 164, 474, 0), ('anim-treeg-0', 1680, 310, 150, 164, 474, 0),
    ('anim-treep-0', 867, 696, 160, 162, 858, 0), ('anim-treeg-0', 540, 915, 150, 164, 1079, 0),
    ('m2-rocks', 296, 968, 100, 66, 1034, 0), ('m2-rocks2', 1690, 940, 90, 62, 1002, 0),
    ('m2-sunflowers', 652, 600, 66, 88, 688, 0), ('m2-flowerbush', 1040, 880, 92, 80, 960, 0),
    ('m2-pinkbush', 300, 540, 84, 68, 608, 0), ('m2-bush', 1150, 940, 70, 54, 994, 0),
    ('m2-bush', 700, 300, 70, 54, 354, 0),
]
flat = [p for p in PROPS if p[6] == 1]
rest = sorted([p for p in PROPS if p[6] == 0], key=lambda p: p[5])
for img, x, y, w, h, base, fl in flat + rest:
    im = Image.open(os.path.join(A, img + '.png')).resize((round(w), round(h)))
    M.paste(im, (round(x), round(y)), im)
M.save(os.path.expanduser('~/workspace/lia-adventure/tools/montage-campos.png'))
print('montage ok')
