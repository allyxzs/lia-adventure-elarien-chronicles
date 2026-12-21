import sys, os, glob
sys.path.insert(0, os.path.expanduser('~/workspace/lia-adventure/tools'))
import numpy as np
from PIL import Image
from cleanlib import clean_rgba, whitish
from scipy import ndimage

A = os.path.expanduser('~/workspace/ts-spaces/lia-adventure-elarien-chronicles/assets')
cross = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)

total_f = total_s = 0
for path in sorted(glob.glob(os.path.join(A, 'm2-*.png'))):
    rgba = np.asarray(Image.open(path)).astype(np.uint8)
    alpha = rgba[:, :, 3] > 0
    # medição ANTES: friso branco colado na transparência + RGB branco sob alpha 0
    near = ndimage.binary_dilation(~alpha, structure=cross)
    fringe_before = int((alpha & near & whitish(rgba[:, :, :3])).sum())
    transp = rgba[:, :, 3] == 0
    white_under = int((transp & (rgba[:, :, 0] > 235) & (rgba[:, :, 1] > 235) & (rgba[:, :, 2] > 235)).sum())
    out, st = clean_rgba(rgba, fringe=3)
    alpha2 = out[:, :, 3] > 0
    near2 = ndimage.binary_dilation(~alpha2, structure=cross)
    fringe_after = int((alpha2 & near2 & whitish(out[:, :, :3])).sum())
    transp2 = out[:, :, 3] == 0
    white_under2 = int((transp2 & (out[:, :, 0] > 235) & (out[:, :, 1] > 235) & (out[:, :, 2] > 235)).sum())
    if st['fringe'] or st['specks'] or fringe_before != fringe_after or white_under != white_under2:
        print(os.path.basename(path), 'friso removido', st['fringe'], 'pontinhos', st['specks'],
              '| friso', fringe_before, '->', fringe_after, '| branco sob transp.', white_under, '->', white_under2)
    total_f += st['fringe']; total_s += st['specks']
    Image.fromarray(out).save(path)
print('TOTAL friso:', total_f, 'pontinhos:', total_s)
