'use strict';
const $ = (id) => document.getElementById(id);
const canvas = $('game'),
  ctx = canvas.getContext('2d');
const TILE = 48;
let VW = 960,
  VH = 540;

/* ---------------- Assets ---------------- */
function fitView() {
  const vertical = innerWidth <= 760 && innerHeight > innerWidth;
  VW = vertical ? Math.max(436, Math.min(680, Math.round(innerWidth * 1.27))) : 960;
  VH = 540;
  canvas.width = VW;
  canvas.height = VH;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', fitView);
fitView();
