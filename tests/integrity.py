"""Barreira independente de Git. A referência vem do commit público da 3.0.2."""
import hashlib, json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
ref = root / 'tests/reference302.json'
paths = ['index.html','sw.js','manifest.webmanifest','src/game.css']
paths += [f.relative_to(root).as_posix() for folder in ('src','data') for f in sorted((root/folder).glob('*.js'))]
def digest(f):
    if f==root/'lia-adventure-jogo.html':
        assert 'Protótipo histórico' in f.read_text()
        f=root/'historico/lia-adventure-jogo.html'
    raw=f.read_bytes()
    # A única inserção autorizada no título antigo é o aviso literal.
    # O SHA-256 continua verificando todos os bytes históricos da 3.0.2.
    if f==root/'game/index.html':
        banner='      <a href="https://allyxzs.github.io/lia-adventure-elarien-chronicles/" style="display:inline-block;background:#14283a;color:#ffebaf;padding:6px 12px">Protótipo histórico · Abrir a versão atual</a>\n'.encode()
        assert raw.count(banner)==1, 'Aviso histórico ausente ou duplicado'
        raw=raw.replace(banner,b'',1)
    return hashlib.sha256(raw).hexdigest()
def entry():
    return re.findall(r'<script src="([^"]+)"', (root/'index.html').read_text())
def meta(path):
    s=(root/path).read_text()
    return [len(s.encode()),re.findall(r'(?m)^(?:async )?function (\w+)\(',s)]
def frozen():
    folders=['game','sprites','assets']
    files = [root/'lia-adventure-jogo.html', root/'data/atlas.js',root/'data/assets.js']
    files += [p for d in folders for p in sorted((root/d).rglob('*')) if p.is_file()]
    return {p.relative_to(root).as_posix():digest(p) for p in files}
if '--reference' in sys.argv:
    with ref.open('x') as f:
        json.dump(dict(files=frozen(),meta={k:meta(k) for k in paths},order=entry()),f,indent=1)
    sys.exit()
original = json.loads(ref.read_text())
issues = []
def require(ok,reason):
    if not ok: issues.append(reason)
for path,(size,functions) in original['meta'].items():
    if not (root/path).is_file():
        issues.append('Ausente '+path)
        continue
    now,names=meta(path)
    require(now>=.85*size, 'Revisar redução superior a 15% em '+path)
    for name in functions: require(name in names, 'Função removida em '+path+' • '+name)
current=frozen()
for path,h in original['files'].items():
    require(current.get(path)==h,'Arquivo original ausente ou alterado • '+path)
for path in current.keys()-original['files'].keys():
    if path=='game/README.md' and 'Protótipo histórico' in (root/path).read_text():continue
    require(not path.startswith(('game/','sprites/')),'Adição em pasta protegida • '+path)
order=entry()
require([k for k in order if k in original['order']]==original['order'],'Ordem de scripts incompatível')
require(len(order)==len(set(order)) and order[-1:] == ['src/main.js'],'Inicialização duplicada ou deslocada')
for k in order: require((root/k).is_file(), 'Script ausente • '+k)
if issues:sys.exit('\n'.join(issues))
print('Referência 3.0.2 preservada •',len(original['files']),'arquivos protegidos e',sum(len(m[1]) for m in original['meta'].values()),'funções')
