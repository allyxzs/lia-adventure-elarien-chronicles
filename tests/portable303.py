"""Abre a edição portátil gerada pelo empacotador num perfil Chromium sem rede."""
import os
from pathlib import Path
import sys
import browser as t

if __name__ == '__main__':
    t.errors = []
    t.url = Path(sys.argv[1]).resolve().as_uri()
    with t.sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        context = browser.new_context(offline=True)
        context.on('requestfailed', lambda r: t.errors.append(r.url[:140]))
        p = t.game(context)
        t.begin(p)
        p.wait_for_function("!!IMG['forest-ground']")
        assert p.evaluate("""()=>{
          state.doorOpen=true;
          for (const area of Object.keys(AREAS)) {
            enterArea(area);
            render();
          }
          enterArea('temple');
          return !!IMG.ancient8 && !failedAssets.length && saveGame();
        }""")
        p.reload()
        p.wait_for_selector('#btn-continue:enabled')
        assert p.evaluate("startGame(true);state.area==='temple' && !!runtime.boss")
        assert not t.errors, t.errors
        print('Portátil sem rede, renderização de todos os ambientes e retorno ao templo OK')
        browser.close()
