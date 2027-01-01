"""Custo marginal das camadas no bosque, com a mesma animação dos bichos.
Só o módulo servido pelo servidor temporário recebe as chaves de diagnóstico.
"""
import browser as t
import os
t.errors=[]
def probe(route):
    src=(t.root/'src/breeze311.js').read_text()
    for code,layer in [('sky(s);',2),('dust(a,s);',3)]:
        src=src.replace(code,'if(window.layer>='+str(layer)+')'+code)
    src=src.replace('if(forest&&s.period<2)','if(window.layer>=4&&forest&&s.period<2)')
    src=src.replace('function fringe(){','function fringe(){if(window.layer<5)return;')
    route.fulfill(content_type='text/javascript',body=src)
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
    t.url='http://127.0.0.1:%d/'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        c=b.new_context()
        c.route('**/src/breeze311.js',probe)
        p=t.game(c,1366,768)
        t.begin(p)
        p.wait_for_function('!pendingGround.size')
        for i in range(1,6):
            p.evaluate("""i=>{
              window.layer=i;options.quality='max';state.playSeconds=85;
              enterArea('forest');runtime.moment=null;runtime.hitCd=20;
            }""",i)
            p.wait_for_timeout(300)
            print(i,t.perf(p),flush=True)
        assert not t.errors,t.errors
    server.shutdown()
