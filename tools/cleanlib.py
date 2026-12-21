"""Limpeza máxima de sprites (a mesma das limpezas anteriores do jogo):
- remoção do fundo por flood-fill a partir das bordas (só pixels quase
  brancos e sem saturação ligados à borda viram transparência);
- remoção do anel/friso branco FORA do contorno (pixels opacos colados na
  transparência, claros, sem saturação e neutros — fumaça azulada e espuma
  com B>R ficam protegidas, assim como chamas e brilhos quentes);
- remoção de pontinhos brancos isolados (componentes minúsculos);
- color bleed: o RGB dos pixels transparentes recebe a cor da arte mais
  próxima, para nenhum branco vazar quando o navegador amplia o sprite.
"""
import numpy as np
from scipy import ndimage

STRUCT8 = np.ones((3, 3), bool)


def bg_flood_mask(rgb):
    """True onde é fundo: pixel quase branco/sem saturação ligado à borda."""
    mx = rgb.max(axis=2).astype(int)
    mn = rgb.min(axis=2).astype(int)
    cand = (mn >= 234) & ((mx - mn) <= 16)
    lab, n = ndimage.label(cand, structure=STRUCT8)
    if n == 0:
        return np.zeros(cand.shape, bool)
    border = set(np.unique(np.concatenate([lab[0, :], lab[-1, :], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(border))


def whitish(rgb):
    """Pixel claro, sem saturação e neutro (nem quente nem azulado)."""
    r = rgb[:, :, 0].astype(int); g = rgb[:, :, 1].astype(int); b = rgb[:, :, 2].astype(int)
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    return (mn > 202) & ((mx - mn) < 36) & (np.abs(r - b) <= 12)


def fringe_pass(rgba, passes=2):
    """Remove o anel branco fora do contorno, camada por camada."""
    removed = 0
    cross = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)
    for _ in range(passes):
        alpha = rgba[:, :, 3] > 0
        near_transp = ndimage.binary_dilation(~alpha, structure=cross)
        kill = alpha & near_transp & whitish(rgba[:, :, :3])
        n = int(kill.sum())
        if n == 0:
            break
        rgba[kill, 3] = 0
        removed += n
    return removed


def speck_pass(rgba, max_size=5):
    """Remove componentes opacos minúsculos e esbranquiçados (pontinhos)."""
    alpha = rgba[:, :, 3] > 0
    lab, n = ndimage.label(alpha, structure=STRUCT8)
    if n == 0:
        return 0
    sizes = ndimage.sum(alpha, lab, range(1, n + 1))
    removed = 0
    white = whitish(rgba[:, :, :3])
    for i, s in enumerate(sizes, start=1):
        if s <= max_size:
            m = lab == i
            if white[m].mean() > 0.8:
                rgba[m, 3] = 0
                removed += int(s)
    return removed


def color_bleed(rgba):
    """Preenche o RGB dos pixels transparentes com a cor opaca mais perto."""
    alpha = rgba[:, :, 3] > 0
    if alpha.all() or (~alpha).sum() == 0:
        return
    _, inds = ndimage.distance_transform_edt(~alpha, return_indices=True)
    ys, xs = inds[0], inds[1]
    rgb = rgba[:, :, :3].copy()
    rgba[:, :, 0] = rgb[ys, xs, 0]
    rgba[:, :, 1] = rgb[ys, xs, 1]
    rgba[:, :, 2] = rgb[ys, xs, 2]


def clean_rgba(rgba, fringe=2, specks=True):
    """Aplica friso + pontinhos + color bleed num RGBA (uint8)."""
    rgba = rgba.copy()
    f = fringe_pass(rgba, fringe)
    s = speck_pass(rgba) if specks else 0
    color_bleed(rgba)
    return rgba, {'fringe': f, 'specks': s}


def extract_cell(sheet_rgb, cell, pad=16, min_frac=0.5):
    """Recorta um quadro de uma folha: flood-fill do fundo na região da
    célula (com margem), mantém os componentes cuja maioria/centroide cai
    dentro da célula e devolve o RGBA recortado justo no conteúdo."""
    H, W = sheet_rgb.shape[:2]
    cx0, cy0, cx1, cy1 = cell
    rx0, ry0 = max(0, cx0 - pad), max(0, cy0 - pad)
    rx1, ry1 = min(W, cx1 + pad), min(H, cy1 + pad)
    region = sheet_rgb[ry0:ry1, rx0:rx1]
    kept = ~bg_flood_mask(region)
    lab, n = ndimage.label(kept, structure=STRUCT8)
    keep = np.zeros(kept.shape, bool)
    for i in range(1, n + 1):
        m = lab == i
        ys, xs = np.nonzero(m)
        gx, gy = xs + rx0, ys + ry0
        inside = ((gx >= cx0) & (gx < cx1) & (gy >= cy0) & (gy < cy1)).mean()
        cxm, cym = gx.mean(), gy.mean()
        if inside >= min_frac or (cx0 <= cxm < cx1 and cy0 <= cym < cy1):
            keep |= m
    if not keep.any():
        return None
    ys, xs = np.nonzero(keep)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    rgba[:, :, :3] = region[y0:y1, x0:x1]
    rgba[:, :, 3] = np.where(keep[y0:y1, x0:x1], 255, 0).astype(np.uint8)
    return rgba


def normalize(frames, anchor='bottom-center'):
    """Tela comum para os quadros, alinhados pela base e pelo centro."""
    W = max(f.shape[1] for f in frames)
    H = max(f.shape[0] for f in frames)
    out = []
    for f in frames:
        canvas = np.zeros((H, W, 4), np.uint8)
        x = (W - f.shape[1]) // 2
        y = H - f.shape[0] if anchor == 'bottom-center' else (H - f.shape[0]) // 2
        canvas[y:y + f.shape[0], x:x + f.shape[1]] = f
        out.append(canvas)
    return out


def content_bbox(rgba):
    """(x0, y0, x1, y1) do conteúdo opaco (alpha>10), ou None."""
    a = rgba[:, :, 3] > 10
    if not a.any():
        return None
    ys, xs = np.nonzero(a)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
