'use strict';
for(const node of document.querySelectorAll("[data-msg]"))node.textContent=ptBR[node.dataset.msg];
const $ = (id) => document.getElementById(id);
const canvas = $('game'),
  ctx = canvas.getContext('2d');
const TILE = 48;
let VW = 960,
  VH = 540;

/* ---------------- Assets ---------------- */
function fitView() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  // Mais horizonte em telas largas. Limites preservam o alcance visual em retrato.
  const a = areaDef();
  const nextWidth = Math.min(a.w, Math.max(420, Math.min(1216, Math.round(540 * w / h))));
  const nextHeight = Math.min(a.h, Math.max(540, Math.min(680, Math.round(nextWidth * h / w))));
  if (VW === nextWidth && VH === nextHeight) return;
  VW = nextWidth;
  VH = nextHeight;
  runtime.camera = null;
  runtime.camX = Math.round(Math.max(0, Math.min(a.w - VW, state.x - VW/2)));
  runtime.camY = Math.round(Math.max(0, Math.min(a.h - VH, state.y - VH/2)));
  canvas.width = VW;
  canvas.height = VH;
  ctx.imageSmoothingEnabled = false;
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitView).observe(canvas);
else window.addEventListener('resize', fitView);
