"""Instala o jogo num subdiretório, corta a rede e verifica o retorno ao mesmo arquivo."""
import browser as t
import os
def test(c):
    p=t.game(c)
    print('Início local (ms), imagens materializadas e total',p.evaluate('''[
        Math.round(performance.now()),
        Object.values(Object.getOwnPropertyDescriptors(IMG)).filter(d=>d.value).length,
        Object.keys(IMG).length]'''))
    p.click('#btn-how')
    p.click('#download')
    p.wait_for_function("document.querySelector('#download').textContent.includes('Disponível')",timeout=60000)
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.click('#btn-how-close')
    t.begin(p)
    p.keyboard.down('d')
    p.wait_for_timeout(230)
    p.keyboard.up('d')
    x=p.evaluate("saveGame();state.x")
    assert x>960
    c.set_offline(True)
    p.reload()
    p.wait_for_selector('#btn-continue:enabled')
    if p.locator('#opening:visible').count():p.keyboard.press('Escape')
    p.click('#btn-continue')
    p.locator('#page article button').first.click()
    assert p.evaluate("playing()&&Math.abs(state.x-"+str(x)+")<6")
    assert p.evaluate("""async()=>{
      const r=await fetch('assets/v3/score4.mp3',{headers:{Range:'bytes=101-154'}});
      if(r.status!==206||(await r.arrayBuffer()).byteLength!==54)return false;
      for(const k of Object.keys(AREAS)){enterArea(k);render()}
      return failedAssets.length===0;
    }""")
    assert not t.errors,t.errors
    print('Offline, áudio parcial, save e 44 mapas OK')

if __name__=='__main__':
    t.errors=[]
    handler=t.functools.partial(t.Handler,directory=t.root.parent)
    with t.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        t.url='http://127.0.0.1:%d/%s/?v=test'%(server.server_port,t.root.name)
        t.threading.Thread(target=server.serve_forever,daemon=True).start()
        with t.sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            test(b.new_context())
            b.close()
        server.shutdown()
