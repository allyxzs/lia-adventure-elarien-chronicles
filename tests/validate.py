#!/usr/bin/env python3
"""Valida a estrutura publicada do Lia Adventure."""
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
errors = []
index = root / "index.html"
if not index.exists() or index.stat().st_size < 100_000:
    errors.append("index.html ausente ou pequeno demais")
else:
    html = index.read_text(encoding="utf-8", errors="ignore")
    if "Lia Adventure" not in html:
        errors.append("index.html sem o título do jogo")
    refs = set(re.findall(r"assets/([A-Za-z0-9_.\-]+\.png)", html))
    missing = [r for r in sorted(refs) if not (root / "assets" / r).exists()]
    if missing:
        errors.append(f"assets referenciados ausentes: {missing[:10]}")
assets = list((root / "assets").glob("*.png"))
if len(assets) < 800:
    errors.append(f"assets insuficientes: {len(assets)}")
for name in ["README.md", "CHANGELOG.md", "LICENSE", "docs/gameplay.gif"]:
    if not (root / name).exists():
        errors.append(f"ausente: {name}")
if errors:
    print("FALHOU:"); [print("-", e) for e in errors]; sys.exit(1)
print(f"OK: index.html {index.stat().st_size} bytes, {len(assets)} assets PNG")
