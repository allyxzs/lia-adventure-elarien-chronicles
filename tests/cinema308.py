"""Cenas, controle de foco, cinco tamanhos de tela e encontro nos Campos."""
import os,sys
from pathlib import Path
import browser as t

out=t.root/'docs/3.1.0'
record='--record' in sys.argv
def check(b,url,portable=False):
    c=b.new_context(viewport={'width':1136,'height':700},has_touch=True,offline=portable)
    p=c.new_page()
    p.on('pageerror',lambda e:t.errors.append(str(e)))
    p.on('response',lambda r:t.errors.append(r.url[:100]) if r.status>=400 else None)
    p.set_default_timeout(15000)
    ev=p.evaluate
    def shot(name):
        if record:p.screenshot(path=out/(name+'.jpg'),quality=92)
    p.goto(url)
    p.wait_for_selector('#btn-start:enabled')
    p.wait_for_function('opening.position.index>=0')
    p.keyboard.press('p')
    pos=ev('opening.position')
    p.wait_for_timeout(220)
    assert pos['held'] and ev('opening.position')==pos
    p.keyboard.press('p')
    expected=['studio','vigil','dawn','shadow','home','lia','lari','luccas','dani','sails','alice','julia','circle','title']
    for i,name in enumerate(expected):
        if i:
            p.wait_for_function('opening.position.elapsed>0.35')
        assert ev("document.querySelector('#opening').dataset.shot")==name,(name,ev('opening.position'),t.errors[:2])
        if name in ('lia','lari','luccas','dani','alice','julia'):
            assert ev("$('film-speaker').textContent.toLowerCase()")==name
        assert not ev('runtime.started||!!readSave()||Object.values(keys).some(Boolean)')
        if record:
            if i:p.wait_for_function('opening.position.elapsed>1.53')
            shot(name)
        p.keyboard.press('e')
    assert ev("$('opening').hidden&&!$('title-screen').inert&&!readSave()")
    shot('menu')
    for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.click('#btn-how')
        p.tap('#replay-opening')
        p.keyboard.press('p')
        for _ in range(5):p.tap('#next-opening')
        assert ev("opening.position.index===5 && opening.position.held")
        assert ev("""()=>{
          const boxes=[...document.querySelectorAll('#film-keys button,#film-volume,#film-caption')].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());
          return boxes.every((a,i)=>a.width>0&&a.left>=0&&a.top>=0&&a.right<=innerWidth+1&&a.bottom<=innerHeight+1&&boxes.slice(i+1).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));
        }"""), (w,h)
        assert ev("new Set(new Uint32Array($('dawn').getContext('2d').getImageData(0,0,768,432).data.buffer)).size>100")
        if w==390:shot('abertura-mobile')
        p.tap('#skip-opening')
        assert ev("!runtime.started && $('opening').hidden && !tab && !readSave()")
    p.click('#btn-how');p.click('#replay-opening')
    p.keyboard.press('Escape')
    t.begin(p)
    ev("options.speed=0;enterArea('campos');npcDialogue(areaNPCs().find(n=>n.id==='lari'))")
    assert ev("Object.values(party).every(([n])=>runtime.dialogue.some(line=>line.name===n))")
    ev("while(runtime.dialogue[runtime.dlgIdx].name!=='Dani')advanceDialogue()")
    p.wait_for_timeout(270);shot('campos')
    ev("while(runtime.dialogue)advanceDialogue();enterArea('village');groupMenu()")
    p.wait_for_timeout(180);shot('grupo')
    assert ev("document.querySelectorAll('.team canvas').length===6")
    ev('closePanel()')
    for id in ['luccas','dani','alice','julia','lari','lia']:
        ev("id=>{runtime.swapCd=0;swapChar(id)}",id)
        assert ev("state.activeChar")==id
        p.keyboard.down('d');p.wait_for_timeout(190);p.keyboard.up('d')
        p.keyboard.press('Space');p.wait_for_timeout(164);shot('jogo-'+id)
        p.wait_for_timeout(310)
        assert ev("saveGame()&&readSave().state.activeChar===state.activeChar&&!failedAssets.length")
    assert not t.errors,t.errors
    c.close()
    print(b.version,'Controle de 14 planos, pausa, foco, toque, 5 telas, seis vozes e seis líderes OK',flush=True)
if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
        t.threading.Thread(target=server.serve_forever,daemon=True).start()
        url='http://127.0.0.1:%d/index.html'%server.server_port
        for name in ['chromium','firefox','webkit']:
            if name!='chromium' and not os.getenv('CHECK_'+name.upper()):continue
            with getattr(pw,name).launch(executable_path=os.getenv('CHROMIUM') if name=='chromium' else None) as b:
                if '--portable' in sys.argv:check(b,Path(sys.argv[-1]).resolve().as_uri(),True)
                else:check(b,url)
        server.shutdown()
