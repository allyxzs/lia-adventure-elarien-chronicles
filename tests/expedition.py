"""Interações da Edição Completa em um perfil descartável."""
import os
import browser as t

def verify(p):
    t.begin(p)
    p.evaluate((t.root/'tests/walk.js').read_text()+';window.inspectMaps=diagnostics;window.path=findPath;true')
    d=p.evaluate('inspectMaps()')
    assert not d['issues'],d['issues']
    assert p.evaluate("""()=>{
     startGame();skipScene();
     for (const [i,[x,y]] of roomPoints.entries()) {
       enterArea('room'+i); const route=path({x,y},110); if(!route)return false;
       Object.assign(state,route.at(-1));action('owl');
       if(!state.side['sealRoom'+i] || localSecret())return false;
     }
     enterArea('auralis');museum();
     for(let i=0;i<3;i++)page.querySelectorAll('button')[i].click()
     closePanel();enterArea('lago');Object.assign(state,{x:411,y:1053});interact();
     return state.side.museum3&&tab.startsWith('Pesca')
    }"""
    )
    for i in range(3):
        p.wait_for_function("parseFloat(document.querySelector('.river span')?.style.left)>46&&parseFloat(document.querySelector('.river span')?.style.left)<58")
        p.get_by_text('Recolher linha',exact=True).click()
        assert p.evaluate('state.side.scales')==i+1
        if i<2:p.get_by_text('Lançar novamente',exact=True).click()
    p.evaluate("closePanel();enterArea('room1');service(areaDef().npcs[0])")
    p.get_by_text('Preparar Mel solar',exact=False).click()
    assert p.evaluate("state.side.scales===2 && state.inv['Mel solar']===1 && readSave().state.side.brew")
    print('Museu, dez casas, pesca, escamas e Lysera OK')
    p.evaluate('closePanel();enterArea("village");settings()')
    for mode,key in [('Desafio','desafio'),('História','historia'),('Normal','normal')]:
        p.get_by_text(mode,exact=True).click()
        assert p.evaluate('readSave().options.difficulty')==key
    assert p.evaluate("""()=>{
      closePanel();state.lariMet=true;enterArea('campos');
      const e=runtime.enemies[0];Object.assign(state,safePoint(e.x+40,e.y));
      Object.assign(runtime.mate,{x:state.x,y:state.y});
      const hp=e.hp;runtime.bond=4;swapChar();
      return e.hp<hp && runtime.duet>0 && runtime.bond===0
    }""")
    print('Dificuldades e Convergência OK')
    for k in ['luz','resgate']:
        p.evaluate("startGame();skipScene();state.choices.tide='"+k+"';state.defeated.vael=true;epilogue();skipScene()")
        assert p.evaluate("tab==='Créditos' && state.choices.ending===" + ("'mesa'" if k=='resgate' else "'janelas'"))
        p.evaluate('closePanel()')
    print('Dois epílogos e salto de cena OK')
    assert not t.errors,t.errors

if __name__=='__main__':
 t.errors=[]
 with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server:
    t.url='http://127.0.0.1:%d/'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    with t.sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        verify(t.game(b.new_context()))
        b.close()
    server.shutdown()
