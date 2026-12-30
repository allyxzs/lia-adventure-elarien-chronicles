"""Capturas em perfis descartáveis. A referência é protegida contra sobrescrita."""
import browser as t
import os,sys
from pathlib import Path

baseline = '--baseline' in sys.argv
out = t.root / 'docs/3.0.3' / ('baseline' if baseline else 'evolution')
if not baseline and '3.0.9' in (t.root/'index.html').read_text():
    out=t.root/'docs/3.0.9/interface303'
out.mkdir(parents=True,exist_ok=True)
if baseline and any(out.iterdir()):
    raise FileExistsError('A referência já existe')
t.errors = []
handler = t.functools.partial(t.Handler, directory=t.root)
with t.ThreadingHTTPServer(('127.0.0.1',0), handler) as s, t.sync_playwright() as pw:
    t.url = 'http://127.0.0.1:%d/index.html'%s.server_port
    t.threading.Thread(target=s.serve_forever,daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    p = t.game(browser.new_context(),1366,768)
    p.on('console',lambda m:t.errors.append(m.text) if m.type=='error' else None)
    def shot(name):
        p.wait_for_timeout(180)
        p.screenshot(path=out/(name+'.jpg'),quality=90)
    shot('inicio')
    t.begin(p)
    ev = p.evaluate
    ev("options.speed=0;runtime.time=5")
    shot('vila')
    for name,fn in [('jornada','pause'),('mochila','inventory'),('diario','journal'),('mapa','worldMap'),('talentos','skills'),('ajustes','settings')]:
        ev(fn+'()')
        shot(name)
        ev('closePanel()')
    ev("enterArea('village',{x:540,y:325});npcDialogue(areaNPCs().find(n=>n.id==='yume'))")
    shot('yume')
    ev("while(runtime.dialogue)advanceDialogue();enterArea('lago',{x:515,y:962});runtime.time=17")
    shot('lago')
    ev("""()=>{enterArea('campos');let e=runtime.enemies.find(e=>e.type==='slimeRoxo');
        Object.assign(state,safePoint(e.x-68,e.y));state.dir='right';runtime.hitCd=10;
        for(let i=0;i<18;i++)update(.04);attack();for(let i=0;i<5;i++)update(.04);
        render();runtime.paused=true}""")
    shot('combate')
    ev("runtime.paused=false;enterArea('village')")
    p.set_viewport_size({'width':390,'height':844})
    shot('retrato')
    print(browser.version, p.title(),len(list(out.glob('*.jpg'))),t.errors)
    assert not t.errors
    browser.close()
    s.shutdown()
