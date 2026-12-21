import sys, os
sys.path.insert(0, os.path.expanduser('~/workspace/lia-adventure/tools'))
import numpy as np
from PIL import Image
from cleanlib import content_bbox

A = os.path.expanduser('~/workspace/ts-spaces/lia-adventure-elarien-chronicles/assets')

# (img, x, y, w, h, base) — cópia dos props dos Campos no index.html
PROPS = [
    ('m2-bridge', 866, 96, 208, 202, 298), ('m2-waterfall', 1150, 6, 132, 170, 176),
    ('m2-stones', 892, 306, 120, 66, 372), ('m2-daisies', 500, 420, 66, 60, 480),
    ('m2-flowers-yellow', 1150, 700, 60, 54, 754), ('m2-barn', 128, 290, 250, 248, 538),
    ('m2-hay', 400, 428, 118, 94, 522), ('m2-garden', 430, 648, 208, 148, 796),
    ('m2-pumpkins', 668, 662, 142, 142, 804), ('m2-fence', 430, 612, 170, 44, 656),
    ('m2-fence2', 610, 612, 140, 44, 656), ('m2-arch', 500, 560, 124, 108, 668),
    ('m2-fence-corner', 240, 640, 80, 94, 734), ('m2-house-blue', 980, 428, 238, 238, 666),
    ('m2-house-brown', 1496, 404, 252, 174, 578), ('m2-forge', 1558, 664, 238, 176, 840),
    ('m2-sign', 1810, 742, 72, 78, 820), ('m2-house-orange', 180, 742, 238, 176, 918),
    ('m2-stall', 1180, 282, 232, 156, 438), ('m2-stall-blue', 1448, 272, 140, 150, 422),
    ('m2-barrel', 1420, 452, 44, 52, 504), ('m2-fence-pen', 1288, 706, 222, 226, 932),
    ('m2-fence-gate', 1400, 690, 120, 58, 748), ('m2-sheep', 1340, 772, 88, 64, 836),
    ('m2-sheep2', 1448, 796, 84, 62, 858), ('m2-bench', 902, 600, 114, 72, 672),
    ('m2-planter', 990, 690, 88, 76, 766), ('m2-planter', 1330, 470, 88, 76, 546),
    ('m2-lamp', 762, 240, 30, 99, 339), ('m2-lamp', 1084, 462, 30, 99, 561),
    ('m2-lamp', 1490, 548, 30, 99, 647), ('m2-tree', 330, 300, 150, 174, 474),
    ('m2-tree2', 1680, 300, 150, 174, 474), ('m2-cherry', 872, 690, 150, 168, 858),
    ('m2-tree2', 540, 905, 150, 174, 1079), ('m2-rocks', 296, 968, 100, 66, 1034),
    ('m2-rocks2', 1690, 940, 90, 62, 1002), ('m2-sunflowers', 652, 600, 66, 88, 688),
    ('m2-flowerbush', 1040, 880, 92, 80, 960), ('m2-pinkbush', 300, 540, 84, 68, 608),
    ('m2-bush', 1150, 940, 70, 54, 994), ('m2-bush', 700, 300, 70, 54, 354),
]
cache = {}
print('=== desvio da base: conteúdo desenhado vs base declarada (px de jogo) ===')
for img, x, y, w, h, base in PROPS:
    if img not in cache:
        cache[img] = np.asarray(Image.open(os.path.join(A, img + '.png')))
    rgba = cache[img]
    H, W = rgba.shape[:2]
    bb = content_bbox(rgba)
    bot = y + bb[3] / H * h
    top = y + bb[1] / H * h
    left = x + bb[0] / W * w
    right = x + bb[2] / W * w
    dev = base - bot
    flag = '  <-- AJUSTAR' if abs(dev) > 4 else ''
    print(f'{img:18s} base={base:5d} conteúdo: fundo={bot:7.1f} desvio={dev:+6.1f} topo={top:6.1f} x=[{left:6.1f},{right:6.1f}]{flag}')

print()
print('=== lampião m2-lamp: onde fica a cabeça (parte de cima do conteúdo) ===')
rgba = cache['m2-lamp']
H, W = rgba.shape[:2]
a = rgba[:, :, 3] > 10
for yy in range(0, H, 6):
    row = a[yy:yy + 6]
    if row.any():
        xs = np.nonzero(row.any(axis=0))[0]
        print(f'  y {yy:3d}-{yy + 5:3d}: x {xs.min():3d}..{xs.max():3d}')
print('  tamanho PNG', W, 'x', H, '-> no jogo: w30 h99 em (762,240) etc.')

print()
print('=== chaminés das casas (clusters de pedra cinza no topo) ===')
from scipy import ndimage
for name in ['m2-house-blue', 'm2-forge', 'm2-house-orange', 'm2-house-brown', 'm2-house-red']:
    rgba = np.asarray(Image.open(os.path.join(A, name + '.png')))
    H, W = rgba.shape[:2]
    rgb = rgba[:, :, :3].astype(int)
    alpha = rgba[:, :, 3] > 10
    mx = rgb.max(axis=2); mn = rgb.min(axis=2)
    stone = alpha & (mx - mn < 28) & (mn > 95) & (mx < 215)
    stone[int(H * 0.55):, :] = False  # só o topo da casa
    lab, n = ndimage.label(stone, structure=np.ones((3, 3), bool))
    print(f'-- {name} ({W}x{H})')
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 60:
            continue
        ys, xs = np.nonzero(m)
        print(f'   cluster pedra: x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()} area {int(m.sum())}')
