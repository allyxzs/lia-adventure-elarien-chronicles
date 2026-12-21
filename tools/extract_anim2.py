import sys, os
sys.path.insert(0, os.path.expanduser('~/workspace/lia-adventure/tools'))
import numpy as np
from PIL import Image
from cleanlib import extract_cell, clean_rgba, normalize

OUT = os.path.expanduser('~/workspace/ts-spaces/lia-adventure-elarien-chronicles/assets')
img = np.asarray(Image.open(os.path.expanduser(
    '~/workspace/lia-adventure/sprites/57-mapa2-animacoes.png')).convert('RGB')).astype(np.uint8)

# Faixas medidas pelos componentes reais da folha (as colunas da arte não
# seguem a grade 4x6 exata: centros em x≈357/630/902/1175).
colb = [0, 493, 766, 1038, 1536]
rowb = [0, 168, 357, 516, 632, 812, 1024]
names = ['anim-river', 'anim-falls', 'anim-chimney', 'anim-lantern', 'anim-treeg', 'anim-treep']
for r, name in enumerate(names):
    frames = []
    for c in range(4):
        f = extract_cell(img, (colb[c], rowb[r], colb[c + 1], rowb[r + 1]), pad=20)
        frames.append(f)
    print(name, [(f.shape[1], f.shape[0]) if f is not None else None for f in frames])
    frames = normalize(frames)
    tot = {'fringe': 0, 'specks': 0}
    for i, f in enumerate(frames):
        f2, st = clean_rgba(f)
        tot['fringe'] += st['fringe']; tot['specks'] += st['specks']
        Image.fromarray(f2).save(os.path.join(OUT, f'{name}-{i}.png'))
    print('  canvas', frames[0].shape[1], 'x', frames[0].shape[0], 'clean', tot)
