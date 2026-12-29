"""Verificação estática para o CI, sem dependências externas."""
import re
import subprocess
from pathlib import Path
root = Path(__file__).resolve().parents[1]
index = (root/'index.html').read_text()
paths = set(re.findall(r'(?:src|href)="((?!data:)[^"]+)"', index))
for ref in paths:
    assert (root/ref).is_file(), ref
for f in [*root.glob('data/*.js'),*root.glob('src/*.js'),root/'tests/walk.js']:
    subprocess.run(['node','--check',f], check=True)
    if f.parent.name in ('src','data'):
        assert f.relative_to(root).as_posix() in paths
for path in ['LICENSE','docs/gameplay.gif','README.md','CHANGELOG.md','assets/title-art.png']:
    assert (root/path).stat().st_size > 0
subprocess.run(['node','tests/data.cjs'],cwd=root,check=True)
subprocess.run(['node','--check','sw.js'],cwd=root,check=True)
subprocess.run(['node','tools/offline.cjs','--check'],cwd=root,check=True)
print('HTML e scripts OK')
# A camada de texto é compartilhada pelo jogo e pelo ateliê.
import json
table=(root/'data/ptBR.js').read_text().split('Object.freeze(',1)[1].split(');\nfunction',1)[0]
keys=set(json.loads(table))
refs=set(re.findall('data-msg="([^"]+)"',index))
for f in root.glob('src/*.js'):
    refs.update(re.findall(r'ptBR\.(\w+)', f.read_text()))
assert keys==refs,(keys-refs,refs-keys)
for plate in re.findall('data-plate="([^"]+)"',index):
    assert (root/plate).is_file(), plate
print(len(keys),'chaves pt-BR resolvidas')
