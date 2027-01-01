"""Exige histórico Git completo, Python 3.12+ e Playwright. Não acessa o site publicado."""
import os
import re
import sys
import subprocess
import tarfile
from pathlib import Path

import browser as t

RELEASES = [
    ('2.0', '6e6514cf8a17e92e8eaf5508d75cc8bad7aaf630'),
    ('3.0', 'a125af33ea0df2d0d53460b8abc7bc93581c152a'),
    ('3.0.1', 'e0c8e87e83728e8320a8a6923c952c12506cf8b3'),
]


if '--from302' in sys.argv:
    RELEASES[-1] = ('3.0.2', '96a10dcc36c85a9c65b0c83634e308273e5fcc41')


if '--from304' in sys.argv:
    RELEASES[-1] = ('3.0.4', 'eac6c71798425ace70cb79a3ebb34de9a3a4389b')


if '--from305' in sys.argv:
    RELEASES[-1] = ('3.0.5', '21c4088576c8c19d9a53a735155088a97baa6d70')


if '--from306' in sys.argv:
    RELEASES[-1] = ('3.0.6', 'c30d4082bd2e5ffb5c0a9916080d76b6d8bf6e52')


if '--from307' in sys.argv:
    RELEASES[-1] = ('3.0.7', 'f60ef69dedb8d02bd4cd4e0873d4662898d7af15')


if '--from308' in sys.argv:
    RELEASES[-1] = ('3.0.8', 'd36e4d00582d11956b4f65c14028c65ea95f945b')


if '--from310' in sys.argv:
    RELEASES[-1] = ('3.1.0', '4364ca518069bca49c21ba18f8fac079afc08470')

if '--from309' in sys.argv:
    RELEASES[-1] = ('3.0.9', 'ef898cdffc7eb915198eedcb7fe6374a5289b444')


class Handler(t.Handler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        # Não reutilizar respostas de arquivos com a mesma data de modificação.
        if 'If-Modified-Since' in self.headers:
            del self.headers['If-Modified-Since']
        super().do_GET()


def historical_build(folder, version, commit):
    build = folder / version
    archive = folder / 'build.tar'
    paths = ['index.html', 'assets', 'data', 'src', 'tests/walk.js']
    if version != '2.0':
        paths.extend(['manifest.webmanifest', 'offline-list.js', 'sw.js'])
    subprocess.run(['git', 'archive', '--format=tar', '-o', archive, commit, '--', *paths],
                   cwd=t.root, check=True)
    with tarfile.open(archive) as tar:
        tar.extractall(build, filter='data')
    archive.unlink()
    return build


def cache_name(build):
    rev = re.search("const revision='([^']+)'", (build/'offline-list.js').read_text())[1]
    return 'elarien:' + t.url + ':' + rev


def test(c, folder):
    root = folder/'elarien'
    (folder/'control.html').write_text('<title>Controle</title>')
    control = c.new_page()
    control.goto(t.url + '../control.html')
    for slot, (version, commit) in enumerate(RELEASES, 1):
        build = historical_build(folder, version, commit)
        root.unlink(missing_ok=True)
        root.symlink_to(build, target_is_directory=True)
        p = t.game(c)
        if slot == 3:
            p.click('#btn-how')
            p.click('#download')
            p.wait_for_function("document.querySelector('#download').textContent.includes('Disponível')",
                                timeout=90000)
            p.wait_for_function('!!navigator.serviceWorker.controller')
            p.click('#btn-how-close')
            old = cache_name(build)
            assert p.evaluate('caches.keys()') == [old]
        # A mesma sequência de críticos e decisões da IA em cada reprodução.
        # A semente só vale no navegador que constrói o arquivo histórico.
        p.evaluate('''()=>{
          let seed=311;
          Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        }''')
        p.evaluate(f'slot={slot};startGame();options.speed=0')
        p.evaluate((build/'tests/walk.js').read_text() + ';window.walkAll=journey;true')
        p.evaluate('walkAll()')
        assert p.evaluate('state.won && state.defeated.vael && saveGame()')
        print(version, 'campanha acelerada concluída no arquivo', slot, flush=True)
        if slot != 3:
            p.close()

    # A aba antiga continua sob controle da versão anterior até que a nova revisão esteja pronta.
    root.unlink()
    root.symlink_to(t.root, target_is_directory=True)
    new = cache_name(t.root)
    assert old != new, 'Regenere offline-list.js antes de testar a atualização.'
    p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
    for _ in range(900):
        if p.evaluate('async()=>!!(await navigator.serviceWorker.ready).waiting'):
            break
        p.wait_for_timeout(100)
    else:
        raise AssertionError('A revisão nova não terminou de instalar')
    assert set(p.evaluate('caches.keys()')) == {old, new}
    p.close()
    for _ in range(300):
        if control.evaluate("""async name=>{
      const reg=await navigator.serviceWorker.getRegistration('/elarien/');
      const keys=await caches.keys();
      return reg.active?.state==='activated' && !reg.waiting && !reg.installing &&
        keys.length===1 && keys[0]===name;
    }""", new):
            break
        control.wait_for_timeout(100)
    else:
        raise AssertionError("A revisão nova não foi ativada")
    saves = control.evaluate("""()=>[1,2,3].map(n=>JSON.parse(localStorage.getItem('elarien.v2.'+n)))""")
    c.set_offline(True)
    p = t.game(c)
    assert p.evaluate('!!navigator.serviceWorker.controller')
    cached = p.evaluate("async()=>await (await fetch('index.html')).text()")
    compare = (t.root/"index.html").read_bytes().decode("utf8")
    assert cached == compare,(len(cached),len(compare),cached[:250],compare[:250])
    print('Atualização offline OK', old, '→', new)
    for slot, previous in enumerate(saves, 1):
        current = p.evaluate("""n=>{
          slot=n;
          if(!readSave()||recovered)throw Error('Falha na leitura principal '+n);
          startGame(true);
          if(!playing()||!runtime.flags.avesso||!saveGame())throw Error('Falha ao retomar '+n);
          return readSave();
        }""", slot)
        before, after = previous['state'], current['state']
        for key in ('area', 'x', 'y', 'level', 'xp', 'hp', 'energy', 'activeChar', 'coins', 'quest',
                    'won', 'defeated', 'discovered', 'equip', 'skills', 'contracts', 'beacons', 'side'):
            assert before[key] == after[key], (slot, key, before[key], after[key])
        assert before['inv'].items() <= after['inv'].items()
        assert previous['flags'].items() <= current['flags'].items()
        assert p.evaluate('render();!failedAssets.length && !recovered')
        print(RELEASES[slot-1][0], 'retomada e regravação sem rede OK')
    assert not t.errors, t.errors


if __name__ == '__main__':
    t.errors = []
    with t.tempfile.TemporaryDirectory() as folder:
        handler = t.functools.partial(Handler, directory=folder)
        with t.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
            t.url = 'http://127.0.0.1:%d/elarien/' % server.server_port
            t.threading.Thread(target=server.serve_forever, daemon=True).start()
            with t.sync_playwright() as pw:
                b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
                test(b.new_context(), Path(folder))
                b.close()
            server.shutdown()
